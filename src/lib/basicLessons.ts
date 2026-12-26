import {paperSolutions} from "./paperExamples"
import {worked} from "../learn/library"
import business from "./businessNotes.json"
import contract from "./contractNotes.json"
import theory from "./theoryNotes.json"
import older from "./archiveNotes.json"
import archive from "./archiveLessons.json"
import body from "./bodyLessons.json"
import vehicle from "./vehicleLessons.json"
import marine from "./marineLessons.json"
import account from "./accountLessons.json"

// 아래 내용은 학습 자료다. 채점은 계속 firstAnswerKey에서만 결정한다.
const individual:Record<string,string[]>={...business,...contract,...theory,...older}
const archived:Record<string,string[]> = archive.byId
const second:Record<string,string[]>={...body,...vehicle,...marine,...account}

// 풀이가 없는 번호에 같은 단원의 다른 조건·숫자를 붙이지 않는다.
// 일부 기출은 앞서 작성한 개별 풀이를 쓰고 비교 문장·적용 시점·그림만 새로 연결한다.
function complete(row:string[]){
  return row[4]?row.slice(2,5):row.slice(2,4)
}
export function firstLesson(id:string){
  const row=worked[id]
  if(!row||!/^\d+-/.test(id))return
  const note=row[2]?complete(row):individual[id]
  if(note)return {note,individual:true,title:"정답의 근거",items:archived[id]?.[1]}
}

export function secondLesson(p:{id:string;group:string}){
  if(!p.id){
    const note=second[p.group]
    return note?{note,individual:false,title:p.group}:undefined
  }
  const row=worked[p.id]
  if(!row||/^\d+-/.test(p.id))return
  const previous=paperSolutions[p.id]
  const note=previous?[previous.answer,previous.explanation,previous.url]:row[2]?complete(row):second[p.id]
  if(note)return {note,individual:true,title:"학습용 예시 답안"}
}
