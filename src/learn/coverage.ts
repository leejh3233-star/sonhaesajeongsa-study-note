import {firstAnswerKey} from '../lib/answerKeys'
import type {Occurrence} from './scoring'

// 1차 시험의 출제 이력과 점수에 사용할 수 있는 문항은 다르다.
// 2차는 서술형 연습에만 쓰고 점수를 자동으로 매기지 않는다.
type Item=Pick<Occurrence,'id'|'round'|'number'>&{subject:string}
export function studyOnly(p:Item){
 if(!/^\d+-/.test(p.id))return ''
 const result=firstAnswerKey(p.round,p.subject,p.number)
 if(result.kind==='graded')return ''
 if(result.kind==='accepted')return '전항 인정 · 채점 제외'
 return result.kind==='practice'?'개념 연습 · 채점 제외':'미확정 · 채점 제외'
}
export const forPractice=(p:Item)=>!studyOnly(p)
export function preferred<T extends Item>(list:T[]){
 return list.find(forPractice)??list[0]
}
