// 같은 위치에서는 긴 표제어부터 읽는다. 피보험자 속 보험자처럼
// 서로 다른 개념이 한 번의 출현으로 두 번 집계되지 않게 한다.
const plain=(s:string)=>s.normalize("NFC").replace(/[\s·ㆍ]/g,"").toLowerCase()
type Entry={term:string;key:string}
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
   const s=plain(text),result=new Map<T,number>()
   for(let i=0;i<s.length;){
     const group=lookup.get(s[i])
     const key=group?.find(x=>s.startsWith(x,i)&&!(x==="재보험"&&"화산근".includes(s[i-1]||"!"))&&!(x==="보험자"&&s[i-1]==="피"))
     if(!key){i++;continue}
     const term=words.get(key)!
     result.set(term,(result.get(term)||0)+1)
     i+=key.length
   }
   return result
 }
}
