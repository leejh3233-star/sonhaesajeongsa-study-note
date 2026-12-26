import {StudyGraphic} from './StudyGraphic'
import {useState} from 'react'

const axes = [
  {name:'분절 콥스각', slope:.47, hint:'위 뼈의 윗면과 아래 뼈의 아랫면을 이어요. 골절 주변까지 포함한 굽음이에요.'},
  {name:'국소 후만각', slope:.195, hint:'골절된 가운데 뼈의 윗면과 아랫면을 이어요. 한 뼈가 쐐기 모양으로 눌린 정도예요.'},
]
const y=(x:number,slope:number,side:number)=>138+side*(x-45)*slope
// The endplates and guides use the same coordinates, including the angular arc.
export function AnglePractice(){
 const [local,choose]=useState(0)
 const [visible,reveal]=useState(true)
 const {name,slope,hint}=axes[local]
 const end=45+64/Math.hypot(1,slope)
 const color=local?'#a73319':'#0a50a0'
 const cut=(x:number,i:number,side:number)=>x+' '+y(x,axes[i].slope,side)
 return <figure className="sn-angle" aria-label="척추 후만각 작도 연습">
  <figcaption>기준선을 바꿔서 비교해 보세요</figcaption>
  <div className="sn-angle-buttons" role="group" aria-label="측정 범위">
    {axes.map((a,i)=><button type="button" key={a.name} onClick={()=>choose(i)} aria-pressed={i===local}>{a.name}</button>)}
  </div>
  <StudyGraphic viewBox="0 26 305 224" role="img" aria-label={visible?name+' · '+hint:'척추 옆모습. 가운데 뼈의 앞부분이 눌려 있어요.'}>
    <g stroke="#5c6270" strokeWidth="2.1" strokeLinejoin="round" fill="#f3e6ca">
      {[0,1,2].map((i)=><g key={i} transform={['translate(210 83) rotate(-17)','translate(210 138)','translate(210 193) rotate(17)'][i]}>
        <path d="M0 -10 Q17 -5 26 -15 L34 -14 L37 -6 L60 -2 Q71 5 61 10 L36 5 L30 17 L21 17 Q17 4 0 9Z"/>
        <path d="M25 -2 L43 -2 M25 8 L30 5" fill="none" stroke="#b6a382"/>
      </g>)}
      {[-1,1].map(s=><g key={s}>
        <path d={'M'+cut(150,0,s)+' L'+cut(218,0,s)+' Q213 '+y(218,.34,s)+' 218 '+(y(218,.195,s)+10*s)+' L150 '+(y(150,.195,s)+10*s)+' Q153 '+y(150,.375,s)+' '+cut(150,0,s)+' Z'} fill={visible&&!local?'#d8ebff':'#fff4db'}/>
        <path d={'M154 '+(y(154,.195,s)+5*s)+' L214 '+(y(214,.195,s)+5*s)} stroke="#9bb6ba" strokeWidth={6} strokeLinecap="round"/>
      </g>)}
      <path d={'M'+cut(150,1,-1)+' L'+cut(218,1,-1)+' Q214 138 '+cut(218,1,1)+' L'+cut(150,1,1)+' Q154 138 '+cut(150,1,-1)+' Z'} fill="#ffd3b7"/>
      <path d="M173 125 l-3 6 10 9 -6 12 M180 140 l14 -6" stroke="#c27449" fill="none" strokeDasharray="3 4"/>
    </g>
    {visible&&<g fill="none" stroke={color} strokeLinecap="round">
      <path d={'M45 138 L'+end+' '+y(end,slope,-1)+' A64 64 0 0 1 '+end+' '+y(end,slope,1)+' Z'} strokeWidth={2.7} fill={local?'#ffe5d6':'#e0ebff'}/>
      {[-1,1].map(s=><g key={s}>
       <path d={'M45 138 L'+cut(261,local,s)} strokeWidth={2.5} strokeDasharray="5 5"/>
       <path d={'M'+cut(150,local,s)+' L'+cut(218,local,s)} strokeWidth={4}/>
       <circle cx={150} cy={y(150,slope,s)} r="4.5" fill={color}/>
      </g>)}
    </g>}
    <g fontWeight="800" fontSize="18" fill="#454d60">
      <text x="16" y="112">앞</text>
      <text x="259" y="117">뒤</text>
      <text x="181" y="144" fill="#6b200b" stroke="#ffd3b7" strokeWidth={4} paintOrder="stroke" textAnchor="middle">골절</text>
    </g>
  </StudyGraphic>
  <p aria-live="polite">{visible?hint:'답안지에 세 마디를 그린 뒤, 두 기준선을 어디에 놓을지 짚어 보세요.'}</p>
  <button type="button" onClick={()=>reveal(!visible)}>{visible?'선 가리고 연습하기':'기준선 확인하기'}</button>
 </figure>
}
