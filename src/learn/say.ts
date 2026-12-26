// 앱에 수록한 예문을 읽을 때만 쓰는 발음 보조. 원문·답안·시험지·금액 표시는 그대로 둔다.
const digits='영일이삼사오육칠팔구'
export function spokenNumber(raw:string){
 const s=raw.replaceAll(',',''),[n,frac]=s.split('.')
 if(!/^\d{1,16}(?:\.\d+)?$/.test(s))return raw
 if(n.length>1&&n[0]==='0')return raw
 const units=['','만','억','조']
 let result=''
 for(let x=0;x*4<n.length;x++){
  let chunk=''
  for(let y=0;y<4;y++){
   const d=Number(n[n.length-4*x-y-1])
   if(d)chunk=(d===1&&y>0?'':digits[d])+['','십','백','천'][y]+chunk
  }
  if(chunk)result=(chunk==='일'&&x===1?'':chunk)+units[x]+result
 }
 return (result||'영')+(frac?' 점 '+[...frac].map(i=>digits[Number(i)]).join(' '):'')
}

const signs:Record<string,string>={
 '①':'보기 일 번','②':'보기 이 번','③':'보기 삼 번','④':'보기 사 번','⑤':'보기 오 번','⑥':'보기 육 번',
 '×':' 곱하기 ','÷':' 나누기 ','−':' 빼기 ','－':' 빼기 ','＋':' 더하기 ','+':' 더하기 ','＝':' 계산하면 ','=':' 계산하면 ',
 '→':', 그다음 ', '⇒':', 따라서 ','·':', ','<':' 보다 작음 ','>':' 보다 큼 ','≤':' 작거나 같음 ','≥':' 크거나 같음 ','≠':' 같지 않음 ','≈':' 약 ','%':' 퍼센트',
 '㉠':'기역','㉡':'니은','㉢':'디귿','㉣':'리을','㉤':'미음','㉥':'비읍','甲':'갑','乙':'을','丙':'병','丁':'정','戊':'무','己':'기',
}
const alphabet='에이 비 씨 디 이 에프 지 에이치 아이 제이 케이 엘 엠 엔 오 피 큐 알 에스 티 유 브이 더블유 엑스 와이 제트'.split(' ')
const spell=(s:string)=>[...s.toUpperCase()].map(x=>alphabet[x.charCodeAt(0)-65]).join(' ')
const special:Record<string,string>={'OBC':'오비씨','D&O':'디 앤 오','GOLD':'골드','LIBOR':'리보','VaR':'브이 에이 알','NOx':'질소산화물','K-ICS':'킥스','RM':'알엠','MM':'엠엠','GCS':'지 씨 에스'}
function studyUnits(text:string){
 // 단위는 수치가 있을 때 우선 읽는다. 림프절 N과 언어반응 V, 공식의 문자는 다른 뜻이다.
 return text
  .replace(/((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)(?:\s*[~∼–]\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?))?\s*mg\/(dL|g)\b/gi,(_,n,end,unit)=>
    (unit.toLowerCase()==='dl'?'데시리터당 ':'그램당 ')+spokenNumber(n)+(end?'에서 '+spokenNumber(end):'')+' 밀리그램')
  .replace(/((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*\/([µμ]L|mL)\b/gi,(_,n,unit)=>(/^m/i.test(unit)?'밀리리터당 ':'마이크로리터당 ')+spokenNumber(n)+' 개')
  .replace(/((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*mL\/(?:min|분)\/1\.73㎡/g,(_,n)=>'체표면적 일 점 칠 삼 제곱미터 기준 분당 '+spokenNumber(n)+' 밀리리터')
  .replace(/((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(mmHg|MPa|cc|g|[μµ]L)\b/g,(_,n,u:string)=>spokenNumber(n)+' '+({mmHg:'밀리미터 수은주',MPa:'메가파스칼',cc:'씨씨',g:'그램'}[u]||'마이크로리터'))
  .replace(/[µμ]L/g,'마이크로리터').replace(/㎥/g,'세제곱미터')
  .replace(/들어 올리는 중량\(t\)/g,'들어 올리는 중량, 톤').replace(/작업 높이\(m\)/g,'작업 높이, 미터').replace(/탱크 용량\(L\)/g,'탱크 용량, 리터')
  .replace(/몇\s*km\b/g,'몇 킬로미터')
  .replace(/H₂\s*→\s*2H⁺\s*\+\s*2e⁻/g,'수소 한 분자에서 수소 이온 두 개와 전자 두 개가 나와요.')
  .replace(/½O₂\s*\+\s*2H⁺\s*\+\s*2e⁻\s*→\s*H₂O/g,'산소와 수소 이온, 전자가 반응해 물이 돼요')
  .replace(/⅓/g,'삼분의 일')
  .replace(/√\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)/g,(_,n)=>'루트 '+spokenNumber(n))
  .replace(/(\d+(?:\.\d+)?)²/g,(_,n)=>spokenNumber(n)+'의 제곱')
  .replace(/(대인배상|대인|배상|특약)\s*(?:Ⅰ|1(?!\d))/g,'$1 일')
  .replace(/(대인배상|대인|배상|특약)\s*(?:Ⅱ|2(?!\d))/g,'$1 이')
  .replace(/밀리그램(와|를|는|가)(?=[\s,.]|$)/g,(_,x:string)=>'밀리그램'+({와:'과',를:'을',는:'은',가:'이'}[x]||x))
  .replace(/([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ])/g,x=>'일이삼사오육칠팔구십'['ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ'.indexOf(x)])
  .replace(/[⑦-⑳]/g,c=>' 항목 '+spokenNumber(String(c.charCodeAt(0)-'①'.charCodeAt(0)+1))+' 번 ')
  .replace(/[⑴-⒇]/g,c=>' 문항 '+spokenNumber(String(c.charCodeAt(0)-'⑴'.charCodeAt(0)+1))+' 번 ')
  .replace(/\b(?:E|V|M)([1-6])\b/g,(v,n)=>spell(v[0])+' '+spokenNumber(n))
  .replace(/\b(?:K-ICS|D&O|NOx|VaR|LIBOR)\b/g,v=>special[v])
}
function brakingSymbols(s:string){
 if(!/\b(?:v²|V²|[vV]t|W[vV]²|[2]gF|v\s*=)/.test(s)&&!s.includes('공주거리'))return s
 return s.replace(/\bVt\/3\.6/g,'시속 곱하기 반응 시간 나누기 삼 점 육')
  .replace(/\b(v|V)t\b/g,'초속 곱하기 반응 시간')
  .replace(/\bW([vV])²/g,(_,v)=>'중량 곱하기 '+(v==='v'?'초속':'시속')+'의 제곱')
  .replace(/\/\(254F\)/g,' 나누기, 이백오십사와 제동력의 곱')
  .replace(/\b2gF\b/g,'이 곱하기 중력가속도 곱하기 제동력')
  .replace(/\bF\/W\b/g,'제동력 나누기 중량')
  .replace(/\b2a\b/g,'이 곱하기 감속도').replace(/\bm\b/g,'미터')
  .replace(/\b([Vv])²/g,(_,v)=>(v==='v'?'초속':'시속')+'의 제곱')
  .replace(/\bV\b/g,'시속').replace(/\bv\b/g,'소문자 브이')
  .replace(/\bg\b/g,'중력가속도').replace(/\ba\b/g,'에이')
}
export function spoken(text:string){
 return studyUnits(brakingSymbols(text)).replace(/[\u200b\u00ad]/g,'').replace(/▪|●|▶|✓|↗|[＊*]/g,' ')
  .replace(/\(\s*[−－-]\s*\)(?=\s*[₩￦$]?\s*\d)/g,' 마이너스 ')
  .replace(/\(\s*[+＋]\s*\)(?=\s*[₩￦$]?\s*\d)/g,' 플러스 ')
  // 회계 문항의 가상 연도 표시는 곱셈 기호와 구별한다.
  .replace(/(^|[^\d])20[×Xx](\d)(?=\s*년)/g,(_,p,n)=>p+'이십 엑스 '+spokenNumber(n))
  .replace(/\bT\s*점수/g,'티 점수').replace(/Z\s*점수/g,'제트 점수')
  .replace(/(^|[\s(<>≤≥=≈：,·~∼])(?:−|－|-)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/g,(_,p,n,at,s)=>
    p+(at>0&&/\d$/.test(s.slice(0,at))?' 빼기 ':'마이너스 ')+spokenNumber(n))
  .replace(/([0-9])\s*[~∼–]\s*(?=[0-9])/g,'$1 에서 ')
  .replace(/([0-9])\s*-\s+(?=[0-9])/g,'$1 빼기 ')
  .replace(/(^|[^\d.])([1-4])\s*시간/g,(_,p,n)=>p+['','한','두','세','네'][n]+' 시간')
  .replace(/(\d)°/g,'$1도').replace(/(?:㎞|km)\/h/g,'킬로미터 매 시').replace(/㎞/g,'킬로미터')
  .replace(/FEV[₁1]/g,'에프 이 브이 원').replace(/FVC/g,'에프 브이 씨').replace(/COPD/gi,'씨 오 피 디')
  .replace(/mg\/dL/gi,'데시리터당 밀리그램').replace(/mL\/분\/1\.73㎡/g,'체표면적 일 점 칠 삼 제곱미터 기준 분당 밀리리터')
  .replace(/(?:mL|ml)\/(?:min|분)/g,'분당 밀리리터')
  .replace(/(\d|몇)\s*(?:mL|ml)\b/g,'$1밀리리터')
  .replace(/\b(?:mL|kg|dB)\b/g,v=>({mL:'밀리리터',kg:'킬로그램',dB:'데시벨'}[v]||v))
  .replace(/(\d)\s*dB\b/g,'$1데시벨')
  .replace(/(\d)\s*Hz\b/gi,'$1헤르츠')
  .replace(/(\d)\s*kW\b/g,'$1킬로와트').replace(/(\d)\s*kWh\b/g,'$1킬로와트시')
  .replace(/(\d)\s*km\b/g,'$1킬로미터')
  .replace(/(\d)\s*L\b/g,'$1리터')
  .replace(/%[pP]\b/g,' 퍼센트 포인트')
  .replace(/((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?) 에서 (?=\d)/g,(_,n)=>spokenNumber(n)+'에서 ')
  .replace(/(\d)조의(\d+)/g,(_,n,d)=>n+'조의 '+spokenNumber(d))

  .replace(/(\d)\s*(?:m²|㎡)/g,'$1제곱미터')
  .replace(/(\d|몇)\s*mg\b/g,'$1밀리그램')
  .replace(/(\d|몇)\s*mm\b/g,'$1밀리미터')
  .replace(/(\d)\s*(?:kg\b|㎏)/gi,'$1킬로그램')
  .replace(/(\d)\s*(?:m\b|ｍ)/g,'$1미터')
  .replace(/(\d)\s*SDR\b/g,'$1 에스 디 알')
  .replace(/\b(?:CGL|ICOW|DIC)\b/g,v=>v==='CGL'?'씨 지 엘':v==='ICOW'?'아이 씨 오 더블유':'디 아이 씨')
  .replace(/(\d)\s*cm\b/g,'$1센티미터')
  .replace(/㎤/g,'세제곱센티미터').replace(/㎠/g,'제곱센티미터')
  .replace(/(\d)\s*m\b/g,'$1미터').replace(/(\d)\s*V\b/g,'$1볼트').replace(/(\d)\s*N\b/g,'$1뉴턴')
  .replace(/몇\s*(m|N|V)\b/g,(_,v)=>'몇 '+(v==='m'?'미터':v==='N'?'뉴턴':'볼트'))
  .replace(/\bkWh\b/g,'킬로와트시').replace(/\bkW\b/g,'킬로와트')
  .replace(/↓/g,' 아래로').replace(/↑/g,' 위로')
  .replace(/[₩￦]\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?=\s*(?:[조억만천]?\s*원))/g,v=>v.replace(/[₩￦]\s*/,''))
  .replace(/[₩￦]\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?/g,(_,n,d)=>n+(d||'')+'원')
  .replace(/(^|[^\d,./])(\d{1,3}(?:,\d{3})+|\d+)\s*\/\s*(\d{1,3}(?:,\d{3})+|\d+)(?!\d|,\d|\.\d|\s*\/\s*\d)/g,(_,a,n,d)=>a+spokenNumber(d)+'분의 '+spokenNumber(n))
  .replace(/[ⓐ-ⓙⒶ-Ⓙ]/gu,v=>' 항목 '+['에이','비','씨','디','이','에프','지','에이치','아이','제이'][v.toLowerCase().charCodeAt(0)-'ⓐ'.charCodeAt(0)])
  .replace(/[㉮-㉻]/gu,v=>' 항목 '+'가나다라마바사아자차카타파하'[v.charCodeAt(0)-'㉮'.charCodeAt(0)])
  .replace(/\b[OX](?=예요|를|로|는|와|가|도|[. ,]|$)/gu,v=>v==='O'?'동그라미':'엑스')
  .replace(/\b[A-Z]{1,6}\b/g,v=>special[v]||spell(v))
  .replace(/[①-⑥×÷−－＋+＝=→⇒·<>≤≥≠≈%㉠-㉥甲乙丙丁戊己]/g,s=>signs[s])
  .replace(/(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?=\s*(?:[조억만천백십]?\s*원|에스 디 알|퍼센트|개월|분의|일|주일|년|일간|시간|회|호|항|조|미만|이하|이상|초과|점|배율|제곱|킬로|미터|센티|볼트|뉴턴|세제곱|밀리|데시|리터|헤르츠|달러|차|분기|도|월|급|대\s*\d|배(?!상|우)|번|원|톤|초))/g,n=>spokenNumber(n))
  .replace(/\d{1,3}(?:,\d{3})+(?:\.\d+)?(?!\d)/g,spokenNumber)
  .replace(/(\d+(?:\.\d+)?)\s*(?=곱하기|나누기|더하기)/g,(_,x)=>spokenNumber(x)+' ')
  .replace(/\s+/g,' ').trim()
}
export function sayParts(text:string){
 // 긴 단락 하나가 기기에서 잘리면 다시 듣기 어려워 문장·어절 단위로 읽는다.
 const out:string[]=[]
 for(const item of text.split(/\n+/)){
  let s=spoken(item)
  while(s.length>120){
   let pos=Math.max(s.lastIndexOf('. ',110),s.lastIndexOf('? ',110),s.lastIndexOf('! ',110))
   if(pos<30)pos=s.lastIndexOf(' ',110)
   if(pos<1)pos=109
   out.push(s.slice(0,pos+1).trim())
   s=s.slice(pos+1).trim()
  }
  if(s)out.push(s)
 }
 return out.filter(Boolean)
}
