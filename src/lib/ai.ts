// BYOK(Bring Your Own Key) AI 연결 — 사용자가 직접 자기 API 키를 등록해
// 쓰는 방식이다.
//
// - 키는 브라우저 localStorage에만 저장하고, 서버에는 저장하지 않는다.
// - 요청 때마다 서버리스 프록시(/api/ai)가 헤더로 받은 키를 해당 provider로
//   그대로 전달만 한다. 프록시는 키를 저장하거나 로그에 남기지 않는다.
// - 키가 없으면 AI 기능(문장 풀기, 사진 풀이, 기출 분해, 약술 첨삭)은
//   "설정에서 API 키를 등록하세요"라는 안내만 띄우고 앱은 계속 동작한다.
// - ChatGPT Plus·Claude Pro 같은 구독형 AI는 API를 제공하지 않아 연결할 수
//   없고, API는 별도 종량제 과금이다. Google Gemini API는 무료 사용량이 있다.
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
  freeNote?: string;
}

// 키 발급 링크는 2026-12-11에 실제 페이지가 열리는지 직접 확인했다.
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
    freeNote:
      "Google AI Studio에서 무료 키를 만들 수 있어요. 공부용 사용량으로는 무료 한도 안에서 되는 경우가 많습니다. 무료 한도는 Google이 정하는 것이고 바뀔 수 있어요. (2026-12 기준, Google 정책에 따라 달라질 수 있음)",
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
    "만들어진 키를 복사해 아래 설정 화면에 붙여넣습니다. 키는 한 번만 보이니 바로 복사하세요.",
  ],
  anthropic: [
    "Anthropic(Claude) 계정으로 가입·로그인합니다. (console.anthropic.com)",
    "왼쪽 아래 Settings → API Keys 메뉴를 엽니다. (바로가기 링크 버튼을 눌러도 돼요)",
    "“Create Key”를 눌러 키를 만듭니다.",
    "만들어진 키를 복사해 아래 설정 화면에 붙여넣습니다. 키는 한 번만 보이니 바로 복사하세요.",
  ],
  gemini: [
    "Google 계정으로 Google AI Studio에 로그인합니다. (aistudio.google.com)",
    "“Get API key” → “Create API key”를 눌러 무료 키를 만듭니다.",
    "만들어진 키를 복사해 아래 설정 화면에 붙여넣습니다.",
    "Gemini는 무료 사용량이 있어 공부용으로는 무료 한도 안에서 되는 경우가 많습니다. (2026-12 기준, Google 정책에 따라 달라질 수 있음)",
  ],
};

export interface AiSettings {
  provider: Provider;
  keys: Partial<Record<Provider, string>>;
}

const SETTINGS_KEY = "ai-settings";

export function getAiSettings(): AiSettings {
  return readStored<AiSettings>(
    SETTINGS_KEY,
    { provider: "gemini", keys: {} },
    (v): v is AiSettings =>
      typeof v === "object" &&
      v !== null &&
      "provider" in v &&
      "keys" in v &&
      typeof (v as AiSettings).keys === "object",
  );
}

export function saveAiSettings(next: AiSettings): void {
  writeStored(SETTINGS_KEY, next);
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
      "설정에서 API 키를 등록하세요. 오른쪽 위 ⚙️ 설정에서 OpenAI·Anthropic·Google Gemini 중 하나를 골라 키를 붙여넣으면 됩니다.",
    );
    this.name = "AiKeyMissingError";
  }
}

export type AiTask = "ping" | "decodeGen" | "breakdownGen" | "photo" | "essay";

export interface AiCallArgs {
  task: AiTask;
  system: string;
  prompt: string;
  image?: { dataBase64: string; mimeType: string };
}

// 프록시 응답이 아닐 때(로컬 미리보기 등)도 쉬운 말로 알려 준다.
function classifyProxyError(status: number, detail: string): Error {
  if (status === 404) {
    return new Error(
      "이 주소에서는 AI 연결이 아직 준비되지 않았어요. Vercel에 배포한 뒤 이용해 주세요.",
    );
  }
  if (status === 401 || status === 403) {
    return new Error(
      "API 키가 틀렸거나 권한이 없어요. 설정에서 키를 다시 확인해 붙여넣어 주세요.",
    );
  }
  if (status === 402 || status === 429) {
    return new Error(
      "잔액이 부족하거나 사용 한도를 넘었어요. provider 요금·한도 페이지를 확인해 주세요.",
    );
  }
  if (status === 400) {
    return new Error(`요청이 잘못됐어요. ${detail}`);
  }
  if (status >= 500) {
    return new Error(
      "AI 서버가 잠시 응답하지 않아요. 잠시 뒤 다시 눌러 주세요.",
    );
  }
  return new Error(detail || "AI 응답을 받지 못했어요. 다시 눌러 주세요.");
}

export async function callAi(args: AiCallArgs): Promise<unknown> {
  const active = getActiveKey();
  if (!active) throw new AiKeyMissingError();
  let res: Response;
  try {
    res = await fetch("/api/ai", {
      method: "POST",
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
  let data: { result?: unknown; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    throw new Error("AI 응답을 읽지 못했어요. 다시 눌러 주세요.");
  }
  if (!res.ok) {
    throw classifyProxyError(res.status, data.error ?? "");
  }
  return data.result;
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

// ── 예상 비용 안내 (2026-12 확인 단가 기준 추정치) ──────────────────
// 토큰 단가를 그대로 적지 않고, 실제 감각으로 "1회당 몇 원"으로 적는다.
// 단가 출처: OpenAI·Anthropic·Google 공식 요금 페이지 (2026-12 확인).
// GPT-4o mini 입력 $0.15/출력 $0.60, Gemini 2.5 Flash 입력 $0.30/출력 $2.50,
// Claude Sonnet 4 입력 $3/출력 $15 (100만 토큰당). 1달러 ≈ 1,400원 가정.
// 글 길이에 따라 달라지니 범위로 적는다. 정확한 단가는 각 provider 요금
// 페이지를 확인하세요.
export interface CostRow {
  feature: string;
  cost: string;
  note: string;
}
export const COST_GUIDE: CostRow[] = [
  {
    feature: "문장 풀기 1회",
    cost: "약 2~10원",
    note: "Claude Sonnet은 약 40~50원",
  },
  {
    feature: "사진 풀이 1회",
    cost: "약 2~10원",
    note: "Claude Sonnet은 약 40~50원",
  },
  {
    feature: "기출 분해 1문제",
    cost: "약 2~10원",
    note: "Claude Sonnet은 약 40~50원",
  },
  {
    feature: "약술 첨삭 1회",
    cost: "약 3~10원",
    note: "Claude Sonnet은 약 60~70원",
  },
  {
    feature: "게임·퀴즈·카드 암기",
    cost: "0원",
    note: "AI를 쓰지 않아요",
  },
];
