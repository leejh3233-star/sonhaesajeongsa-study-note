import {moneyText} from '../lib/money'
import './moneyWords.css'

// 원문·복사·낭독의 띄어쓰기를 유지하면서 금액과 단위를 한 묶음으로 줄바꿈한다.
// 긴 원화 금액을 작은 화면에 담을 때에만 묶음 안에서 줄바꿈을 허용한다.
const unit=/((?:[₩$][ \t]*)?\d[\d,]*(?:\.\d+)?[ \t]*(?:[십백천]?[조억만][ \t]*|[백천][ \t]*)?(?:원(?!칙|본|가[가-힣]|료|래|고|소|단|문)|달러|위안|유로|파운드|SDR|USD|엔|%p?)(?:까지|부터|보다|마다|에서|이라면|이면|이다|으로|[은는이가을를과와에의만도])?(?:[.!?,](?!\d))?)/gi
export function moneyWords(value:string){
 const text=moneyText(value)
 if(!/\d/.test(text))return text
 const parts=text.split(unit)
 return parts.length===1?text:parts.map((s,i)=>i%2?<span className="sn-sum" key={i}>{s}</span>:s)
}
