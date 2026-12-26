import {DeviceSync} from "./components/DeviceSync"
import {StudyTime} from "./components/StudyTime"
import {ReadingControls} from "./components/ReadingControls"
import {choices as SUBJECTS,TRACK,eligible,tracks,chooseCourse,courseName} from "./course"
import {WritingLab} from "./WritingLab"
import {Practical} from "./Practical"
import {PaperLab} from "./PaperLab"
import {OutlineGame} from "./OutlineGame"
import {Today,More} from "./Today"
import {Challenge} from "./Challenge"
import {quizMeaning,distractorsFor,repairOptions} from "./lib/wordSteps"
import {WordContrast} from "./learn/TermBridge"
import {revealReview} from "./learn/FactBridge"
import {PlainMeaning} from "./components/PlainMeaning"
import {indexText,normalizeWord,byId} from "./lib/plain"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FIELDS } from "./fields";
import { api, type ApiResponse } from "./api";
import { SettingsModal } from "./components/SettingsModal";
import { Decode } from "./Decode";
import { Exam } from "./Exam";
import { MustKnow } from "./MustKnow";
import { BlankQuiz } from "./BlankQuiz";
import { Game } from "./Game";
import { Second } from "./Second";
import {
  AutoControls,
  useAutoTimer,
  type AutoSpeed,
} from "./AutoPlay";
import {
  JobPill,
  JobsProvider,
  useJobs,
  type JobInfo,
  type StudyTab,
} from "./jobs";
import {
  isBoolean,
  isFiniteNumber,
  isNullableString,
  isNullableStringArray,
  isOneOf,
  isString,
  readStored,
  scrollPageToTop,
  usePersistentState,
  writeStored,
} from "./persist";


type Dashboard = ApiResponse<typeof api, "getDashboard">;
type Term = Dashboard["terms"][number];
type GroupStat = Dashboard["groupStats"][number];
type Category = Term["category"];
type Subject = Term["subject"];
type Status = Term["status"];
import {useSoundBoundary} from './learn/Voice'
import {ReaderContext,useJourney} from './learn/nav'
import {StudyBook} from './learn/StudyBook'
type Tab = StudyTab;

// 브라우저가 띄우는 앱 설치 안내 이벤트 (크롬·엣지 등)
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subjectColor = (s: Subject) =>
  SUBJECTS.find((x) => x.id === s)?.color ?? "#2f4bff";

// 다른 탭(현황·용어 목록)에서 카드 공부로 바로 보낼 때 쓰는 신호.
interface CardLaunch {
  nonce: number;
  subject: Subject | "all";
  group: string; // "all"이면 전체 항목
  randomCount: number; // 0이면 순서대로, 아니면 랜덤으로 그만큼만
  weakOnly: boolean;
}

const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: "contract", label: "계약의 기본", color: "#2f4bff" },
  { id: "people", label: "사람과 역할", color: "#7c3aed" },
  { id: "money", label: "돈 계산", color: "#e8590c" },
  { id: "accident", label: "사고와 보상", color: "#e03131" },
  { id: "ending", label: "계약의 상태", color: "#0b7285" },
  { id: "system", label: "종류와 제도", color: "#2b8a3e" },
];
const catLabel = (c: Category) =>
  CATEGORIES.find((x) => x.id === c)?.label ?? c;
const catColor = (c: Category) =>
  CATEGORIES.find((x) => x.id === c)?.color ?? "#2f4bff";

const STATUS_META: Record<Status, { label: string; color: string }> = {
  know: { label: "알아요", color: "var(--mint)" },
  learning: { label: "헷갈려요", color: "var(--amber)" },
  unknown: { label: "몰라요", color: "var(--coral)" },
  unstudied: { label: "아직 안 봄", color: "var(--dim)" },
};

const PAIRS: [string, string][] = [
  ["boheomgaaek", "boheomgeumaek"],
  ["cheongyak", "seungnak"],
  ["haeji", "haeje"],
  ["silhyo", "buhwal"],
  ["jeokgeuk", "sogeuk"],
  ["inboheom", "sonhaeboheom"],
  ["gwajinggeum", "gwataeryo"],
  ["sun-boheomryo", "buga-boheomryo"],
  ["chaegim-junbigeum", "jigeup-junbigeum"],
  ["yeok-seontaek", "dodeok-haei"],
  ["heoga", "inga"],
  ["biro-jaeboheom", "bibiro-jaeboheom"],
  ["liab-claimsmade", "liab-occurrence"],
  ["auto-jagi-sinche", "auto-jadongcha-sanghae"],
  ["third-jungbok-silson", "third-jeongae-jungbok"],
  ["med-mcbride", "med-ama"],
  ["auto-daein1", "auto-daein2"],
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}

// 새로고침 뒤 복원할 값 검증 (저장값이 깨져 있으면 기본값으로 돌아간다)
const isSubjectOrAll=(v:unknown):v is Subject|"all"=> v==="all"||typeof v==="string"&&eligible(v)
const isSubject=(v:unknown):v is Subject=>typeof v==="string"&&eligible(v)
const isStatusOrAll = isOneOf<Status | "all">(
  "know",
  "learning",
  "unknown",
  "unstudied",
  "all",
);
const isCategory = isOneOf<Category>(
  "contract",
  "people",
  "money",
  "accident",
  "ending",
  "system",
);
const isAutoSpeed = isOneOf<AutoSpeed>("fast", "normal", "slow");
const isScrollMap = (v: unknown): v is Record<string, number> =>
  typeof v === "object" &&
  v !== null &&
  Object.values(v).every(
    (y) => typeof y === "number" && Number.isFinite(y) && y >= 0,
  );

export function App() {
  return (
    <JobsProvider>
      <AppInner />
    </JobsProvider>
  );
}

