// 키는 사용자 브라우저에 저장하고 요청 시 같은 출처의 AI 프록시로만 전달한다.
import { readStored, writeStored } from "../persist";

export type Provider = "openai" | "anthropic" | "gemini";

export interface ProviderInfo {
  id: Provider;
  name: string;
  model: string;
  modelLabel: string;
  keyUrl: string;
  keyUrlLabel: string;
  pricingUrl: string;
}

export const PROVIDERS: ProviderInfo[] = [
  {
    id: "openai",
    name: "OpenAI",
    model: "gpt-4o-mini",
    modelLabel: "GPT-4o mini",
    keyUrl: "https://platform.openai.com/api-keys",
    keyUrlLabel: "platform.openai.com/api-keys",
    pricingUrl: "https://platform.openai.com/docs/pricing",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    model: "claude-sonnet-4-20250514",
    modelLabel: "Claude Sonnet 4",
    keyUrl: "https://console.anthropic.com/settings/keys",
    keyUrlLabel: "console.anthropic.com/settings/keys",
    pricingUrl: "https://www.anthropic.com/pricing",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    model: "gemini-2.5-flash",
    modelLabel: "Gemini 2.5 Flash",
    keyUrl: "https://aistudio.google.com/apikey",
    keyUrlLabel: "aistudio.google.com/apikey",
    pricingUrl: "https://ai.google.dev/pricing",
  },
];

export const PROVIDER_MAP: Record<Provider, ProviderInfo> = {
  openai: PROVIDERS[0]!,
  anthropic: PROVIDERS[1]!,
  gemini: PROVIDERS[2]!,
};

// provider별 키 받는 방법 (3~4단계)
export const KEY_STEPS: Record<Provider, string[]> = {
  openai: [
    "OpenAI 계정으로 가입·로그인합니다. (platform.openai.com)",
    "오른쪽 위 프로필 → API keys 메뉴를 엽니다. (바로가기 링크 버튼을 눌러도 돼요)",
    "“Create new secret key”를 눌러 키를 만듭니다.",
    "만들어진 키를 복사해 설정 화면에 붙여넣습니다. 키는 한 번만 보이니 바로 복사하세요.",
  ],
  anthropic: [
    "Anthropic(Claude) 계정으로 가입·로그인합니다. (console.anthropic.com)",
    "왼쪽 아래 Settings → API Keys 메뉴를 엽니다. (바로가기 링크 버튼을 눌러도 돼요)",
    "“Create Key”를 눌러 키를 만듭니다.",
    "만들어진 키를 복사해 설정 화면에 붙여넣습니다. 키는 한 번만 보이니 바로 복사하세요.",
  ],
  gemini: [
    "Google 계정으로 Google AI Studio에 로그인합니다. (aistudio.google.com)",
    "“Get API key” → “Create API key”를 눌러 키를 만듭니다.",
    "만들어진 키를 복사해 설정 화면에 붙여넣습니다.",
  ],
};

export interface AiSettings {
  provider: Provider;
  keys: Partial<Record<Provider, string>>;
}

const SETTINGS_KEY = "ai-settings";

export const isFileMode = () => typeof location !== "undefined" && !["http:","https:"].includes(location.protocol);
export const OFFLINE_AI_MESSAGE =
  "파일로 열면 AI 기능은 사용할 수 없어요. 카드·퀴즈·게임과 약술 연습은 그대로 이용할 수 있어요.";

export function getAiSettings(): AiSettings {
  if (isFileMode()) return { provider: "gemini", keys: {} };
  return readStored<AiSettings>(
    SETTINGS_KEY,
    { provider: "gemini", keys: {} },
    (v): v is AiSettings =>
      typeof v === "object" &&
      v !== null &&
      "provider" in v &&
      PROVIDERS.some(p => p.id === v.provider) &&
      "keys" in v &&
      typeof v.keys === "object" && v.keys !== null && !Array.isArray(v.keys) &&
      Object.values(v.keys).every(k => typeof k === "string"),
  );
}

export function saveAiSettings(next: AiSettings): void {
  if (!isFileMode()) writeStored(SETTINGS_KEY, next);
}

