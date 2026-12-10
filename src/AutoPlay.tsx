import { useEffect, useRef, useState } from "react";

// 자동 암기 재생 — 앞면(용어·질문)을 보여 주고, 시간이 지나면 뒤집어
// 뜻(답)을 보여 주고, 다시 시간이 지나면 다음 카드로 넘어간다.
// 영어 단어 외울 때처럼 손대지 않고 눈으로 따라가며 외우는 방식이다.

export type AutoSpeed = "fast" | "normal" | "slow";
export type AutoPhase = "front" | "back";

export const AUTO_SPEEDS: {
  id: AutoSpeed;
  label: string;
  frontMs: number;
  backMs: number;
}[] = [
  { id: "fast", label: "빠르게", frontMs: 2000, backMs: 3000 },
  { id: "normal", label: "보통", frontMs: 3200, backMs: 4800 },
  { id: "slow", label: "천천히", frontMs: 5000, backMs: 7500 },
];

const speedOf = (id: AutoSpeed) =>
  AUTO_SPEEDS.find((s) => s.id === id) ?? {
    id: "normal" as AutoSpeed,
    label: "보통",
    frontMs: 3200,
    backMs: 4800,
  };

/**
 * 자동 넘김 타이머. enabled가 꺼지면(일시정지·다른 탭) 남은 시간을
 * 그대로 멈춰 두고, 다시 켜지면 이어서 센다. 앱이 백그라운드로 가면
 * 그동안은 세지 않는다.
 */
export function useAutoTimer({
  enabled,
  phase,
  speed,
  cycleKey,
  onAdvance,
}: {
  enabled: boolean;
  phase: AutoPhase;
  speed: AutoSpeed;
  cycleKey: string;
  onAdvance: () => void;
}): { remainingMs: number; totalMs: number } {
  const totalMs =
    phase === "front" ? speedOf(speed).frontMs : speedOf(speed).backMs;
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const remainingRef = useRef(totalMs);
  const advanceRef = useRef(onAdvance);
  advanceRef.current = onAdvance;

  // 카드·면·속도가 바뀌면 그 면의 시간을 처음부터 센다.
  useEffect(() => {
    remainingRef.current = totalMs;
    setRemainingMs(totalMs);
  }, [cycleKey, phase, totalMs]);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => {
      // 한 번 울릴 때마다 0.1초씩 센다. 앱이 백그라운드로 가면 타이머
      // 자체가 느려져서, 그동안은 카드가 건너뛰어지지 않고 사실상 멈춘다.
      remainingRef.current -= 100;
      if (remainingRef.current <= 0) {
        window.clearInterval(id);
        setRemainingMs(0);
        advanceRef.current();
      } else {
        setRemainingMs(remainingRef.current);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [enabled, cycleKey, phase, totalMs]);

  return { remainingMs, totalMs };
}

export function AutoControls({
  playing,
  onTogglePlay,
  speed,
  onSpeed,
  repeat,
  onRepeat,
  phase,
  remainingMs,
  totalMs,
  round,
}: {
  playing: boolean;
  onTogglePlay: () => void;
  speed: AutoSpeed;
  onSpeed: (s: AutoSpeed) => void;
  repeat: boolean;
  onRepeat: (r: boolean) => void;
  phase: AutoPhase;
  remainingMs: number;
  totalMs: number;
  round: number;
}) {
  const pct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;
  return (
    <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? "자동 재생 일시정지" : "자동 재생 시작"}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-2xl font-black text-[var(--on-accent)] shadow-sm"
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-black">
            {playing
              ? phase === "front"
                ? "앞면 · 뜻을 떠올려 보세요"
                : "뒷면 · 뜻을 확인하세요"
              : "멈춰 있어요"}
            {round > 1 && (
              <span className="ml-2 text-sm font-bold text-[var(--accent)]">
                {round}바퀴째
              </span>
            )}
          </p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            {playing
              ? phase === "front"
                ? "잠시 뒤 자동으로 뒤집혀요"
                : "잠시 뒤 다음 카드로 넘어가요"
              : "재생을 누르면 자동으로 넘어가요"}
          </p>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]"
            aria-hidden
          >
            <div
              className="h-full rounded-full bg-[var(--amber)]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-black text-[var(--dim)]">속도</span>
        {AUTO_SPEEDS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={speed === s.id}
            onClick={() => onSpeed(s.id)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${
              speed === s.id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface2)] text-[var(--dim)]"
            }`}
          >
            {s.label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={repeat}
          onClick={() => onRepeat(!repeat)}
          className={`ml-auto rounded-full px-3.5 py-1.5 text-sm font-bold ${
            repeat
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "bg-[var(--surface2)] text-[var(--dim)]"
          }`}
        >
          계속 반복 {repeat ? "켜짐" : "꺼짐"}
        </button>
      </div>
    </div>
  );
}
