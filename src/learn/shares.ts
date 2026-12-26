// 수치를 원으로 보관한다. 상법 일반 예제와 다른 계산 출발점은 각 문항에서 명시한다.
const 만=10_000, 억=100_000_000
export type ShareRule='statute'|'goods'|'motor'|'building'|'contents'|'independent'
export interface ShareCase{
 names:string[]
 scale:number
 weights:number[]
 value:number
 amount:number
 rule:ShareRule
 notes?:string
 target?:string
}
function standard(names:string,scale:number,weights:number[],value:number,amount:number=value,notes?:string,target?:string):ShareCase{
 return {names:names.split(' '),scale,weights,value,amount,rule:'statute',notes,target}
}
export const splitExample='44-보험계약법-10'
export const halfExample='42-보험계약법-6'
const trio=standard('갑 을 병',2_000*만,[5,3,2],억,5_000*만)
export const shareCases:Record<string,ShareCase>={
 [splitExample]:trio,
 '41-손해사정이론-12':{...standard('A B',2*억,[1,3],0,6*억),rule:'independent',notes:'A의 한도는 2억 원이라 그만큼만 맡아요. B의 한도는 8억 원이지만 실제 손해가 6억 원이라 6억 원까지만 맡아요. 가입액 2 대 8을 그대로 쓰지 않아요.'},
 '46-손해사정이론-25':{...standard('갑 을 병',2*억,[1,1,3],0,6*억),rule:'independent',notes:'갑은 한도 2억 원까지예요. 을은 가입액 4억 원이 물건값 12억 원의 1/3이라 손해 6억 원의 1/3인 2억 원이에요. 병은 물건값의 50%를 가입해 조건을 채웠으니 6억 원 전부예요.'},
 '46-보험계약법-17':{...trio,amount:억},
 [halfExample]:standard('을 병',3_000*만,[3,2],억,5_000*만,'회사끼리 나눌 몫을 구할 때는 두 가입액을 더해요. 각 회사가 단독으로 부담할 한도를 구할 때는 건물값을 써요.'),
 '39-보험계약법-18':standard('갑 을 병',5*억,[1,2,3],12*억,12*억,'이 문제는 실제 피해액을 따로 주지 않아 건물값 전체에 대한 분담 규모를 구해요.'),
 '43-보험계약법-18':standard('을 병 정',200*만,[2,3,5],1_000*만,1_000*만,'정에 대한 권리를 포기해도 을과 병의 몫은 그대로예요. 남은 두 곳만 놓고 처음부터 다시 나누지 않아요.','도자기'),
 '48-보험계약법-15':standard('A B C',2*억,[8,7,5],20*억,20*억,'세 곳이 모두 지급할 수 있을 때의 분담표예요. 지문처럼 B가 파산하면 A와 C는 각자 한도 안에서 연대책임을 져요.'),
 '49-손해사정이론-34':standard('A B',500*만,[3,5],3_000*만,1_200*만,undefined,'물건'),
 '재물-책임·화재·기술-44-1':{...standard('A B C',억,[5,3,2],8*억,5*억),rule:'goods',target:'상품',notes:'매장 안의 상품만 따로 보세요. 세 계약의 계산 방식이 같다는 전제로 가입금액을 비교해요. 건물과 주차장 차량은 이 합계에서 빼요.'},
 '차량-대물·차량-39-2':{...standard('A B',1_000*만,[2,3],0,3_000*만),rule:'motor',notes:'예 2의 중복보험이에요. 각 회사만 있었다면 손해 3,000만 원 중 A는 2,000만 원, B는 3,000만 원까지 부담해요. 이 두 금액의 비를 써요.'},
 '재물-책임·화재·기술-41-1':{...standard('가 나',5*억,[4,1],0,20*억),rule:'building',notes:'건물만 보세요. 두 계약의 계산 기준이 달라요. 가는 재조달 기준 20억 원, 나는 시가손해 10억 원 × 가입액 8억 원 ÷ 기준액 16억 원으로 5억 원이에요. 재조달 기준 총손해를 나누는 예시예요.'},
}
export const contentsCase:ShareCase={...standard('가 나',6*억,[1,1],0,10*억),rule:'contents',notes:'집기만 보세요. 가는 재조달 기준 10억 원 × 가입액 12억 원 ÷ 기준액 20억 원으로 6억 원이고, 나도 시가 기준 6억 원이에요. 재조달 기준 총손해를 나누는 예시예요.'}
export const sum=(ns:number[])=>ns.reduce((t,n)=>t+n,0)
export function allocation(c:ShareCase,amount=c.amount){
 const slots=sum(c.weights)
 const slice=amount/slots
 const bases=c.weights.map(n=>n*c.scale)
 const shares=c.weights.map(n=>n*slice)
 // 해당 예제에서 상법 제674조가 적용되는 개별 한도와, 제672조의 최종 분담을 구별한다.
 const ceilings=c.rule==='statute'?bases.map(v=>amount*Math.min(c.value,v)/c.value):null
 return {slots,slice,bases,shares,ceilings}
}
export function shareVariants(c:ShareCase){
 if(c.rule!=='statute')return [c.amount]
 return [...new Set([c.value/4,c.value/2,c.amount,c.value])].sort((x,y)=>x-y)
}
// 균일부담은 각 단계에서 한도가 남은 회사끼리 같은 액수를 낸다.
export const equalCaps=[억,3*억,2*억]
export const equalLoss=5.5*억
export const defaultEven='37-손해사정이론-28'
type EvenCase={names:string[];caps:number[];amount:number;size:number}
export const evenCases:Record<string,EvenCase>={
 [defaultEven]:{names:['A','B','C'],caps:equalCaps,amount:equalLoss,size:5_000*만},
 '43-손해사정이론-19':{names:['A','B','C'],caps:[1.5*억,4_000*만,3_000*만],amount:1.2*억,size:1_000*만},
 '48-손해사정이론-30':{names:['갑','을','병'],caps:[1.5*억,4_000*만,1_000*만],amount:1.2*억,size:1_000*만},
}
export function distributeEvenly(amount:number,caps:number[]){
 let left=amount
 const paid=caps.map(()=>0),rows:{add:number[];paid:number[];left:number}[]=[]
 while(left>0){
  const free=caps.map((cap,i)=>cap-paid[i]).filter(n=>n>0)
  if(!free.length)break
  const extra=Math.min(left/free.length,...free)
  const add=paid.map((v,i)=>v<caps[i]?extra:0)
  for(let i=0;i<caps.length;i++)paid[i]+=add[i]
  left=Math.max(0,left-sum(add))
  rows.push({add,paid:[...paid],left})
  if(extra<Math.min(...free))break
 }
 return rows
}

