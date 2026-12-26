const ink='#183554'
// 같은 번호가 아래의 큰 글자 범례와 직접 대응한다.
export function Pin({n,x,y,to}:{n:number;x:number;y:number;to:[number,number]}){
 return <g data-pin={n}>
  <path d={`M${x} ${y}L${to[0]} ${to[1]}`} stroke="#fff" strokeWidth="5"/>
  <path d={`M${x} ${y}L${to[0]} ${to[1]}`} stroke={ink} strokeWidth="2"/>
  <circle cx={to[0]} cy={to[1]} r="3" stroke={ink} fill="#fff" strokeWidth="2"/>
  <circle cx={x} cy={y} r="14.5" fill={ink} stroke="#fff" strokeWidth="2"/>
  <text x={x} y={y+6} textAnchor="middle" fontSize="18" fontWeight="800" fill="white">{n}</text>
 </g>
}
export function Arrow({x,y,length,angle=0,color=ink,dash=false}:{x:number;y:number;length:number;angle?:number;color?:string;dash?:boolean}){
 return <g transform={`translate(${x} ${y}) rotate(${angle})`} stroke={color} strokeWidth="3.5" strokeLinecap="round" fill="none">
  <path d={`M0 0H${length-3}`} strokeDasharray={dash?'5 6':undefined}/>
  <path d={`M${length-9} -7l9 7-9 7`} strokeLinejoin="round"/>
 </g>
}
export function Bolt({x,y}:{x:number;y:number}){
 return <path transform={`translate(${x} ${y})`} d="M5 -20L-15 3H-4L-8 21L15 -6H4Z" fill="#ffc549" stroke="#9d541c" strokeWidth="2" strokeLinejoin="round"/>
}
