import {useEffect, useRef, useState} from 'react'
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'
import {TRACK, SUBJECTS} from './course'
import {api} from './api'
import {FIELDS} from './fields'
import {useJobs} from './jobs'
import {getActiveKey, isFileMode, OFFLINE_AI_MESSAGE} from './lib/ai'
import {AnswerText} from './components/AnswerText'
import {RuleNote} from './components/RuleNote'
import {essayRule,reviewError} from './lib/verifiedRules'
import {isBoolean, isFiniteNumber, isOneOf, isString, isStringArray, usePersistentState} from './persist'

import writing from './writing.json'
import {EssayCoach} from './learn/EssayCoach'
import {PracticeTopics, showEssay, type PracticeTopic} from './components/PracticeTopics'

type Props = {terms:readonly {subject:string;status:string}[]; onNotice:(s:string)=>void; active?:boolean; onSubjectCards:(subject:string)=>void}
type Lesson = [title:string, prompt:string, outline:string, hint:string]
// 각 항목은 기출에서 다룬 개념을 다시 묻는 독립 창작 연습이다.
export const lessons:Record<string,Lesson[]> = {
 '회계원리':[
  ['원가의 흐름','재료가 제품으로 완성되고 판매될 때까지 원가가 어떻게 이동하는지 설명하시오.','직접재료비와 가공비|재공품의 증감|제품의 증감|매출원가','아직 만드는 중이면 재공품, 다 만들고 안 팔았으면 제품이에요. 기초는 더하고 기말은 빼요.'],
  ['손익분기점','제품 한 종류를 파는 기업의 손익분기점 판매량을 구하는 과정을 쓰시오.','고정비와 변동비 구분|단위당 공헌이익|손익분기 수량','한 개를 더 팔아 남는 돈이 고정비를 모두 메우는 시점이에요. 공헌이익이 양수인지 먼저 봐요.'],
  ['특별주문','남는 생산능력이 부족하면 특별주문의 최소 판매가격에 무엇을 반영할지 설명하시오.','추가 원가|포기한 정규 주문의 공헌이익|주문 수량당 최소가격','미리 지출한 돈과 주문을 받아서 새로 생기는 비용을 구별해요.'],
  ['변동원가와 전부원가','두 원가계산 방식에서 생산량이 판매량보다 많을 때 영업이익이 달라지는 이유를 쓰시오.','고정제조간접비 처리|기말재고에 남은 금액|기초재고의 영향','재고에 남겨 둔 원가와 이번 기간에 비용으로 처리한 금액을 구분해요.'],
  ['재고 감모와 평가','장부보다 수량이 적고 판매가치도 하락한 재고를 어떻게 나눠 평가할지 쓰시오.','장부수량과 실사수량|수량 부족분|남은 수량의 원가와 순실현가능가치','사라진 물건에 가격 하락을 다시 적용하지 않도록 수량부터 맞춰요.'],
  ['감가상각','기계의 취득원가, 잔존가치와 내용연수가 정액법 상각비에 미치는 영향을 설명하시오.','상각 대상 금액|사용 가능 시점|사용기간 배분','사용 후에도 남는 가치를 빼고 쓸 수 있는 기간으로 나눠요.'],
  ['자산 손상','원가모형 기계의 손상차손을 구하는 기준과 환입 한도를 설명하시오.','회수가능액|장부금액과 비교|손상이 없었다면 남았을 장부금액','사용해서 얻는 가치와 처분비용을 뺀 공정가치 중 큰 쪽을 봐요.'],
  ['사채 이자','할인 발행한 사채의 현금이자와 유효이자비용의 차이를 설명하시오.','액면금액과 표시이자율|기초 장부금액과 유효이자율|차액 상각','실제로 내는 이자와 회계상 비용은 기준 금액이 달라요.'],
  ['거래가격 배분','기계와 유지보수를 묶어 파는 계약에서 두 수행의무의 수익 인식 과정을 설명하시오.','수행의무 식별|개별 판매가격 비율과 할인 조건|인도 또는 서비스 제공 기간','돈을 한 번에 받아도 물건을 건넨 날과 서비스를 제공한 때를 나눠요.'],
  ['영업현금흐름','간접법에서 감가상각비와 매출채권 증가를 어떻게 반영하는지 이유와 함께 쓰시오.','출발 이익|비현금 비용 조정|영업 관련 채권 증감','외상으로 판 만큼 이익이 늘어도 현금이 바로 들어오는 건 아니에요.'],
  ['매출채권 손실','매출채권의 예상 손실을 추정해 결산에 반영하는 과정을 설명하시오.','연체 구간별 채권|구간별 기대손실률|기존 충당금 잔액과 비교','기말에 있어야 할 총액과 이번에 추가로 조정할 금액을 구분해요.'],
  ['재고 회전율','평균재고와 재고자산회전율로 매출원가를 구하는 과정을 쓰시오.','기초와 기말 재고|평균재고|회전율과 매출원가','평균재고를 몇 번이나 팔았는지 보는 지표예요. 문제에서 정한 평균 기준을 봐요.'],
 ],
 '해상보험':[
  ['선박 충돌','선박 두 척이 충돌한 경우 선체 손해와 충돌배상책임의 검토 순서를 쓰시오.','양 선박 손해와 과실|자선 손해와 상대방 책임|약관상 담보 범위|법률비용과 공제','내 배의 수리비와 다른 배에 물어줄 돈을 각기 다른 칸에 적어요.'],
  ['적하보험 조건','운송 중 짐이 물에 젖었을 때 담보 여부를 판단하는 순서를 설명하시오.','보험기간과 운송 구간|손상 원인과 인과관계|ICC 조건과 면책|증빙','같은 물 피해라도 바닷물이 들어온 것과 빗물에 젖은 것은 원인이 달라요.'],
  ['공동해손','배와 화물을 함께 구하려고 일부 짐을 바다에 버린 사례를 검토하시오.','공동의 위험|의도적이고 합리적인 비상조치|인정 손해|이해관계인별 분담','우연히 잃은 짐과 모두를 구하려고 일부러 버린 짐을 구별해요.'],
  ['구조비와 손해방지비','구조업체에 지급한 비용의 성격을 분류하는 기준을 쓰시오.','위험과 구조 대상|계약 및 보수의 성격|적용 규칙과 약관|중복 반영 점검','누가 무엇을 구했고 누구와 어떤 약속을 맺었는지 봐요.'],
  ['전손과 위부','현실전손과 추정전손을 비교하고 위부 통지의 쟁점을 쓰시오.','회복 가능성|구조·수리 비용의 비교 기준|위부 통지 필요성과 예외','물건이 남아도 되찾는 데 드는 돈이 지나치게 많을 수 있어요.'],
  ['피난항','선박이 피난항에 들어간 뒤 생긴 비용을 어떤 기준으로 분류할지 설명하시오.','입항 원인|선박과 화물의 공동 안전|하역·보관·재선적|운송 종료 여부','피난항에서 쓴 돈이 모두 같은 성격은 아니에요.'],
  ['불가동손실','선주가 예정한 정비와 사고 수리가 겹치는 경우 불가동손실의 쟁점을 쓰시오.','수리 필요성과 긴급성|동시 작업 기간|면책기간|보상 일수와 한도','사고가 없어도 원래 쉬었을 기간을 따로 표시해요.'],
  ['선박건조보험','선박 건조 중 시운전 사고에서 확인할 보험 조건을 쓰시오.','피보험 목적과 기간|시운전 범위|선체 손상과 배상책임|비용과 한도','짓고 있는 배와 운항 중인 배에 같은 약관을 적용한다고 가정하지 않아요.'],
  ['선하증권','하우스 선하증권과 마스터 선하증권을 비교하시오.','발행 주체|계약 당사자|화물 인도와 서류의 역할','누가 누구에게 운송을 맡겼는지 화살표로 그려요.'],
  ['운송인 책임제한','운송 중 화물 손상에 대한 책임한도 검토 절차를 쓰시오.','운송 구간과 적용법|포장 단위와 중량|책임제한 배제 사유','상자 수와 무게 중 어떤 기준을 쓰는지 법과 계약을 먼저 봐요.'],
  ['전쟁위험','선박과 적하의 전쟁위험 보장에서 기간을 비교할 쟁점을 설명하시오.','사용 약관과 판본|위험 개시와 종료|해지 통보와 자동 종료','위험을 보장하는 기간과 보험계약을 끝내는 사유를 나눠요.'],
  ['미수리 손상','선체 수리 전에 선박을 팔거나 다시 사고가 난 경우 확인할 사항을 쓰시오.','최초 손상과 예상 수리비|매각 또는 후속 사고|가치 하락과 전손 조건','실제로 수리하지 않은 손해는 매각 가격과 후속 사고도 확인해요.'],
 ],
 '책임·화재·기술':[
  ['화재와 인접 건물','임차 매장의 불이 옆 건물에 번진 경우 보상관계를 설명하시오.','소유자와 임차인의 손해|옆 건물에 대한 책임|실화책임 감경 검토|이미 받은 보험금과 미보전 손해','내 물건 피해와 타인에게 물어줄 돈을 나눠요. 피해자의 보험금을 책임액에서 곧바로 빼지 않아요.'],
  ['목적물별 손해','공장에 불이 난 경우 건물·기계·재고의 보험금을 검토하는 순서를 쓰시오.','계약별 보험 목적|평가 기준과 손해액|비례보상과 한도|비용손해','서로 다른 물건의 가입금액을 한꺼번에 더하면 한도를 놓치기 쉬워요.'],
  ['가재도구 평가','화재로 가재도구를 개별 확인하기 어려운 경우 조사 순서를 쓰시오.','개별조사 가능성|간이평가 전제|세대와 소득 자료|손해액과 한도','집 자체와 안에 있던 물건의 값을 분리해요.'],
  ['영업배상책임','매장 사고로 고객 물건이 망가졌을 때 배상책임보험의 검토 순서를 쓰시오.','법률상 배상책임|피보험자와 담보 사고|면책과 특약|비용과 한도','손해를 책임질 의무가 있는지와 보험이 그 책임을 보장하는지 차례로 봐요.'],
  ['임대주택 누수','임대 중인 집에서 누수로 아래층에 손해가 생겼을 때 쟁점을 쓰시오.','누수 원인과 관리 책임|약관상 주택 범위와 가입 시점|피해 복구비와 손해방지비|공제','새는 곳을 고친 돈과 아래층에 물어줄 돈이 어떻게 다른지 봐요.'],
  ['생산물과 시공','정수기 설치 후 누수에서 생산물배상과 도급업자 담보를 비교하시오.','제품 결함과 설치 과실|작업 종료 시점|제품 자체와 다른 재물 피해|적용 특약','정수기 자체가 고장 났는지, 바닥도 망가졌는지 구별해요.'],
  ['공사장 진동','굴착 공사로 주변 건물과 지하 배관이 손상된 경우 담보를 검토하시오.','공사목적물과 주위재산|제3자 소유물|진동과 지하매설물 특약|공제와 한도','위치가 같아도 누구의 물건인지에 따라 적용할 담보가 달라져요.'],
  ['기업휴지','공장 가동 중단으로 매출이 줄었을 때 기업휴지 손해 산정 절차를 쓰시오.','사고와 영업중단의 관계|보상기간|매출 감소와 이익률|비용 증가와 절감','줄어든 매출 전부가 이익 손실은 아니에요.'],
  ['조립보험','조립을 마친 뒤 발견한 결함의 손해를 검토하시오.','조립·시운전·인도 시점|결함 발생과 사고 시점|유지보수 담보|결함 부위와 결과 손해','결함이 생긴 때와 파손이 드러난 때를 따로 적어요.'],
  ['풍수재','폭우에 공장과 기계가 잠긴 경우 보상 판단 순서를 설명하시오.','직접 원인|풍수재 특약과 면책|목적물별 손해|자기부담금','같은 물 피해도 비가 들어온 경로와 가입 특약을 봐야 해요.'],
  ['재산종합보험','공장을 증축하던 중 화재가 났을 때 검토할 확장담보를 쓰시오.','소규모 공사|잔존물 제거|손해 확대 방지|복구를 앞당기기 위한 비용','무너진 잔해를 치우는 돈과 새 건물을 짓는 돈을 구분해요.'],
  ['정보 유출','고객정보가 유출된 회사의 비용과 배상손해를 구분하시오.','유출 사실과 책임|피해자 배상|방어 비용|위기관리 특약과 제외 항목','고객에게 지급한 돈과 회사의 대응 비용은 성격이 달라요.'],
 ],
 '대물·차량':[
  ['대물과 자기차량','차량 두 대가 충돌했을 때 양측 수리비에 적용할 담보를 구분하시오.','차량 소유자와 운전자|상대방에 대한 배상책임|자기차량 담보 조건|과실과 공제','내 차를 고치는 돈과 남의 차에 물어줄 돈은 따로 계산해요.'],
  ['전손과 잔존물','차량이 전손으로 처리될 때 잔존물의 가액과 권리관계를 설명하시오.','사고 전 차량가액|전손 판단|잔존물 가치와 소유권|지급 범위와 약관','망가진 차도 부품으로 쓸 가치가 있어요. 남은 차를 누가 가지는지 확인해요.'],
  ['과실비율','교차로 사고에서 당사자별 과실을 검토할 자료와 절차를 쓰시오.','도로와 신호|차량 진행과 충돌 위치|기본 유형|수정 요소와 증거','같은 교차로라도 신호와 어느 차가 먼저 들어갔는지에 따라 판단이 달라져요.'],
  ['수리 견적','수리비 견적서를 검토하는 절차를 설명하시오.','사고와 손상의 관련성|교환·수리 근거|부품 단가와 작업시간|중복 작업 확인','부품값과 작업에 드는 시간값을 나눈 다음 두 번 적힌 작업이 있는지 봐요.'],
  ['휴차료','영업용 차량의 운행 중단 손해를 설명하고 증빙 자료를 쓰시오.','영업 사실|인정 기간|운송수입과 절감한 운행비|증빙과 적용 기준','못 벌게 된 돈에서 운행하지 않아 덜 쓴 비용을 구분해요.'],
  ['대차료','차를 수리하는 동안 다른 차를 빌린 경우의 검토 사항을 쓰시오.','대체 차량 필요성|차종과 요금 기준|인정 기간|실제 이용과 증빙','빌린 날짜와 보상 대상이 되는 날짜가 같은지 살펴요.'],
  ['자기부담금','자기차량손해의 정률 공제와 최저·최고 공제액의 적용 순서를 설명하시오.','공제 기준 금액|부담률 적용|최저·최고액 비교|실제 지급액과 한도','비율을 먼저 곱한 뒤 너무 작거나 큰지 확인해요.'],
  ['시세하락','사고차량 수리 후에도 가치가 떨어졌다는 주장에 필요한 자료를 쓰시오.','사고 전 시세|손상과 수리 범위|등록일과 수리비 자료|청구 근거와 적용 기준','고친 비용과 고친 다음에도 남은 가치 하락을 구분해요.'],
  ['보험자대위','자기차량손해 보험금 지급 후 상대방에 대한 권리를 검토하시오.','상대방의 배상책임|보험자가 지급한 범위|피보험자의 남은 손해|권리 행사 범위','지급한 보험금과 피해자가 아직 보상받지 못한 금액을 각각 적어요.'],
  ['단독사고','주차한 차의 타이어만 파손된 경우 확인할 담보 조건을 설명하시오.','사고 원인과 상대 차량 확인|가입 특약|타이어 단독 손해의 제외·예외|증거','타이어가 망가졌다는 사실만으로 결론을 내리지 않아요.'],
  ['부가가치세','사업용 차량의 수리비에서 부가가치세가 손해인지 검토할 사항을 쓰시오.','차량의 용도와 사용 주체|증빙|매입세액 공제 가능성|실제 부담','영수증에 적힌 세금과 최종적으로 부담한 돈을 비교해요.'],
  ['적재물과 시설물','화물차가 점포와 상품을 파손했을 때 손해를 나누어 설명하시오.','소유·관리 관계|시설 복구 범위|재고 수량과 가치|잔존물 및 중복 청구','가게를 복구하는 비용과 팔 수 없게 된 물건의 가치를 따로 봐요.'],
 ],
 '구조·정비':[
  ['충돌과 차체','차체 앞부분에 충돌이 발생한 경우 조사할 손상의 범위를 설명하시오.','외관 손상|충격 전달 경로|골격과 기준점|치수와 기록 비교','겉판이 살짝 찌그러져도 힘이 안쪽으로 전달됐을 수 있어요.'],
  ['외판과 도장','외판의 도막이 손상되면 방청 성능을 확인하는 이유를 설명하시오.','도막의 역할|긁힘 깊이와 금속 노출|부식 가능성|복원 상태 확인','도막은 색을 내고 금속을 보호해요. 겉색만 같아도 손상 깊이는 다를 수 있어요.'],
  ['휠 얼라인먼트','바퀴 정렬에서 캠버·캐스터·토를 관찰하는 방향과 역할을 비교하시오.','정면에서 본 바퀴 기울기|옆에서 본 조향축|위에서 본 바퀴 방향|편마모와 직진성','앞·옆·위에서 본 그림 세 장을 그리면 용어를 구분하기 쉬워요.'],
  ['전자제어 현가','공기 현가장치가 하중 변화에도 차고를 유지하는 과정을 설명하시오.','높이 감지|목표값과 비교|공기량 조절|높이 재확인','무거운 짐을 실어 차가 내려가면 높이를 감지해 다시 맞춰요.'],
  ['전기차 충전','전기차의 탑재형 충전기와 구동 인버터의 역할을 비교하시오.','외부 교류 전원|충전용 직류 전환|배터리 저장|모터 구동 전력 제어','충전하는 길과 달릴 때 쓰는 전기의 길을 따로 그려요.'],
  ['저전압 전원','전기차에서 보조 배터리와 직류 변환장치가 하는 일을 설명하시오.','구동 배터리|전압 변환|저전압 장치의 전원|보조 배터리의 역할','큰 배터리가 있어도 조명과 전자장치에 맞는 낮은 전압이 필요해요.'],
  ['난방 방식','전기차의 PTC 히터와 히트펌프의 작동 원리를 비교하시오.','저항 발열|냉매와 열 이동|외기 온도|소비 전력과 주행거리','전기로 열을 직접 만드는 방식과 주변 열을 옮기는 방식을 나눠요.'],
  ['하이브리드 동력','하이브리드 차량의 출발·가속·감속 중 에너지 흐름을 설명하시오.','구동 구조와 조건|엔진과 모터의 분담|감속 시 발전|충전 제한','차종과 배터리 상태에 따라 동력 흐름이 달라져요.'],
  ['과급 방식','터보차저와 기계식 과급기의 동력원을 비교하시오.','흡입 공기 압축|배기가스 에너지|엔진 동력 전달|반응 특성','공기를 밀어 넣는 장치를 무엇으로 돌리는지 생각해요.'],
  ['커먼레일','디젤 엔진에서 연료의 공급과 분사 과정을 설명하시오.','연료 공급|고압 생성|공용 저장관|실린더별 분사 제어','공동 저장관에서 여러 분사기로 연료를 나눠 보내요.'],
  ['운전자 보조 센서','전방 카메라와 레이더의 관측 정보와 한계를 비교하시오.','영상과 형태 인식|거리와 상대속도|환경에 따른 제한|정렬과 보정 기록','카메라는 모양을 보고 레이더는 물체까지 거리와 속도 차이를 파악해요.'],
  ['이중클러치 변속기','두 클러치를 이용해 변속하는 원리를 약술하시오.','두 동력 전달 경로|홀수·짝수 단수|다음 기어 준비|클러치 전환','한쪽이 힘을 전달하는 동안 다른 쪽에서 다음 기어를 준비해요.'],
 ],
}

