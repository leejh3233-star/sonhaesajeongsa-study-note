// 공개 답안표의 손해사정사 3개 열. 각 문자열은 1~40번 순서다.
// 시험지 원문 및 답안지와 대조한 범위는 docs/REVIEW-EXAMS.md에 기록한다.
type KeyTable = {url:string; keys:Record<string,string>}
const archive:Partial<Record<number,KeyTable>> = {
  46: {
    url: "https://m.ddookddak-actuary.com/files/upload/2023/05/cb94e3e9112060db659952a7edbcf831.png",
    keys: {
      보험업법:     "2434324431244324311124121411234331221314",
      보험계약법:   "1432121233321441243344241234233344234431",
      손해사정이론: "4444433124133433444313433111321421212221",
    },
  },
  47: {
    url: "https://www.gaonedu.net/11/examnotice?bid=2031&page=1&wthm=read",
    keys: {
      보험업법:     "2412121333244234323321414132331241344421",
      보험계약법:   "3334234313342143414423422431432143232334",
      손해사정이론: "2432121334213423341141131132334321441124",
    },
  },
}
export function archivedSource(round:number){return archive[round]?.url}
export function archivedAnswer(round:number,subject:string,no:number){
  const key=archive[round]?.keys[subject]?.[no-1]
  return key && /^[1-4]$/.test(key)?Number(key):undefined
}

export const original47 = "https://www.topedu.kr/gnu/data/file/notice/30729146_EcYaGTKC_2024EB8584EB8F84_ECA09C47ED9A8C_EBB3B4ED9798ECA084EBACB8EC9DB8_1ECB0A8EC8B9CED9798_EAB3BCEBAAA9EBB384_EAB080EB8BB5EC9588.pdf"
