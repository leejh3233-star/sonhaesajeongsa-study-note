import refNumbers from "../secondReferences.json";

// 원문·답안은 수록하지 않는다. 기출콕은 과목을 이어 번호를 매기고, 소문항을 별도 문제로 나누기도 한다.
const index: Record<string, number[]> = refNumbers;
const trackSlugs: Record<string, string> = { 신체: "sinche", 재물: "jaemul", 차량: "chayang" };

export function referenceLinks(id: string) {
  const [track,,round] = id.split("-");
  const prefix = "https://gichulkok.com/sonhae-sajeongsa-2cha-" + trackSlugs[track] + "/" + round;
  return (index[id] ?? []).map(number => ({number, url: prefix + "/" + number}));
}

export const referenceWarnings: Record<string,string> = {
  "신체-자동차보험-38-2": "참고 페이지의 사례에 앞 문제의 굴삭기 사고가 섞여 있어요. 이 문제의 조건은 시험지 원문에서 확인하세요.",
};