// 손해와 보험금액은 같고 분담 방식만 달라지는 제38회 29번
export const caps38=[200*만,800*만]
export const loss38=600*만
export function arrangements38(){
 const [a,b]=caps38
 const independent=caps38.map(cap=>Math.min(cap,loss38))
 const equal=distributeEvenly(loss38,caps38).at(-1)!.paid
 return [
  {name:'독립책임액',a:loss38*independent[0]/sum(independent),why:'A 혼자라면 200만 원, B 혼자라면 600만 원을 줄 수 있어요. 둘을 더한 800만 원의 1/4이 A의 비중이에요.',calc:'600만 원 ÷ 4'},
  {name:'균등액',a:equal[0],why:'처음 400만 원을 나란히 나눠 200만 원씩 내요. A의 한도가 찼으니 남은 200만 원은 B 혼자 내요.',calc:'400만 원 ÷ 2'},
  {name:'가입액 비례',a:loss38*a/(a+b),why:'합친 가입액 1,000만 원 중 A가 200만 원이에요. 전체를 똑같이 5칸으로 나눴을 때 딱 1칸이에요.',calc:'600만 원 ÷ 5'},
  {name:'A 먼저',a:Math.min(loss38,a),why:'초과분담 방식에서 이 문제는 A가 먼저 책임지는 조건이에요. A 한도를 다 쓰고 난 뒤의 400만 원을 B가 내요.',calc:'A 한도'},
 ]
}
