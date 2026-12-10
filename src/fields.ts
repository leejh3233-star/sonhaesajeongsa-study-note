// actionFields 매크로 대체 — 원본 스페이스에서는 @hatch/space-sdk/fields
// 매크로가 폼 필드 props를 만들었지만, 독립 앱에서는 그냥 name만 있으면
// 된다. 화면 코드의 `{...FIELDS.addTerm.term}` 같은 사용처는 그대로 둔다.
export const FIELDS = {
  addTerm: {
    term: { name: "term" },
    group: { name: "group" },
    easy: { name: "easy" },
    example: { name: "example" },
    memory: { name: "memory" },
  },
  decodePassage: {
    text: { name: "text" },
  },
  gradeSecondEssay: {
    answer: { name: "answer" },
  },
} as const;
