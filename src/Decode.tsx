import {AiStudyHistory} from "./components/AiStudyHistory"
import {PdfStudy} from "./components/PdfStudy"
import {AnswerText} from "./components/AnswerText"
import {LocalPhoto} from "./components/LocalPhoto"
import {readPassage as lookup} from "./lib/plain"
import {PlainMeaning} from "./components/PlainMeaning"
import {isFileMode} from "./lib/ai"
import {SUBJECTS,TRACK} from "./course"
import {TERMS as localTerms} from "./lib/catalog"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FIELDS } from "./fields";
import { api, type ApiResponse } from "./api";
import { useJobs } from "./jobs";
import {
  isNullableNumber,
  isOneOf,
  isString,
  isStringArray,
  scrollPageToTop,
  usePersistentState,
} from "./persist";


type Passage = ApiResponse<typeof api, "listPassages">["passages"][number];
type Annotation = Passage["result"]["annotations"][number];
const passagePageSize = 8;



// 실제 기출이 아니라, 풀기 기능을 연습하려고 만든 조문·문제 스타일 문장
const PRACTICE: { label: string; subject: string; text: string }[] = [
  {
    label: "연습 1 · 고지의무 조문 스타일",
    subject: "보험계약법",
    text: "보험계약자 또는 피보험자가 고의 또는 중대한 과실로 인하여 중요한 사항을 고지하지 아니하거나 부실의 고지를 한 때에는 보험자는 그 사실을 안 날부터 1개월 이내이고 계약을 체결한 날부터 3년 이내인 경우에 계약을 해지할 수 있다. 다만, 보험자가 계약 당시에 그 사실을 알았거나 중대한 과실로 인하여 알지 못한 때에는 그러하지 아니하다.",
  },
  {
    label: "연습 2 · 일부보험 계산 문제 스타일",
    subject: "보험계약법",
    text: "보험가액이 1억 원인 건물에 보험금액 6,000만 원으로 화재보험에 가입하였다. 화재로 5,000만 원의 손해가 발생한 경우, 다른 약정이 없다면 보험자가 보상하여야 할 금액은 얼마인가? ① 6,000만 원 ② 5,000만 원 ③ 3,000만 원 ④ 1,000만 원",
  },
  {
    label: "연습 3 · 보험자대위 설명 스타일",
    subject: "손해사정이론",
    text: "보험자가 보험금액을 지급한 때에는 그 지급한 금액의 한도에서 보험계약자 또는 피보험자가 제3자에 대하여 가지는 권리를 취득한다. 다만, 보험자가 보상할 금액의 일부를 지급한 때에는 피보험자의 권리를 해하지 아니하는 범위에서 그 권리를 행사할 수 있다.",
  },
];

// 수험서 법률 말투 번역표 (자주 나오는 표현)
const SPEECH: [string, string][] = [
  ["다만 ~ 그러하지 아니하다", "그런데 이럴 때는 예외예요"],
  ["~하여야 한다", "꼭 해야 해요 (의무)"],
  ["~할 수 있다", "해도 되고 안 해도 돼요 (선택)"],
  ["~하지 아니하면", "~하지 않으면"],
  ["~로 본다 (간주)", "실제로 아니어도 그런 셈 쳐요"],
  ["추정한다", "일단 그렇다고 보되, 반대 증거로 뒤집기 가능"],
  ["준용한다", "다른 조문 규칙을 빌려다 써요"],
  ["대항하지 못한다", "상대에게 그 주장을 못 해요"],
  ["소급하여 효력을 잃는다", "정해진 과거 시점부터 효력이 없어져요"],
  ["각호의 어느 하나", "목록 중 하나라도 해당하면"],
  ["전단 / 후단", "문장의 앞부분 / 뒷부분"],
  ["이 경우에", "방금 말한 그 상황에서는"],
];

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 원문에서 필기한 단어에 형광펜을 칠한다
function highlight(text: string, words: string[]): ReactNode {
  const usable = [...new Set(words.filter((w) => w && text.includes(w)))].sort(
    (a, b) => b.length - a.length,
  );
  if (!usable.length) return text;
  const re = new RegExp(`(${usable.map(escapeRegExp).join("|")})`, "g");
  return text.split(re).map((chunk, i) =>
    usable.includes(chunk) ? (
      <mark
        key={i}
        className="rounded px-0.5 font-bold text-inherit"
        style={{ background: "color-mix(in srgb, var(--amber) 45%, transparent)" }}
      >
        {chunk}
      </mark>
    ) : (
      <span key={i}>{chunk}</span>
    ),
  );
}