function AppInner() {
  const queryClient = useQueryClient();
  const jobs = useJobs();
  // 새로고침해도 보던 탭이 그대로 열리도록 탭과 탭별 스크롤 위치를
  // 저장해 둔다. 각 탭 안의 위치(문제·카드·퀴즈 등)도 같은 방식으로
  // 각 화면에서 복원한다.
  const [tab, setTab] = usePersistentState<Tab>(
    "tab",
    "today",
    isOneOf<Tab>("learn","write","outline","today","more","duel","game", "second", "exam", "decode", "must", "card", "quiz", "list", "add"),
  );
  // 한 번 연 탭은 숨기기만 하고 살려 둔다. 분석 중이던 작업과 보던 위치,
  // 적어 둔 글이 다른 탭에 다녀와도 그대로 남아 있게 하기 위해서다.
  const [visited, setVisited] = useState<ReadonlySet<Tab>>(
    () => new Set<Tab>([tab]),
  );
  const [resetId,bumpReset]=useState(0)
  const [pageMove,nextMove]=useState(0)
  const [notice, setNotice] = useState("");
  const [cardLaunch, setCardLaunch] = useState<CardLaunch | null>(null);
  useEffect(()=>{
    const warn=()=>setNotice("AI 풀이 글이 학습 기록에 저장되지 않았어요. 파일명이나 민감 정보가 포함됐는지, 저장 공간이 남았는지 확인해 주세요.")
    window.addEventListener("study-ai-save-failed",warn)
    return ()=>window.removeEventListener("study-ai-save-failed",warn)
  },[])
  useEffect(()=>{const warn=()=>setNotice("이 기기에 저장할 공간이 부족해요. 브라우저의 저장 공간을 확인해 주세요.");window.addEventListener("study-storage-full",warn);return()=>window.removeEventListener("study-storage-full",warn)},[])
  const [syncOpen,setSyncOpen]=useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false);
  // 앱 설치(홈 화면 추가) — 크롬·엣지는 설치 안내 이벤트가 오고,
  // 아이폰 사파리는 공유 메뉴에서 직접 추가한다.
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const isIos = useMemo(
    () =>
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !(window as unknown as { MSStream?: unknown }).MSStream,
    [],
  );
  const isStandalone = useMemo(
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true,
    [],
  );
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setInstallEvent(null);
    } else {
      setInstallGuideOpen((v) => !v);
    }
  };

  const tabRef = useRef(tab);
  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);
  // 복원 중에는 스크롤 저장을 멈춘다. 내용이 아직 다 안 그려져 위치가
  // 잘린 값으로 덮어써지는 것을 막기 위해서다.
  const restoringRef = useRef(false);
  const [initialScrollY] = useState(
    () => readStored<Record<string, number>>("scroll", {}, isScrollMap)[tab] ?? 0,
  );
  const pendingScrollRef = useRef<{ tab: Tab; y: number; align?:()=>number|undefined } | null>({
    tab,
    y: initialScrollY,
  });

  // 실제 스크롤은 창이 아니라 앱 루트 요소에서 일어난다.
  const scrollEl = useCallback(
    () =>
      document.querySelector<HTMLElement>("[data-generated-space-root]"),
    [],
  );

  const saveScroll = useCallback(() => {
    if (restoringRef.current) return;
    const all = readStored<Record<string, number>>("scroll", {}, isScrollMap);
    all[tabRef.current] = scrollEl()?.scrollTop ?? window.scrollY;
    writeStored("scroll", all);
  }, [scrollEl]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        saveScroll();
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") saveScroll();
    };
    const el = scrollEl();
    el?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", saveScroll);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      el?.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", saveScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [saveScroll, scrollEl]);

  // 탭이 열리면 그 탭에서 보던 스크롤 위치로 되돌린다. 데이터가 늦게
  // 도착해 화면 높이가 자라는 동안에도 위치를 다시 맞춰 주고, 사용자가
  // 직접 스크롤하면 바로 멈춘다.
  useEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending || pending.tab !== tab) return;
    pendingScrollRef.current = null;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    restoringRef.current = true;
    const cancel = () => {
      cancelled = true;
      restoringRef.current = false;
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    for (const name of events) {
      window.addEventListener(name, cancel, { passive: true, once: true });
    }
    const tryRestore = () => {
      if (cancelled) return;
      const y=pending.align?.()??pending.y;
      scrollEl()?.scrollTo(0, y);
      window.scrollTo(0, y);
      attempts += 1;
      if (attempts >= 15) {
        restoringRef.current = false;
        for (const name of events) {
          window.removeEventListener(name, cancel);
        }
        return;
      }
      timer = setTimeout(tryRestore, 100);
    };
    const raf = requestAnimationFrame(tryRestore);
    return () => {
      cancelled = true;
      restoringRef.current = false;
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
      for (const name of events) {
        window.removeEventListener(name, cancel);
      }
    };
  }, [tab, scrollEl, pageMove]);

  const switchTab = (next: Tab, scroll: "restore" | "top" = "restore",y?:number,align?:()=>number|undefined) => {
    saveScroll();
    if(y!==undefined){
      pendingScrollRef.current={tab:next,y,align}
      nextMove(v=>v+1)
    }
    if (next === tab) {
      if (scroll === "top") {
        scrollEl()?.scrollTo(0, 0);
        window.scrollTo(0, 0);
      }
      return;
    }
    const all = readStored<Record<string, number>>("scroll", {}, isScrollMap);
    pendingScrollRef.current = {
      tab: next,
      y: y ?? (scroll === "top" ? 0 : (all[next] ?? 0)),
      align,
    };
    setTab(next);
    setVisited((prev) =>
      prev.has(next) ? prev : new Set<Tab>([...prev, next]),
    );
  };

  // 현황·목록에서 카드 공부로 바로 이동 (랜덤 공부, 항목별 공부)
  const launchCards = (launch: Omit<CardLaunch, "nonce">) => {
    setCardLaunch({ ...launch, nonce: Date.now() });
    switchTab("card", "top");
  };

  const openJob = (job: JobInfo) => {
    switchTab(job.tab, "top");
    jobs.requestFocus(job.tab, {
      questionId: job.questionId,
      passageId: job.passageId,
    });
  };

  const dash = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.getDashboard({}),
    staleTime: 30_000,
  });
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });

  const setStatus = useMutation({
    mutationFn: (args: { termKey: string; status: Status }) =>
      api.setStatus(args),
    onSuccess: invalidate,
    onError: () => setNotice("저장하지 못했어요. 다시 눌러 주세요."),
  });
  const recordQuiz = useMutation({
    mutationFn: (args: { termKey: string; correct: boolean }) =>
      api.recordQuiz(args),
    onSuccess: invalidate,
    onError: () => {},
  });
  const deleteTerm = useMutation({
    mutationFn: (id: number) => api.deleteTerm({ id }),
    onSuccess: () => {
      setNotice("용어를 삭제했어요.");
      invalidate();
    },
    onError: () => setNotice("삭제하지 못했어요."),
  });
  const reset = useMutation({
    mutationFn: () => api.resetProgress({}),
    onSuccess: () => {
      bumpReset(v=>v+1);setNotice("암기 기록을 초기화했어요. 처음부터 다시 시작해요.");
      queryClient.invalidateQueries();
    },
    onError: () => setNotice("초기화하지 못했어요."),
  });

  const journey=useJourney(tab,switchTab)
  useSoundBoundary([tab,journey.page,pageMove,settingsOpen,syncOpen,resetId].join('/'))
  const terms = dash.data?.terms ?? [];
  const stats = dash.data?.stats;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* 위쪽 안전 영역(노치)만큼 배경색으로 채운다. 원래는 스페이스
          SDK의 SafeAreaTopScrim이 하던 일이다. */}
      <div
        aria-hidden
        style={{
          height: "env(safe-area-inset-top, 0px)",
          background: "var(--bg)",
        }}
      />
      <ReaderContext.Provider value={journey}>
      <main className="mx-auto w-full max-w-3xl px-4 pb-32">
        {/* 예전에는 큰 제목과 공부 현황·암기 블록이 모든 탭 위에 쌓여 있어
            뭘 하려면 한참 스크롤해야 했다. 지금은 한 줄짜리 바만 남기고,
            현황과 암기는 게임 학습 탭으로 옮겼다. */}
        <header className="flex items-center gap-2 pt-3">
          <h1 className="brand"><span className="brandIcon"><svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M4 6a1 1 0 0 1 1-1l7 2 7-2a1 1 0 0 1 1 1v13l-8 2-8-2ZM12 7v14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="m7 11 2 2 6-7" fill="none" stroke="#ffdc65" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg></span>손해사정사 <span className="brandSub">공부노트</span></h1>
          <ReadingControls/>
          {location.protocol!=="file:"&&<DeviceSync open={syncOpen} onOpen={setSyncOpen}/>}
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="AI 설정"
            title="AI 설정 (API 키 등록)"
            className="shrink-0 rounded-full bg-[var(--surface)] px-3 py-2 text-sm font-black shadow-sm"
          >
            설정
          </button>
          {location.protocol!=="file:" && !isStandalone && (installEvent || isIos) && (
            <button
              type="button"
              onClick={handleInstallClick}
              aria-label="앱으로 설치"
              title="홈 화면에 앱으로 설치"
              className="shrink-0 rounded-full bg-[var(--surface)] px-3 py-2 text-sm font-black shadow-sm"
            >
              📲 앱 설치
            </button>
          )}
        </header>
        <div role="group" aria-label="시험 과정" className="switcher">
          {tracks.map(t=><button type="button" key={t} aria-pressed={TRACK===t} onClick={()=>{
          if(TRACK!==t&&jobs.jobs.some(j=>j.status==="queued"||j.status==="running")&&!confirm("과정을 바꾸면 진행 중인 분석이 중단돼요. 이동할까요?"))return
          chooseCourse(t)}}>{courseName(t)}</button>)}
        </div>
        <StudyTime excluded={settingsOpen || syncOpen || tab==="more"}/>
        {installGuideOpen && (
          <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
            <p className="font-black">📲 홈 화면에 앱으로 설치하기</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
              {isIos ? (
                <>
                  <li>아래 공유 버튼(□에 ↑)을 누르세요.</li>
                  <li>“홈 화면에 추가”를 누르세요.</li>
                  <li>오른쪽 위 “추가”를 누르면 홈 화면에 앱이 생겨요.</li>
                </>
              ) : (
                <>
                  <li>브라우저 메뉴(⋮)를 누르세요.</li>
                  <li>“앱 설치” 또는 “홈 화면에 추가”를 누르세요.</li>
                </>
              )}
            </ul>
            <button
              type="button"
              onClick={() => setInstallGuideOpen(false)}
              className="mt-3 rounded-full bg-[var(--surface2)] px-4 py-2 text-sm font-black text-[var(--dim)]"
            >
              닫기
            </button>
          </div>
        )}
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />

        {dash.error && !dash.data && (
          <div className="py-10 text-center">
            <p className="mb-4">용어를 불러오지 못했어요.</p>
            <button
              type="button"
              onClick={() => dash.refetch()}
              className="rounded-full bg-[var(--accent)] px-5 py-2 font-bold text-[var(--on-accent)]"
            >
              다시 불러오기
            </button>
          </div>
        )}

        {notice && (
          <p
            role="status"
            className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] px-4 py-3 text-sm font-bold"
          >
            {notice}
          </p>
        )}

        {/* 한 번 연 탭은 숨기기만 한다. 분석 작업·보던 문제·적어 둔 글이
            다른 탭에 다녀와도 그대로 이어진다. */}
        {visited.has("learn") && <div hidden={tab!=="learn"}><StudyBook key={resetId} active={tab==="learn"}/></div>}
        {dash.data && visited.has("today") && <div hidden={tab!=="today"}><Today key={resetId} terms={terms} onGo={t=>switchTab(t,"top")} onMark={(termKey,status)=>setStatus.mutate({termKey,status})}/></div>}
        {TRACK!=="공통" && visited.has("outline")&&<div hidden={tab!=="outline"}><OutlineGame/></div>}
        {dash.data && visited.has("duel") && <div hidden={tab!=="duel"}><Challenge terms={terms} onAnswer={(termKey,correct)=>recordQuiz.mutate({termKey,correct})}/></div>}
        {visited.has("more")&& <div hidden={tab!=="more"}><More onGo={t=>switchTab(t,"top")}/></div>}
        {dash.data && stats && visited.has("game") && (
          <div hidden={tab !== "game"}>
            <Game
              terms={terms}
              stats={stats}
              groupCount={dash.data.groupStats.length}
              active={tab === "game"}
              onAnswer={(termKey, correct) =>
                recordQuiz.mutate({ termKey, correct })
              }
              onRandomCards={(weakOnly) =>
                launchCards({
                  subject: "all",
                  group: "all",
                  randomCount: 10,
                  weakOnly,
                })
              }
              onSubjectCards={(subject) =>
                launchCards({
                  subject: subject as Subject,
                  group: "all",
                  randomCount: 0,
                  weakOnly: false,
                })
              }
              onGoTab={(next) => switchTab(next, "top")}
            />
          </div>
        )}
        {TRACK!=="공통"&&visited.has("write")&&<div hidden={tab!=="write"}>
          <WritingLab active={tab==="write"} back={()=>switchTab("second","top")}/>
        </div>}
        {visited.has("second") && (
          <div hidden={tab !== "second"}>
            {TRACK!=="공통"&&<button type="button" className="writeOpen" onClick={()=>switchTab("write","top")}><b>약술 따라 쓰기</b>예시 답안부터 백지까지　›</button>}
            {TRACK==="신체"?<Second
              terms={terms}
              active={tab === "second"}
              onNotice={setNotice}
              onSubjectCards={(subject) =>
                launchCards({
                  subject: subject as Subject,
                  group: "all",
                  randomCount: 0,
                  weakOnly: false,
                })
              }
              onGoTab={(next) => switchTab(next, "top")}
            />:TRACK!=="공통"?<Practical terms={terms} active={tab==="second"} onNotice={setNotice} onSubjectCards={subject=>launchCards({subject:subject as Subject,group:"all",randomCount:0,weakOnly:false})}/>:null}
          </div>
        )}
        {visited.has("exam") && (
          <div hidden={tab !== "exam"}>
            {TRACK==="공통"?<Exam terms={terms} onNotice={setNotice} />:<PaperLab active={tab==="exam"}/>}
          </div>
        )}
        {visited.has("decode") && (
          <div hidden={tab !== "decode"}>
            <Decode
              termNames={new Set(terms.map((t) => t.term))}
              onNotice={setNotice}
            />
          </div>
        )}
        {visited.has("must") && (
          <div hidden={tab !== "must"}>
            <MustKnow onNotice={setNotice} active={tab === "must"} />
          </div>
        )}
        {dash.isPending &&
          tab !== "second" &&
          tab !== "exam" &&
          tab !== "decode" &&
          tab !== "must" && (
          <p className="py-16 text-center text-[var(--dim)]">
            용어를 불러오는 중이에요…
          </p>
        )}
        {dash.data && visited.has("card") && (
          <div hidden={tab !== "card"}>
            <CardStudy
              active={tab === "card"}
              terms={terms}
              groupStats={dash.data.groupStats}
              launch={cardLaunch}
              onMark={(termKey, status) =>
                setStatus.mutate({ termKey, status })
              }
            />
          </div>
        )}
        {dash.data && visited.has("quiz") && (
          <div hidden={tab !== "quiz"}>
            <Quiz
              terms={terms}
              onAnswer={(termKey, correct) =>
                recordQuiz.mutate({ termKey, correct })
              }
            />
          </div>
        )}
        {dash.data && visited.has("list") && (
          <div hidden={tab !== "list"}>
            <TermList
              terms={terms}
              groupStats={dash.data.groupStats}
              onMark={(termKey, status) =>
                setStatus.mutate({ termKey, status })
              }
              onDelete={(id) => deleteTerm.mutate(id)}
              onReset={() => reset.mutate()}
              onStudyGroup={(subject, group) =>
                launchCards({
                  subject,
                  group,
                  randomCount: 0,
                  weakOnly: false,
                })
              }
              onStudyGroupRandom={(subject, group) =>
                launchCards({
                  subject,
                  group,
                  randomCount: 10,
                  weakOnly: false,
                })
              }
            />
          </div>
        )}
        {dash.data && visited.has("add") && (
          <div hidden={tab !== "add"}>
            <AddTerm
              customTerms={terms.filter((t) => t.custom)}
              groupStats={dash.data.groupStats}
              onAdded={() => {
                setNotice("용어를 추가했어요. 카드와 퀴즈에도 나와요.");
                invalidate();
              }}
              onDelete={(id) => deleteTerm.mutate(id)}
            />
          </div>
        )}
      </main>
      </ReaderContext.Provider>

      <JobPill onOpen={openJob} />

      <nav className="dock" aria-label="공부 메뉴"><div>
       {([
        ["today","오늘","M3 10 12 3 21 10V21H15V14H9V21H3Z"],
        ["learn","이론","M3 4Q8 3 12 6Q16 3 21 4V20Q16 19 12 21Q8 19 3 20ZM12 6V21"],
        ["game","게임","M9 6H15Q20 4 21 12L22 17Q22 22 17 18L15 16H9L7 18Q2 22 2 17L3 12Q4 4 9 6ZM8 10V14M6 12H10M15 13H15.3M18 10H18.3"],
        ["exam","기출","M5 3H15L20 8V21H5ZM14 3V9H20M9 12H15M9 16H13"],
        TRACK==="공통"?["quiz","퀴즈","M4 4H20V20H4ZM8 12L11 15 17 9"]:["second","실전","M14 6L18 10M4 20 9 19 21 7 17 3 5 15ZM12 21H21"],
        ["more","더보기","M4 5H9V10H4ZM15 5H20V10H15ZM4 15H9V20H4ZM15 15H20V20H15Z"]
       ] as [Tab,string,string][]).map(([id,name,d])=>{
         const current=tab==="write"?"second":tab==="duel"||tab==="outline"?"game":(["card","must","decode","list","add"].includes(tab)||tab==="quiz"&&TRACK!=="공통")?"more":tab
         return <button type="button" key={id} aria-current={current===id?"page":undefined} onClick={()=>id==='learn'?(tab==='learn'?journey.go('shelf'):journey.go(journey.page)):switchTab(id,id===tab?"top":"restore")}>
         <svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>{name}</button>
       })}</div>
      </nav>
    </div>
  );
}

