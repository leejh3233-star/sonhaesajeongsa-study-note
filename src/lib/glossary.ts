// 같은 위치에서는 긴 표제어부터 읽는다. 피보험자 속 보험자처럼
// 서로 다른 개념이 한 번의 출현으로 두 번 집계되지 않게 한다.
const plain=(s:string)=>s.normalize("NFC").replace(/[\s·ㆍ]/g,"").toLowerCase()
type Entry={term:string;key:string}
// 단어가 같은 글자로 끝나도 쓰인 뜻이 다르면 법률 용어 카드를 붙이지 않는다.
// 검색창에 표제어 하나를 직접 쓴 경우에는 그 표제어를 그대로 찾는다.
export function fitsContext(word:string,s:string,i:number){
 if(word===s)return true
 const left=s.slice(Math.max(0,i-21),i),right=s.slice(i+word.length,i+word.length+21)
 const near=left+' '+right
 switch(word){
  case '단서':return !/(?:진|소견|감정)$/.test(left)&&(/(?:제?\d+(?:조(?:의\d+)?|항|호)의?|별도|규정|본문과|제외하는)$/.test(left)||/예외|제외|그러하지|다만|본문/.test(near))
  case '해제':return !/잠금|브레이크|압력|제동|주차장치|기어|변속|클러치/.test(near)
  case '체결':return !/볼트|토크|너트|리벳|클러치|조임|나사|차체|조립/.test(near)
  case '추정':return !right.startsWith('전손')&&/법률|간주|반대|반증|서면|규정|사실상|판례|입증|과실|증거|승계|양도|였다고|다고$|중요한|손해로|결함|인과관계|전손|상법|약정|권리|의사표시/.test(near)
  case '공제':return /(?:상호|선원|자동차|운수|교직원|어선원|수협|택시|화물|버스|공동체|농협)$/.test(left)||/^(?:조합|계약|사업|금청구|규정|증권|업|제도|회|금지급|단체)/.test(right)
  case '최고':return !/^(?:액|가[격를]|가$|한도|금액|점|등급|온도|속도|연소|기온|수준|재고|[0-9]|득점|출력|회전|전압)/.test(right)&&/납입|납부|독촉|촉구|요구|청구|이행|해지|해제|이자|연체|기간|지체|소멸시효/.test(near)
  case '조합':return /협동|농협|수협|공제|사업자|노동|법상|지역|보증|출자|단체|회원|조합원/.test(near)||right.startsWith('원')
  case '조정':return /분쟁|재판|소송|화해|법원|중재|합의|갈등|다툼|민사|금융감독원/.test(near)||right.startsWith('위원회')
  case '인가':return !/^(?:요|[?？])/.test(right)&&/신청|허가|대상|합병|금융위|관청|승인|신고|협정|해산|이전|감독기관|효력|법령|정관|금감원/.test(near)
  case '사원':return !/(?:회|이|검|조|직|종|설계|입|감|용|신입)$/.test(left)&&/상호회사|상호보험|정관|회원|총회|의결|설립|출자|잔여재산|사원권/.test(s)
  case '대리':return !right.startsWith('운전')&&!left.endsWith('임')
  case '중개':return !/투자|금융상품|부동산|증권/.test(left.slice(-4))
  case '합병':return !right.startsWith('증')
  case '해산':return !right.startsWith('물')
  case '신고':return !/신발|구두를|운동화를/.test(left.slice(-5))
  case '인보험':return !/(?:개|법)$/.test(left)
  case '보험자':return !left.endsWith('피')&&!/^(?:동차|산|본)/.test(right)
  case '재보험':return !/(?:화|산|근)$/.test(left)
  case '실효':return !/^(?:성|세율|이자)/.test(right)
 }
 return true
}
export function dictionary<T extends Entry>(terms:T[], extra:Record<string,string[]>={}){
 const words=new Map<string,T>()
 for(const t of terms){
   const bare=t.term.replace(/\s*\([^()]*\)/g,"")
   const aliases=Array.from(t.term.matchAll(/\(([^()]+)\)/g)).map(m=>m[1]).filter(x=>/^[A-Z]{2,8}$/.test(x)||["근재보험","산재보험"].includes(x))
   for(const name of [t.term,bare,...aliases,...(extra[t.key]??[])]){
     const word=plain(name)
     if(word.length>=2&&!words.has(word))words.set(word,t)
   }
 }
 const lookup=new Map<string,string[]>()
 for(const word of [...words.keys()].sort((a,b)=>b.length-a.length)){
   const first=word[0]
   if(!lookup.has(first))lookup.set(first,[])
   lookup.get(first)!.push(word)
 }
 return (text:string)=>{
   const normalized=text.normalize("NFC").toLowerCase(),s=plain(normalized),result=new Map<T,number>()
   const starts=new Set<number>(),cuts=new Set<number>()
   let offset=0
   for(let k=0;k<normalized.length;k++){
     if(/[\s·ㆍ]/.test(normalized[k])){cuts.add(offset);continue}
     if(!k||!/[가-힣a-z0-9]/.test(normalized[k-1]))starts.add(offset)
     offset++
   }
   for(let i=0;i<s.length;){
     const group=lookup.get(s[i])
     const key=group?.find(x=>{
       if(!s.startsWith(x,i)||!fitsContext(x,s,i))return false
       if(x.length===2&&cuts.has(i+1)&&s!==x)return false
       if(!starts.has(i)){
        if(x==='고의'&&/[신사최광보창재원]$/.test(s.slice(0,i)))return false
        if(x==='해지'&&!/(?:계약|보험|임의|중도|통지|묵시적|자동|일부|부당|소급|적법한|위법한|해제와|또는|의무위반으로)$/.test(s.slice(0,i)))return false
        if(x==='인가'&&!/(?:사전|금융위|변경|무|의|재|위원회|설립|관청|영업|계약이전|협정)$/.test(s.slice(0,i)))return false
       }
       if(/^[a-z]+$/.test(x)&&(/[a-z]/.test(s[i-1]??'')||/[a-z]/.test(s[i+x.length]??'')))return false
       return true
     })
     if(!key){i++;continue}
     const term=words.get(key)!
     result.set(term,(result.get(term)||0)+1)
     i+=key.length
   }
   return result
 }
}
