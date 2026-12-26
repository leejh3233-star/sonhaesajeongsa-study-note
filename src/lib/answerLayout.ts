// 표시 단계에서만 항목을 구분한다. 숫자·판례·부호와 캐시 원문은 그대로 남긴다.
const marker=/^([①-⑳⑴-⒇](?![은는을를가와과의도에만이])|\(\d{1,2}\)|[Ⅰ-Ⅹ]\.|(?:I{1,3}|IV|V|VI)\.(?=\s)|\d{1,2}[.)](?=\s*[가-힣])|[•▪●])\s*(.+)$/
const labels="틀린 부분|틀린 문장|틀린 이유|맞는 설명|맞는 표현|맞는 문장|판단 근거|핵심 원리|해설|정답|결론|적용|계산식|계산 과정|풀이|오답 이유|검산|주의점|함정|쟁점|요건|예외|답안"
const title=new RegExp("^("+labels+")\\s*[:：]\\s*(.+)$")
const standalone=new RegExp("^(?:"+labels+")[：:]?$")
const nextTitle=new RegExp("([다요][.!?])[ \\t]+(?=(?:"+labels+")\\s*[:：])","g")

export function answerLines(text:string, outlineHeading=false){
  const raw=text.replace(/\r\n?/g,"\n")
    .replace(/^[ \t]*#{1,5}[ \t]+/gm,"")
    .replace(/\*\*([^\n*]+)\*\*/g,"$1")
    .replace(/^[ \t]*[-*]\s+(?=[가-힣])/gm,"• ")
    .replace(/([다요][.!?])[ \t]*(?=[가-힣])/g,"$1 ")
    .replace(/([다요][.!?]|[)원%][.])[ \t]*(?=[①-⑳⑴-⒇](?![은는을를가와과의도에만이])|\(\d{1,2}\)|[Ⅰ-Ⅹ]\.|\d{1,2}[.)]\s+[가-힣]|[•▪●])/g,"$1\n")
    .replace(nextTitle,"$1\n")
    .replace(/^[ \t]*[①-⑳⑴-⒇].*$/gm,line=>line.replace(/[ \t]+(?=[①-⑳⑴-⒇](?![은는을를가와과의도에만이])[ \t]*[가-힣A-Za-z\d])/g,"\n"))
    .replace(/([다요][.!?])[ \t]*(?=\d{1,2}[.)][가-힣])/g,"$1\n")
    .replace(/([가-힣][.])[ \t]+(?=\d[\d,]*(?:[.]\d+)?\s*(?:원|만 원|%)?\s*[×÷＝=])/g,"$1\n")
  const rows:{lead?:string;text:string;heading:boolean;math:boolean}[]=[]
  for(const line of raw.split(/\n+/).map(x=>x.trim()).filter(Boolean)){
    const marked=line.match(marker)
    let rest=marked?.[2]??line
    let lead=marked?.[1]
    const label=rest.match(title)
    if(label){
      rows.push({lead,text:label[1],heading:true,math:false})
      rest=label[2]
      lead=undefined
    }
    const heading=outlineHeading||standalone.test(rest)||!!(lead&&lead!=="•"&&line.length<=32&&!/[.!?]$|[=＝]|\d\s*(?:억|만|천)?원/.test(rest))
    const chunks:string[]=[]
    for (const sentence of rest.split(/(?<=[다요][.!?])\s+/)){
      const previous=chunks.at(-1)
      if(!previous || previous.length+sentence.length>104 || /[=＝]/.test(previous+sentence))chunks.push(sentence)
      else chunks[chunks.length-1]+=" "+sentence
    }
    for(const [i,chunk] of chunks.entries()){
      const math=/[=＝]/.test(chunk)&&/\d/.test(chunk)
      // 회계 문제의 연도 기호까지 곱하기로 벌려 쓰면 20×1년과 20 × 1을 구별하기 어렵다.
      const content=math?chunk.replace(/(?<!\d)20×\d(?=년)|(?<=[\d원%가-힣)])\s*([×÷=＝])\s*(?=[\d(가-힣√−+-])/g,(s,op)=>op?' '+op+' ':s):chunk
      rows.push({lead:i===0?lead:undefined,text:content,heading,math})
    }
  }
  return rows
}
