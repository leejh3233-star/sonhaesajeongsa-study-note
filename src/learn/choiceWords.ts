// '나는', '가는' 등 보기 부호가 일상 단어처럼 들리는 경우에만 구분해 읽는다.
// 시험지, 답안 키, 사용자가 입력한 문장은 바꾸지 않는다.
export function choiceWords(mode:string,text:string){
 if(mode!=='g')return text
 return text.replace(/(^|[\s(])((?:[가나다라마바][·~∼])*[가나다라마바])(는|를|가|도|에|와|로|만|부터|까지|의|에서|에는|에도|라면|라서|처럼|예요|이고|입니다|이고요|이라서|다)?(?=[\s,.)]|$)/gu,
  (word,space,name,particle,offset)=>{
   if(!particle&&name.length===1&&!/^\.\s/u.test(text.slice(offset+word.length))&&!/^(?:대신|항목)/u.test(text.slice(offset+word.length).trimStart()))return word
   if(name.length===1){
    const next=text.slice(offset+word.length).trimStart()
    const prev=text.slice(0,offset)
    if(word.trim()==='바로'||word.trim()==='다를'&&/^수/u.test(next)||
      word.trim()==='다만'&&/^(제시된|보장을)/u.test(next)||
      word.trim()==='가는'&&/(이어|곳으로)$/u.test(prev))return word
   }
   return space+'‘'+name+'’'+(particle||'')
  })
}
const readParticle:Record<string,string>={'는':'은','를':'을','가':'이','와':'과','로':'으로','예요':'이에요','라서':'이라서','라면':'이라면','다':'이다'}
export function spokenChoice(mode:string,text:string){
 return choiceWords(mode,text).replace(/‘([가나다라마바·~∼]+)’(는|를|가|와|로|예요|라서|라면|다)?/gu,
   (_,label,suffix)=>label.replace(/[~∼]/gu,'부터 ')+' 항목'+(readParticle[suffix]||''))
}
