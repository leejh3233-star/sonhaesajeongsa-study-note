import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

// 쉬운 말 분석(기출 분해·문장 풀기·사진 풀기)을 탭 화면과 분리해 돌리는
// 백그라운드 작업 관리자. 탭을 바꿔도 작업은 계속되고, 여러 개를 걸어 두면
// 두 개씩 동시에 분석한다. 끝나면 화면 아래 알림으로 알려 준다.

export type StudyTab =
  | "learn" | "write" | "outline" | "today" | "more" | "duel"
  | "game"
  | "second"
  | "exam"
  | "decode"
  | "must"
  | "card"
  | "quiz"
  | "list"
  | "add";
export type JobKind = "breakdown" | "decode" | "photo" | "essay";

export interface JobInfo {
  id: number;
  kind: JobKind;
  label: string;
  status: "queued" | "running" | "done" | "error";
  tab: StudyTab;
  questionId?: string;
  passageId?: number;
}

export interface FocusRequest {
  tab: StudyTab;
  questionId?: string;
  passageId?: number;
  nonce: number;
}

interface JobMeta {
  kind: JobKind;
  label: string;
  tab: StudyTab;
  questionId?: string;
}

interface JobsContextValue {
  jobs: JobInfo[];
  start: <T>(
    meta: JobMeta & {
      targetFromResult?: (result: T) => {
        questionId?: string;
        passageId?: number;
      };
    },
    task: () => Promise<T>,
  ) => Promise<T>;
  dismiss: (id: number) => void;
  focus: FocusRequest | null;
  requestFocus: (
    tab: StudyTab,
    target?: { questionId?: string; passageId?: number },
  ) => void;
}

const JobsContext = createContext<JobsContextValue | null>(null);

const MAX_CONCURRENT = 2;

interface QueuedTask {
  id: number;
  run: () => Promise<unknown>;
  resolve: (value: never) => void;
  reject: (reason: unknown) => void;
  targetFromResult?: (result: never) => {
    questionId?: string;
    passageId?: number;
  };
}

export function JobsProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<JobInfo[]>([]);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const nextId = useRef(1);
  const queue = useRef<QueuedTask[]>([]);
  const running = useRef(0);

  const patchJob = useCallback((id: number, patch: Partial<JobInfo>) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    );
  }, []);

  const pump = useCallback(() => {
    while (running.current < MAX_CONCURRENT && queue.current.length > 0) {
      const item = queue.current.shift();
      if (!item) break;
      running.current += 1;
      patchJob(item.id, { status: "running" });
      item
        .run()
        .then((result) => {
          const target = item.targetFromResult?.(result as never);
          patchJob(item.id, { status: "done", ...target });
          item.resolve(result as never);
        })
        .catch((error: unknown) => {
          patchJob(item.id, { status: "error" });
          item.reject(error);
        })
        .finally(() => {
          running.current -= 1;
          pump();
        });
    }
  }, [patchJob]);

  const start = useCallback<JobsContextValue["start"]>(
    (meta, task) => {
      const id = nextId.current++;
      setJobs((prev) => {
        const active = prev.filter(
          (j) => j.status === "queued" || j.status === "running",
        );
        const finished = prev
          .filter((j) => j.status === "done" || j.status === "error")
          .slice(-3);
        return [
          ...finished,
          ...active,
          {
            id,
            kind: meta.kind,
            label: meta.label,
            status: "queued" as const,
            tab: meta.tab,
            questionId: meta.questionId,
          },
        ];
      });
      return new Promise((resolve, reject) => {
        queue.current.push({
          id,
          run: task as () => Promise<unknown>,
          resolve: resolve as (value: never) => void,
          reject,
          targetFromResult: meta.targetFromResult as
            | QueuedTask["targetFromResult"]
            | undefined,
        });
        pump();
      });
    },
    [pump],
  );

  const dismiss = useCallback((id: number) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }, []);

  const requestFocus = useCallback<JobsContextValue["requestFocus"]>(
    (tab, target) => {
      setFocus({ tab, ...target, nonce: Date.now() + Math.random() });
    },
    [],
  );

  return (
    <JobsContext.Provider
      value={{ jobs, start, dismiss, focus, requestFocus }}
    >
      {children}
    </JobsContext.Provider>
  );
}

export function useJobs(): JobsContextValue {
  const ctx = useContext(JobsContext);
  if (!ctx) throw new Error("useJobs는 JobsProvider 안에서만 쓸 수 있어요.");
  return ctx;
}

// 화면 아래에 떠 있는 분석 상태 알림. 분석 중에도 다른 탭에서 공부할 수 있고,
// 끝나면 눌러서 결과로 바로 이동한다.
export function JobPill({
  onOpen,
}: {
  onOpen: (job: JobInfo) => void;
}) {
  const { jobs, dismiss } = useJobs();
  const active = jobs.filter(
    (j) => j.status === "queued" || j.status === "running",
  );
  const finished = jobs.filter(
    (j) => j.status === "done" || j.status === "error",
  );
  const latestFinished = finished[finished.length - 1];

  if (active.length === 0 && !latestFinished) return null;

  return (
    <div className="bottom-safe-offset-20 pointer-events-none fixed inset-x-0 z-40 flex flex-col items-center gap-2 px-4">
      {latestFinished && (
        <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full bg-[var(--text)] py-2 pl-4 pr-2 text-[var(--bg)] shadow-lg">
          <button
            type="button"
            onClick={() => {
              onOpen(latestFinished);
              dismiss(latestFinished.id);
            }}
            className="min-w-0 text-left text-sm font-black"
          >
            <span className="block truncate">
              {latestFinished.status === "done"
                ? `분석이 끝났어요 · ${latestFinished.label}`
                : `분석에 실패했어요 · ${latestFinished.label}`}
            </span>
            <span className="block text-xs font-bold opacity-75">
              {latestFinished.status === "done"
                ? "눌러서 결과 보기"
                : "눌러서 다시 시도하기"}
            </span>
          </button>
          <button
            type="button"
            aria-label="분석 알림 닫기"
            onClick={() => dismiss(latestFinished.id)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 font-black"
          >
            ×
          </button>
        </div>
      )}
      {active.length > 0 && (
        <div
          role="status"
          className="pointer-events-auto flex max-w-full items-center gap-2.5 rounded-full bg-[var(--accent)] py-2.5 pl-4 pr-5 text-[var(--on-accent)] shadow-lg"
        >
          <span
            aria-hidden
            className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-current"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-black">
              쉬운 말로 분석 중 {active.length}개
              {active[0] ? ` · ${active[0].label}` : ""}
              {active.length > 1 ? " 외" : ""}
            </span>
            <span className="block text-xs font-bold opacity-80">
              다른 탭에서 공부해도 분석은 계속돼요
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