const panel = 'rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm'
const muted = 'text-sm leading-relaxed text-[var(--dim)]'
const subpanel = 'rounded-xl bg-[var(--surface2)] p-3 leading-relaxed'
const field = 'w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 focus:border-[var(--accent)]'
const button = (selected=false) => 'rounded-xl py-2.5 px-3 text-sm font-black disabled:opacity-50 ' +
  (selected ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--surface2)] text-[var(--dim)]')
const key = 'practical:'+TRACK+':'
const fmt = (v:number) => v.toLocaleString('ko-KR',{maximumFractionDigits:2})

type Drill = {
 id:string; subject:string; name:string; ask:string; labels:string[]; values:number[];
 rule:string; unit:string; solve:(v:number[])=>number; invalid?:(v:number[])=>string|false
}
const drills:Drill[] = [
 {id:'cost',subject:'회계원리',name:'매출원가',ask:'상품 이외의 거래와 추가 손실이 없어요. 팔린 상품의 원가를 구해 보세요.',
  labels:['기초상품(원)','당기 순매입(원)','기말상품(원)'],values:[800000,2200000,500000],unit:'원',
  rule:'기초상품 + 순매입 − 기말상품. 팔 수 있었던 상품에서 아직 남은 상품을 빼요.',
  solve:([a,b,c])=>a+b-c, invalid:([a,b,c])=>c>a+b && '기말상품이 판매 가능액보다 커요.'},
 {id:'depr',subject:'회계원리',name:'정액법',ask:'처음부터 1년 내내 쓴 기계예요. 정액법으로 한 해 감가상각비를 구하세요.',
  labels:['취득원가(원)','잔존가치(원)','내용연수(년)'],values:[9500000,500000,5],unit:'원',
  rule:'(취득원가 − 잔존가치) ÷ 내용연수. 사용하며 줄어드는 가치를 해마다 똑같이 나눠요.',
  solve:([a,b,c])=>ratio(a-b,1,c), invalid:([a,b,c])=>!c?'내용연수는 1년 이상이어야 해요.':b>a && '잔존가치를 취득원가 이하로 입력하세요.'},
 {id:'break',subject:'회계원리',name:'손익분기점',ask:'제품 한 종류만 팔아요. 손실을 보지 않으려면 몇 개 이상 팔아야 할까요?',
  labels:['총고정비(원)','판매단가(원)','개당 변동비(원)'],values:[950000,7000,4000],unit:'개',
  rule:'총고정비 ÷ (판매단가 − 개당 변동비). 한 개를 팔 때 남는 돈으로 고정비를 채워요. 개수는 올림해요.',
  solve:([a,b,c])=>Math.ceil(a/(b-c)), invalid:([,b,c])=>b<=c && '판매단가가 개당 변동비보다 커야 하는 문제예요.'},
 {id:'ga',subject:'해상보험',name:'공동해손',ask:'모든 조정이 끝난 분담가액이 주어졌어요. 화주가 부담할 공동해손 분담금을 계산하세요.',
  labels:['공동해손 인정액($)','총 분담가액($)','화물 분담가액($)'],values:[120000,3000000,900000],unit:'달러',
  rule:'인정액 × (화물 분담가액 ÷ 총 분담가액). 화물이 차지한 몫에 따라 공동의 비용을 나눠요.',
  solve:([a,b,c])=>ratio(a,c,b),invalid:([,b,c])=>(!b||c>b) && '총 분담가액은 양수이고 화물 몫 이상이어야 해요.'},
 {id:'cargo',subject:'해상보험',name:'적하 감가율',ask:'도착지에서 같은 기준으로 평가했어요. 일부 손상에 따른 감가율을 구하세요.',
  labels:['정상가액($)','손상 후 가액($)'],values:[80000,52000],unit:'%',
  rule:'(정상가액 − 손상 후 가액) ÷ 정상가액 × 100. 원래 가치 중 얼마나 줄었는지 봐요.',
  solve:([a,b])=>ratio(a-b,100,a),invalid:([a,b])=>(!a||a<b)&&'정상가액은 양수이고 손상 후 가액 이상이어야 해요.'},
 {id:'fire',subject:'책임·화재·기술',name:'비례보상',ask:'가상 계약에서 보험가액 전액을 기준으로 가입 비율만큼 지급해요. 별도 공제나 비용은 없어요. 지급액은 얼마일까요?',
  labels:['보험가액(원)','가입금액(원)','인정 손해(원)'],values:[50000000,30000000,10000000],unit:'원',
  rule:'손해액 × (가입금액 ÷ 보험가액). 이 문제의 비례 조건이에요. 실제 약관에서 정한 비율과 특약을 구분하세요.',
  solve:([a,b,c])=>ratio(c,b,a),invalid:([a,b,c])=>(!a||b>a||c>a)&&'보험가액은 양수이고 가입금액과 손해액 이상이어야 해요.'},
 {id:'fault',subject:'대물·차량',name:'과실상계',ask:'상대방과 피해자 둘만의 사고예요. 피해자 과실만 반영한 상대방의 배상액을 구하세요.',
  labels:['인정 손해(원)','피해자 과실(%)'],values:[4200000,30],unit:'원',
  rule:'손해액 × (100 − 피해자 과실률) ÷ 100. 피해자가 스스로 부담할 몫을 제외해요.',
  solve:([a,b])=>a*(100-b)/100,invalid:([,b])=>b>100&&'과실률은 100% 이하여야 해요.'},
 {id:'deduct',subject:'대물·차량',name:'자기부담금',ask:'가상의 자기차량손해 부분손해예요. 정률 공제에 최저·최고액을 적용한 후 보험금으로 지급할 금액을 구하세요. 한도는 충분해요.',
  labels:['인정 손해(원)','부담률(%)','최저 공제(원)','최고 공제(원)'],values:[1500000,20,200000,500000],unit:'원',
  rule:'손해액 × 부담률로 구한 공제액을 최저와 최고 사이로 조정해요. 손해액에서 빼고 음수면 0원이에요.',
  solve:([a,b,c,d])=>Math.max(0,a-Math.min(d,Math.max(c,a*b/100))),invalid:([,b,c,d])=>(b>100||d<c)&&'부담률은 100% 이하, 최고 공제는 최저 공제 이상이에요.'},
 {id:'lost',subject:'대물·차량',name:'휴차 손해',ask:'매일 수입과 절감비가 같다고 가정해요. 인정 기간에 발생한 순수입 감소액을 구하세요.',
  labels:['하루 수입(원)','절감한 일비용(원)','인정 일수(일)'],values:[300000,80000,4],unit:'원',
  rule:'(하루 수입 − 하루 절감비) × 인정 일수. 운행하지 않아 줄어든 비용만 빼요.',
  solve:([a,b,c])=>(a-b)*c,invalid:([a,b])=>b>a&&'이 문제에서는 절감비를 수입 이하로 입력하세요.'},
 {id:'labor',subject:'구조·정비',name:'작업 공임',ask:'한 명이 작업해요. 중복 시간을 한 번만 빼고 부품값과 세금을 제외한 공임을 계산하세요.',
  labels:['첫 작업(분)','둘째 작업(분)','중복 시간(분)','시간당 공임(원)'],values:[90,60,30,45000],unit:'원',
  rule:'(첫 작업 + 둘째 작업 − 중복 시간) ÷ 60 × 시간당 공임. 분을 시간으로 바꿔요.',
  solve:([a,b,c,d])=>ratio(a+b-c,d,60),invalid:([a,b,c])=>c>Math.min(a,b)&&'중복 시간은 짧은 작업 시간을 넘지 않아요.'},
 {id:'ev',subject:'구조·정비',name:'충전 전력량',ask:'충전 전력이 일정하고 손실이 없다고 가정해요. 충전 중 공급한 에너지를 구하세요.',
  labels:['충전 전력(kW)','충전 시간(분)'],values:[60,20],unit:'kWh',
  rule:'전력 × (충전 시간 ÷ 60). 전력은 에너지가 전달되는 빠르기이고, 시간까지 곱하면 전력량이 돼요.',
  solve:([a,b])=>ratio(a,b,60)},
 {id:'gear',subject:'구조·정비',name:'기어 회전수',ask:'외접 기어 한 쌍이 미끄러지지 않아요. 출력 기어의 분당 회전수 크기를 구하세요.',
  labels:['입력 회전수(rpm)','입력 기어 잇수','출력 기어 잇수'],values:[2400,20,50],unit:'rpm',
  rule:'입력 회전수 × 입력 잇수 ÷ 출력 잇수. 같은 시간에 맞물리는 이의 수는 같아요.',
  solve:([a,b,c])=>ratio(a,b,c),invalid:([,b,c])=>(!b||!c)&&'기어 잇수는 0보다 커야 해요.'},
]