export function Decode({
  termNames,
  onNotice,
}: {
  termNames: Set<string>;
  onNotice: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const jobs = useJobs();
  const [text, setText] = usePersistentState("decode:text", "", isString);
  const [subject, setSubject] = usePersistentState<string>(
    "decode:subject",
    "",
    isOneOf<string>("",...SUBJECTS),
  );
  const [error, setError] = useState("");
  const [selected, setSelectedState] = useState<Passage | null>(null);
  const [passagePage, setPassagePage] = useState(1);
  const passageList = useRef<HTMLElement>(null);
  // 보던 풀이 기록의 번호만 남겨 두고, 새로고침 뒤 기록 목록에서 다시 찾는다.
  const [selectedId, setSelectedId] = usePersistentState<number | null>(
    "decode:selected",
    null,
    isNullableNumber,
  );
  const setSelected = useCallback(
    (passage: Passage | null) => {
      setSelectedState(passage);
      setSelectedId(passage && passage.id >= 0 ? passage.id : null);
    },
    [setSelectedId],
  );
  const [addedWords, setAddedWords] = usePersistentState<string[]>(
    "decode:added-words",
    [],
    isStringArray,
  );
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const materialsRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const history = useQuery({
    queryKey: ["passages"],
    queryFn: () => api.listPassages({}),
    staleTime: 30_000,
  });

  // 문장·사진 분석도 백그라운드 작업으로 건다. 다른 탭에서 공부해도
  // 계속 분석되고, 끝나면 아래 알림으로 알려 준다.
  const [decodePending, setDecodePending] = useState(false);
  const [photoPending, setPhotoPending] = useState(false);

  const startDecode = (submittedText: string, submittedSubject: string) => {
    setDecodePending(true);
    jobs
      .start(
        {
          kind: "decode",
          label: submittedSubject
            ? `${submittedSubject} 문장 풀기`
            : "문장 풀기",
          tab: "decode",
          targetFromResult: (passage) => ({ passageId: passage.id }),
        },
        () =>
          api.decodePassage({
            text: submittedText,
            subject: submittedSubject,
          }),
      )
      .then((passage) => {
        setSelected(passage);
        setPassagePage(1);
        setError("");
        queryClient.invalidateQueries({ queryKey: ["passages"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      })
      .catch((e: unknown) =>
        setError(
          e instanceof Error && e.message
            ? `풀지 못했어요. ${e.message}`
            : "풀지 못했어요. 잠시 뒤 다시 눌러 주세요.",
        ),
      )
      .finally(() => setDecodePending(false));
  };

  const startPhoto = (args: { dataBase64: string; mimeType: string }) => {
    const submittedSubject = subject;
    setPhotoPending(true);
    jobs
      .start(
        {
          kind: "photo",
          label: submittedSubject
            ? `${submittedSubject} 사진 풀기`
            : "사진 풀기",
          tab: "decode",
          targetFromResult: (passage) => ({ passageId: passage.id }),
        },
        () => api.decodePhoto({ ...args, subject: submittedSubject }),
      )
      .then((passage) => {
        setSelected(passage);
        setPassagePage(1);
        setError("");
        queryClient.invalidateQueries({ queryKey: ["passages"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      })
      .catch((e: unknown) =>
        setError(
          e instanceof Error && e.message
            ? `사진을 풀지 못했어요. ${e.message}`
            : "사진을 풀지 못했어요. 더 밝고 선명하게 다시 찍어 올려 주세요.",
        ),
      )
      .finally(() => setPhotoPending(false));
  };

  // 분석 완료 알림을 눌렀을 때 그 풀이를 바로 보여 준다
  const focusHandledRef = useRef(0);
  const passagesForFocus = history.data?.passages;
  useEffect(() => {
    const focus = jobs.focus;
    if (!focus || focus.tab !== "decode" || !focus.passageId) return;
    if (focusHandledRef.current === focus.nonce) return;
    const index = passagesForFocus?.findIndex((p) => p.id === focus.passageId) ?? -1;
    if (!passagesForFocus || index < 0) {
      queryClient.invalidateQueries({ queryKey: ["passages"] });
      return;
    }
    focusHandledRef.current = focus.nonce;
    setSelected(passagesForFocus[index]);
    setPassagePage(Math.floor(index / passagePageSize) + 1);
  }, [jobs.focus, passagesForFocus, queryClient, setSelected]);

  // 새로고침 전에 보던 풀이를 기록 목록이 도착하면 다시 열어 준다.
  useEffect(() => {
    if (selectedId === null || selected?.id === selectedId) return;
    if (!passagesForFocus) return;
    const index = passagesForFocus.findIndex((p) => p.id === selectedId);
    if (index >= 0) {
      setSelectedState(passagesForFocus[index]);
      setPassagePage(Math.floor(index / passagePageSize) + 1);
    } else setSelectedId(null);
  }, [passagesForFocus, selected, selectedId, setSelectedId]);

  // 사진을 읽을 수 있는 크기(JPEG)로 줄여서 보낸다
  const handlePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      const bitmap = await createImageBitmap(file);
      // 글자를 읽을 수 있는 선에서 줄여 보내면 업로드와 분석이 빨라진다
      const maxSide = 1600;
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) throw new Error("canvas");
      ctx2d.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      setPhotoPreview(dataUrl);
      const dataBase64 = dataUrl.split(",")[1] ?? "";
      startPhoto({ dataBase64, mimeType: "image/jpeg" });
    } catch {
      setError(
        "사진을 읽지 못했어요. 다른 사진으로 다시 올려 주세요.",
      );
    }
  };

  const remove = useMutation({
    mutationFn: (id: number) => api.deletePassage({ id }),
    onSuccess: (_data, id) => {
      if (selected?.id === id) setSelected(null);
      onNotice("이 기기의 지문 기록 한 건을 삭제했어요. AI 풀이 학습 기록은 그대로예요.");
      queryClient.invalidateQueries({ queryKey: ["passages"] });
    },
    onError: () => onNotice("삭제하지 못했어요."),
  });

  const addWord = useMutation({
    mutationFn: (a: Annotation) =>
      api.addTerm({
        term: a.word,
        category: a.category,
        easy: a.easy,
        example: a.here ? `지문에서는: ${a.here}` : "",
        memory: "",
      }),
    onSuccess: (_data, a) => {
      setAddedWords((prev) =>
        prev.includes(a.word) ? prev : [...prev, a.word],
      );
      onNotice(`“${a.word}”을(를) 내 용어에 추가했어요. 카드와 퀴즈에도 나와요.`);
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => onNotice("용어를 추가하지 못했어요."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 10) {
      setError("풀어 볼 문장을 조금 더 길게 붙여넣어 주세요. 수험서 한 문단이나 문제 지문 전체가 좋아요.");
      return;
    }
    setError("");
    startDecode(text.trim(), subject);
  };

  const passages = history.data?.passages ?? [];
  const pages = Math.ceil(passages.length / passagePageSize);
  const page = Math.min(passagePage, Math.max(1, pages));
  const turnPage = (next: number) => {
    setPassagePage(next);
    passageList.current?.scrollIntoView({block:"start"});
  };
  const wordsInText=[...lookup(text.slice(0,30000)).keys()]

  return (
    <section aria-label="문장 풀기" className="mt-6">
      <h2 className="text-xl font-black">문장 · 사진 · PDF 풀기</h2>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className="rounded-xl bg-[var(--accent)] p-3 font-black text-[var(--on-accent)]"
          onClick={()=>materialsRef.current?.scrollIntoView({block:"start"})}>사진 · PDF 열기</button>
        <button type="button" className="rounded-xl bg-[var(--surface)] p-3 font-black text-[var(--accent)]"
          onClick={()=>historyRef.current?.scrollIntoView({block:"start"})}>풀이 기록 보기</button>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">사진과 PDF 원본은 보관하지 않아요. 새 AI 풀이 글은 기기와 백업에 남고 이메일 연동 시 동기화돼요.</p>
      <h3 className="mt-5 font-black">지문 속 용어 찾기</h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">문장을 붙여 넣으면 인터넷 없이 쉬운 뜻과 시험 표현을 볼 수 있어요.</p>
      <LocalPhoto onText={s=>{setText(s);setError("")}}/>
      <form
        onSubmit={submit}
        className="mt-4 grid gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="과목 고르기">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={subject === s}
              onClick={() => setSubject(subject === s ? "" : s)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${
                subject === s
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="sr-only">풀어 볼 문장</span>
          <textarea
            {...FIELDS.decodePassage.text}
            aria-label="풀어 볼 문장"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="용어나 지문을 붙여 넣으세요."
            rows={4}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface2)] px-4 py-3 leading-relaxed outline-none focus:border-[var(--accent)]"
          />
        </label>
        <div className="flex items-center justify-between text-xs font-bold text-[var(--dim)]">
          <span>{text.trim().length.toLocaleString()}자</span>
          {text && (
            <button
              type="button"
              onClick={() => setText("")}
              className="rounded-full bg-[var(--surface2)] px-3 py-1 font-bold"
            >
              지우기
            </button>
          )}
        </div>
        {text.trim()&&<div className="grid grid-cols-1 gap-2" aria-label="찾은 용어">
          {wordsInText.length===0?<p className="text-sm text-[var(--dim)]">이 과정의 용어집에서 찾지 못했어요.</p>:wordsInText.map(t=><article key={t.key} className="rounded-xl bg-[var(--surface2)] p-3">
           <h3 className="font-black text-[var(--accent)]">{t.term}</h3><span className="text-sm">{t.subject}</span>
           <PlainMeaning term={t}/>
          </article>)}
        </div>}
        {error && (
          <p role="alert" className="font-bold text-[var(--coral)]">
            {error}
          </p>
        )}
        {!isFileMode()&&<button
          type="submit"
          disabled={decodePending}
          className="rounded-2xl bg-[var(--accent)] py-3.5 text-lg font-black text-[var(--on-accent)] disabled:opacity-50"
        >
          {decodePending
            ? "필기하는 중이에요 · 다른 탭으로 가도 계속돼요"
            : "AI로 지문 전체 풀기"}
        </button>}
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {(TRACK==="공통"?PRACTICE:SUBJECTS.map(s=>{const term=localTerms.find(t=>t.subject===s)!;return {subject:s,label:term.term,text:term.term+" — "+term.example}})).map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setText(p.text);
              setSubject(p.subject);
              setError("");
            }}
            className="rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-sm font-bold text-[var(--accent)] shadow-sm"
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-[var(--dim)]">
        연습 문장은 실제 기출이 아니라, 풀기 기능을 써 보려고 만든 문장이에요.
      </p>

      <div ref={materialsRef} className="scroll-mt-4">
      {isFileMode()?<><p className="mt-3 text-sm text-[var(--dim)]">PDF 미리보기와 용어 찾기는 이 기기에서 할 수 있어요. AI 풀이는 온라인 앱에서 이용하세요.</p><PdfStudy subject={subject}/></>:<>
      <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm">
        <h3 className="font-black">사진 · PDF로 용어와 문제 풀기</h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          개인정보는 미리 가려 주세요. 사진은 선택 즉시, PDF는 요청한 쪽만 AI에 보내요. API 키가 필요하며 사용료가 발생할 수 있어요.
        </p>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          aria-label="카메라로 사진 찍기"
          className="sr-only"
          onChange={handlePhoto}
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          aria-label="사진첩에서 사진 고르기"
          className="sr-only"
          onChange={handlePhoto}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={photoPending}
            onClick={() => cameraRef.current?.click()}
            className="rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)] disabled:opacity-50"
          >
            사진 찍어 올리기
          </button>
          <button
            type="button"
            disabled={photoPending}
            onClick={() => galleryRef.current?.click()}
            className="rounded-2xl bg-[var(--surface2)] py-3.5 font-black text-[var(--accent)] disabled:opacity-50"
          >
            사진첩에서 고르기
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">1차와 2차의 관련 자료를 찾아 함께 보내요. 법령·약관은 실시간으로 확인하지 않아요.</p>
        <PdfStudy subject={subject}/>
        {photoPreview && (
          <img
            src={photoPreview}
            alt="올린 수험서 페이지 사진"
            className="mt-3 max-h-72 w-full rounded-2xl object-contain"
          />
        )}
        {photoPending && (
          <p role="status" className="mt-3 font-bold text-[var(--accent)]">
            사진을 읽고 필기하는 중이에요. 다른 탭에서 공부해도 분석은
            계속되고, 끝나면 알려 드려요.
          </p>
        )}
      </div>

      </>}
      </div>
      {selected && (
        <PassageResult
          passage={selected}
          termNames={termNames}
          addedWords={new Set(addedWords)}
          onAddWord={(a) => addWord.mutate(a)}
        />
      )}

      <div ref={historyRef} className="scroll-mt-4"><AiStudyHistory/></div>
      <section aria-label="법률 말투 번역표" className="mt-8">
        <h3 className="text-lg font-black">법률 말투 번역표</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          수험서 문장이 어렵게 느껴지는 건 이 말투 때문인 경우가 많아요. 이
          표만 알아도 문장이 훨씬 잘 읽혀요.
        </p>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          {SPEECH.map(([hard, easy]) => (
            <div
              key={hard}
              className="rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3 shadow-sm"
            >
              <dt className="font-black">{hard}</dt>
              <dd className="mt-0.5 text-sm leading-relaxed text-[var(--dim)]">
                → {easy}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
          <p className="font-black">긴 문장 읽는 순서</p>
          <ol className="mt-2 grid gap-1.5 leading-relaxed text-[var(--dim)]">
            <li>1. 주어 찾기 — 누가 하는 일인지 먼저 동그라미 쳐요.</li>
            <li>2. 부정 표현 찾기 — “아니하다, 못한다, 없다”에 밑줄 쳐요.</li>
            <li>3. 숫자·기간 찾기 — 개월, 년, 비율은 시험 함정 1순위예요.</li>
            <li>4. “다만” 뒤 읽기 — 예외가 진짜 답인 경우가 많아요.</li>
          </ol>
        </div>
      </section>

      {passages.length > 0 && (
        <section ref={passageList} aria-label="풀어 본 기록" className="mt-8 scroll-mt-40">
          <h3 className="text-lg font-black">이 기기에서 풀어 본 지문 {passages.length}개</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">새 지문은 해설과 용어만 보관해요. 원문 대조는 새로고침 전까지만 가능해요. 이전 버전에 저장한 원문과 입력칸의 임시 글은 그대로 남아요. 이 목록은 AI 풀이 학습 기록과 별개이며 백업과 동기화에서 제외돼요.</p>
          <div className="mt-3 grid gap-2">
            {passages.slice((page-1)*passagePageSize, page*passagePageSize).map((p) => (
              <div
                key={p.id}
                className={`min-w-0 overflow-hidden rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm ${
                  selected?.id === p.id ? "outline-2 outline-[var(--accent)]" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelected(p);
                    scrollPageToTop();
                  }}
                  className="block w-full min-w-0 text-left"
                >
                  <span className="text-xs font-bold text-[var(--dim)]">
                    {new Date(p.createdAt).toLocaleDateString("ko-KR", {
                      month: "long",
                      day: "numeric",
                    })}
                    {p.subject && ` · ${p.subject}`}
                  </span>
                  <span className="mt-1 block break-words font-black leading-relaxed">
                    {p.result.oneLine}
                  </span>
                  <span className="mt-1 block max-w-full truncate text-sm text-[var(--dim)]">
                    {p.id < 0 ? "이 창에서만 보기 · 미저장" : p.original || p.result.annotations.map(a => a.word).join(" · ")}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="이 기록 삭제하기"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (window.confirm("이 기기의 지문 기록 한 건을 삭제할까요? 포함된 원문도 함께 삭제돼요. AI 풀이 학습 기록과 입력칸의 글은 그대로 남아요.")) remove.mutate(p.id);
                  }}
                  className="mt-2 text-sm font-bold text-[var(--coral)]"
                >
                  삭제하기
                </button>
              </div>
            ))}
          </div>
          {pages > 1 && <nav aria-label="지문 기록 페이지" className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="min-h-11 rounded-xl bg-[var(--surface)] px-3 font-bold disabled:opacity-50"
              disabled={page === 1} onClick={() => turnPage(page-1)}>이전</button>
            <span role="status">{page} / {pages}</span>
            <button type="button" className="min-h-11 rounded-xl bg-[var(--surface)] px-3 font-bold disabled:opacity-50"
              disabled={page === pages} onClick={() => turnPage(page+1)}>다음</button>
          </nav>}
        </section>
      )}
    </section>
  );
}

function PassageResult({
  passage,
  termNames,
  addedWords,
  onAddWord,
}: {
  passage: Passage;
  termNames: Set<string>;
  addedWords: Set<string>;
  onAddWord: (a: Annotation) => void;
}) {
  const r = passage.result;
  const words = r.annotations.map((a) => a.word);
  return (
    <article
      aria-label="풀이 결과"
      className="mt-6 rounded-[20px] bg-[var(--surface)] p-5 shadow-md"
    >
      {passage.id < 0 && <p role="alert" className="mb-3 font-bold">이 기기의 지문 목록에 저장하지 못했어요. 필요한 내용은 새로고침 전에 복사해 주세요.</p>}
      {!passage.original && <p className="mb-3 text-sm text-[var(--dim)]">기기에 보관한 해설과 용어예요. 이 기록에는 지문과 보기 원문이 없어요.</p>}
      <p className="text-sm font-black text-[var(--accent)]">한 문장으로 말하면</p>
      <p className="mt-1 text-xl font-black leading-relaxed">{r.oneLine}</p>

      {r.parts.length > 0 && (
        <>
          <h3 className="mt-6 font-black">원문 ↔ 쉬운 말, 번갈아 보기</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            원문 한 조각을 읽고, 바로 아래 쉬운 말을 보세요. 이렇게 붙여서
            보면 나중에 원문만 봐도 쉬운 뜻이 바로 떠올라요.
          </p>
          <ol className="mt-3 grid gap-2.5">
            {r.parts.map((part, i) => (
              <li
                key={i}
                className="overflow-hidden rounded-2xl bg-[var(--surface2)]"
              >
                <div className="px-4 py-3">
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-black text-[var(--dim)]">
                    원문
                  </span>
                  <p className="mt-1.5 leading-[1.85] text-[var(--dim)]">
                    {highlight(part.original, words)}
                  </p>
                </div>
                <div
                  className="px-4 py-3"
                  style={{
                    background:
                      "color-mix(in srgb, var(--accent) 10%, var(--surface))",
                  }}
                >
                  <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-black text-[var(--on-accent)]">
                    쉬운 말
                  </span>
                  <p className="mt-1.5 text-[17px] font-bold leading-[1.85]">
                    {part.easy}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <details className="mt-3 rounded-2xl bg-[var(--surface2)] px-4 py-3">
        <summary className="cursor-pointer font-black text-[var(--accent)]">
          쉬운 말만 쭉 이어서 읽어 보기
        </summary>
        <p className="mt-2 whitespace-pre-wrap text-[17px] font-bold leading-[1.9]">
          {r.easyRewrite}
        </p>
      </details>

      {passage.original && <details className="mt-2 rounded-2xl bg-[var(--surface2)] px-4 py-3">
        <summary className="cursor-pointer font-black text-[var(--accent)]">
          원문 전체 보기 (어려운 단어에 형광펜)
        </summary>
        <p className="mt-2 whitespace-pre-wrap leading-[1.9] text-[var(--dim)]">
          {highlight(passage.original, words)}
        </p>
      </details>}

      {r.annotations.length > 0 && (
        <>
          <h3 className="mt-6 font-black">단어 필기</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {r.annotations.map((a) => {
              const known = termNames.has(a.word) || addedWords.has(a.word);
              return (
                <div
                  key={a.word}
                  className="rounded-2xl bg-[var(--surface2)] px-4 py-3"
                >
                  <p className="font-black">
                    <span
                      className="rounded px-1"
                      style={{
                        background:
                          "color-mix(in srgb, var(--amber) 45%, transparent)",
                      }}
                    >
                      {a.word}
                    </span>
                  </p>
                  <p className="mt-1 leading-relaxed">{a.easy}</p>
                  {a.here && (
                    <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                      이 지문에서는: {a.here}
                    </p>
                  )}
                  {known ? (
                    <p className="mt-2 text-sm font-bold text-[var(--mint)]">
                      용어집에 있어요
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddWord(a)}
                      className="mt-2 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-black text-[var(--accent)] shadow-sm"
                    >
                      + 내 용어에 추가
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {r.questionAsk && (
        <>
          <h3 className="mt-6 font-black">이 문제가 묻는 것</h3>
          <p className="mt-2 font-bold leading-relaxed">{r.questionAsk}</p>
        </>
      )}

      {r.choices.length > 0 && (
        <>
          <h3 className="mt-6 font-black">{r.choices.some(c=>c.original) ? "보기 원문 ↔ 쉬운 말" : "보기별 쉬운 풀이"}</h3>
          <ol className="mt-3 grid gap-2.5">
            {r.choices.map((c) => (
              <li
                key={c.label}
                className="overflow-hidden rounded-2xl bg-[var(--surface2)]"
              >
                {c.original && (
                  <div className="px-4 py-3">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-[var(--accent)]">
                        {c.label}
                      </span>
                      <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-black text-[var(--dim)]">
                        원문
                      </span>
                    </p>
                    <p className="mt-1.5 leading-[1.85] text-[var(--dim)]">
                      {highlight(c.original, words)}
                    </p>
                  </div>
                )}
                <div
                  className="px-4 py-3"
                  style={{
                    background:
                      "color-mix(in srgb, var(--accent) 10%, var(--surface))",
                  }}
                >
                  <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-black text-[var(--on-accent)]">
                    쉬운 말{!c.original && ` ${c.label}`}
                  </span>
                  <p className="mt-1.5 text-[17px] font-bold leading-[1.85]">
                    {c.easy}
                  </p>
                  {c.note && (
                    <div className="mt-2 text-[var(--dim)]"><AnswerText text={c.note}/></div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      {r.answerWhy && (
        <div
          className="mt-5 rounded-2xl px-4 py-4"
          style={{
            background: "color-mix(in srgb, var(--mint) 14%, var(--surface))",
          }}
        >
          <h3 className="font-black">그래서, 왜 이게 정답일까요?</h3>
          <div className="mt-2"><AnswerText text={r.answerWhy}/></div>
        </div>
      )}

      {r.traps.length > 0 && (
        <>
          <h3 className="mt-6 font-black text-[var(--coral)]">여기서 헷갈리기 쉬워요</h3>
          <ul className="mt-2 grid gap-1.5 leading-relaxed">
            {r.traps.map((t, i) => (
              <li key={i}>· {t}</li>
            ))}
          </ul>
        </>
      )}

      {r.keywords.length > 0 && (
        <>
          <h3 className="mt-6 font-black">외워 둘 단어</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {r.keywords.map((k) => (
              <span
                key={k}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-sm font-black text-[var(--accent)]"
              >
                {k}
              </span>
            ))}
          </div>
        </>
      )}

      <p className="mt-6 text-sm leading-relaxed text-[var(--dim)]">
        풀이는 이해를 돕기 위한 거예요. 숫자·기간·예외처럼 시험 답이 갈리는
        부분은 책의 조문으로 한 번 더 확인하세요.
      </p>
    </article>
  );
}
