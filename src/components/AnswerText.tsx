import {splitModelAnswer} from "../lib/text";
import {answerLines} from "../lib/answerLayout";
import "./answer.css";
import {moneyWords} from "./moneyWords";

export function AnswerText({text, outline}: {text:string; outline?:string[]}) {
  const paragraphs = outline ? splitModelAnswer(text,outline) : [{text,heading:false}];
  return <div className="answerText">
    {paragraphs.flatMap(part=>answerLines(part.text,part.heading)).map(({lead,text,heading,math},i)=>
      <p key={i} className={[heading?"answerHeading":"",math?"answerMath":"",lead?"answerItem":""].join(" ")}>
        {lead && <strong className="answerNumber">{lead} </strong>}{moneyWords(text)}
      </p>
    )}
  </div>;
}