// 입력이 정수일 때 큰 금액의 나눗셈도 반올림 경계에서 흔들리지 않게 한다.
function ratio(a:number,b:number,c:number){
  const numerator=BigInt(a)*BigInt(b)*100n
  const denominator=BigInt(c)
  return Number((numerator+denominator/2n)/denominator)/100
}

function worked(id:string,nums:number[]){
  const [a,b,c,d]=nums.map(fmt)
  const [x,y,z,t]=nums
  switch(id){
    case 'cost': return a+' + '+b+' − '+c
    case 'depr':return '('+a+' − '+b+') ÷ '+c
    case 'break':return a+' ÷ ('+b+' − '+c+') → 올림'
    case 'ga':return a+' × '+c+' ÷ '+b
    case 'cargo':return '('+a+' − '+b+') ÷ '+a+' × 100'
    case 'fire':return c+' × '+b+' ÷ '+a
    case 'fault':return a+' × '+fmt(100-y)+'%'
    case 'deduct':return '정률 공제 '+fmt(x*y/100)+'원 → 조정 후 '+fmt(Math.min(x,t,Math.max(z,x*y/100)))+'원 공제'
    case 'lost':return '('+a+' − '+b+') × '+c
    case 'labor':return '('+a+' + '+b+' − '+c+') ÷ 60 × '+d
    case 'ev':return a+' × '+b+' ÷ 60'
    case 'gear':return a+' × '+b+' ÷ '+c
  }
}
function Calculator({d}:{d:Drill}) {
  const prefix = key+d.id
  const [inputs,setInputs] = usePersistentState(prefix+':values', d.values.map(String),isStringArray)
  const [answer,setAnswer] = usePersistentState(prefix+':guess','',isString)
  const [show,setShow] = useState(false)
  const fields = inputs.length===d.values.length ? inputs : d.values.map(String)
  const nums = fields.map(Number)
  const err = fields.some(s=>!/^\d{1,12}$/.test(s))
    ? '각 칸에 0 이상인 정수를 12자리까지 입력하세요.'
    : d.invalid?.(nums)
  const unrounded = err ? NaN : d.solve(nums)
  const invalid = err || (!Number.isFinite(unrounded)||Math.abs(unrounded)>1e12 ? '계산 결과가 너무 커요. 더 작은 수로 연습하세요.' : '')
  const solution = fmt(unrounded)
  const guess = answer.trim().replaceAll(',','')
  const validAnswer = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(answer.trim())
  const correct = validAnswer && fmt(Number(guess))===solution
  const update = (values:string[])=>{setInputs(values);setShow(false);setAnswer('')}
  return <div className="space-y-3">
    <p className="leading-relaxed">{d.ask}</p>
    <div className="grid grid-cols-2 gap-2">
      {d.labels.map((label,i)=><label key={label} className="min-w-0 text-sm font-bold">
        {label}
        <input className={field+' mt-1 text-base tabular-nums'} inputMode="numeric" value={fields[i]}
          onChange={e=>update(fields.map((x,j)=>j===i?e.target.value.replaceAll(',','').trim():x))}/>
      </label>)}
    </div>
    {invalid?<p className={muted} role="alert">{invalid}</p>:<>
      <div className="flex items-center gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">계산한 값 ({d.unit})</span>
          <input className={field} inputMode="decimal" placeholder="내가 계산한 값" value={answer}
            onKeyDown={e=>{if(e.key==='Enter')setShow(true)}}
            onChange={e=>{setShow(false);setAnswer(e.target.value)}}/>
        </label>
        <b>{d.unit}</b>
        <button type="button" className={button(true)} onClick={()=>setShow(!show)}>{show?'풀이 닫기':guess?'채점하기':'풀이 보기'}</button>
      </div>
      <p className={muted}>가상 조건을 바꿔 보세요. 수량은 올림, 그 외에는 최종값만 소수 둘째 자리까지 반올림해요.</p>
      {show&&<div className={subpanel+' break-words'} role="status">
        {guess&&!validAnswer?<p>소수 둘째 자리까지 숫자로 입력하세요.</p>:<>
          <p className="font-black text-[var(--accent)]">{guess?(correct?'정답이에요':'다시 풀어볼까요?')+' · ':''}{solution} {d.unit}</p>
          <p className="mt-1 font-bold tabular-nums">{worked(d.id,nums)}</p>
          <p className="mt-1">{d.rule}</p>
        </>}
      </div>}
    </>}
    <button type="button" className={button()} onClick={()=>update(d.values.map(String))}>예시 숫자로 복원</button>
  </div>
}

