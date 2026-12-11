// Vercel 서버리스 프록시 (/api/ai) — BYOK 키를 provider로 전달만 한다.
//
// - 키는 헤더(x-ai-key)로 받고, 저장하지 않고, 로그에 남기지 않는다.
// - 요청 본문에는 task(작업 종류)·system·prompt·image만 들어간다.
// - provider별 응답(JSON)을 파싱해 { result }로 돌려준다.
// - provider 에러는 상태 코드만 매핑해 짧은 메시지로 돌려준다.
import { TASK_SCHEMAS } from "./schemas.js";

type Provider = "openai" | "anthropic" | "gemini";

interface AiRequestBody {
  task?: string;
  system?: string;
  prompt?: string;
  image?: { dataBase64?: string; mimeType?: string };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // 앞뒤 설명이 붙은 경우 가장 큰 { ... } 덩어리만 떼어 낸다
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("AI 응답을 JSON으로 읽지 못했어요.");
  }
}

// 제공사의 오류 본문과 예외에는 키나 요청 내용이 포함될 수 있다.
class ProviderFailure extends Error {
  constructor(readonly status: number) {
    super("AI 요청을 처리하지 못했어요.");
  }
}

async function readProviderResult(res: Response): Promise<unknown> {
  if (!res.ok) throw new ProviderFailure(res.status);
  return res.json();
}

function reportFailure(res: any, error: unknown) {
  const status = error instanceof ProviderFailure ? error.status : 502;
  const messages: Record<number, string> = {
    400: "요청 내용이나 AI 설정을 확인해 주세요.",
    401: "API 키를 확인해 주세요.",
    402: "AI 계정의 사용 한도를 확인해 주세요.",
    403: "API 키의 권한을 확인해 주세요.",
    404: "선택한 모델을 이용할 수 없어요.",
    413: "글이나 사진의 크기를 줄여 주세요.",
    429: "사용 한도를 확인하거나 잠시 뒤 다시 시도해 주세요.",
  };
  res.status(status >= 400 && status < 600 ? status : 502)
    .json({ error: messages[status] ?? "AI 응답을 받지 못했어요. 잠시 뒤 다시 시도해 주세요." });
}

async function callOpenAI(
  key: string,
  model: string,
  task: string,
  system: string,
  prompt: string,
  image?: { dataBase64: string; mimeType: string },
): Promise<unknown> {
  const schema = TASK_SCHEMAS[task]!;
  const userContent: unknown[] = [{ type: "text", text: prompt }];
  if (image) {
    userContent.push({
      type: "image_url",
      image_url: {
        url: `data:${image.mimeType};base64,${image.dataBase64}`,
      },
    });
  }
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: userContent },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: task, schema, strict: false },
      },
      temperature: 0.2,
      max_completion_tokens: 4000,
    }),
  });
  const parsed = await readProviderResult(res) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = parsed.choices?.[0]?.message?.content ?? "";
  return extractJson(content);
}

async function callAnthropic(
  key: string,
  model: string,
  task: string,
  system: string,
  prompt: string,
  image?: { dataBase64: string; mimeType: string },
): Promise<unknown> {
  const schema = TASK_SCHEMAS[task]!;
  const content: unknown[] = [{ type: "text", text: prompt }];
  if (image) {
    content.push({
      type: "image",
      source: {
        type: "base64",
        media_type: image.mimeType,
        data: image.dataBase64,
      },
    });
  }
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4000,
      system,
      messages: [{ role: "user", content }],
      tools: [
        {
          name: "result",
          description: "답을 이 도구의 입력값으로만 돌려주세요.",
          input_schema: schema,
        },
      ],
      tool_choice: { type: "tool", name: "result" },
    }),
  });
  const parsed = await readProviderResult(res) as {
    content?: { type?: string; input?: unknown }[];
  };
  const toolUse = parsed.content?.find((c) => c.type === "tool_use");
  if (!toolUse || toolUse.input === undefined) {
    throw new Error("AI 응답을 읽지 못했어요. 다시 눌러 주세요.");
  }
  return toolUse.input;
}

async function callGemini(
  key: string,
  model: string,
  task: string,
  system: string,
  prompt: string,
  image?: { dataBase64: string; mimeType: string },
): Promise<unknown> {
  const schema = TASK_SCHEMAS[task]!;
  const parts: unknown[] = [{ text: prompt }];
  if (image) {
    parts.push({
      inline_data: { mime_type: image.mimeType, data: image.dataBase64 },
    });
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: [{ parts }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.2,
      },
    }),
  });
  const parsed = await readProviderResult(res) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return extractJson(text);
}

async function readBody(req: any): Promise<AiRequestBody> {
  if (req.body && typeof req.body === "object") return req.body as AiRequestBody;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString("utf-8");
  return text ? (JSON.parse(text) as AiRequestBody) : {};
}

export default async function handler(req: any, res: any) {
  res.setHeader?.("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST만 쓸 수 있어요." });
    return;
  }
  const provider = req.headers["x-ai-provider"] as Provider | undefined;
  const key = req.headers["x-ai-key"] as string | undefined;
  const model = req.headers["x-ai-model"] as string | undefined;
  if (!provider || !["openai", "anthropic", "gemini"].includes(provider)) {
    res.status(400).json({ error: "provider를 알 수 없어요." });
    return;
  }
  if (typeof key !== "string" || !key.trim() || typeof model !== "string" || !model.trim()) {
    res.status(400).json({ error: "API 키 또는 모델이 없어요." });
    return;
  }
  let body: AiRequestBody;
  try {
    body = await readBody(req);
  } catch {
    res.status(400).json({ error: "요청을 읽지 못했어요." });
    return;
  }
  const { task, system, prompt, image } = body ?? {};
  if (typeof task !== "string" || !Object.hasOwn(TASK_SCHEMAS, task) || typeof system !== "string" || typeof prompt !== "string") {
    res.status(400).json({ error: "작업 종류·지시문·질문이 빠졌어요." });
    return;
  }
  if (image && (typeof image.dataBase64 !== "string" || typeof image.mimeType !== "string")) {
    res.status(400).json({ error: "사진 형식이 이상해요." });
    return;
  }
  // 여기서부터 image는 온전한 { dataBase64, mimeType } 이다
  const img =
    image && typeof image.dataBase64 === "string" && typeof image.mimeType === "string"
      ? { dataBase64: image.dataBase64, mimeType: image.mimeType }
      : undefined;
  try {
    const result =
      provider === "openai"
        ? await callOpenAI(key, model, task, system, prompt, img)
        : provider === "anthropic"
          ? await callAnthropic(key, model, task, system, prompt, img)
          : await callGemini(key, model, task, system, prompt, img);
    // 예외적으로 키가 정상 응답 내용에 되돌아와도 브라우저로 보내지 않는다.
    if (!result || typeof result !== "object" || Array.isArray(result)) {
      throw new ProviderFailure(502);
    }
    const encoded = JSON.stringify(result);
    if (encoded.includes(JSON.stringify(key).slice(1, -1)) || encoded.includes(encodeURIComponent(key))) {
      throw new ProviderFailure(502);
    }
    res.status(200).json({ result });
  } catch (error) {
    reportFailure(res, error);
  }
}
