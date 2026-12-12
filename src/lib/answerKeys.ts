import { EXAM_QUESTIONS, isConceptPractice } from "./questions";

// 손해사정사 세 열의 1~40번 순서다. *는 해당 과목과 번호의 복수·전항 인정 배열을 가리킨다.
// 출처와 대조 절차는 docs/REVIEW-EXAMS.md에 있다.
type KeyTable = {
  url:string
  notice?:string
  keys:Record<string,string>
  exceptions?:Record<string,readonly number[]>
}
const archive:Partial<Record<number,KeyTable>> = {
  37: {
    url: "https://body-adjuster.tistory.com/78",
    keys: {
      보험업법:     "34244244323243212433322233322343234431*3",
      보험계약법:   "321*24*242421134312121231221344113323244",
      손해사정이론: "12323222414123**141313213422413413112324",
    },
    exceptions: {
      "보험계약법-4": [2, 3],
      "보험계약법-7": [2, 3],
      "손해사정이론-15": [3, 4],
      "손해사정이론-16": [1, 2, 3, 4],
      "보험업법-39": [3, 4],
    },
  },
  38: {
    url: "https://body-adjuster.tistory.com/126",
    keys: {
      보험업법:     "3443333344133124114242144422114112134233",
      보험계약법:   "3124412331443331221233312314134412234312",
      손해사정이론: "2211143242322344232433432222312331432321",
    },
  },
  39: {
    url: "https://allaboutwealth.tistory.com/769?category=504368",
    keys: {
      보험업법:     "2122431222412324432341242443142412423331",
      보험계약법:   "3244132423443443112244443341332443443411",
      손해사정이론: "4334124444314124413221242332222441242423",
    },
  },
  40: {
    url: "https://allaboutwealth.tistory.com/769?category=504368",
    keys: {
      보험업법:     "4212143114244124431324132343114432133444",
      보험계약법:   "44121224422*32431112323112413*2342324144",
      손해사정이론: "4441132231234341133314123234244414144434",
    },
    exceptions: {
      "보험계약법-12": [1, 2, 3, 4],
      "보험계약법-30": [1, 2, 3, 4],
    },
  },
  41: {
    url: "https://allaboutwealth.tistory.com/769?category=504368",
    keys: {
      보험업법:     "2314131324232313413224214443342*32131312",
      보험계약법:   "3324141413422322431141314324344213421143",
      손해사정이론: "43344332*21243321443422142*3132142413213",
    },
    exceptions: {
      "손해사정이론-9": [1, 2, 3, 4],
      "손해사정이론-27": [2, 3, 4],
      "보험업법-32": [1, 2, 3, 4],
    },
  },
  42: {
    url: "https://m.ddookddak-actuary.com/index.php?stw=147&bmode=bbs_read&bcode=notice&page=8&idx=232",
    keys: {
      보험업법:     "2213313333114443313343142143243431123444",
      보험계약법:   "4412213332243212223341241231433221424412",
      손해사정이론: "3242224231142312323321233141223223214424",
    },
  },
  43: {
    url: "https://www.kidi.or.kr/exam/down/43%ED%9A%8C1%EC%B0%A8%EC%8B%9C%ED%97%98%20%ED%99%95%EC%A0%95%EB%8B%B5%EC%95%88%28%EA%B3%B5%EC%A7%80%29.pdf",
    keys: {
      보험업법:     "3243312341411432222342232434441121223431",
      보험계약법:   "4332432231324413344113344223424342244231",
      손해사정이론: "4411112423444142244142124433222413431314",
    },
  },
  44: {
    url: "https://m.ddookddak-actuary.com/files/upload/2021/05/78ee5746f08b9c5a8ca46b095c60335b.png",
    notice: "https://m.ddookddak-actuary.com/files/upload/2021/05/765f26bc96c20abf83dc7b3736a79d08.jpg",
    keys: {
      보험업법:     "243124424332*242241214434413241121421341",
      보험계약법:   "2344333141433324332424333444342224441413",
      손해사정이론: "1231244232443234143442112442442233312224",
    },
    exceptions: {
      "보험업법-13": [3, 4],
    },
  },
  45: {
    url: "https://m.ddookddak-actuary.com/index.php?bcode=notice&bmode=bbs_read&idx=3490&page=4&stw=147",
    notice: "https://m.ddookddak-actuary.com/files/upload/2022/05/3c1075e53d6e2d67bda1e12e5c15fb6f.png",
    keys: {
      보험업법:     "132424432431324341*212324141324313414131",
      보험계약법:   "3244212131341334344231242123132342423111",
      손해사정이론: "2314123224424342212231122321*24242222132",
    },
    exceptions: {
      "보험업법-19": [2, 4],
      "손해사정이론-29": [1, 2, 3, 4],
    },
  },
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
export function archivedNotice(round:number){return archive[round]?.notice}

// 보험개발원의 1차 확정 공지와 기출 자료실은 서로 다른 게시물 번호를 쓴다.
const officialPosts:Partial<Record<number,[number, number]>> = {
  37: [321, 323], 38: [357, 358], 39: [2514, 2516], 40: [2557, 2559],
  41: [2585, 2591], 42: [2623, 2628], 43: [2695, 2707], 44: [2732, 2742],
  45: [2810, 2811], 46: [2898, 2899], 47: [2939, 2936], 48: [2982, 2977],
  49: [3047, 3043],
}
export function firstSources(round:number) {
  const ids = officialPosts[round]
  if (!ids) return undefined
  const base = "https://certi.kidi.or.kr:10443/exam"
  return {
    notice: `${base}/exam-guide/notice/view/${ids[0]}`,
    papers: `${base}/library/past-list/view/${ids[1]}`,
  }
}

export type FirstKey =
  | {kind:"graded"; answers:readonly number[]}
  | {kind:"practice" | "accepted" | "unknown"}

const builtIn = new Map(EXAM_QUESTIONS.map(q => [q.id,q.answers]))
export function firstAnswerKey(round:number, subject:string, no:number):FirstKey {
  const id = `${round}-${subject}-${no}`
  if (isConceptPractice(id)) return {kind:"practice"}
  const sheet = archive[round]
  const mark = sheet?.keys[subject]?.[no-1]
  const answers = builtIn.get(id) ?? (mark === "*"
    ? sheet?.exceptions?.[`${subject}-${no}`]
    : mark && /^[1-4]$/.test(mark) ? [Number(mark)] : undefined)
  if (!answers?.length) return {kind:"unknown"}
  if (answers.length === 4) return {kind:"accepted"}
  return {kind:"graded", answers}
}

export function answerMarks(answers:readonly number[]) {
  return answers.map(n => "①②③④"[n-1]).join("·")
}

export const original47 = "https://www.topedu.kr/gnu/data/file/notice/30729146_EcYaGTKC_2024EB8584EB8F84_ECA09C47ED9A8C_EBB3B4ED9798ECA084EBACB8EC9DB8_1ECB0A8EC8B9CED9798_EAB3BCEBAAA9EBB384_EAB080EB8BB5EC9588.pdf"