export function clearAiKey(provider: Provider): void {
  const s = getAiSettings();
  const keys = { ...s.keys };
  delete keys[provider];
  saveAiSettings({ ...s, keys });
}

export function getActiveKey(): { provider: ProviderInfo; key: string } | null {
  const s = getAiSettings();
  const key = (s.keys[s.provider] ?? "").trim();
  if (!key) return null;
  return { provider: PROVIDER_MAP[s.provider], key };
}

// 키가 없을 때 나는 에러. 화면에서는 이 메시지를 그대로 보여 준다.
export class AiKeyMissingError extends Error {
  constructor() {
    super(
      isFileMode() ? OFFLINE_AI_MESSAGE : "AI 기능을 쓰려면 설정에서 API 키를 등록하세요.",
    );
    this.name = "AiKeyMissingError";
  }
}

export type AiTask = "ping" | "decodeGen" | "breakdownGen" | "photo" | "essay" | "paperSolution";

export interface AiCallArgs {
  task: AiTask;
  system: string;
  prompt: string;
  image?: { dataBase64: string; mimeType: string };
}

// 오류 문구는 상태 코드만으로 정한다. 응답 본문과 네트워크 예외를 화면에 노출하지 않는다.
function classifyProxyError(status: number): Error {
  if (status === 404) return new Error("이 주소 또는 선택한 모델에서 AI를 사용할 수 없어요.");
  if (status === 401 || status === 403) return new Error("설정에서 API 키와 권한을 확인해 주세요.");
  if (status === 402 || status === 429) return new Error("계정의 사용 한도를 확인하거나 잠시 뒤 다시 시도해 주세요.");
  if (status === 400) return new Error("요청 내용과 AI 설정을 다시 확인해 주세요.");
  if (status === 413) return new Error("글이나 사진의 크기를 줄여 주세요.");
  return new Error("AI 응답을 받지 못했어요. 잠시 뒤 다시 시도해 주세요.");
}

export async function callAi(args: AiCallArgs): Promise<unknown> {
  if (isFileMode()) throw new Error(OFFLINE_AI_MESSAGE);
  const active = getActiveKey();
  if (!active) throw new AiKeyMissingError();
  let res: Response;
  try {
    res = await fetch("/api/ai", {
      method: "POST",
      mode: "same-origin",
      redirect: "error",
      cache: "no-store",
      headers: {
        "content-type": "application/json",
        "x-ai-provider": active.provider.id,
        "x-ai-key": active.key,
        "x-ai-model": active.provider.model,
      },
      body: JSON.stringify({
        task: args.task,
        system: args.system,
        prompt: args.prompt,
        image: args.image,
      }),
    });
  } catch {
    throw new Error(
      "네트워크에 연결되지 않았어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
    );
  }
  if (!res.ok) throw classifyProxyError(res.status);
  try {
    const { result } = await res.json() as { result?: unknown };
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error();
    const encoded = JSON.stringify(result);
    if (encoded.includes(JSON.stringify(active.key).slice(1, -1)) || encoded.includes(encodeURIComponent(active.key))) {
      throw new Error();
    }
    return result;
  } catch {
    throw new Error("AI 응답을 읽지 못했어요. 다시 눌러 주세요.");
  }
}

// 연결 테스트 — 짧은 요청 한 번으로 키가 동작하는지 확인한다.
export async function testConnection(): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    const result = await callAi({
      task: "ping",
      system: "반드시 JSON으로만 답하세요.",
      prompt: "이 테스트 요청에 {\"ok\": true}라고만 답하세요.",
    });
    const ok =
      typeof result === "object" &&
      result !== null &&
      (result as { ok?: unknown }).ok === true;
    if (ok) {
      const s = getAiSettings();
      return {
        ok: true,
        message: `${PROVIDER_MAP[s.provider].name} 연결이 잘 돼요. AI 기능을 바로 쓸 수 있습니다.`,
      };
    }
    return {
      ok: false,
      message: "연결은 됐지만 응답이 이상해요. 잠시 뒤 다시 눌러 주세요.",
    };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "연결 테스트에 실패했어요.",
    };
  }
}
