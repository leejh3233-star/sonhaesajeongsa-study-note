// 원자료·정답 키·사용자 입력은 바꾸지 않고 화면에 보이는 한화 금액만 정돈한다.
export const digits=(x:number)=>new Intl.NumberFormat('ko-KR',{maximumFractionDigits:6}).format(x)
export const won=(x:number)=>digits(x)+'원'
export function readWon(x:number){
 if(!Number.isSafeInteger(x)||Math.abs(x)>=1e16)return ''
 if(!x)return '0원'
 const n=Math.abs(x),parts=['','만','억','조'].map((u,i)=>{
  const d=Math.floor(n/10000**i)%10000
  return d?digits(d)+u:''
 }).filter(Boolean).reverse()
 return (x<0?'−':'')+parts.join(' ')+(n%10000?'원':' 원')
}
// 날짜·소수점·법령 번호·공식 시험지 문구와 이미 조합된 한글 수사는 보존한다.
export function moneyText(s:string){
 if(!s||!/[원₩￦]/.test(s))return s
 s=s.replace(/(\d(?:[십백천]?[억조만]|천))원(?!인|본|금리|리|칙|가[가-힣]|래|룸|문|소|형|단|자|고|장|점)/g,'$1 원')
 s=s.replace(/([₩￦]\s*)(\d{1,3}(?:,\d{3})+|\d+)(?!\d|,\d)/g,(_,symbol:string,n:string)=>symbol+n.replaceAll(',','').replace(/\B(?=(\d{3})+(?!\d))/g,','))
 return s.replace(/(^|[^\d,.])([₩￦]\s*)?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?=\s*(?:(?:[백십천]?[조억만]|천)\s*)?원(?!인|본|금리|리|칙|가[가-힣]|래|룸|문|소|형|단|자|고|장|점))/g,
  (_,p:string,w:string|undefined,n:string,d:string|undefined)=>p+(w||'')+n.replaceAll(',','').replace(/\B(?=(\d{3})+(?!\d))/g,',')+(d||''))
}
