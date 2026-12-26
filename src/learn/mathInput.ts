// 천 단위 쉼표 위치와 원 단위 정밀도를 먼저 검사한다.
// 0.00000001억 원 같은 값도 소수점 아래 여덟 자리를 그대로 보존한다.
export function scaledInteger(input:string,zeros=0){
 const raw=input.trim()
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw))return
 const [integer,fraction='']=raw.replaceAll(',','').split('.')
 if(/[1-9]/.test(fraction.slice(zeros)))return
 const result=Number(integer+fraction.slice(0,zeros).padEnd(zeros,'0'))
 if(Number.isSafeInteger(result))return result
}
export function groupAmount(input:string){
 const [integer,fraction]=input.trim().replaceAll(',','').split('.')
 return integer.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,',')+(fraction?'.'+fraction:'')
}
