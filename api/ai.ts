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

function providerErrorMessage(status: number, bodyText: string): string {
  let detail = "";
  try {
    const parsed = JSON.parse(bodyText) as {
      error?: { message?: string } | string;
    };
    detail =
      typeof parsed.error === "string"
        ? parsed.error
        : parsed.error?.message ?? "";
  } catch {
    detail = bodyText.slice(0, 200);
  }
  return detail || `provider 오류 (HTTP ${status})`;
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
  const bodyText = await res.text();
  if (!res.ok) {
    const err = new Error(providerErrorMessage(res.status, bodyText)) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  const parsed = JSON.parse(bodyText) as {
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
  const bodyText = await res.text();
  if (!res.ok) {
    const err = new Error(providerErrorMessage(res.status, bodyText)) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  const parsed = JSON.parse(bodyText) as {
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
  )}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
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
  const bodyText = await res.text();
  if (!res.ok) {
    const err = new Error(providerErrorMessage(res.status, bodyText)) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  const parsed = JSON.parse(bodyText) as {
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
  if (!key || !model) {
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
  const { task, system, prompt, image } = body;
  if (!task || !TASK_SCHEMAS[task] || typeof system !== "string" || typeof prompt !== "string") {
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
    res.status(200).json({ result });
  } catch (e) {
    const err = e as Error & { status?: number };
    // 키는 절대 응답·로그에 넣지 않는다
    res
      .status(err.status && err.status >= 400 && err.status < 600 ? err.status : 502)
      .json({ error: err.message || "AI 호출에 실패했어요." });
  }
}
