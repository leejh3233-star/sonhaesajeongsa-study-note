// 입력은 직접 진단용 수치가 아니라 수록된 가상 기록으로만 한정한다.
// 2010 ACR/EULAR의 '신규 환자, 점수표로 분류' 예시. 필수 전제 확인 전에는 점수 합계를 제시하지 않는다.
export function jointScore(eligible:boolean,weeks:number){
 if(!eligible)return null
 const parts=[2,2,1,weeks>=6?1:0] // 작은 관절 2곳, 항체 낮은 양성, CRP 상승, 기간만 변경
 const total=parts.reduce((a,b)=>a+b,0)
 return {parts,total,meets:total>=6}
}
// 한국 성인, 관련 약물치료 없음. 허리둘레는 cm, 혈압은 mmHg, 세 가지 혈액 지표는 mg/dL.
export function metabolicFlags(female:boolean,waist:number,systolic:number,diastolic:number,glucose:number,triglycerides:number,hdl:number){
 const flags=[waist>=(female?85:90),systolic>=130||diastolic>=85,glucose>=100,triglycerides>=150,hdl<(female?50:40)]
 const count=flags.filter(Boolean).length
 return {flags,count,meets:count>=3}
}
export function glasgowExample(eye:number,verbal:number|null,motor:number){
 if(verbal===null)return null
 return eye+verbal+motor
}
