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
const topics:Record<string,string[]> = archive.lessons
const second:Record<string,string[]>={...body,...vehicle,...marine,...account}

export function firstLesson(id:string){
  const note=individual[id]
  if(note)return {note,individual:true,title:"정답의 근거"}
  const row=archived[id]
  if(!row||!topics[row[0]])return
  const [title,items]=row
  return {note:topics[title],individual:false,title,items}
}

export function secondLesson(p:{id:string;group:string}){
  const specific=second[p.id]
  const note=specific??second[p.group]
  return note?{note,individual:!!specific,title:specific?"핵심 풀이":p.group}:undefined
}
