import B from './B.json'
import C from './C.json'
import R from './R.json'
import M from './M.json'
import W from './W.json'
import D from './D.json'
import A from './A.json'
import K from './K.json'
import S from './S.json'
import F from './F.json'
import E from './E.json'
import V from './V.json'
import firstTest from './testFirst.json'
import bodyTest from './testBody.json'
import propertyTest from './testProperty.json'
import carTest from './testCar.json'
import citations from './sources.json'
import mapped from './groups.json'
import allNotes from './worked.json'

// 과목 안의 단원 번호는 저장·동기화에 쓰는 고정 키다. 학습 순서는 아래에서 별도로 정한다.
export const contents:Record<string,[string,string]> = {
 B:['보험업법','10 11 12 1 13 14 15 16 17 24 18 19 25 20 21 22 23 2 26 27 28 29 30 31 32 33 34 35 36 37 38 39 3 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 4 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 5 75 76 77 78 79 80 81 82 83 84 85 86 87 88 6 89 90 91 92 93 94 95 96 97 98 99 7 100 101 102 103 104 105 106 107 108 109 110 111 8 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 9 128 129 130 131 132 133 134 135 136 137 138'],
 C:['보험계약법','1 12 13 14 15 16 17 18 19 20 21 22 23 2 27 28 29 30 31 35 32 33 34 24 25 26 3 44 36 38 37 39 40 41 42 43 45 46 47 48 49 50 51 52 53 54 4 55 56 57 58 59 60 61 62 63 68 64 65 66 67 5 69 70 71 72 73 74 75 76 77 78 6 79 80 81 82 83 84 85 90 89 88 86 87 91 92 93 7 94 95 96 97 99 98 100 101 102 104 103 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 8 124 125 126 128 127 129 130 131 132 133 134 135 136 137 9 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 160 161 162 163 164 165 166 167 168 169 158 159 10 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 11 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251 252 253 254'],
 R:['손해사정이론','1 11 12 13 15 17 16 14 18 19 20 2 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 3 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 4 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 5 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 124 6 125 126 127 128 129 130 131 132 133 134 135 136 137 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 7 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 8 201 202 203 204 205 206 207 208 209 210 211 212 213 9 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251 252 253 254 255 256 257 258 259 260 261 262 263 264 265 10 266 267 268 269 270 271 272 273'],
 M:['의학이론','3 11 1 12 13 2 14 15 16 6 25 27 30 9 17 7 32 18 31 26 8 20 33 19 4 21 22 5 29 24 23 10 28'],
 W:['책임·근재','2 11 12 13 5 17 14 15 6 9 8 7 16 27 10 18 19 3 22 20 21 1 23 24 26 25 4 28'],
 D:['제3보험','1 9 2 10 11 3 4 13 12 5 16 14 15 6 7 17 23 18 8 19 20 21 22'],
 A:['자동차보험','7 1 10 11 6 12 13 14 2 15 16 17 4 18 19 20 3 21 5 22 23 8 24 25 9 26 27'],
 K:['회계원리','2 13 14 8 16 17 18 19 5 20 21 22 9 23 24 25 15 26 7 27 28 29 30 3 31 32 33 34 38 1 35 36 4 37 11 39 12 41 10 40 42 43 44 45 46 47 6 48 49 50 51 52'],
 S:['해상보험','6 7 8 9 10 11 12 13 4 14 15 16 17 18 19 20 21 22 23 24 5 25 26 27 28 29 30 31 32 2 33 34 35 36 37 38 39 40 41 42 1 43 44 45 46 47 48 49 50 51 52 53 54 3 55 56'],
 F:['책임·화재·기술','5 8 9 10 7 11 12 13 14 15 16 17 18 19 20 21 22 23 3 4 25 26 24 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 1 45 46 47 48 49 50 54 51 52 53 6 55 56 57 58 59 60 2 61 62 63 64 65'],
 E:['구조·정비','1 9 10 11 12 13 14 35 2 15 16 17 36 37 18 4 3 19 5 20 21 22 23 24 6 25 7 26 27 8 28 29 30 31 32 33 34'],
 V:['대물·차량','10 11 12 13 14 2 15 4 16 17 18 19 3 20 21 22 23 24 9 25 26 27 28 8 29 5 30 31 32 6 33 1 34 7 35 36']
}
export const courseContents:Record<string,string[]> = {공통:['B','C','R'],신체:['M','W','D','A'],재물:['K','S','F'],차량:['E','V']}
export const unitIds=(part:string)=>contents[part][1].split(' ').map(n=>part+n)
export const sources:Record<string,string[][]>=citations
export const unitGroups:Record<string,string>=mapped
// 단원, 제목, 근거 또는 답안, 풀이, 보충 링크, 세 단계, 미흡한 문장, 보완한 문장, 대표 쟁점, 근거 키, 변경 안내, 1차 보기 유형 또는 2차 교정 이유
export const worked:Record<string,string[]>=allNotes
export function unitFor(id:string,group?:string){return worked[id]?.[0] || (group?unitGroups[group]:undefined)}
export type Unit={id:string;subject:string;title:string;visual:string;hook:string;steps:{label:string;body:string}[];recall:string;question:string;answer:string;source:string;blank:string;contrast:string;why:string;whyBlank:string}
const chapters:Record<string,string[]>={...B,...C,...R,...M,...W,...D,...A,...K,...S,...F,...E,...V}
const drills:Record<string,string[]>={...firstTest,...bodyTest,...propertyTest,...carTest}
export const units:Record<string,Unit>=Object.fromEntries(Object.entries(chapters).map(([id,raw])=>{
 const [title,visual,hook,a,b,c,recall,question,answer,source]=raw
 const steps=[a,b,c].map(s=>{const [label,body]=s.split('~');return {label,body}})
 const [blank,contrast,why,whyBlank]=drills[id]
 return [id,{id,subject:contents[id[0]][0],title,visual,hook,steps,recall,question,answer,source,blank,contrast,why,whyBlank}]
}))
export const markKey=(id:string)=>'mk-course-'+id
// 두 보기의 받침이 다르면 같은 조사로 붙일 때 틀린 문장이 부자연스럽고 정답도 드러난다.
// 문법에 맞게 읽고 쓰되 빈칸에서는 달라지는 부분을 보기 안에 숨긴다.
const finals:Record<string,string>={'0':'영','1':'일','2':'이','3':'삼','4':'사','5':'오','6':'육','7':'칠','8':'팔','9':'구','%':'트',N:'엔',M:'엠','₁':'일'}
function jong(text:string){
 const end=text.at(-1)||''
 const syllable=finals[end]??end
 const v=syllable.charCodeAt(0)-0xac00
 return v>=0&&v<11172?v%28:null
}
const forms=[
 ['으로','로'],['이에요','예요'],['이었다','였다'],['이었어요','였어요'],['이어야','여야'],
 ['이라고','라고'],['이라','라'],['이','가'],['을','를'],['과','와'],['은','는']
]
function inflect(text:string,suffix:string){
 const last=jong(text)
 if(last===null)return suffix
 if(/^다[.!?]?$/.test(suffix)&&last)return '이'+suffix
 for(const [consonant,vowel] of forms){
   const part=[consonant,vowel].find(p=>suffix.startsWith(p)&&(!suffix[p.length]||/[\s.!?,]/.test(suffix[p.length])))
   if(part){
     const useLong=last>0&&!(last===8&&vowel==='로')
     return (useLong?consonant:vowel)+suffix.slice(part.length)
   }
 }
 return suffix
}
export function variations(template:string){
 const parsed=template.match(/^(.*?)\[([^/\]]+)\/([^\]]+)\](.*)$/)
 if(!parsed)throw new Error('빈칸 형식을 확인해 주세요.')
 const [,left,first,second,suffix]=parsed
 const a=inflect(first,suffix),b=inflect(second,suffix)
 const right=a===b?a:a.slice(a.search(/[\s.!?,]|$/))
 const answer=first+a.slice(0,a.length-right.length)
 const wrong=second+b.slice(0,b.length-right.length)
 return {left,answer,wrong,right,solution:left+answer+right,altered:left+wrong+right}
}
