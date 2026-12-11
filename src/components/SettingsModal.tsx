import { useState } from "react";
import {
  KEY_STEPS,
  OFFLINE_AI_MESSAGE,
  PROVIDERS,
  PROVIDER_MAP,
  clearAiKey,
  getAiSettings,
  isFileMode,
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
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-label="AI 설정"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
      onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}
    >
      <div
        className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-[var(--surface)] p-5 text-[var(--text)] shadow-xl sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-black">⚙️ AI 설정</h2>
          <button
            autoFocus
            type="button"
            onClick={onClose}
            className="rounded-full bg-[var(--surface2)] px-3 py-1 text-sm font-bold"
          >
            닫기 ✕
          </button>
        </div>
        {isFileMode() ? (
          <p className="text-sm leading-relaxed">{OFFLINE_AI_MESSAGE}</p>
        ) : (
          <OnlineSettings />
        )}
      </div>
    </div>
  );
}

// 대화창을 닫으면 저장하지 않은 입력값과 표시 여부도 함께 지운다.
function OnlineSettings() {
  const [settings, setSettings] = useState(getAiSettings);
  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [notice, setNotice] = useState("");
  const provider = PROVIDER_MAP[settings.provider];
  const hasKey = Boolean(settings.keys[settings.provider]?.trim());

  const resetInput = () => {
    setKeyInput("");
    setShowKey(false);
    setNotice("");
  };

  const pickProvider = (id: Provider) => {
    if (id === settings.provider) return;
    resetInput();
    saveAiSettings({ ...getAiSettings(), provider: id });
    const updated = getAiSettings();
    setSettings(updated);
    if (updated.provider !== id) setNotice("저장 공간이 부족하거나 차단되어 설정을 바꾸지 못했어요.");
  };

  const saveKey = () => {
    const key = keyInput.trim();
    if (!key) return;
    const { provider: id } = settings;
    saveAiSettings({ provider: id, keys: { ...getAiSettings().keys, [id]: key } });
    const updated = getAiSettings();
    setSettings(updated);
    resetInput();
    setNotice(updated.provider === id && updated.keys[id] === key
      ? "키를 저장했어요. 연결 테스트로 확인할 수 있어요."
      : "키를 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.");
  };

  const deleteKey = () => {
    clearAiKey(settings.provider);
    const updated = getAiSettings();
    setSettings(updated);
    resetInput();
    setNotice(updated.keys[settings.provider] ? "키를 지우지 못했어요." : "저장된 키를 지웠어요.");
  };

  const runTest = async () => {
    const latest = getAiSettings();
    if (latest.provider !== settings.provider || latest.keys[settings.provider] !== settings.keys[settings.provider]) {
      setSettings(latest);
      setNotice("저장된 설정이 바뀌었어요. 선택한 AI를 다시 확인해 주세요.");
      return;
    }
    setTesting(true);
    setNotice("");
    try {
      const result = await testConnection();
      setNotice(result.message);
    } finally {
      setTesting(false);
    }
  };

  return (
    <>
      <p className="rounded-[var(--radius)] bg-[var(--surface2)] px-4 py-3 text-sm leading-relaxed">
        저장한 API 키는 이 브라우저에 남아요. 연결 테스트와 AI 기능을 쓸 때 키와 요청 내용이
        앱 서버를 거쳐 선택한 AI 회사로 전송돼요. 글·답안·사진에서 개인정보를 먼저 지워 주세요.
      </p>
      <fieldset className="mt-4" disabled={testing}>
        <legend className="font-black">사용할 AI</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.provider === p.id}
              onClick={() => pickProvider(p.id)}
              className={`rounded-[var(--radius)] border-2 px-3 py-2 text-left ${
                settings.provider === p.id
                  ? "border-[var(--accent)] bg-[var(--surface2)]"
                  : "border-[var(--surface2)] bg-[var(--surface)]"
              }`}
            >
              <span className="font-black">{settings.provider === p.id ? "● " : "○ "}{p.name}</span>
              <span className="ml-2 text-sm text-[var(--dim)] sm:ml-0 sm:block">{p.modelLabel}</span>
            </button>
          ))}
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-bold">{provider.name} API 키 받는 방법</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {KEY_STEPS[settings.provider].map((step, i) => <li key={i}>{step}</li>)}
          </ol>
          <a href={provider.keyUrl} target="_blank" rel="noreferrer"
            className="mt-2 inline-block break-all font-bold underline">
            {provider.keyUrlLabel} ↗
          </a>
        </details>
        <label htmlFor="ai-key" className="mt-4 block font-black">
          {provider.name} API 키 {hasKey && "· 저장됨"}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="ai-key"
            type={showKey ? "text" : "password"}
            value={keyInput}
            onChange={(event) => { setKeyInput(event.target.value); setNotice(""); }}
            placeholder={hasKey ? "바꾸려면 새 키를 붙여넣으세요." : "API 키를 붙여넣으세요."}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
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
          <button type="button" onClick={saveKey} disabled={!keyInput.trim()}
            className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-black text-[var(--on-accent)] disabled:opacity-40">
            키 저장하기
          </button>
          {hasKey && (
            <button type="button" onClick={deleteKey}
              className="rounded-full bg-[var(--surface2)] px-5 py-2 text-sm font-bold">
              저장된 키 지우기
            </button>
          )}
          <button type="button" onClick={runTest} disabled={!hasKey || Boolean(keyInput.trim()) || testing}
            className="rounded-full bg-[#0b7285] px-5 py-2 text-sm font-black text-white disabled:opacity-40">
            {testing ? "연결 확인 중…" : "🔌 연결 테스트"}
          </button>
        </div>
      </fieldset>
      <p role="status" className="mt-2 text-sm font-bold">{notice}</p>
      <a href={provider.pricingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-bold underline">
        {provider.name} 공식 요금 안내 ↗
      </a>
    </>
  );
}