function DrillPicker({subject}:{subject:string}) {
  const pool=drills.filter(d=>d.subject===subject)
  const [selected,setSelected]=usePersistentState(key+'drill:'+subject,pool[0]?.id??'',isString)
  const d=pool.find(x=>x.id===selected)??pool[0]
  if(!d)return null
  return <section className={panel+' space-y-3'} aria-label="계산 연습">
    <h3 className="text-lg font-black">계산 연습</h3>
    <div className="flex flex-wrap gap-1.5">{pool.map(x=><button type="button" key={x.id}
      className={button(x===d)} aria-pressed={x===d} onClick={()=>setSelected(x.id)}>{x.name}</button>)}</div>
    <Calculator key={d.id} d={d}/>
  </section>
}

function Timer({active=true,onNotice}:Props) {
  const [min,setMin]=usePersistentState(key+'minutes',10,isFiniteNumber)
  const [left,setLeft]=usePersistentState(key+'remaining',600,isFiniteNumber)
  const [running,setRunning]=useState(false)
  useEffect(()=>{
    if(!active || !running || left<=0)return
    const end=Date.now()+1000*left
    const tick=window.setInterval(()=>{
      const remaining=Math.max(0,Math.ceil((end-Date.now())/1000))
      setLeft(remaining)
      if(remaining===0){
        setRunning(false)
        window.clearInterval(tick)
        onNotice('시간이 끝났어요. 놓친 조건과 풀이 순서를 돌아보세요.')
      }
    },250)
    return ()=>window.clearInterval(tick)
  },[active,running,min])
  function reset(n:number){setRunning(false);setMin(n);setLeft(60*n)}
  return <div className="flex flex-wrap items-center gap-1.5">
    {[10,25,45,90].map(n=><button key={n} type="button" className={button(min===n)}
      aria-pressed={min===n} disabled={running} onClick={()=>reset(n)}>{n}분</button>)}
    <span role="timer" className="mx-1 text-lg font-black tabular-nums">{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</span>
    <button type="button" className={button(true)} onClick={()=>{if(!left)setLeft(min*60);setRunning(!running)}}>
      {running?'일시정지':left===0?'다시 시작':left<min*60?'계속하기':'타이머 시작'}
    </button>
    <button type="button" className={button()} onClick={()=>reset(min)}>초기화</button>
  </div>
}

const guides:Record<string,string>={
  '회계원리':'원가의 흐름과 손익을 계산하고, 각 금액이 어떻게 정해졌는지 설명해 보세요.',
  '해상보험':'선박과 적하의 손해를 구분하고 사고별 보상 조건과 비용을 정리해 보세요.',
  '책임·화재·기술':'사고 원인과 손해를 입은 대상을 확인한 뒤 책임과 보상 범위를 짚어 보세요.',
  '대물·차량':'대물배상과 자기차량손해를 구분하고 수리비와 부대비용을 정리해 보세요.',
  '구조·정비':'장치의 역할부터 손상 원인, 점검과 정비 순서까지 설명해 보세요.',
}

// 목차 게임의 짧은 암기어와 별개로 실전과 답안 틀에는 약술 교재의 소제목을 쓴다.
export function practiceTopics(subject:string):PracticeTopic[]{
  return lessons[subject].map(([title,,,hint])=>{
    const entry=writing.find(x=>x.subject===subject&&x.title===title)
    if(!entry)throw new Error('약술 목차 누락 · '+subject+' · '+title)
    return {
      id:TRACK+'-'+subject+'-'+title,title,hint,prompt:entry.prompt,
      points:entry.parts.map(([heading,,sentence])=>({heading,sentence})),
    }
  })
}

type Notebook = {subject:string; topic:PracticeTopic; id:string}
function Essay({subject,topic,id,onNotice}:Notebook&Props) {
  const {title,prompt,hint}=topic
  const [draft,setDraft]=usePersistentState(key+id+':draft','',isString)
  const [reveal,setReveal]=usePersistentState(key+id+':outline',false,isBoolean)
  const [undo,setUndo]=useState('')
  const [busy,setBusy]=useState(false)
  const jobs=useJobs()
  const client=useQueryClient()
  const label=subject+' 약술 · '+title
  const grading=busy||jobs.jobs.some(j=>j.kind==='essay'&&j.label===label&&(j.status==='running'||j.status==='queued'))
  const steps=topic.points.map(point=>point.heading)
  async function grade(){
    if(grading)return
    if(isFileMode()){onNotice(OFFLINE_AI_MESSAGE);return}
    if(!getActiveKey()){onNotice('설정에서 API 키를 등록하면 첨삭할 수 있어요. 목차와 직접 비교해도 좋아요.');return}
    if(draft.trim().length<20){onNotice('약술 답안을 20자 이상 작성해 주세요.');return}
    setBusy(true)
    try{
      await jobs.start({kind:'essay',tab:'second',label},()=>api.gradeSecondEssay({subject,topic:title,prompt,answer:draft}))
      await client.invalidateQueries({queryKey:['second-attempts']})
      onNotice(title+' 첨삭을 마쳤어요. 아래 기록을 확인하세요.')
    }catch(error){
      onNotice(error instanceof Error && error.message===reviewError?reviewError:'첨삭하지 못했어요. 설정의 API 연결과 답안 길이를 확인해 주세요.')
    }finally{setBusy(false)}
  }
  return <div className="space-y-3">
    <p className={subpanel+' font-bold'}>{prompt}</p>
    <EssayCoach subject={subject} title={title} draft={draft}/>
    <div className="flex flex-wrap gap-2">
      <button className={button()} type="button" aria-expanded={reveal} onClick={()=>setReveal(!reveal)}>{reveal?'목차 가리기':'핵심 목차 보기'}</button>
      <button className={button()} type="button" disabled={!!draft.trim()}
        onClick={()=>setDraft(steps.map((s,i)=>(i+1)+'. '+s+'\n').join('\n'))}>목차 틀 넣기</button>
    </div>
    {reveal&&<div className={subpanel}>
      <ol className="ml-5 list-decimal space-y-1">{steps.map(s=><li key={s}>{s}</li>)}</ol>
      <p className="mt-2 text-sm font-bold text-[var(--accent)]">쉽게 생각하기 · {hint}</p>
    </div>}
    <textarea {...FIELDS.gradeSecondEssay.answer} className={field+' leading-relaxed'} aria-label="약술 답안 쓰기" rows={8} maxLength={12000}
      value={draft} onChange={e=>setDraft(e.target.value)} placeholder={'① 먼저 문제에서 묻는 내용을 정리해요.\n② 이유와 계산 순서를 써요.\n③ 조건에 맞춰 결론을 내려요.'}/>
    <div className="flex flex-wrap justify-between gap-2">
      <span className={muted}>{draft.length.toLocaleString()}자 · 주제별로 이 브라우저에 자동 저장</span>
      {draft?<button type="button" className={button()} onClick={()=>{setUndo(draft);setDraft('')}}>지우기</button>:
        undo?<button type="button" className={button()} onClick={()=>setDraft(undo)}>되돌리기</button>:null}
    </div>
    <button type="button" className={button(true)+' w-full'} disabled={grading} onClick={grade}>{grading?'첨삭 중…':'AI 첨삭받기'}</button>
    <p className={muted}>첨삭을 누르면 선택한 AI에 답안이 전송돼요. 개인 정보는 빼고 작성하세요.</p>
  </div>
}

function History({subject,onNotice}:{subject:string;onNotice:Props['onNotice']}){
  const [font,setFont]=usePersistentState<string>(key+'font','보통',isOneOf('보통','크게','아주 크게'))
  const size = 'essayReading '+(font==='크게'?'larger':font==='아주 크게'?'largest':'')
  const client=useQueryClient()
  const attempts=useQuery({queryKey:['second-attempts'],queryFn:()=>api.listSecondAttempts({})})
  const rows=attempts.data?.attempts.filter(a=>a.subject===subject)??[]
  const remove=useMutation({mutationFn:(id:number)=>api.deleteSecondAttempt({id}),
    onSuccess:()=>client.invalidateQueries({queryKey:['second-attempts']}),onError:()=>onNotice('기록을 삭제하지 못했어요.')})
  return <section className={panel+' space-y-3'} aria-label="약술 첨삭 기록">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-black">첨삭 기록 · {rows.length}</h3>
      <div role="group" aria-label="첨삭 글자 크기" className="flex flex-wrap gap-1">
        {['보통','크게','아주 크게'].map(s=><button key={s} type="button" className={button(s===font)}
          aria-pressed={s===font} onClick={()=>setFont(s)}>{s}</button>)}
      </div>
    </div>
    {!rows.length&&<p className={muted}>{attempts.isPending?'기록을 불러오고 있어요.':attempts.isError?'기록을 불러오지 못했어요.':'이 과목의 첨삭을 받으면 여기서 다시 볼 수 있어요.'}</p>}
    {rows.map(a=><details key={a.id} className="border-t border-[var(--border)] pt-3">
      <summary className="cursor-pointer font-black">{a.topic} · <span className="text-[var(--accent)]">추정 {a.feedback.score.toFixed(1)} / 10점</span>
        <span className={'ml-2 '+muted}>{new Date(a.createdAt).toLocaleDateString('ko-KR')}</span>
      </summary>
      <div className={size+' mt-2 space-y-3 [overflow-wrap:anywhere]'}>
        <p>{a.feedback.verdict}</p>
        <details><summary className="cursor-pointer font-bold">문제와 내 답안</summary><p>{a.prompt}</p><p className="whitespace-pre-wrap">{a.answer}</p></details>
        {([['잘한 점',a.feedback.strengths],['빠진 쟁점',a.feedback.missing],['고칠 부분',a.feedback.wrong],['모범 목차',a.feedback.modelOutline]] as const)
          .map(([heading,items])=>items.length?<div key={heading}><h4 className="font-black">{heading}</h4><ol className="ml-5 list-decimal">{items.map((s,i)=><li key={i}>{s}</li>)}</ol></div>:null)}
        <RuleNote note={essayRule(a.subject,a.topic)}/>
        <h4 className="font-black">AI 모범 답안 예시</h4>
        <div className="space-y-3 whitespace-pre-wrap rounded-xl bg-[var(--surface2)] p-3">
          <AnswerText text={a.feedback.modelAnswer} outline={a.feedback.modelOutline}/>
        </div>
        <p className="font-bold text-[var(--accent)]">다음 연습 · {a.feedback.nextDrill}</p>
      </div>
      <button type="button" className={button()+' mt-3'} disabled={remove.isPending}
        onClick={()=>{if(window.confirm('이 첨삭 기록을 삭제할까요?'))remove.mutate(a.id)}}>이 기록 삭제</button>
    </details>)}
  </section>
}

function PracticeLesson(props:Props&{subject:string}){
  const {subject,onNotice}=props
  const pool=practiceTopics(subject)
  const [title,setTitle]=usePersistentState(key+subject+':lesson',pool[0].title,isString)
  const [openTopic,setOpenTopic]=usePersistentState(key+subject+':open-topic','',isString)
  const essaySection=useRef<HTMLElement>(null)
  const topic=pool.find(t=>t.title===title)??pool[0]
  const id='s2-'+topic.id
  const client=useQueryClient()
  const progress=useQuery({queryKey:['second-progress'],queryFn:()=>api.getSecondProgress({})})
  const status=new Map(progress.data?.items.map(x=>[x.key,x.status]))
  const mark=useMutation({mutationFn:(args:{termKey:string;status:'know'|'learning'})=>api.setStatus(args),
    onSuccess:()=>client.invalidateQueries({queryKey:['second-progress']}),onError:()=>onNotice('저장하지 못했어요.')})
  function pick(){
    const others=pool.filter(t=>t!==topic)
    const weak=others.filter(t=>status.get('s2-'+t.id)!=='know')
    const list=weak.length?weak:others
    if(list.length)setTitle(list[Math.floor(Math.random()*list.length)].title)
  }
  return <>
    <PracticeTopics label={subject} guide={guides[subject]} topics={pool}
      subjectTerms={props.terms.filter(t=>t.subject===subject)} statusByKey={status}
      openTopic={openTopic} onToggle={setOpenTopic}
      onCards={()=>props.onSubjectCards(subject)}
      onMark={(termKey,status)=>mark.mutate({termKey,status})}
      onWrite={selected=>{
        if(selected)setTitle(selected.title)
        showEssay(essaySection.current)
      }}/>
    <section ref={essaySection} tabIndex={-1} className={panel+' scroll-mt-3 space-y-3'} aria-label="목차와 약술 연습">
      <h3 className="text-lg font-black">✍️ {subject} 약술 쓰기 연습</h3>
      <select className={field+' font-bold'} aria-label="약술 연습 주제 고르기" value={topic.title} onChange={e=>setTitle(e.target.value)}>
        {pool.map((t,i)=><option key={t.id} value={t.title}>{i+1}. {t.title}{status.get('s2-'+t.id)==='know'?' ✓':status.get('s2-'+t.id)==='learning'?' · 복습':''}</option>)}
      </select>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={button()} onClick={pick}>랜덤 주제</button>
        {(['learning','know'] as const).map(s=><button key={s} type="button" className={button(status.get(id)===s)}
          aria-pressed={status.get(id)===s} onClick={()=>mark.mutate({termKey:id,status:s})}>{s==='know'?'외웠어요':'헷갈려요'}</button>)}
      </div>
      <Essay key={id} {...props} id={id} topic={topic}/>
    </section>
    <History subject={subject} onNotice={onNotice}/>
  </>
}

export function Practical(props:Props){
  const list:readonly string[]=SUBJECTS
  const [selection,setSelection]=usePersistentState(key+'subject',list[0],isString)
  const subject=list.includes(selection)?selection:list[0]
  const [mode,setMode]=usePersistentState<string>(key+'mode','목차·약술',isOneOf('목차·약술','계산 연습'))
  if(!lessons[subject])return null
  return <section className="mt-4 space-y-3" aria-label={TRACK+'손해사정사 2차 공부'}>
    <div className={panel+' space-y-3'}>
      <h2 className="text-xl font-black">{TRACK} 2차 실전 연습</h2>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="2차 과목 고르기">
        {list.map(s=><button key={s} type="button" aria-pressed={subject===s} onClick={()=>setSelection(s)} className={button(subject===s)}>{s}</button>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <p className={muted}>제49회 {list.indexOf(subject)+1}교시 · 90분 · 논문형</p>
        {mode==='계산 연습'&&<button className="text-sm font-black text-[var(--accent)]" type="button" onClick={()=>props.onSubjectCards?.(subject)}>용어 카드 보기 →</button>}
      </div>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="연습 방법">
        {['목차·약술','계산 연습'].map(m=><button key={m} className={button(m===mode)} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}
      </div>
      <Timer {...props}/>
    </div>
    {mode==='계산 연습'?<DrillPicker key={subject} subject={subject}/>:<PracticeLesson key={subject} subject={subject} {...props}/>}
  </section>
}