/* ───────────────────────── 카드 공부 ───────────────────────── */

type StatusFilter = "all" | "review" | "weak" | "unstudied" | "know";

function CardStudy({
  terms,
  groupStats,
  launch,
  onMark,
  active,
}: {
  terms: Term[];
  groupStats: GroupStat[];
  launch: CardLaunch | null;
  onMark: (termKey: string, status: Status) => void;
  active: boolean;
}) {
  const [subjectFilter, setSubjectFilter] = usePersistentState<Subject | "all">(
    "card:subject",
    "all",
    isSubjectOrAll,
  );
  // 세부 항목은 "과목|항목"으로 들고 있는다 (같은 이름 항목이 과목마다 있을 수 있어서)
  const [groupFilter, setGroupFilter] = usePersistentState<string>(
    "card:group",
    "all",
    isString,
  );
  const [statusFilter, setStatusFilter] = usePersistentState<StatusFilter>(
    "card:status",
    "all",
    isOneOf<StatusFilter>("all", "review", "weak", "unstudied", "know"),
  );
  const [order, setOrder] = usePersistentState<string[] | null>(
    "card:order",
    null,
    isNullableStringArray,
  );
  const [randomMode, setRandomMode] = usePersistentState(
    "card:random",
    false,
    isBoolean,
  );
  const [sessionLabel, setSessionLabel] = usePersistentState(
    "card:label",
    "",
    isString,
  );
  const [index, setIndex] = usePersistentState("card:index", 0, isFiniteNumber);
  const [flipped, setFlipped] = usePersistentState(
    "card:flipped",
    false,
    isBoolean,
  );
  const [jumpKey, setJumpKey] = usePersistentState<string | null>(
    "card:jump",
    null,
    isNullableString,
  );
  // 자동 암기: 앞면 용어 → 뒤집어 뜻 → 다음 카드, 손대지 않고 넘어간다.
  // 새로고침 뒤에는 같은 카드에서 멈춰 있는 상태로 돌아온다.
  const [auto, setAuto] = usePersistentState("card:auto", false, isBoolean);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = usePersistentState<AutoSpeed>(
    "card:speed",
    "normal",
    isAutoSpeed,
  );
  const [repeat, setRepeat] = usePersistentState(
    "card:repeat",
    true,
    isBoolean,
  );
  const [round, setRound] = usePersistentState("card:round", 1, isFiniteNumber);

  const scoped = useMemo(
    () =>
      terms.filter((t) => {
        if (subjectFilter !== "all" && t.subject !== subjectFilter)
          return false;
        if (groupFilter !== "all" && `${t.subject}|${t.group}` !== groupFilter)
          return false;
        return true;
      }),
    [terms, subjectFilter, groupFilter],
  );

  const filtered = useMemo(() => {
    const rank: Record<Status, number> = {
      unknown: 0,
      learning: 1,
      unstudied: 2,
      know: 3,
    };
    if (statusFilter === "all") return scoped;
    if (statusFilter === "review")
      return scoped
        .filter((t) => t.status !== "know")
        .sort((a, b) => rank[a.status] - rank[b.status]);
    if (statusFilter === "weak")
      return scoped
        .filter((t) => t.status === "unknown" || t.status === "learning")
        .sort((a, b) => rank[a.status] - rank[b.status]);
    return scoped.filter((t) => t.status === statusFilter);
  }, [scoped, statusFilter]);

  const deck = useMemo(() => {
    if (!order) return filtered;
    const byKey = new Map(filtered.map((t) => [t.key, t]));
    return order
      .map((k) => byKey.get(k))
      .filter((t): t is Term => Boolean(t));
  }, [filtered, order]);

  const safeIndex = deck.length ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIndex];

  const resetDeck = () => {
    setOrder(null);
    setRandomMode(false);
    setSessionLabel("");
    setIndex(0);
    setFlipped(false);
    setRound(1);
  };

  const changeSubject = (s: Subject | "all") => {
    setSubjectFilter(s);
    setGroupFilter("all");
    resetDeck();
  };

  const changeGroup = (g: string) => {
    setGroupFilter(g);
    if (g !== "all") {
      const [subject] = g.split("|");
      const found = SUBJECTS.find((x) => x.id === subject);
      if (found) setSubjectFilter(found.id);
    }
    resetDeck();
  };

  const changeStatus = (s: StatusFilter) => {
    setStatusFilter(s);
    resetDeck();
  };

  // 랜덤 공부: 지금 고른 과목·항목·상태 범위 안에서 섞어 뽑는다.
  const startRandom = (count: number, pool: Term[] = filtered) => {
    if (!pool.length) return;
    const picked = shuffle(pool.map((t) => t.key)).slice(
      0,
      count > 0 ? Math.min(count, pool.length) : pool.length,
    );
    setOrder(picked);
    setRandomMode(true);
    setSessionLabel(
      count > 0
        ? `🎲 랜덤 ${picked.length}개 공부 중`
        : `🎲 전체 ${picked.length}개 섞어서 공부 중`,
    );
    setIndex(0);
    setFlipped(false);
    setRound(1);
  };

  const reshuffle = () => {
    if (!deck.length) return;
    // 랜덤 세션이면 범위 안에서 새로 뽑고, 아니면 지금 덱만 다시 섞는다.
    if (randomMode && filtered.length > deck.length) {
      setOrder(
        shuffle(filtered.map((t) => t.key)).slice(0, deck.length),
      );
    } else {
      setOrder(shuffle(deck.map((t) => t.key)));
      setRandomMode(true);
      setSessionLabel(`🎲 ${deck.length}개 섞어서 공부 중`);
    }
    setIndex(0);
    setFlipped(false);
    setRound(1);
  };

  // 현황·목록에서 보낸 신호(랜덤 10개, 항목별 공부)를 한 번만 적용한다.
  const launchHandledRef = useRef(0);
  useEffect(() => {
    if (!launch || launchHandledRef.current === launch.nonce) return;
    launchHandledRef.current = launch.nonce;
    setSubjectFilter(launch.subject);
    setGroupFilter(
      launch.group === "all" || launch.subject === "all"
        ? "all"
        : `${launch.subject}|${launch.group}`,
    );
    setStatusFilter(launch.weakOnly ? "review" : "all");
    setIndex(0);
    setFlipped(false);
    setRound(1);
    if (launch.randomCount > 0) {
      const pool = terms.filter((t) => {
        if (launch.subject !== "all" && t.subject !== launch.subject)
          return false;
        if (launch.group !== "all" && t.group !== launch.group) return false;
        if (launch.weakOnly && t.status === "know") return false;
        return true;
      });
      const picked = shuffle(pool.map((t) => t.key)).slice(
        0,
        Math.min(launch.randomCount, pool.length),
      );
      setOrder(picked);
      setRandomMode(true);
      setSessionLabel(
        launch.weakOnly
          ? `🎲 약한 용어 랜덤 ${picked.length}개 공부 중`
          : `🎲 랜덤 ${picked.length}개 공부 중`,
      );
    } else {
      setOrder(null);
      setRandomMode(false);
      setSessionLabel("");
    }
    // terms가 바뀌어도 같은 신호를 다시 적용하지 않는다 (nonce로 막음)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launch]);

  const jumpTo = (key: string) => {
    setSubjectFilter("all");
    setGroupFilter("all");
    setStatusFilter("all");
    resetDeck();
    const i = terms.findIndex((t) => t.key === key);
    setIndex(i >= 0 ? i : 0);
    setJumpKey(key);
    scrollPageToTop();
  };

  const move = (dir: 1 | -1) => {
    if (!deck.length) return;
    setFlipped(false);
    setIndex((safeIndex + dir + deck.length) % deck.length);
  };

  const mark = (status: Status) => {
    if (!current) return;
    onMark(current.key, status);
    setFlipped(false);
    // 복습·약한 용어 덱에서는 알아요를 누른 카드가 빠져 다음 카드가 같은
    // 자리로 들어오므로, 자리를 옮기지 않아야 건너뛰지 않는다.
    if (
      (statusFilter === "review" || statusFilter === "weak") &&
      status === "know"
    )
      return;
    if (deck.length > 1) setIndex((safeIndex + 1) % deck.length);
  };

  const autoAdvance = () => {
    if (!deck.length) return;
    if (!flipped) {
      setFlipped(true);
      return;
    }
    if (safeIndex + 1 >= deck.length) {
      if (!repeat) {
        setPlaying(false);
        setIndex(0);
        setFlipped(false);
        return;
      }
      setRound((r) => r + 1);
      // 랜덤 공부 중이면 다음 바퀴는 새로 뽑아 섞는다.
      if (randomMode && filtered.length > 1) {
        setOrder(
          shuffle(filtered.map((t) => t.key)).slice(0, deck.length),
        );
      }
      setIndex(0);
    } else {
      setIndex(safeIndex + 1);
    }
    setFlipped(false);
  };

  const { remainingMs, totalMs } = useAutoTimer({
    enabled: auto && playing && active && Boolean(current),
    phase: flipped ? "back" : "front",
    speed,
    cycleKey: `${current?.key ?? "none"}-${safeIndex}-${round}`,
    onAdvance: autoAdvance,
  });

  const startAuto = () => {
    setAuto(true);
    setPlaying(true);
    setFlipped(false);
    setRound(1);
  };

  const reviewCount = scoped.filter((t) => t.status !== "know").length;
  const weakCount = scoped.filter(
    (t) => t.status === "unknown" || t.status === "learning",
  ).length;
  const selectedGroupStat =
    groupFilter === "all"
      ? null
      : groupStats.find((g) => `${g.subject}|${g.group}` === groupFilter);

  return (
    <section aria-label="카드 공부" className="mt-4">
      <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-black">🎲 랜덤으로 공부하기</h2>
          {sessionLabel && (
            <span className="rounded-full bg-[var(--surface2)] px-3 py-1 text-xs font-black text-[var(--accent)]">
              {sessionLabel}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          아래에서 과목·세부 항목·상태를 고른 범위 안에서 섞어 뽑아요.
          아무것도 안 고르면 전체 {terms.length}개에서 랜덤으로 나와요.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => startRandom(10)}
            disabled={!filtered.length}
            className="rounded-2xl bg-[var(--accent)] py-3 font-black text-[var(--on-accent)] disabled:opacity-40"
          >
            랜덤 10개
          </button>
          <button
            type="button"
            onClick={() => startRandom(20)}
            disabled={!filtered.length}
            className="rounded-2xl bg-[var(--accent)] py-3 font-black text-[var(--on-accent)] disabled:opacity-40"
          >
            랜덤 20개
          </button>
          <button
            type="button"
            onClick={() => startRandom(0)}
            disabled={!filtered.length}
            className="rounded-2xl bg-[var(--surface2)] py-3 font-black text-[var(--accent)] disabled:opacity-40"
          >
            전체 섞기
          </button>
        </div>
        {randomMode && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={reshuffle}
              className="rounded-2xl bg-[var(--surface2)] py-2.5 text-sm font-black text-[var(--accent)]"
            >
              다시 섞어 뽑기
            </button>
            <button
              type="button"
              onClick={resetDeck}
              className="rounded-2xl bg-[var(--surface2)] py-2.5 text-sm font-black text-[var(--dim)]"
            >
              순서대로 보기
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="과목 고르기">
        <FilterChip
          label={`전체 과목 ${terms.length}`}
          active={subjectFilter === "all" && groupFilter === "all"}
          onClick={() => changeSubject("all")}
        />
        {SUBJECTS.map((s) => (
          <FilterChip
            key={s.id}
            label={`${s.label} ${terms.filter((t) => t.subject === s.id).length}`}
            active={subjectFilter === s.id}
            onClick={() => changeSubject(s.id)}
          />
        ))}
      </div>

      <label className="mt-3 block">
        <span className="mb-1 block text-sm font-black">
          세부 항목으로 좁히기
        </span>
        <select
          aria-label="세부 항목 고르기"
          value={groupFilter}
          onChange={(e) => changeGroup(e.target.value)}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-bold outline-none focus:border-[var(--accent)]"
        >
          <option value="all">
            {subjectFilter === "all"
              ? `모든 항목 (${groupStats.length}개 항목)`
              : `${subjectFilter} 모든 항목`}
          </option>
          {SUBJECTS.filter(
            (s) => subjectFilter === "all" || s.id === subjectFilter,
          ).map((s) => (
            <optgroup key={s.id} label={s.label}>
              {groupStats
                .filter((g) => g.subject === s.id)
                .map((g) => (
                  <option
                    key={`${g.subject}|${g.group}`}
                    value={`${g.subject}|${g.group}`}
                  >
                    {g.group} · {g.total}개 (외움 {g.know})
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {selectedGroupStat && (
        <div className="mt-2 rounded-xl bg-[var(--surface)] px-4 py-3 shadow-sm">
          <p className="text-sm font-black">
            {selectedGroupStat.subject} · {selectedGroupStat.group}{" "}
            <span className="text-[var(--dim)]">
              {selectedGroupStat.total}개 중 {selectedGroupStat.know}개
              외웠어요
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-[var(--mint)] transition-all"
              style={{
                width: `${selectedGroupStat.total ? (selectedGroupStat.know / selectedGroupStat.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2" aria-label="암기 상태 고르기">
        <FilterChip
          label={`전체 상태 ${scoped.length}`}
          active={statusFilter === "all"}
          onClick={() => changeStatus("all")}
        />
        <FilterChip
          label={`복습 필요 ${reviewCount}`}
          active={statusFilter === "review"}
          onClick={() => changeStatus("review")}
        />
        <FilterChip
          label={`몰라요·헷갈려요 ${weakCount}`}
          active={statusFilter === "weak"}
          onClick={() => changeStatus("weak")}
        />
        <FilterChip
          label={`아직 안 봄 ${scoped.filter((t) => t.status === "unstudied").length}`}
          active={statusFilter === "unstudied"}
          onClick={() => changeStatus("unstudied")}
        />
        <FilterChip
          label={`알아요 ${scoped.filter((t) => t.status === "know").length}`}
          active={statusFilter === "know"}
          onClick={() => changeStatus("know")}
        />
      </div>

      <div className="mt-3">
        {auto ? (
          <>
            <AutoControls
              playing={playing}
              onTogglePlay={() => setPlaying((p) => !p)}
              speed={speed}
              onSpeed={setSpeed}
              repeat={repeat}
              onRepeat={setRepeat}
              phase={flipped ? "back" : "front"}
              remainingMs={remainingMs}
              totalMs={totalMs}
              round={round}
            />
            <button
              type="button"
              onClick={() => {
                setAuto(false);
                setPlaying(false);
              }}
              className="mt-2 w-full rounded-2xl bg-[var(--surface)] py-2.5 text-sm font-black text-[var(--dim)] shadow-sm"
            >
              자동 암기 끄기
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={startAuto}
            className="w-full rounded-2xl bg-[var(--accent)] py-3.5 text-lg font-black text-[var(--on-accent)] shadow-sm"
          >
            ▶ 자동으로 외우기 · 용어 → 뜻 → 다음 카드
          </button>
        )}
        {!auto && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            손대지 않아도 앞면 용어를 보여 주고, 뒤집어 뜻을 보여 주고,
            다음 카드로 넘어가요. 랜덤 공부 중이면 한 바퀴가 끝날 때마다
            새로 뽑아 섞어요.
          </p>
        )}
      </div>

      {!current ? (
        <div className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center shadow-sm">
          <p className="text-xl font-black">이 범위에는 용어가 없어요</p>
          <p className="mt-2 text-[var(--dim)]">
            고른 과목·항목·상태에 맞는 용어가 없어요. 전체 카드로 한 번
            더 확인해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter("all");
              setGroupFilter("all");
              setStatusFilter("all");
              resetDeck();
            }}
            className="mt-4 rounded-full bg-[var(--accent)] px-5 py-2 font-bold text-[var(--on-accent)]"
          >
            전체 카드 보기
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between text-sm font-bold text-[var(--dim)]">
            <span>
              {safeIndex + 1} / {deck.length}
              {sessionLabel ? ` · ${sessionLabel}` : ""}
            </span>
            <button
              type="button"
              onClick={reshuffle}
              className="rounded-full bg-[var(--surface)] px-4 py-1.5 font-bold text-[var(--accent)] shadow-sm"
            >
              🎲 다시 섞기
            </button>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${((safeIndex + 1) / deck.length) * 100}%` }}
            />
          </div>

          <div className={`flip-scene mt-3 ${flipped?"expandedCard":""}`}>
            <div className={`flip-inner ${flipped ? "flipped" : ""}`}>
              <button
                type="button"
                aria-label={`${current.term} 카드 뒤집어 뜻 보기`}
                onClick={() => setFlipped(true)}
                className="flip-face w-full rounded-[20px] bg-[var(--surface)] p-6 text-left shadow-md"
                style={{
                  borderTop: `8px solid ${catColor(current.category)}`,
                  backgroundImage:
                    "repeating-linear-gradient(transparent, transparent 35px, var(--border) 36px)",
                }}
              >
                <span
                  className="inline-block rounded-full px-3 py-1 text-xs font-black text-white"
                  style={{ background: subjectColor(current.subject) }}
                >
                  {current.subject} · {current.group}
                </span>
                <span className="ml-2 text-xs font-bold text-[var(--dim)]">
                  {catLabel(current.category)}
                </span>
                <span className="mt-6 block text-center text-4xl font-black leading-tight sm:mt-10 sm:text-5xl">
                  {current.term}
                </span>
                <span className="mt-6 block text-center text-sm font-bold text-[var(--dim)]">
                  {auto
                    ? "뜻을 떠올려 보세요. 잠시 뒤 자동으로 뒤집혀요."
                    : "뜻을 떠올려 보고, 카드를 눌러 확인하세요"}
                </span>
                <span
                  className="mt-3 block text-center text-xs font-black"
                  style={{ color: current.status==="learning"?"var(--amber-label)":STATUS_META[current.status].color }}
                >
                  지금 상태: {STATUS_META[current.status].label}
                  {current.correct + current.wrong > 0 &&
                    ` · 퀴즈 ${current.correct}맞힘 ${current.wrong}틀림`}
                </span>
              </button>

              <div
                key={current.key} className="flip-face flip-back rounded-[20px] bg-[var(--surface)] p-4 shadow-md"
                style={{ borderTop: `8px solid ${catColor(current.category)}` }}
              >
                <p className="text-2xl font-black">{current.term}</p>
                <PlainMeaning term={current}/>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  className="mt-4 rounded-full bg-[var(--surface2)] px-4 py-1.5 text-sm font-bold text-[var(--dim)]"
                >
                  앞면으로
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => mark("unknown")}
              className="rounded-2xl py-3.5 font-black text-white"
              style={{ background: "var(--coral)", color: "var(--on-accent)" }}
            >
              몰라요
            </button>
            <button
              type="button"
              onClick={() => mark("learning")}
              className="rounded-2xl py-3.5 font-black text-[#5c3d00]"
              style={{ background: "var(--amber)" }}
            >
              헷갈려요
            </button>
            <button
              type="button"
              onClick={() => mark("know")}
              className="rounded-2xl py-3.5 font-black text-white"
              style={{ background: "var(--mint)", color: "var(--on-accent)" }}
            >
              알아요
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              className="rounded-2xl bg-[var(--surface)] py-3 font-bold shadow-sm"
            >
              ← 이전 카드
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              className="rounded-2xl bg-[var(--surface)] py-3 font-bold shadow-sm"
            >
              다음 카드 →
            </button>
          </div>
          {jumpKey === current.key && (
            <p className="sr-only" role="status">
              {current.term} 카드로 이동했어요.
            </p>
          )}
        </>
      )}

      <section aria-label="헷갈리는 짝" className="mt-8">
        <h2 className="text-xl font-black">헷갈리는 짝, 같이 외워요</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          비슷해서 시험에서 자주 섞이는 용어 쌍이에요. 눌러서 카드로 바로
          가세요.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {PAIRS.map(([a, b]) => {
            const ta = terms.find((t) => t.key === a);
            const tb = terms.find((t) => t.key === b);
            if (!ta || !tb) return null;
            return (
              <div
                key={`${a}-${b}`}
                className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => jumpTo(a)}
                    className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-black text-[var(--accent)]"
                  >
                    {ta.term}
                  </button>
                  <span className="font-black text-[var(--dim)]">vs</span>
                  <button
                    type="button"
                    onClick={() => jumpTo(b)}
                    className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-black text-[var(--accent)]"
                  >
                    {tb.term}
                  </button>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
                  {ta.memory} / {tb.memory}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-bold shadow-sm ${
        active
          ? "bg-[var(--accent)] text-[var(--on-accent)]"
          : "bg-[var(--surface)] text-[var(--dim)]"
      }`}
    >
      {label}
    </button>
  );
}

/* ───────────────────────── 퀴즈 ───────────────────────── */

interface Question {
  term: Term;
  options: Term[];
  askDefinition: boolean; // true: 용어 보고 뜻 고르기, false: 뜻 보고 용어 고르기
}

// 풀던 퀴즈를 새로고침 뒤에도 이어 풀 수 있게 문제 묶음을 복원한다.
const isStoredTerm = (v: unknown): v is Term => {
  if (typeof v !== "object" || v === null) return false;
  const t = v as Record<string, unknown>;
  return (
    typeof t.key === "string" &&
    typeof t.term === "string" &&
    typeof t.easy === "string" &&
    typeof t.subject === "string" &&
    typeof t.group === "string"
  );
};
const isNullableQuestions = (v: unknown): v is Question[] | null =>
  v === null ||
  (Array.isArray(v) &&
    v.length > 0 &&
    v.every((q) => {
      if (typeof q !== "object" || q === null) return false;
      const item = q as Record<string, unknown>;
      return (
        isStoredTerm(item.term) &&
        Array.isArray(item.options) &&
        item.options.length > 0 &&
        item.options.every(isStoredTerm) &&
        typeof item.askDefinition === "boolean"
      );
    }));

function makeQuiz(
  terms: Term[],
  count: number,
  subject: Subject | "all",
): Question[] {
  const rank: Record<Status, number> = {
    unknown: 0,
    learning: 1,
    unstudied: 2,
    know: 3,
  };
  const scoped =
    subject === "all" ? terms : terms.filter((t) => t.subject === subject);
  const pool = shuffle(scoped).sort(
    (a, b) => rank[a.status] - rank[b.status],
  );
  const picked = pool.slice(0, Math.min(count, scoped.length));
  return picked.map((term, i) => {
    // 보기는 같은 세부 항목 → 같은 과목 → 나머지 순으로 뽑아 헷갈리게 만든다.
    const sameGroup = shuffle(
      terms.filter(
        (t) =>
          t.key !== term.key &&
          t.subject === term.subject &&
          t.group === term.group,
      ),
    );
    const sameSubject = shuffle(
      terms.filter(
        (t) =>
          t.key !== term.key &&
          t.subject === term.subject &&
          t.group !== term.group,
      ),
    );
    const others = shuffle(
      terms.filter((t) => t.key !== term.key && t.subject !== term.subject),
    );
    const distractors = distractorsFor(term,[...sameGroup, ...sameSubject, ...others]);
    return {
      term,
      options: shuffle([term, ...distractors]),
      askDefinition: i % 2 === 0,
    };
  });
}

function Quiz({
  terms,
  onAnswer,
}: {
  terms: Term[];
  onAnswer: (termKey: string, correct: boolean) => void;
}) {
  const [mode, setMode] = usePersistentState<"choice" | "blank">(
    "quiz:mode",
    "choice",
    isOneOf<"choice" | "blank">("choice", "blank"),
  );
  return (
    <div className="mt-4">
      <div
        className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface)] p-1 shadow-sm"
        role="tablist"
        aria-label="퀴즈 종류"
      >
        {(
          [
            ["choice", "일반 퀴즈"],
            ["blank", "빈칸(괄호) 퀴즈"],
          ] as ["choice" | "blank", string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`rounded-xl py-2.5 font-black ${
              mode === id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "text-[var(--dim)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "choice" ? (
        <ChoiceQuiz terms={terms} onAnswer={onAnswer} />
      ) : (
        <BlankQuiz terms={terms} onAnswer={onAnswer} />
      )}
    </div>
  );
}

function ChoiceQuiz({
  terms,
  onAnswer,
}: {
  terms: Term[];
  onAnswer: (termKey: string, correct: boolean) => void;
}) {
  const [questions, setQuestions] = usePersistentState<Question[] | null>(
    "quiz:questions",
    null,
    isNullableQuestions,
  );
  const [qi, setQi] = usePersistentState("quiz:index", 0, isFiniteNumber);
  const [picked, setPicked] = usePersistentState<string | null>(
    "quiz:picked",
    null,
    isNullableString,
  );
  const [score, setScore] = usePersistentState("quiz:score", 0, isFiniteNumber);
  const [quizSubject, setQuizSubject] = usePersistentState<Subject | "all">(
    "quiz:subject",
    "all",
    isSubjectOrAll,
  );
  const [quizCount, setQuizCount] = usePersistentState(
    "quiz:count",
    10,
    isFiniteNumber,
  );

  const start = () => {
    setQuestions(makeQuiz(terms, quizCount, quizSubject));
    setQi(0);
    setPicked(null);
    setScore(0);
  };

  if (!questions) {
    return (
      <section aria-label="퀴즈" className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-6 shadow-sm">
        <h2 className="text-center text-2xl font-black">🎲 랜덤 퀴즈</h2>
        <p className="mx-auto mt-2 max-w-sm text-center leading-relaxed text-[var(--dim)]">
          과목을 고르면 그 과목 용어에서 랜덤으로 뽑아요. 몰라요·헷갈려요로
          표시한 용어가 먼저 나오고, 보기는 같은 세부 항목 용어로 만들어
          헷갈리게 해요.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <FilterChip
            label={`전체 과목 ${terms.length}`}
            active={quizSubject === "all"}
            onClick={() => setQuizSubject("all")}
          />
          {SUBJECTS.map((s) => (
            <FilterChip
              key={s.id}
              label={`${s.label} ${terms.filter((t) => t.subject === s.id).length}`}
              active={quizSubject === s.id}
              onClick={() => setQuizSubject(s.id)}
            />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[10, 20].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={quizCount === n}
              onClick={() => setQuizCount(n)}
              className={`rounded-2xl py-3 font-black ${
                quizCount === n
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {n}문제
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={start}
          className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3.5 text-lg font-black text-[var(--on-accent)]"
        >
          랜덤 퀴즈 시작하기
        </button>
      </section>
    );
  }

  if (qi >= questions.length) {
    return (
      <section aria-label="퀴즈 결과" className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center shadow-sm">
        <p className="text-sm font-bold text-[var(--dim)]">퀴즈 결과</p>
        <p className="mt-2 text-5xl font-black">
          {score} / {questions.length}
        </p>
        <p className="mt-3 text-[var(--dim)]">
          {score === questions.length
            ? "전부 맞혔어요. 이 용어들은 이제 내 거예요."
            : score >= questions.length / 2
              ? "잘하고 있어요. 틀린 용어는 복습 카드에서 다시 봐요."
              : "괜찮아요. 틀린 용어부터 카드로 다시 외워 봐요."}
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-5 rounded-full bg-[var(--accent)] px-8 py-3 text-lg font-black text-[var(--on-accent)]"
        >
          새 랜덤 퀴즈 풀기
        </button>
        <button
          type="button"
          onClick={() => setQuestions(null)}
          className="mt-2 w-full rounded-full bg-[var(--surface2)] px-8 py-3 font-black text-[var(--dim)]"
        >
          과목·문제 수 바꾸기
        </button>
      </section>
    );
  }

  const stored = questions[qi] as Question;
  const answered = picked !== null;
  const q=answered?stored:{...stored,options:repairOptions(stored.term,stored.options,terms)};
  const wasCorrect = picked === q.term.key;

  const choose = (key: string) => {
    if (answered) return;
    if(q.options!==stored.options)setQuestions(questions.map((it,i)=>i===qi?q:it));
    setPicked(key);
    const correct = key === q.term.key;
    if (correct) setScore((s) => s + 1);
    onAnswer(q.term.key, correct);
  };

  return (
    <section aria-label="퀴즈" className="mt-6">
      <div className="flex items-center justify-between text-sm font-bold text-[var(--dim)]">
        <span>
          {qi + 1} / {questions.length}문제
        </span>
        <span>맞힌 문제 {score}개</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--amber)] transition-all"
          style={{ width: `${(qi / questions.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-6 shadow-sm">
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-black text-white"
          style={{ background: subjectColor(q.term.subject) }}
        >
          {q.term.subject} · {q.term.group}
        </span>
        {q.askDefinition ? (
          <>
            <p className="mt-4 text-sm font-bold text-[var(--dim)]">
              이 용어의 뜻은?
            </p>
            <p className="mt-1 text-4xl font-black">{q.term.term}</p>
          </>
        ) : (
          <>
            <p className="mt-4 text-sm font-bold text-[var(--dim)]">
              이 뜻에 맞는 용어는?
            </p>
            <p className="mt-1 text-xl font-bold leading-relaxed">
              {quizMeaning(q.term)}
            </p>
          </>
        )}
      </div>

      <div className="mt-3 grid gap-2">
        {q.options.map((opt) => {
          const isAnswer = opt.key === q.term.key;
          const isPicked = picked === opt.key;
          let cls = "bg-[var(--surface)] shadow-sm";
          if (answered && isAnswer)
            cls = "answerChip shadow-sm";
          else if (answered && isPicked)
            cls = "mistakeChip shadow-sm";
          else if (answered) cls = "bg-[var(--surface)] opacity-50 shadow-sm";
          return (
            <button
              key={opt.key}
              type="button"
              disabled={answered}
              onClick={e=>{choose(opt.key);revealReview(e.currentTarget)}}
              className={`rounded-2xl px-5 py-4 text-left font-bold leading-relaxed ${cls}`}
            >
              {q.askDefinition ? quizMeaning(opt) : opt.term}
              {answered && isAnswer && <span className="block text-sm">{isPicked?"✓ 내가 고른 정답":"✓ 정답"}</span>}
              {answered && isPicked && !isAnswer && <span className="block text-sm">✕ 내가 고른 오답</span>}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          role="status"
          className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="answerReview">
            {wasCorrect&&<strong>맞혔어요!</strong>}
            <p className="correctText"><strong>✓ {q.askDefinition?"정답인 뜻":"정답인 용어"}</strong>　{q.askDefinition?quizMeaning(q.term):q.term.term}</p>
            {!wasCorrect&&q.options.filter(opt=>opt.key===picked).map(opt=><p key={opt.key}>
              <strong>내가 고른 {q.askDefinition?"뜻에 맞는 용어":"용어의 뜻"}</strong>　{opt.term} · {quizMeaning(opt)}
            </p>)}
            <WordContrast id={q.term.key} picked={picked}/>
          </div>
          <PlainMeaning term={byId.get(q.term.key)??q.term} picked={picked}/>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setQi((i) => i + 1);
            }}
            className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)]"
          >
            {qi + 1 >= questions.length ? "결과 보기" : "다음 문제"}
          </button>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── 용어 목록 ───────────────────────── */

function TermList({
  terms,
  groupStats,
  onMark,
  onDelete,
  onReset,
  onStudyGroup,
  onStudyGroupRandom,
}: {
  terms: Term[];
  groupStats: GroupStat[];
  onMark: (termKey: string, status: Status) => void;
  onDelete: (id: number) => void;
  onReset: () => void;
  onStudyGroup: (subject: Subject, group: string) => void;
  onStudyGroupRandom: (subject: Subject, group: string) => void;
}) {
  const [query, setQuery] = usePersistentState("list:query", "", isString);
  const [subject, setSubject] = usePersistentState<Subject | "all">(
    "list:subject",
    "all",
    isSubjectOrAll,
  );
  const [group, setGroup] = usePersistentState<string>(
    "list:group",
    "all",
    isString,
  );
  const [status, setStatus] = usePersistentState<Status | "all">(
    "list:status",
    "all",
    isStatusOrAll,
  );
  const [openKey, setOpenKey] = usePersistentState<string | null>(
    "list:open",
    null,
    isNullableString,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const filtered = terms.filter((t) => {
    if (subject !== "all" && t.subject !== subject) return false;
    if (group !== "all" && `${t.subject}|${t.group}` !== group) return false;
    if (status !== "all" && t.status !== status) return false;
    const q = normalizeWord(query.trim());
    if (
      q &&
      !(indexText(t)+"|"+normalizeWord(t.subject+t.group)).includes(q)
    )
      return false;
    return true;
  });

  // 항목 순서대로 묶어서 보여 준다.
  const sections = groupStats
    .map((g) => ({
      stat: g,
      items: filtered.filter(
        (t) => t.subject === g.subject && t.group === g.group,
      ),
    }))
    .filter((sec) => sec.items.length > 0);

  return (
    <section aria-label="용어 목록" className="mt-6">
      <h2 className="text-xl font-black">
        항목별로 나눠 둔 용어 {terms.length}개
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        {TRACK==="공통"?"필기 3과목과 법률 표현":SUBJECTS.length+"과목"} · 세부 항목 {groupStats.length}개
        항목마다 외운 개수를 보고, 그 항목만 카드로 외우거나 랜덤으로 섞어
        공부할 수 있어요.
      </p>

      <label className="mt-4 block">
        <span className="sr-only">용어 검색</span>
        <input
          aria-label="용어 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="용어·쉬운 말·예시 찾기"
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3.5 font-bold outline-none focus:border-[var(--accent)]"
        />
      </label>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="과목 고르기">
        <FilterChip
          label={`전체 과목 ${terms.length}`}
          active={subject === "all" && group === "all"}
          onClick={() => {
            setSubject("all");
            setGroup("all");
          }}
        />
        {SUBJECTS.map((s) => (
          <FilterChip
            key={s.id}
            label={`${s.label} ${terms.filter((t) => t.subject === s.id).length}`}
            active={subject === s.id}
            onClick={() => {
              setSubject(s.id);
              setGroup("all");
            }}
          />
        ))}
      </div>

      <label className="mt-3 block">
        <span className="mb-1 block text-sm font-black">세부 항목</span>
        <select
          aria-label="세부 항목 고르기"
          value={group}
          onChange={(e) => {
            const v = e.target.value;
            setGroup(v);
            if (v !== "all") {
              const [subj] = v.split("|");
              const found = SUBJECTS.find((x) => x.id === subj);
              if (found) setSubject(found.id);
            }
          }}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-bold outline-none focus:border-[var(--accent)]"
        >
          <option value="all">
            {subject === "all"
              ? `모든 항목 (${groupStats.length}개 항목)`
              : `${subject} 모든 항목`}
          </option>
          {SUBJECTS.filter((s) => subject === "all" || s.id === subject).map(
            (s) => (
              <optgroup key={s.id} label={s.label}>
                {groupStats
                  .filter((g) => g.subject === s.id)
                  .map((g) => (
                    <option
                      key={`${g.subject}|${g.group}`}
                      value={`${g.subject}|${g.group}`}
                    >
                      {g.group} · {g.total}개 (외움 {g.know})
                    </option>
                  ))}
              </optgroup>
            ),
          )}
        </select>
      </label>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="암기 상태 고르기">
        <FilterChip label="모든 상태" active={status === "all"} onClick={() => setStatus("all")} />
        {(Object.keys(STATUS_META) as Status[]).map((s) => (
          <FilterChip
            key={s}
            label={STATUS_META[s].label}
            active={status === s}
            onClick={() => setStatus(s)}
          />
        ))}
      </div>

      <p className="mt-4 text-sm font-bold text-[var(--dim)]">
        {filtered.length}개 용어 · {sections.length}개 항목
      </p>

      <div className="mt-2 grid grid-cols-1 gap-6">
        {sections.map(({ stat, items }) => (
          <div key={`${stat.subject}|${stat.group}`}>
            <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
              <div className="flex flex-wrap items-baseline gap-2">
                <span
                  className="rounded-full px-2.5 py-1 text-xs font-black text-white"
                  style={{ background: subjectColor(stat.subject) }}
                >
                  {stat.subject}
                </span>
                <h3 className="text-lg font-black">{stat.group}</h3>
                <span className="ml-auto text-sm font-bold text-[var(--dim)]">
                  {stat.total}개 중 {stat.know}개 외움
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                <div
                  className="h-full rounded-full bg-[var(--mint)] transition-all"
                  style={{
                    width: `${stat.total ? (stat.know / stat.total) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-xs font-bold text-[var(--dim)]">
                헷갈려요 {stat.learning} · 몰라요 {stat.unknown} · 아직 안 봄{" "}
                {stat.unstudied}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onStudyGroup(stat.subject, stat.group)}
                  className="rounded-xl bg-[var(--accent)] py-2.5 text-sm font-black text-[var(--on-accent)]"
                >
                  이 항목 카드로 외우기
                </button>
                <button
                  type="button"
                  onClick={() => onStudyGroupRandom(stat.subject, stat.group)}
                  className="rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-black text-[var(--accent)]"
                >
                  🎲 이 항목 랜덤으로
                </button>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-2">
              {items.map((t) => {
                const open = openKey === t.key;
                return (
                  <article
                    key={t.key}
                    className="rounded-[var(--radius)] bg-[var(--surface)] shadow-sm"
                    style={{ borderLeft: `6px solid ${subjectColor(t.subject)}` }}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenKey(open ? null : t.key)}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                    >
                      <span
                        aria-hidden
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ background: STATUS_META[t.status].color }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-black">
                          {t.term}
                          {t.custom && (
                            <span className="ml-2 rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">
                              내가 추가
                            </span>
                          )}
                        </span>
                        {!open&&<span className="block truncate text-sm text-[var(--dim)]">{t.group}</span>}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-[var(--dim)]">
                        {catLabel(t.category)}
                      </span>
                      <span aria-hidden className="shrink-0 font-black text-[var(--dim)]">
                        {open ? "−" : "+"}
                      </span>
                    </button>
                    {open && (
                      <div className="px-4 pb-4">
                        <p className="text-sm font-black text-[var(--accent)]">
                          {t.subject} · {t.group}
                        </p>
                        <PlainMeaning term={t}/>
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {(["unknown", "learning", "know"] as Status[]).map((s) => (
                            <button
                              key={s}
                              type="button"
                              aria-pressed={t.status === s}
                              onClick={() => onMark(t.key, s)}
                              className={`rounded-xl py-2.5 text-sm font-black ${
                                t.status === s
                                  ? "text-white"
                                  : "bg-[var(--surface2)] text-[var(--dim)]"
                              }`}
                              style={
                                t.status === s
                                  ? { background: STATUS_META[s].color, color: s==="learning"?"#533400":"var(--on-accent)" }
                                  : undefined
                              }
                            >
                              {STATUS_META[s].label}
                            </button>
                          ))}
                        </div>
                        {t.custom && t.customId !== null && (
                          <button
                            type="button"
                            onClick={() => onDelete(t.customId as number)}
                            className="mt-3 text-sm font-bold text-[var(--coral)]"
                          >
                            이 용어 삭제하기
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center text-[var(--dim)] shadow-sm">
            찾는 용어가 없어요. 검색어나 과목·항목을 바꿔 보세요.
          </p>
        )}
      </div>

      <div className="mt-8 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm">
        <p className="font-black">암기 기록 초기화</p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          알아요·헷갈려요 표시와 퀴즈 기록을 모두 지우고 처음부터 시작해요.
          내가 추가한 용어는 남아요.
        </p>
        {confirmReset ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirmReset(false);
              }}
              className="rounded-xl py-3 font-black text-white"
              style={{ background: "var(--coral)", color: "var(--on-accent)" }}
            >
              정말 초기화하기
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl bg-[var(--surface2)] py-3 font-black"
            >
              취소
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-3 rounded-xl bg-[var(--surface2)] px-5 py-3 font-black text-[var(--coral)]"
          >
            기록 초기화하기
          </button>
        )}
      </div>
    </section>
  );
}

/* ───────────────────────── 용어 추가 ───────────────────────── */

function AddTerm({
  customTerms,
  groupStats,
  onAdded,
  onDelete,
}: {
  customTerms: Term[];
  groupStats: GroupStat[];
  onAdded: () => void;
  onDelete: (id: number) => void;
}) {
  const [term, setTerm] = usePersistentState("add:term", "", isString);
  const [category, setCategory] = usePersistentState<Category>(
    "add:category",
    "contract",
    isCategory,
  );
  const [subject, setSubject] = usePersistentState<Subject>(
    "add:subject",
    SUBJECTS[0]!.id,
    isSubject,
  );
  const [group, setGroup] = usePersistentState("add:group", "", isString);
  const [easy, setEasy] = usePersistentState("add:easy", "", isString);
  const [example, setExample] = usePersistentState("add:example", "", isString);
  const [memory, setMemory] = usePersistentState("add:memory", "", isString);
  const [error, setError] = useState("");

  const add = useMutation({
    mutationFn: () =>
      api.addTerm({
        term: term.trim(),
        category,
        subject,
        group: group.trim() || "내가 추가한 용어",
        easy: easy.trim(),
        example: example.trim(),
        memory: memory.trim(),
      }),
    onSuccess: () => {
      setTerm("");
      setEasy("");
      setExample("");
      setMemory("");
      setError("");
      onAdded();
    },
    onError: () => setError("저장하지 못했어요. 입력 내용을 확인해 주세요."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!term.trim()) {
      setError("용어를 입력해 주세요.");
      return;
    }
    if (!easy.trim()) {
      setError("쉬운 풀이를 입력해 주세요. 내 말로 풀어 쓰면 더 잘 외워져요.");
      return;
    }
    setError("");
    add.mutate();
  };

  const inputCls =
    "w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-bold outline-none focus:border-[var(--accent)]";

  return (
    <section aria-label="용어 추가" className="mt-6">
      <h2 className="text-xl font-black">책에서 만난 용어, 직접 추가해요</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        교재를 보다가 막히는 용어가 나오면 여기에 적어 두세요. 과목과
        세부 항목을 골라 두면 항목별 카드·랜덤 공부와 퀴즈에도 같이
        나와요.
      </p>

      <form
        onSubmit={submit}
        className="mt-4 grid gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <label className="block">
          <span className="mb-1 block text-sm font-black">용어</span>
          <input
            {...FIELDS.addTerm.term}
            aria-label="용어"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="예) 보험목적"
            className={inputCls}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-black">과목</span>
            <select
              aria-label="과목"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value as Subject);
                setGroup("");
              }}
              className={inputCls}
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-black">분류</span>
            <select
              aria-label="분류"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className={inputCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm font-black">
            세부 항목 (선택)
          </span>
          <input
            {...FIELDS.addTerm.group}
            aria-label="세부 항목"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            placeholder="기존 항목을 고르거나 새로 적어 보세요"
            list="term-group-suggestions"
            className={inputCls}
          />
          <datalist id="term-group-suggestions">
            {groupStats
              .filter((g) => g.subject === subject)
              .map((g) => (
                <option key={`${g.subject}|${g.group}`} value={g.group} />
              ))}
          </datalist>
          <span className="mt-1 block text-xs font-bold text-[var(--dim)]">
            비워 두면 “내가 추가한 용어” 항목에 들어가요.
          </span>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-black">
            쉬운 풀이 (내 말로)
          </span>
          <textarea
            {...FIELDS.addTerm.easy}
            aria-label="쉬운 풀이"
            value={easy}
            onChange={(e) => setEasy(e.target.value)}
            placeholder="처음 듣는 사람에게 내 말로 설명해 보세요"
            rows={3}
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-black">
            일상 예시 (선택)
          </span>
          <textarea
            {...FIELDS.addTerm.example}
            aria-label="일상 예시"
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder="자전거, 용돈 같은 일상 예로 적어 보세요"
            rows={2}
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-black">
            한 줄 암기 (선택)
          </span>
          <input
            {...FIELDS.addTerm.memory}
            aria-label="한 줄 암기"
            value={memory}
            onChange={(e) => setMemory(e.target.value)}
            placeholder="예) 가액 = 진짜 값"
            className={inputCls}
          />
        </label>
        {error && (
          <p role="alert" className="font-bold text-[var(--coral)]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={add.isPending}
          className="rounded-2xl bg-[var(--accent)] py-3.5 text-lg font-black text-[var(--on-accent)] disabled:opacity-50"
        >
          {add.isPending ? "저장하는 중…" : "용어 추가하기"}
        </button>
      </form>

      {customTerms.length > 0 && (
        <div className="mt-6">
          <h3 className="font-black">내가 추가한 용어 {customTerms.length}개</h3>
          <div className="mt-2 grid grid-cols-1 gap-2">
            {customTerms.map((t) => (
              <div
                key={t.key}
                className="flex items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3 shadow-sm"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-black">{t.term}</span>
                  <span className="block truncate text-sm text-[var(--dim)]">
                    {t.subject} · {t.group} — {t.easy}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`${t.term} 삭제하기`}
                  onClick={() => t.customId !== null && onDelete(t.customId)}
                  className="shrink-0 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-sm font-bold text-[var(--coral)]"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
