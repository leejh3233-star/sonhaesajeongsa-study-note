import {splitModelAnswer} from "../lib/text";

// 문자열만 표시한다. 날짜·사건번호·소수점과 지문의 숫자는 바꾸지 않는다.
export function AnswerText({text, outline}: {text:string; outline?:string[]}) {
  const paragraphs = outline ? splitModelAnswer(text,outline) : [{text,heading:false}];
  return <div className="answerText">
    {paragraphs.flatMap((part, i) => {
      const lines=part.text.replace(/\r\n?/g,"\n")
        .replace(/([다요][.!?])[ \t]*(?=[가-힣])/g,"$1 ")
        .replace(/([다요][.!?])[ \t]*(?=[①-⑳⑴-⒇]|\(\d{1,2}\)|[Ⅰ-Ⅹ]\.)/g,"$1\n")
        .split(/\n+/).map(s=>s.trim()).filter(Boolean)
        .flatMap(line => {
          if(line.length<130)return [line];
          const chunks:string[]=[];
          for(const sentence of line.split(/(?<=[다요][.!?])\s+/)) {
            if(!chunks.length || chunks[chunks.length-1].length+sentence.length>115)chunks.push(sentence);
            else chunks[chunks.length-1]+=" "+sentence;
          }
          return chunks;
        });
      return lines.map((line,j)=>{
        const numbered=line.match(/^([①-⑳⑴-⒇]|\(\d{1,2}\)|[Ⅰ-Ⅹ]\.|(?:I{1,3}|IV|V|VI)\.(?=\s)|\d{1,2}[.)](?=\s+[가-힣]))\s*(.+)$/);
        const lead=numbered?.[1];
        const rest=numbered?.[2]??line;
        const heading=part.heading || (!!lead && line.length<=32 && !/[.!?]$|=|\d\s*(?:억|만|천)?원/.test(rest));
        const math= /[=＝]/.test(rest) && /\d/.test(rest);
        return <p key={i+"-"+j} className={(heading?"answerHeading ":"")+(math?"answerMath":"")}>
          {lead && <strong className="answerNumber">{lead} </strong>}{rest}
        </p>;
      });
    })}
  </div>;
}
