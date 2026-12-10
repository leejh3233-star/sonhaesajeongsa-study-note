// ⚙️ 설정 화면 — AI API 키(BYOK) 등록·연결 테스트·비용 안내.
//
// - 키는 이 브라우저(localStorage)에만 저장되고, 서버에는 남지 않는다.
// - provider 3곳(OpenAI·Anthropic·Google Gemini) 중 하나를 골라 키를 넣는다.
// - 키 발급 링크는 2026-12-11에 실제 페이지가 열리는지 직접 확인한 주소다.
// - ChatGPT Plus·Claude Pro 같은 구독형 AI는 API를 제공하지 않아 연결할 수
//   없고, API는 별도 종량제 과금이다. Gemini는 무료 사용량이 있다.
import { useState } from "react";
import {
  COST_GUIDE,
  KEY_STEPS,
  PROVIDERS,
  clearAiKey,
  getAiSettings,
  saveAiSettings,
  testConnection,
  type Provider,
} from "../lib/ai";

export function SettingsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [settings, setSettings] = useState(getAiSettings);
  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!open) return null;

  const provider = PROVIDERS.find((p) => p.id === settings.provider)!;
  const hasKey = Boolean((settings.keys[settings.provider] ?? "").trim());

  const pickProvider = (id: Provider) => {
    setSettings({ ...settings, provider: id });
    setKeyInput("");
    setSaved(false);
    setTestResult(null);
  };

  const saveKey = () => {
    const key = keyInput.trim();
    if (!key) return;
    saveAiSettings({
      ...settings,
      keys: { ...settings.keys, [settings.provider]: key },
    });
    setSettings((s) => ({
      ...s,
      keys: { ...s.keys, [s.provider]: key },
    }));
    setKeyInput("");
    setSaved(true);
    setTestResult(null);
  };

  const deleteKey = () => {
    clearAiKey(settings.provider);
    setSettings((s) => {
      const keys = { ...s.keys };
      delete keys[s.provider];
      return { ...s, keys };
    });
    setSaved(false);
    setTestResult(null);
  };

  const runTest = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testConnection();
    setTestResult(result);
    setTesting(false);
  };

  return (
    <div
      role="dialog"
      aria-label="AI 설정"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
    >
      <div
        className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-[var(--surface)] p-5 text-[var(--text)] shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black">⚙️ AI 설정</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[var(--surface2)] px-3 py-1 text-sm font-bold"
          >
            닫기 ✕
          </button>
        </div>

        {/* 키 저장 안내 — 눈에 띄게 */}
        <p className="rounded-[var(--radius)] bg-[#e7f5ff] px-4 py-3 text-sm font-bold text-[#0b5394]">
          🔒 API 키는 이 브라우저에만 저장돼요. 서버에는 남지 않고, 이 앱
          말고 다른 곳으로 보내지지 않아요. 키를 지우면 이 브라우저에서도
          사라집니다.
        </p>

        <h3 className="mt-5 text-base font-black">1. 쓸 AI 고르기</h3>
        <div className="mt-2 grid gap-2">
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => pickProvider(p.id)}
              className={`rounded-[var(--radius)] border-2 px-4 py-3 text-left ${
                settings.provider === p.id
                  ? "border-[var(--accent)] bg-[var(--surface2)]"
                  : "border-[var(--surface2)] bg-[var(--surface)]"
              }`}
            >
              <span className="block font-black">
                {settings.provider === p.id ? "● " : "○ "}
                {p.name} · {p.modelLabel}
              </span>
              <span className="mt-1 block text-sm text-[var(--dim)]">
                {p.id === "gemini"
                  ? "무료 키로 시작할 수 있어요. 공부용으로는 무료 한도 안에서 되는 경우가 많습니다."
                  : p.id === "openai"
                    ? "가장 저렴하게 쓸 수 있는 방법 중 하나예요."
                    : "첨삭이 꼼꼼한 대신 1회당 비용이 가장 커요."}
              </span>
            </button>
          ))}
        </div>

        <h3 className="mt-5 text-base font-black">2. API 키 받기</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          아래 순서대로 하면 돼요. 링크를 누르면 키 만드는 페이지가 새 창으로
          열립니다.
        </p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {KEY_STEPS[settings.provider].map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <a
          href={provider.keyUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-black text-[var(--on-accent)]"
        >
          🔑 {provider.name} 키 만드는 페이지 열기
        </a>
        <p className="mt-1 text-xs text-[var(--dim)]">
          {provider.keyUrlLabel}
        </p>

        <h3 className="mt-5 text-base font-black">3. 키 붙여넣기</h3>
        <div className="mt-2 flex gap-2">
          <input
            type={showKey ? "text" : "password"}
            value={keyInput}
            onChange={(e) => {
              setKeyInput(e.target.value);
              setSaved(false);
            }}
            placeholder={
              hasKey
                ? "저장된 키가 있어요. 바꾸려면 새 키를 붙여넣으세요."
                : `${provider.name} API 키를 붙여넣으세요. (sk- 또는 AIza로 시작)`
            }
            autoComplete="off"
            className="min-w-0 flex-1 rounded-[var(--radius)] border border-[var(--surface2)] bg-[var(--surface2)] px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="shrink-0 rounded-full bg-[var(--surface2)] px-3 py-2 text-sm font-bold"
          >
            {showKey ? "숨기기" : "보기"}
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={saveKey}
            disabled={!keyInput.trim()}
            className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-black text-[var(--on-accent)] disabled:opacity-40"
          >
            키 저장하기
          </button>
          {hasKey && (
            <button
              type="button"
              onClick={deleteKey}
              className="rounded-full bg-[var(--surface2)] px-5 py-2 text-sm font-bold"
            >
              저장된 키 지우기
            </button>
          )}
          <button
            type="button"
            onClick={runTest}
            disabled={!hasKey || testing}
            className="rounded-full bg-[#0b7285] px-5 py-2 text-sm font-black text-white disabled:opacity-40"
          >
            {testing ? "연결 확인 중…" : "🔌 연결 테스트"}
          </button>
        </div>
        {saved && (
          <p className="mt-2 text-sm font-bold text-[#0b7285]">
            키를 저장했어요. 연결 테스트를 눌러 바로 확인해 보세요.
          </p>
        )}
        {testResult && (
          <p
            className={`mt-2 rounded-[var(--radius)] px-3 py-2 text-sm font-bold ${
              testResult.ok
                ? "bg-[#e6f4ea] text-[#137333]"
                : "bg-[#fce8e6] text-[#a50e0e]"
            }`}
          >
            {testResult.ok ? "✅ " : "❌ "}
            {testResult.message}
            {!testResult.ok && (
              <span className="mt-1 block font-normal">
                자주 있는 원인: 키가 틀림 · 잔액이나 한도가 부족함 · 네트워크
                문제. 키를 다시 복사해 붙여넣고, 그래도 안 되면 provider
                요금·한도 페이지를 확인해 주세요.
              </span>
            )}
          </p>
        )}
        {!hasKey && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            키가 없으면 문장 풀기·사진 풀이·기출 분해·약술 첨삭은 쓸 수 없고,
            “설정에서 API 키를 등록하세요”라는 안내만 뜹니다. 카드·퀴즈·게임·
            필수 암기는 키 없이도 그대로 쓸 수 있어요.
          </p>
        )}

        <h3 className="mt-6 text-base font-black">알아두면 좋아요</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>
            ChatGPT Plus·Claude Pro 같은 구독형 AI는 API를 제공하지 않아
            연결할 수 없어요. API는 구독과 별도로 종량제 과금입니다.
          </li>
          <li>
            Google Gemini API는 무료 사용량이 있어 공부용으로는 무료로 쓸 수
            있는 경우가 많아요. 무료 한도는 Google이 정하는 것이고 바뀔 수
            있어요. (2026-12 기준, Google 정책에 따라 달라질 수 있음)
          </li>
          <li>
            비용은 provider와 모델, 글 길이에 따라 달라져요. 정확한 단가는 각
            provider 요금 페이지에서 확인하세요. (
            <a
              href={provider.pricingUrl}
              target="_blank"
              rel="noreferrer"
              className="font-bold underline"
            >
              {provider.name} 요금 보기
            </a>
            )
          </li>
        </ul>

        <h3 className="mt-5 text-base font-black">기능별 예상 비용</h3>
        <p className="mt-1 text-xs text-[var(--dim)]">
          2026-12에 확인한 공식 단가로 계산한 추정치예요. 글 길이에 따라
          달라질 수 있어요.
        </p>
        <table className="mt-2 w-full text-sm">
          <tbody>
            {COST_GUIDE.map((row) => (
              <tr key={row.feature} className="border-b border-[var(--surface2)]">
                <td className="py-2 pr-2 font-bold">{row.feature}</td>
                <td className="py-2 pr-2 whitespace-nowrap font-black">
                  {row.cost}
                </td>
                <td className="py-2 text-[var(--dim)]">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-[var(--dim)]">
          다른 provider 키 발급 페이지:{" "}
          {PROVIDERS.filter((p) => p.id !== settings.provider).map((p, i) => (
            <span key={p.id}>
              {i > 0 ? " · " : ""}
              <a
                href={p.keyUrl}
                target="_blank"
                rel="noreferrer"
                className="font-bold underline"
              >
                {p.name}
              </a>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
