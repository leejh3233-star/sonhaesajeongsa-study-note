// 첫 줄은 기준이 되는 전체, 두 번째는 표시할 몫이다. 비율을 구하는 단계 전에는 그림도 가린다.
const meaning:Record<string,[number,string,string]>={
 fraction:[1,'전체 열 칸','칠한 칸'],
 percent:[1,'기준 금액','구할 부분'],
 share:[1,'두 회사가 나눌 금액','첫 회사 몫'],
 prorate:[2,'물건 가치','가입한 부분'],
 fault:[2,'급여를 먼저 뺀 손해','배상 책임분'],
 expected:[1,'같은 조건의 물건','고장 나는 몫'],
 mK45:[2,'작업 중인 제품 하나','이미 가공한 부분'],
 mF15:[2,'건물과 기계의 손해 합계','건물 손해'],
 mF40:[3,'고정 공제를 마친 금액','보험사가 맡는 몫'],
 mF62:[3,'비용 절감액을 뺀 손해','가입 비율만큼의 보상'],
 mR254:[2,'유류분 기초재산','한 자녀의 유류분'],
 mE6:[2,'감속하며 줄어든 운동에너지','다시 저장한 몫'],
 mV3:[2,'내 차 손해','상대방 책임분'],
 mV28:[2,'새 부품값','사용 기간만큼의 공제'],
 mV31:[1,'보험가액','보험가입금액'],
 mV32:[2,'내 자기부담금','상대방 책임분'],
 mM19:[3,'힘껏 내쉰 공기 전체','처음 1초의 양'],
 mW1:[2,'산재급여를 공제한 손해','사업주 책임분'],
 mW2:[3,'재산상 손해','과실상계 후 배상액'],
 mW12:[1,'본인의 노동소득','일실수입'],
 mW24:[3,'처음 노동능력','두 번에 걸쳐 잃은 능력'],
 mW28:[2,'한 달 통상임금','이달 상병보상'],
 mD8:[1,'해당 담보의 가입금액','후유장해보험금'],
 mD12:[1,'지정한 사망보험금','둘째에게 지정한 몫'],
 mD15:[2,'공단 환급 후 비용','실손으로 보장할 부분'],
 mD18:[3,'원래 사망보험금','선지급 후 남은 몫'],
 mD21:[3,'가입금액','하나만 적용한 지급률'],
 mA2:[3,'동승자 손해','과실상계 후 배상액'],
 mA4:[2,'휴업 중 실제 수입 감소액','약관상 휴업손해'],
 mA15:[3,'두 차량의 과실 합계','나 차량의 과실'],
 mA18:[1,'본인의 월 소득','일실수입'],
 mR26:[3,'처음 사고 건수','줄어든 건수'],
 mD7:[2,'가상 특약의 가입액','확정일에 적용할 몫'],
 mS9:[2,'원래 받았어야 할 보험료','실제로 낸 돈'],
 mS16:[2,'정상 상태 목적지 가치','가치가 줄어든 부분']
}

function gcd(n:number,d:number):number{
 return d?gcd(d,n%d):n
}
export function portion(id:string,alt:boolean,step:number,ratio?:number){
 const item=meaning[id]
 if(!item||step<item[0]||ratio===undefined)return
 const [,whole,part]=item
 const count=id==='share'?(alt?3:2):ratio,base=id==='share'?(alt?5:3):100
 const d=id==='fraction'||id==='prorate'||count===base?10:gcd(count,base)
 const fill=count/d,total=base/d
 const grid=total>20
 const tag=grid?count+'%':total+'칸 중 '+fill+'칸'
 return {whole,part,total,fill,grid,tag,spoken:'전체는 '+whole+'. 표시한 부분은 '+part+'. 크기는 '+tag+'입니다.'}
}
