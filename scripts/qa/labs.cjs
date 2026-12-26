// node scripts/qa/labs.cjs [웹앱 또는 단일 파일] [너비] [단원 목록]
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:5178/'
const root=/^https?:/.test(url)?url:pathToFileURL(resolve(url)).href
const width=Number(process.argv[3])||320
const notes=require('../../src/learn/worked.json')
const units=process.argv.slice(4)
const tracks={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
const diagrams=require("./diagram-cases.cjs")
const pages={...diagrams.pages,
 R11:['빙판에서 찾는 위태·손인·손실','물리적 위태',['미끄러짐','사건이 손인'],['그 뒤','수리비 전액']],
 R12:['물리적·정신적·도덕적 위태','환경 자체',['가입 뒤 방심','부주의와 고의'],['보험금 노린 거짓말','일부러']],
 R19:['한꺼번에 피해를 입는다면','확률 1%',['항상 같이 발생','확률 10%']],
 R24:['빈도와 크기로 찾는 네 가지 대처','보유부터',['자주','통제와 보유'],['큰 손해','회피 검토'],['드물게','보험 등 전가']],
 R26:['불이 나기 전과 뒤의 선택','빈도를 줄여요',['자동 소화','손해 크기'],['보험 가입','비용 부담']],
 R29:['상자의 낙하와 연결이 끊기는 곳','사고에서 손상',['미리 고정','나기 전'],['가림막','사람을 보호']],
 R43:['독립과 동시 손실의 차이','확률 1%',['항상 같이 발생','확률 10%']],
 R45:['공제액을 빼는 경우와 넘기는 경우','정액 100,000원',['500,000원','딱 같은 금액'],['400,000원','기준에 닿지']],
 R49:['집단 구성에 따라 달라지는 평균','한 명당 평균 25,600원',['50명씩','한 명당 평균 24,000원'],['80명 · 20명','한 명당 평균 19,200원']],
 R50:['소화설비가 작동할 때와 실패할 때','30번은 PML',['방재 실패','34번은 possible'],['영어 확인','약자 하나로']],
 R52:['처음으로 기준에 닿는 줄','처음 닿는 줄은 100,000원',['96%','처음 닿는 줄은 300,000원'],['80%','처음 닿는 줄은 0원']],
 R69:['작은 위험이 빠지는 집단','평균 손해 20,000원',['30명 남음','평균 손해 30,000원'],['모두 이탈','평균 손해 60,000원']],
 R73:['사실과 과장을 나누는 두 질문','이 사실만으로',['고의로 부풀림','연성사기'],['단순 오기','오류와 고의'],['꾸며 낸 사고','경성사기']],
 R105:['사업비를 뺀 뒤 남기는 금액','영업보험료 100,000원',['사업비 25%','영업보험료 80,000원'],['사업비 없음','영업보험료 60,000원']],
 R107:['경험을 요율 조정에 반영하는 정도','조정률 30%',['반영 안 함','조정률 0%'],['전부','조정률 60%']],
 R108:['다음 손해율 예상에 주는 두 무게','예상 손해율 45%',['최근 75%','예상 손해율 42.5%'],['기존만','예상 손해율 50%'],['최근만','예상 손해율 40%']],
 R109:['보장이 지난 달과 남은 달','보장한 몫 30,000원',['6개월','보장한 몫 60,000원'],['12개월','보장한 몫 120,000원']],
 R110:['기말은 더하고 기초는 빼는 이유','발생손해액 700,000원',['200,000원','발생손해액 400,000원'],['100,000원','발생손해액 300,000원']],
 R112:['보험영업의 100% 경계','합산비율 93%',['손해율 75%','합산비율 100%'],['손해율 82%','합산비율 107%']],
 R113:['결산일에 어떤 사고가 보였을까','사고는 났지만',['둘 다 올해','이미 접수된'],['사고도 내년','아직 일어나지']],
 R114:['사고 집단의 누적액이 자라는 비율','추정액 960,000원',['1,500,000원','추정액 1,200,000원'],['1,000,000원','추정액 800,000원']],
 R122:['가진 자본과 필요한 자본','지급여력비율 80%',['100억 원','지급여력비율 100%'],['130억 원','지급여력비율 130%']],
 R125:['올해 남은 자기부담금','이번 보험금 70,000원',['처음 발생','이번 보험금 0원'],['전부 채움','이번 보험금 150,000원']],
 R126:['정액공제와 프랜차이즈 비교','문턱 방식 600,000원',['500,000원','문턱 방식 0원'],['400,000원','기준에 닿지']],
 R128:['손해가 커지면 공제가 사라지는 이유','내 부담 80,000원',['2,100,000원','처음 같아져'],['3,000,000원','까지만 받아요'],['50,000원','내 부담 50,000원']],
 R129:['소멸점에서의 손해와 보험금','내 부담 80,000원',['2,100,000원','내 부담 0원']],
 R138:['가치의 80%와 손해의 75%','보험금 7,500,000원',['8,000만 원','보험금 10,000,000원'],['1억 원','보험금 10,000,000원']],
 R139:['공제가 먼저일 때와 비례가 먼저일 때','받을 돈 30,000,000원',['비례부터','받을 돈 27,500,000원']],
 R148:['먼저 남겨야 하는 피해자 몫','대위 한도 400,000원',['100,000원','대위 한도 0원'],['1,000,000원','대위 한도 800,000원']],
 R155:['잔해를 치우는 돈의 두 한도','합계 380,000,000원',['1억 원','합계 385,000,000원'],['2,000만 원','합계 360,000,000원']],
 R160:['외상판매에서 보험료를 내는 쪽','신용보험을 살펴요',['구매자가 가입','보증보험을 살펴요']],
 R184:['가입할 때 나눈 계약 비율','재보험금 300,000원',['1,000,000원','재보험금 200,000원'],['500,000원','재보험금 0원']],
 R185:['손해액을 세 층으로 나누기','재보험금 350,000원',['1,050,000원','재보험금 500,000원'],['400,000원','재보험금 0원'],['900,000원','재보험금 500,000원']],
 R187:['위험당·사건당·한 해 누적','재보험금 합계 0원',['사건별','재보험금 합계 300,000원'],['한 해 합계','재보험금 합계 600,000원']],
 R191:['특약 종료와 책임 종료 시점','기존 위험은 이어져요',['컷오프','책임을 끊어요'],['선셋','통지 마감']],
 R197:['큰 재해가 나면 누구의 돈이 쓰일까','원금 손실 0원',['40% 지급','원금 손실 400,000원'],['전액 지급','원금 손실 1,000,000원']],
 R200:['관측소 강수량과 실제 피해','지급액 0원',['800,000원 피해','차이는 800,000원'],['100mm','차이는 300,000원'],['피해 없음','차이는 500,000원']],
 R203:['독립손해사정사가 제출할 수 있는 서류','제출 대행',['의견 진술','사정 근거'],['보험금 청구','청구를 대신'],['금액 합의','절충을 맡지']],
 R216:['서로 줄 돈에서 순액 찾기','B가 A에게 1,400,000원',['A 75%','차액은 0원'],['각각 지급','두 방향']],
 R217:['과실은 누구의 손해에 곱할까','두 방향을 모두',['차액만','B가 A에게 1,400,000원'],['A 25%','B가 A에게 2,000,000원']],
 R219:['공단 몫을 먼저 빼는 이유','변경 후 · 피해자 320,000원',['종전 계산','피해자 200,000원'],['변경 후','피해자 320,000원'],['60% 책임','피해자 240,000원']],
 R228:['청구하는 사람과 받는 사람','피해자의 손해배상',['보험사에게','직접청구'],['먼저 받은 뒤','지급한 보험사의 대위']],
 R229:['사고·배상 요구·보험사 보고의 세 날짜','2025년 사고일부터',['최초 배상청구','2026년 청구일부터'],['보험사 보고','별도의 날짜']],
 R231:['두 보험의 한도를 쌓아 보기','위에서 보장하는 돈 50,000,000원',['8,000만 원','위에서 보장하는 돈 0원'],['2억 3,000만 원','남은 책임은 30,000,000원']],
 R235:['제품 결함과 가중배상의 세 조건','최대 3배까지',['조치함','조건이 모자라요'],['하지 않음','최대 3배까지'],['재산 피해만','조건이 모자라요']],
 R240:['일을 못 한 3일과 4일의 차이','휴업급여 0원',['4일','휴업급여 448,000원'],['5일','휴업급여 560,000원']],
 R249:['질병급여의 달력과 통원 횟수','두 한도에 모두',['181일째','기간을 넘겼어요'],['91번째','둘 다 넘겼어요'],['180일째','횟수를 넘겼어요']],
 R251:['장기요양인정 점수 경계','51점 · 4등급',['50점','50점 · 5등급'],['45점','45점 · 5등급'],['44점','44점 · 인지지원등급'],['해당 없음','치매 요건 미충족'],['60점','60점 · 3등급'],['75점','75점 · 2등급'],['95점','95점 · 1등급']],
 R253:['배우자와 함께 상속하는 사람','배우자와 자녀',['부모·형제자매','배우자와 부모'],['형제자매만','배우자 단독'],['배우자 없음','형제자매 순위']],
 R261:['시속 20km 차이와 초과','단서 기준 미달',['시속 71km','단서 기준 충족'],['시속 59km','9km 차이']],
 R264:['위자료와 상실수익 먼저 지급할 몫','먼저 6,000,000원',['휴업손해','먼저 3,000,000원'],['후유장애 위자료','먼저 6,000,000원'],['상실수익','먼저 3,000,000원'],['대물배상','먼저 3,000,000원']],
 R266:['단리·복리로 불리고 거꾸로 할인하기','1년 뒤 차이 0원',['2년 뒤','차이 100원'],['3년 뒤','차이 310원']],
 R267:['생일 여섯 달 뒤의 하루 차이','보험나이 30세',['9월 10일','보험나이 31세'],['9월 11일','보험나이 31세']],
 R272:['돈을 만족으로 바꿨다가 되돌리기','최대 보험료 19',['0%','최대 보험료 0'],['40%','최대 보험료 36'],['100%','최대 보험료 75']],
 C16:['보험대리상에게 오가는 말과 서류','계약자의 말을 받아요',['증권 전달','작성은 회사'],['권한 제한','선의의 계약자']],
 C19:['누가 가입하고 누가 보호받을까','계약자는 지수',['피보험자','민수가 보호'],['위임이 없다면','알려야']],
 C27:['통지 30일의 출발점','3월 4일이 기준',['신체검사 필요','3월 9일이 기준']],
 C28:['승낙 전에 사고가 났다면','승낙 전 사고도 책임',['미납','전혀 받지'],['일부 납부','승낙 전 사고도 책임'],['검사 전','검사를 아직'],['검사 완료','세 조건'],['거절 사유 있음','거절할 사유가 있으면']],
 C33:['가입 전 사고와 소급 약정','과거의 사고도 보장 가능',['계약자는 알았음','요건이 깨져요'],['소급 약정 없음','기간 밖']],
 C39:['빠진 설명과 두 권리','계약일을 보세요',['제한 조항 적용','계약 내용으로 주장할 수 없어요']],
 C48:['불리한 약속이 허용될까','계약자를 보호',['재보험','단서에서 예외'],['어선공제 판례','무효였어요']],
 C60:['다른 보험이 한 건 더 있어요','정확히 답해요',['생명보험 가입 뒤','한 건 늘었다는'],['손해보험','각 보험사에']],
 C64:['회사에 알린 날과 회사가 안 날','6일이 기준',['통지를 게을리함','20일이 기준']],
 C70:['보험금 지급 뒤 남은 한도','임의해지 가능',['지급만큼 감소','7,000,000원']],
 C72:['연체한 계약을 되살릴 수 있나','청구할 수 있어요',['고지 위반','들어가지 않아요'],['계속보험료 연체','승낙 절차'],['환급 받음','이미 환급금'],['환급 전','승낙 절차'],['원금만 납부','약정 이자']],
 C79:['늦게 알려서 더 생긴 손해','제외할 금액은 0원',['500,000원','3,500,000원'],['2,000,000원','제외할 금액은 2,000,000원']],
 C85:['10일을 언제부터 셀까요','정한 3일',['책임보험 채무 확정','받은 4일']],
 C92:['대출과 환급금을 한 번만 정산','5,950,000원',['모두 갚음','8,000,000원']],
 C103:['약정한 가액을 다시 보는 때','약정한 9,000,000원',['현저한 초과 입증','3,000,000원']],
 C118:['주인이 바뀐 물건과 보험','반대의 증거',['자동차','10일'],['선박','보험사가 동의하면']],
 C127:['같은 살림과 고의 예외','대위하지 못해요',['일부러 냄','제한이 풀려요'],['생계 별도','생계를 따로']],
 C132:['인보험에서 대위하는 조건','권리를 먼저 보호',['약정 없음','다른 약정이 있어야'],['생명보험','생명보험의 사망보험금']],
 C161:['차를 넘겨받고 10일의 기준','승낙한 것으로',['기간 내 거절','승계하지 못해요'],['통지 전','세지 않아요']],
 C177:['만 15세의 경계','무효예요',['만 15세','해당하지 않아요'],['만 16세','만 16세예요']],
 C191:['회사 수익자 지정의 두 방법','근거가 부족',['서면 동의 있음','서면으로 동의'],['회사를 수익자로 명시','규약에서 그 지정을']],
 C194:['수익자의 변경과 통지','아직 수익자는 가',['뜻을 표시함','변경 효력은 있어요'],['보험사에 통지','주장할 수 있어요']],
 C196:['먼저 사망한 수익자의 다음 순서','확정할 때가 아니에요',['보험사고 발생','상속인 A를 봐요'],['상속인도 먼저 사망','순차 상속인 B']],
 C199:['고의가 없는 수익자 몫','5,000,000원',['B 60%','6,000,000원']],
 C205:['기왕증 감액 조항의 차이','10,000,000원 지급',['유효한 감액 조항','8,000,000원 지급'],['기여도 30%','7,000,000원 지급'],['감액 조항 없음','10,000,000원 지급']],
 C217:['화재 당일 창고에 남은 상자','사고 당시 4개',['3일 · 추가 입고','사고 당시 7개'],['5일 · 옛 재고 출고','사고 당시 3개']],
 C221:['운송 이익을 약정했다면','850,000원',['이익 포함 약정','1,000,000원']],
 C231:['선적을 알았을 때와 통지 위반','3일에 알면',['보험사의 해지','20일을 기준']],
 C232:['변경 결정과 항로 이탈','항해 변경 · 결정할 때',['항로 이탈','이로 · 벗어난 때'],['원래 길 복귀','이탈 시점의 효과']],
 C233:['돌아와도 남는 이탈의 효과','이로 · 벗어난 때',['원래 길 복귀','이탈 시점의 효과'],['도착항 변경','항해 변경 · 결정할 때']],
 C243:['배를 바꿔 짐을 계속 보내면','선박 위부 사유',['옮긴 화물','제712조'],['10,000,000원','제2호부터 충족'],['망가진 배','초과하지 않았어요']],
 C245:['위부를 승인한 뒤와 거절한 뒤','제716조',['승인하지 않음','증명해야'],['다른 계약 미통지','제715조']],
 C247:['보증보험에서 세 사람의 관계','A는 채무자',['보험 가입','계약자는 A'],['약속을 못 지킴','손해를 본 B']],
 C253:['지급으로 실제 줄어든 빚','빚이 줄었어요',['이미 다 갚음','이미 다 갚았어요'],['처음부터 빚 없음','생기지 않았어요']],
 B13:['예비허가를 언제까지 처리할까','원칙적으로 2개월',['보완 필요','최대 3개월'],['예비허가를 받음','6개월 이내']],
 B16:['소액단기 상품의 두 상한','꼭 맞아요',['18개월','실제 감독규정은 1년'],['5,100만 원','1,000,000원 많아요']],
 B24:['질병사망 특약의 세 조건','모두 만족',['2억 1,000만 원','개인당 2억 원 초과'],['81세 만기','2개예요'],['1만 원 더 받음','3개예요']],
 B45:['피해 직원의 요청과 회사의 의무','고객이 동의',['평소 고충','전담 위원'],['형사처벌 대상','고발해요'],['직원 직접 대응','행정상']],
 B46:['같은 두 번이라도 달라요','취소해야 해요',['과태료 2회','취소할 수 있어요'],['부정한 등록','기다리지 않아요'],['법에 따른 명령 위반','6개월 이내']],
 B54:['열 건 중 한 건이면 괜찮을까','49%예요',['500만 원','50%예요'],['510만 원','넘었어요']],
 B58:['한 회사 상품의 판매 한도','5%포인트',['법정 합산','33%와 비교'],['특례 생명','50%까지'],['70% 판매','20%포인트'],['특례 손해','75%까지']],
 B67:['보험을 바꾸는 두 시점','두 사유 모두',['법정 증명 충족','6개월 기준에 걸려요'],['비교해 알림','두 간주 사유에 들지'],['의사 증명 없음','1개월 기준에 걸려요'],['6개월','두 간주 사유에 들지'],['비교 안 함','6개월 기준에 걸려요'],['7개월','두 간주 사유에 들지']],
 B68:['처음 1년과 가입 선물','예외 한도는 20,000원',['연 120만 원','예외 한도는 30,000원'],['보장 위험 감소 물품','예외 한도는 120,000원'],['연 300만 원','예외 한도는 200,000원']],
 B79:['25%를 읽고 15%를 적용하는 이유','한도와 같아요',['20억 원','5억 원 초과'],['총 200억 원','10억 원 남아요'],['31억 원','1억 원 초과']],
 B86:['해외 자회사의 빚을 보증하려면','요건에 맞아요',['50% 보유','절반은 초과가'],['운영 대출','보험금 지급채무가 아니에요'],['129%','부족해요']],
 B96:['1조 원 또는 지정 종목','두 조건 모두 해당 없음',['자동차','종목만으로 대상'],['1조 원','두 조건 모두 해당'],['화재만','규모만으로 대상'],['간병','두 조건 모두 해당']],
 B98:['무엇으로 나누는지 확인하기','지급여력비율 90%',['보유 100억 원','지급여력비율 100%'],['기준 50억 원','지급여력비율 200%']],
 B100:['표를 세는 두 방법','20표로는 모자라요',['주식회사 ②','딱 40표'],['상호회사 ①','정확히 60명'],['상호회사 ②','64명은 충분']],
 B101:['사람 수와 돈 중 하나만 넘어도','막히지 않아요',['11명','인원 비율이 넘었어요'],['11억 원','두 기준을 모두'],['10명','보험금액이 넘었어요']],
 B106:['해산 뒤 사고 날짜와 결의 날짜','기간 안에 생긴 사고',['4개월 뒤 사고','벗어났어요'],['2개월 뒤 이전 결의','이전 결의의 효과']],
 B121:['소집과 의결에서 과반수 세기','회의를 열 수 없어요',['7명 출석','의결할 수 있어요'],['8명 출석','찬성이 모자라요'],['5명 찬성','의결할 수 있어요']],
 B129:['전체 경력 안에서 찾기','경력 기준을 채워요',['그중 2년','경력이 부족해요'],['13년','경력이 부족해요'],['그중 3년','경력 기준을 채워요'],['9년','전체가 최소 10년']],
 B134:['자회사 위탁 비율의 기준선','딱 같아요',['올해 40%','이사회 보고와 공시 필요'],['지난해 80%','딱 같아요'],['올해 41%','이사회 보고와 공시 필요']],
 B137:['생계를 같이할 때 합칠 출자액','30%예요',['추가 5%','이해관계가 있어 맡을 수'],['친족이 아닌 친구','26%만']],
 F11:['수선과 증축의 달력','하루 부족',['15일 수선','경계인 15일'],['10일 증축','증축은 별도']],
 F14:['화재와 냉동실의 온도','같은 구내에서',['설비 변화','멈춘 시각'],['온도 변화','변질된 시각']],
 F15:['물이 들어온 세 가지 길','제방이 무너진 경우',['열린 창','열어 둔 틈'],['깨진 지붕','폭풍이 먼저']],
 F21:['임차인이 가입한 건물과 상품','건물은 임대인 소유',['상품','합산하면'],['우선 지급','임차인 계약부터']],
 F24:['피해자에게 먼저 남긴 금액','대위 가능액 0원',['600만 원','대위 가능액 1,000,000원'],['전액 보전','대위 가능액 5,000,000원']],
 F26:['변호사비를 넣을 자리','인정 방어비 2,000,000원',['900만 원','인정 방어비 1,000,000원'],['1,000만 원','인정 방어비 0원']],
 F27:['욕실에서 아래층 천장까지','원인과 책임부터',['아랫집','타인의 천장 복구비'],['우리 집','탐지비와 전면 교체비']],
 F30:['적재량을 늘리면 달라지는 비율','적재정량 안',['20톤','7,500,000원'],['25톤','6,000,000원']],
 F32:['정수기 밸브와 천장 손해','작업 중의 사고',['완료 뒤 누수','완료 뒤 생긴'],['밸브 교체','제품 자체의 수리']],
 F34:['최초 청구일과 보고기간','원인 사건은',['종료 후 청구','연장 조건'],['종료 후 사건','새 사고까지']],
 F45:['먼저 끝나는 기계','두 기계가',['시험 시작','중고품은 여기까지'],['시험 완료','신품도 여기까지'],['인수','인수 전 이미']],
 F46:['다리의 결함부와 상판','원래 잘못된',['기본 조건','결과까지 제외'],['115 특약','상판의 사고손해']],
 F49:['굴착기와 수도관의 손해','공사 자체의 복구비',['배관 자체','수도관을 원래대로'],['밖으로 샌 물','상가 피해와']],
 F57:['기계 사고의 네 갈래','기계손해',['번진 불','재물손해'],['영업 중단','기업휴지'],['이웃 피해','배상책임']],
 F58:['여덟 칸을 채웠을까','공제 전 10,000,000원',['60%','공제 전 15,000,000원'],['80%','공제 전 20,000,000원'],['100%','8칸 기준을 채웠어요']],
 F62:['줄어든 매출에서 가입분까지','계산 결과 1,800,000원',['100만 원','계산 결과 1,200,000원'],['200만 원','계산 결과 600,000원']],
 F64:['공급처와 고객사 사이','공급자 쪽',['납품을 못 함','수요자 쪽'],['내 사업장','내 손실을 계산']],
 S15:['창고 안의 첫 이동','단순한 보관',['바로 싣기','2009년판은 개시'],['창고 출발','두 판본 모두 개시']],
 S4:['강물과 빗물','B에만 있는 항목',['화재','둘 다 열거'],['하역 중 추락','포장 전체 손실은 B'],['비만 맞음','둘 다 없음']],
 S5:['화물이 배에 실린','외항선 선적 전',['외항선 선적','이 상자는 보장 시작'],['3일째 양하','3일째 종료'],['20일째 양하','그 전에 종료']],
 S17:['물만 빠졌을까','물 뺀 부족량 0kg',['4%','물 뺀 부족량 36kg'],['5%','물 뺀 부족량 45kg']],
 S18:['문턱과 공제액','최저비율 지급 0달러',['손해 3달러','지급 3달러'],['손해 5달러','지급 5달러'],['손해 4달러','지급 4달러']],
 S29:['건선거의 두 일정','2,500달러',['8일','4,000달러'],['10일','6,000달러']],
 S35:['충돌과 화살표','줄 돈 80달러',['나의 과실 60%','줄 돈 60달러'],['교차책임','양쪽 금액을'],['단일책임','차액 20달러']],
 S42:['멈춘 17일','140,000달러',['즉시 필요','100,000달러']],
 S3:['상자와 무게 중','가능한 배상액 2,000 SDR',['두 단위','가능한 배상액 2,000 SDR'],['네 단위','가능한 배상액 2,300 SDR']],
 S56:['항공화물 1kg','일반 한도 1,500 SDR',['상법 일반','일반 한도 1,900 SDR'],['협약 종전','일반 한도 2,200 SDR'],['협약 조정 후','일반 한도 2,600 SDR'],['10kg','일반 한도 260 SDR'],['250kg','일반 한도 6,500 SDR']],
 S55:['트럭과 배 중','손해 구간 → 육로',['구간 모름','최장 거리 → 해상'],['거리도 같음','비싼 운임 → 육로']],
 S43:['희생액과 분담금','10달러 부담',['20달러','10달러 받음'],['40달러','30달러 받음']],
 S1:['누가 얼마나 부담할까','10달러 부담',['20달러','10달러 받음']],
 S2:['수리비가 넘는 선','비용 요건 미충족',['법 · 수리비 9만','비용 요건 충족'],['약관 · 수리비 9만','비용 요건 미충족']],
 K14:['열두 달을 나누기','올해 비용 30,000원',['7월 1일','60,000원'],['4월 1일','90,000원'],['1월 1일','120,000원']],
 K9:['기말 재고와 평가 시점','매출액 25,500원',['이미 평가한 뒤','매출액 25,000원']],
 K23:['창고에서 하나씩','판매 직전 500개',['선입선출','매출원가 40,000원'],['이동평균','매출원가 40,600원']],
 K24:['사라진 물건과','감모손실 25,000원',['남은 것','평가손실 19,500원'],['원가에 더하기','더할 금액 29,500원']],
 K28:['되돌릴 수','환입 80억 원',['360억 원','환입 40억 원'],['300억 원','추가 손상 20억 원']],
 K4:['사채의 두','기말 잔액 967,000원',['연 6% 액면','기말 잔액 1,000,000원'],['연 8% 할증','기말 잔액 1,033,000원']],
 K22:['누계에서 올해만','수익 9,000원',['올해 말까지','누적 수익 21,000원'],['올해만','올해 수익 12,000원']],
 K41:['순이익에서 현금으로','조정 중 70,000원',['상각비','조정 중 80,000원'],['매출채권','조정 중 71,000원'],['재고자산','조정 중 81,000원'],['지급할 돈','영업현금흐름 74,000원']],
 K45:['반쪽 두 개','환산량 1,800개',['4분의 1','환산량 1,700개'],['전부 완성','환산량 2,000개']],
 K49:['빈자리와 기회비용','최소 1,600원',['3,000개','최소 1,900원'],['4,000개','최소 2,050원']],
 K50:['열두 시간에','38,000원',['가 0개','20,000원'],['가 1개','29,000원'],['가 4개','36,000원'],['가 3개','39,000원']],
 V20:['연쇄 추돌 순서','위치부터 확인',['밀려서 추돌','먼저 B를 밀었어요'],['앞에서 먼저','먼저 C를 쳤어요']],
 V25:['분을 시간으로','100,000원',['1시간','공임 40,000원'],['1시간 30분','60,000원'],['80,000원','120,000원']],
 V27:['긁힌 범퍼','1유형',['색상층까지','2유형'],['소재 일부','3유형'],['관통 손상','판단 범위']],
 V28:['엔진 교체와 경과 개월','인정 부품값 8,800,000원',['12개월','9,400,000원'],['60개월','7,000,000원'],['180개월','1,000,000원']],
 V31:['차값 열 칸과 가입액','100%',['8백만 원','80%'],['5백만 원','50%']],
 V32:['자기부담금과 구상금','최종 본인 부담 80,000원',['재정산 조항','최종 본인 부담 200,000원'],['2,000,000원','200,000원을 돌려받아요'],['40%','최종 본인 부담 240,000원'],['75%','최종 본인 부담 200,000원'],['판결 사례','최종 본인 부담 100,000원']],
 V34:['사업용 차가 쉬는 날','휴차료 660,000원',['1일','220,000원'],['5일','1,100,000원'],['140,000원','휴차료 800,000원']],
 E10:['터빈과 압축기 사이','터빈을 돌려요',['흡기 쪽','회전을 건네는'],['우회로 열기','비켜 가는']],
 E11:['커먼레일의 연료 이동','압력을 높여요',['공용 레일','고압 연료가 모이는'],['분사기','선택된 분사기']],
 E13:['엔진 안과 밖의 질소산화물','덜 생기게',['LNT','저장했다가'],['요소수 SCR','촉매에서 반응']],
 E15:['풀리 크기와 회전수','출력은 한 바퀴',['같을 때','출력도 두 바퀴'],['속도를 높일 때','출력은 네 바퀴']],
 E16:['바퀴 한쪽만 턱','차체를 받쳐요',['일체 차축','축의 양 끝'],['독립식','따로 움직일']],
 E17:['세 방향에서 본 바퀴','토인이에요',['앞에서','양의 캠버'],['옆에서','조향축의 기울기']],
 E18:['왼쪽 커브','목표 경로',['앞이 밀림','언더스티어'],['뒤가 밀림','오버스티어']],
 E21:['안전띠가 몸','작동 전의 여유',['충돌 초기','프리텐셔너'],['하중이 클 때','로드 리미터']],
 E24:['전기차의 전력','교류를 직류로',['주행','직류를 교류로'],['보조 배터리','직류 전압을 낮춰']],
 E25:['수소이온과 전자','수소가 나뉘어요',['이동 경로','이온은 막'],['공기극','산소와 만나']],
 E28:['기준점 네 개로','네 지점을 잡아요',['앞뒤 어긋남','다이아몬드'],['높이 어긋남','비틀림']],
 E32:['칠하는 순서','금속부터 보호',['중도','바탕을 고르게'],['상도 예시','투명층이 보이는']],
 E34:['도막 결함의 단면','층 사이가 떨어졌',['부풀음','물집처럼'],['치핑','충격이 작은 조각을'],['초킹','가루처럼']],
 A2:['요청한 사람을 바꿔 보기','감액 후 700,000원',['서로 의논','감액 후 800,000원'],['운전자 권유','감액 후 900,000원'],['운전자 강요','감액 후 1,000,000원'],['동승자 강요','감액 후 0원']],
 A12:['사망 한도의 위와 아래','대인 Ⅱ 50,000,000원',['1,500만 원','대인 Ⅰ 20,000,000원'],['7,000만 원','대인 Ⅰ 70,000,000원']],
 A15:['과실비율 열 칸으로 나누기','A 30% · B 70%',['A에 10%p 가산','A 40% · B 60%'],['A에 10%p 감산','A 20% · B 80%']],
 A17:['사고일과 책임개시일 바꾸기','장기치료 절차만 새 기준',['사고 9월 9일','두 개정 모두 적용 전'],['보장도 10월 25일 시작','두 개정 모두 적용'],['사고 11월 2일','사고일부터 7주 안에 자료']],
 A21:['배우자와 자녀의 몫','배우자 189,000,000원',['자녀 2명','배우자 135,000,000원'],['자녀 3명','배우자 105,000,000원']],
 W1:['먼저 빼고 나서 곱하기','사용자 배상액 480,000원',['0원','사용자 배상액 800,000원'],['80만 원','사용자 배상액 160,000원']],
 W13:['공제 순서가 중요한 이유','사용자 배상액 480,000원',['0원','사용자 배상액 800,000원'],['80만 원','사용자 배상액 160,000원']],
 W15:['손해와 한도에서 빼기','보험금 10,000,000원',['한도도 줄여요','보험금 9,000,000원'],['500만 원','보험금 4,000,000원'],['손해에서만 빼요','보험금 4,000,000원']],
 W23:['연금을 받는 사람의 몫','잔액 40,000,000원',['3,000만 원','잔액 70,000,000원'],['6,000만 원','잔액 40,000,000원']],
 W24:['남은 능력에서 다시 계산하기','잃은 몫 36%',['한시 종료 뒤','잃은 몫 22.5%'],['없음','잃은 몫 25%'],['두 장해가 겹칠 때','잃은 몫 40%'],['20%','잃은 몫 32%']],
 W28:['임금의 70%와 최저액','4개월째 · 5,000,000원',['다섯째 달','5개월째 · 3,500,000원'],['최저액도 바꾸기','5개월째 · 3,800,000원']],
 M6:['성장판 골절 Ⅰ~Ⅴ형','몸통 쪽으로 꺾여요',['Ⅰ형','성장판을 따라 갈라져요'],['Ⅲ형','관절 쪽으로 꺾여요'],['Ⅳ형','세 구역을 관통해요'],['Ⅴ형','눌려요']],
 M8:['피가 지나가는 네 판막','삼첨판.',['판막 가리기','이 사이에 있는 판막'],['③','좌심방 → 좌심실'],['이름 확인','승모판.'],['④','대동맥판.'],['②','폐동맥판.']],
 M17:['근력 0~5등급 비교','3등급 · 중력을 이겨요',['0등급','수축이 없어요'],['1등급','수축만 확인해요'],['2등급','중력의 영향을 덜면'],['4등급','저항도 일부'],['5등급','정상 근력']],
 M19:['1초량을 나누는 두 가지 방법','GOLD 3',['나','충족하지 않아요'],['다','GOLD 4'],['가','총량 대비 63% · 예측치 대비 45%']],
 M27:['골밀도 T점수와 음수','골밀도 기준 충족',['−2.4','−2.5보다 커요'],['−3','골밀도 기준 충족'],['0','−2.5보다 커요'],['−2.5','정확히 −2.5']],
 D9:['여섯 달을 채우면','보험나이 14세',['6개월','보험나이 15세'],['11개월','실제 만 14세']],
 D14:['공제액과 돌려받는 돈','지급액 30,000원',['4만 원','지급액 0원'],['10만 원','두 기준이 같아요'],['14만 원','지급액 70,000원'],['20만 원','지급액 100,000원']],
 D20:['4분법과 6분법','4분법 · 70dB',['오른쪽','4분법 · 77.5dB'],['6분법','6분법 · 80dB'],['왼쪽','6분법 · 70dB']],
 D22:['추가 장해로 늘어난 몫','받을 돈 2,000,000원',['10%','받을 돈 0원'],['50%','받을 돈 4,000,000원']],
 D23:['90일째와 91일째','보장 시작 전 · 0원',['91일째','50% · 10,000,000원'],['365일째','50% · 10,000,000원'],['366일째','100% · 20,000,000원']],
 B5:['자회사 보고 기한 비교','15일 이내',['자회사 결산','3개월 이내'],['매월 보고','다음 달 말일까지']],
 B8:['월별 보고와 결산 구분','4월 업무',['본사 결산','3개월 이내'],['소유 보고','15일 이내']],
 B9:['사업연도 세기','2022년 12월 31일',['2023년','2026년 12월 31일'],['회사 기밀 누설','법정 예외'],['금융위의 해임 요구','제192조']],
 C6:['보험금을 청구할 때','보험료청구권 · 2년',['보험금을 받아요','보험금청구권 · 3년'],['보험료를 돌려받아요','보험료 반환청구권 · 3년'],['적립금을 돌려받아요','적립금 반환청구권 · 3년']],
 C4:['고지의무 위반 · 계약','이 사고의 보험금은 지급',['무관함을 증명 못 함','지급 책임이 없어요'],['안 지 1개월 초과','지급을 거절할 수 없어요'],['계약 후 3년 초과','기한이 지났어요'],['둘 다 기간 안','지급 책임이 없어요']],
}
const paper={...diagrams.paper,R11:'47-손해사정이론-10',R12:'40-손해사정이론-14',R19:'37-손해사정이론-1',R24:'37-손해사정이론-40',R26:'39-손해사정이론-25',R29:'38-손해사정이론-31',R43:'46-손해사정이론-26',R45:'38-손해사정이론-28',R49:'48-손해사정이론-26',R50:'37-손해사정이론-30',R52:'39-손해사정이론-20',R69:'44-손해사정이론-23',R73:'38-손해사정이론-8',R105:'40-손해사정이론-40',R107:'39-손해사정이론-38',R108:'45-손해사정이론-22',R109:'39-손해사정이론-33',R110:'41-손해사정이론-13',R112:'40-손해사정이론-8',R113:'40-손해사정이론-24',R114:'37-손해사정이론-36',R122:'40-손해사정이론-5',R125:'48-손해사정이론-28',R126:'37-손해사정이론-23',R128:'41-손해사정이론-33',R129:'38-손해사정이론-27',R138:'40-손해사정이론-19',R139:'37-손해사정이론-29',R148:'48-손해사정이론-4',R155:'44-손해사정이론-19',R160:'40-손해사정이론-11',R184:'43-손해사정이론-15',R185:'39-손해사정이론-39',R187:'44-손해사정이론-31',R191:'47-손해사정이론-33',R197:'39-손해사정이론-22',R200:'44-손해사정이론-33',R203:'41-손해사정이론-28',R216:'37-손해사정이론-21',R217:'42-손해사정이론-28',R219:'37-손해사정이론-37',R228:'39-손해사정이론-18',R229:'37-손해사정이론-17',R231:'39-손해사정이론-36',R235:'43-손해사정이론-7',R240:'39-손해사정이론-23',R249:'47-손해사정이론-40',R251:'48-손해사정이론-23',R253:'44-손해사정이론-37',R261:'46-손해사정이론-27',R264:'44-손해사정이론-34',R266:'44-손해사정이론-36',R267:'43-손해사정이론-8',R272:'44-손해사정이론-18',C16:'38-보험계약법-4',C19:'38-보험계약법-35',C27:'39-보험계약법-2',C28:'37-보험계약법-11',C33:'42-보험계약법-29',C39:'41-보험계약법-40',C48:'37-보험계약법-13',C60:'41-보험계약법-4',C64:'37-보험계약법-9',C70:'38-보험계약법-2',C72:'39-보험계약법-8',C79:'38-보험계약법-11',C85:'38-보험계약법-26',C92:'40-보험계약법-14',C103:'37-보험계약법-16',C118:'38-보험계약법-32',C127:'38-보험계약법-9',C132:'39-보험계약법-32',C161:'39-보험계약법-30',C177:'40-보험계약법-13',C191:'42-보험계약법-27',C194:'44-보험계약법-30',C196:'37-보험계약법-10',C199:'42-보험계약법-20',C205:'37-보험계약법-18',C217:'40-보험계약법-26',C221:'48-보험계약법-21',C231:'46-보험계약법-24',C232:'40-보험계약법-22',C233:'43-보험계약법-23',C243:'48-보험계약법-23',C245:'38-보험계약법-33',C247:'39-보험계약법-40',C253:'42-보험계약법-21',B13:'38-보험업법-33',B16:'47-보험업법-6',B24:'47-보험업법-8',B45:'45-보험업법-18',B46:'49-보험업법-15',B54:'44-보험업법-21',B58:'37-보험업법-36',B67:'47-보험업법-22',B68:'48-보험업법-18',B79:'47-보험업법-12',B86:'41-보험업법-24',B96:'48-보험업법-23',B98:'46-보험업법-21',B100:'42-보험업법-35',B101:'39-보험업법-39',B106:'46-보험업법-32',B121:'43-보험업법-35',B129:'38-보험업법-37',B134:'49-보험업법-40',B137:'46-보험업법-39',F11:'재물-책임·화재·기술-48-1',F14:'재물-책임·화재·기술-46-2',F15:'재물-책임·화재·기술-48-4',F21:'재물-책임·화재·기술-49-2',F24:'재물-책임·화재·기술-38-4',F26:'재물-책임·화재·기술-48-5',F27:'재물-책임·화재·기술-49-3',F30:'재물-책임·화재·기술-48-3',F32:'재물-책임·화재·기술-48-2',F34:'재물-책임·화재·기술-44-3',F45:'재물-책임·화재·기술-37-6',F46:'재물-책임·화재·기술-48-6',F49:'재물-책임·화재·기술-49-5',F57:'재물-책임·화재·기술-45-2',F58:'재물-책임·화재·기술-47-2',F62:'재물-책임·화재·기술-47-4',F64:'재물-책임·화재·기술-42-4',S15:'재물-해상보험-45-7',S4:'재물-해상보험-49-4',S5:'재물-해상보험-49-9',S17:'재물-해상보험-37-3',S18:'재물-해상보험-41-1',S29:'재물-해상보험-47-2',S35:'재물-해상보험-48-6',S42:'재물-해상보험-49-6',S3:'재물-해상보험-45-8',S56:'재물-해상보험-49-10',S55:'재물-해상보험-40-8',S43:'재물-해상보험-49-2',S1:'재물-해상보험-37-1',S2:'재물-해상보험-44-8',K14:'재물-회계원리-48-2',K9:'재물-회계원리-49-2',K23:'재물-회계원리-48-1',K24:'재물-회계원리-47-4',K28:'재물-회계원리-49-4',K4:'재물-회계원리-41-1',K22:'재물-회계원리-45-4',K41:'재물-회계원리-49-10',K45:'재물-회계원리-47-14',K49:'재물-회계원리-49-14',K50:'재물-회계원리-44-15',V20:'차량-대물·차량-42-6',V25:'차량-대물·차량-49-6',V27:'차량-대물·차량-46-7',V28:'차량-대물·차량-48-5',V31:'차량-대물·차량-48-3',V32:'차량-대물·차량-47-5',V34:'차량-대물·차량-49-4',E10:'차량-구조·정비-48-1',E11:'차량-구조·정비-49-1',E13:'차량-구조·정비-46-5',E15:'차량-구조·정비-40-3',E16:'차량-구조·정비-43-5',E17:'차량-구조·정비-47-1',E18:'차량-구조·정비-46-2',E21:'차량-구조·정비-44-2',E24:'차량-구조·정비-49-7',E25:'차량-구조·정비-42-3',E28:'차량-구조·정비-39-5',E32:'차량-구조·정비-45-1',E34:'차량-구조·정비-43-6',A2:'신체-자동차보험-48-3',A12:'신체-자동차보험-37-5',A15:'신체-자동차보험-42-4',A17:'신체-자동차보험-47-4',A21:'신체-자동차보험-45-3',W1:'신체-책임·근재-39-2',W13:'신체-책임·근재-49-4',W15:'신체-책임·근재-48-5',W23:'신체-책임·근재-41-1',W24:'신체-책임·근재-45-2',W28:'신체-책임·근재-46-1',M8:'신체-의학이론-48-10',M17:'신체-의학이론-48-1',M19:'신체-의학이론-48-7',M27:'신체-의학이론-49-6',D9:'신체-제3보험-45-3',D14:'신체-제3보험-49-6',D20:'신체-제3보험-40-3',D22:'신체-제3보험-49-3',D23:'신체-제3보험-47-5',B9:'42-보험업법-38',B8:'49-보험업법-27',B5:'49-보험업법-12',C4:'49-보험계약법-5',C6:'40-보험계약법-12'}
const extra=require('./paper-cases.cjs')
const assets=process.env.LAB_SHOTS
// 기본 검사는 장면마다 새 브라우저 저장소를 쓴다. LAB_SERIES는 한 과정을
// 이어서 넘기며 이전 그림의 선택이 다음 연습에 섞이지 않는지도 검사한다.
const series=process.env.LAB_SERIES==='1'
let active
async function openPage(browser,track,route){
 if(series&&active&&active.track===track&&active.used<90){
  const {p}=active
  await p.evaluate(async([track,route])=>{
    const before=document.querySelector('.sn-reader>.sn-panel')
    const state={studyReader:{track,tab:'learn',page:route,y:0}}
    history.replaceState(state,'')
    window.dispatchEvent(new PopStateEvent('popstate',{state}))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(before?.isConnected)throw Error('이전 단원이 닫히지 않음 '+route)
  },[track,route])
  active.used++
  return active
 }
 if(active)await active.ctx.close()
 const ctx=await browser.newContext({viewport:{width,height:948},hasTouch:width<600,locale:'ko-KR',serviceWorkers:'block',colorScheme:width===320?'light':'dark',reducedMotion:'reduce',offline:root.startsWith('file:')})
 const p=await ctx.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||root.startsWith('file:')&&/^https?:/.test(r.url()))errors.push(r.method())})
 p.setDefaultTimeout(35000)
 await p.addInitScript(([track,width,route])=>{
  const prefix='sonhae-study:v2:'+track+':'
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem(prefix+'tab','"learn"')
  if(!localStorage.getItem(prefix+'book:page'))localStorage.setItem(prefix+'book:page',JSON.stringify(route))
  if(width===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },[track,width,route])
 await p.goto(root+'#'+encodeURIComponent(track))
 const state={ctx,p,errors,track,used:1}
 if(series)active=state
 return state
}
async function check(browser,unit,asPaper){
 const track=Object.keys(tracks).find(t=>tracks[t].includes(unit[0]))
 const supplement=!!extra.pages[unit]
 const paperId=supplement?extra.paper[unit]:paper[unit]
 if(asPaper)assert.equal(notes[paperId][0],unit.replace(/[a-z]+$/,''))
 const {ctx,p,errors}=await openPage(browser,track,asPaper?'paper:'+paperId:'read:'+unit)
 const [summary,first,...steps]=supplement?extra.pages[unit]:pages[unit]
 if(asPaper)await p.getByRole('button',{name:/답안·해설 보기/}).first().click()
 const entry=p.locator('summary').filter({hasText:summary}).first()
 await entry.click()
 const board=p.locator('[data-lab="'+unit+'"]').first()
 await board.waitFor()
 const fit=async (expected,step)=>{
  assert.ok((await board.innerText()).includes(expected),unit+' '+expected)
  const bad=await board.evaluate(root=>{
   const all=[root,document.querySelector('main'),...root.querySelectorAll('button,label,div,p,ol,li,a,strong,table,figcaption,svg')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+2)
   const issues=all.map(x=>[x.tagName,(x.className+'').slice(0,33),x.clientWidth,x.scrollWidth])
   for(const svg of root.querySelectorAll('svg[role=img]')){
    const area=svg.getBoundingClientRect()
    if(area.width<2||area.height<2)continue
    const seen=[]
    for(const item of svg.querySelectorAll('text')){
     const r=item.getBoundingClientRect()
     if(!r.height||getComputedStyle(item).visibility==='hidden')continue
     if(r.left<area.left-1||r.right>area.right+1||r.top<area.top-1||r.bottom>area.bottom+1)issues.push(['그림 밖',item.textContent])
     for(const [s,b]of seen)if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>1.5&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>Math.min(b.height,r.height)*.14)issues.push(['겹침',s,item.textContent])
     seen.push([item.textContent,r])
    }
   }
   return issues
  })
  assert.deepEqual(bad,[],unit+step+' '+JSON.stringify(bad))
  if(assets&&(step===0||step===steps.length)){
   await board.evaluate(el=>el.scrollIntoView({block:'center'}))
   await p.waitForTimeout(310)
   await board.screenshot({path:resolve(assets,'lab-'+(asPaper?'p':'u')+unit+'-'+width+'-'+step+'.png')})
  }
 }
 await fit(first,0)
 if(unit==='V4'||unit==='V6'){
  const ride=board.locator('.sn-ride'),summary=ride.locator('summary').first()
  const card=ride.locator('.sn-ride-card')
  const choose=t=>ride.getByRole('button',{name:t,exact:true}).click()
  const result=ride.locator('.sn-ride-reply>div')
  const answers=unit==='V6'?[2,0,1,1,1,0,0,1,0]:[0,1,0,1,0,1,0,1]
  const buttons=unit==='V6'?['면세','과세','정보 부족']:['보상 대상','보상 제외']
  const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem('sonhae-study:v2:차량:book:condition:'+key)),unit)
  await summary.click()
  await card.waitFor()
  for(const [n,right] of answers.entries()){
    assert.match(await card.innerText(),new RegExp((n+1)+' / '+answers.length))
    assert.equal(await result.count(),0)
    const firstTry=n===0||n===2
    if(firstTry){
     await choose(buttons[(right+1)%buttons.length])
     assert((await result.innerText()).startsWith('틀렸어요. '+buttons[right]))
     assert.equal((await read())[n],'2')
     await fit(first,-18)
     const block=await result.boundingBox()
     assert(block.y>=100&&block.y+block.height<=p.viewportSize().height-67,JSON.stringify(block))
    }
    if(n!==2){
     await choose(buttons[right])
     assert((await result.innerText()).startsWith('맞아요. '+buttons[right]))
     assert.equal((await read())[n],'1')
    }
    await fit(first,-19)
    if(assets&&!asPaper){
      await card.evaluate(el=>el.scrollIntoView({block:'start'}))
      if([0,2,6].includes(n))await p.screenshot({path:resolve(assets,'ride-'+unit+'-'+width+'-'+n+'.png')})
      if(width===390)await card.screenshot({path:resolve(assets,'ride-card-'+unit+'-'+n+'.png')})
    }
    if(n+1<answers.length)await choose('다음 ›')
  }
  await summary.click()
  await card.waitFor({state:'detached'})
  await summary.click()
  assert((await card.innerText()).includes('3 / '))
  assert.equal(await result.count(),0)
  await choose('‹ 이전')
  assert((await card.innerText()).includes('2 / '))
  await choose('틀린 조건 다시 풀기 · 1개')
  assert((await card.innerText()).includes('3 / '))
  await choose(buttons[answers[2]])
  assert.equal(await read(),'1'.repeat(answers.length))
  assert.equal(await ride.locator('.sn-ride-retry').count(),0)
  await ride.locator('.sn-source summary').click()
  assert.equal(await ride.locator('.sn-source a').count(),unit==='V6'?3:2)
  await fit(first,-20)
  await summary.click()
  await card.waitFor({state:'detached'})
 }
 if(unit==='B8'){
  const task=board.locator('.sn-report-test')
  const press=s=>task.getByRole('button',{name:s,exact:true}).click()
  const note=task.locator('.sn-signal')
  for(const [s,correct] of [['시행령 별표 8',1],['법 제118조',0],['감독규정',1]]){
   await press(s)
   const values=['금융위원회','금융감독원장']
   assert.equal(await note.count(),0)
   await press(values[1-correct])
   assert((await note.innerText()).startsWith('틀렸어요. 정답은 '+values[correct]))
   await fit(first,-15)
   const box=await note.boundingBox()
   assert(box.y>=88&&box.y+box.height<=p.viewportSize().height-64,JSON.stringify(box))
   if(assets&&s==='법 제118조')await p.screenshot({path:resolve(assets,'report-wrong-'+width+'.png')})
   await press('가리고 다시 풀기')
   assert.equal(await note.count(),0)
   await press(values[correct])
   assert((await note.innerText()).startsWith('맞아요. '+values[correct]))
   await fit(first,-16)
  }
  await board.getByRole('button',{name:'본사 결산',exact:true}).click()
  assert.equal(await note.count(),0)
  assert.equal(await task.getByRole('button',{name:'감독규정',exact:true}).count(),0)
  await press('금융위원회')
  assert((await note.innerText()).startsWith('맞아요. 금융위원회'))
  await fit('3개월 이내',-17)
  await board.getByRole('button',{name:'매월 보고',exact:true}).click()
  assert.equal(await note.count(),0)
 }
 if(unit==='F21'||unit==='F24'){
  const pane=board.locator('.sn-fire-test')
  const top=pane.locator('summary').first()
  const feedback=pane.locator('.sn-machine-test .sn-signal')
  const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sonhae-study:v2:재물:book:condition:F21')))
  const hit=v=>pane.getByRole('button',{name:v,exact:true}).click()
  await top.click()
  const tests=[
   ['49회 매장','8억 4,000만 원','14억 원','18억 원','대위 가능액 4억 원','처음 손해 30억 원','피해자 쪽 보험사가 대신 청구할 수 있는 금액 4억 원'],
   ['43회 특수건물','6억 원','10억 원','0원','이웃에게 1,000,000,000원','특수건물 소유자','B 지급 10억 원'],
   ['47회 공장','700만 원','650만 원','1,000만 원','C 지급액 6,500,000원','자기부담금','C 지급 650만 원'],
   ['38회 세탁기','1,600만 원','3,200만 원','4,600만 원','대위 가능액 1,400만 원','9,200만 원','피해자 쪽 보험사가 대신 청구할 수 있는 금액 1,400만 원']
  ]
  if(unit==='F24')assert.equal(await pane.getByRole('button',{name:'38회 세탁기'}).getAttribute('aria-pressed'),'true')
  for(const [n,[trial,wrong,right,other,title,why,diagram]]of tests.entries()){
   await hit(trial)
   assert.equal(await feedback.count(),0)
   await fit(first,-11)
   const picture=pane.locator('svg[role=img]').first()
   if(assets){
    await picture.evaluate(e=>e.scrollIntoView({block:'center'}))
    await p.screenshot({path:resolve(assets,'fire-case-'+n+'-'+width+'.png')})
   }
   await hit(wrong)
   assert((await feedback.innerText()).startsWith('틀렸어요. 정답 '+right))
   assert((await feedback.innerText()).includes(why))
   assert.equal((await stored())[n],'2')
   await fit(title,-12)
   await hit(other)
   assert((await feedback.innerText()).startsWith('틀렸어요. 정답 '+right))
   await hit('틀린 조건 다시 풀기 · 1개')
   assert.equal(await feedback.count(),0)
   await hit(right)
   assert((await feedback.innerText()).startsWith('맞아요. 정답 '+right))
   assert.equal((await stored())[n],'1')
   await fit(title,-13)
   const result=pane.locator('svg[role=img]').nth(1)
   assert((await result.getAttribute('aria-label')).includes(diagram))
   if(assets){
    await result.evaluate(e=>e.scrollIntoView({block:'center'}))
    await p.screenshot({path:resolve(assets,'fire-screen-'+n+'-'+width+'.png')})
   }
   const evidence=pane.locator('.sn-source')
   await evidence.locator('summary').click()
   const sourceKeys=notes['재물-책임·화재·기술-'+['49-2','43-1','47-1','38-4'][n]][9].split(' ')
   assert(sourceKeys.length>=2)
   assert((await evidence.locator('a').count())>=sourceKeys.length)
   await fit(title,-14)
   await hit('가리고 다시 풀기')
   assert.equal(await feedback.count(),0)
   assert.equal(await pane.locator('svg[role=img]').count(),1)
   if(n<3){
    await hit('다음 사례 ›')
    assert.equal(await pane.getByRole('button',{name:tests[n+1][0]}).getAttribute('aria-pressed'),'true')
   }
  }
  assert.equal(await stored(),'1111')
  await hit('43회 특수건물')
  await hit('6억 원')
  await top.click()
  await feedback.waitFor({state:'detached'})
  await top.click()
  assert.equal(await pane.getByRole('button',{name:'43회 특수건물'}).getAttribute('aria-pressed'),'true')
  assert.equal(await feedback.count(),0)
  await hit('10억 원')
  assert.equal(await stored(),'1111')
  await top.click()
  await pane.locator('.sn-case-top').waitFor({state:'detached'})
 }
 if(unit==='S37'||unit==='S39'){
  const pane=board.locator('.sn-sea-test')
  const tap=label=>pane.getByRole('button',{name:label,exact:true}).click()
  const head=pane.locator('summary').first()
  const verify=pane.locator('.sn-machine-test .sn-signal')
  await head.click()
  const trials=unit==='S37'?
   [[43,'500,000달러','0달러','C선 선원이 A에게서 받은 돈 100,000달러','B 선박 100,000달러, C 선박 120,000달러, C 화물 20,000달러, 김 양식장 60,000달러'],
    [40,'0달러','120,000달러','B선 선원이 A에게서 받은 돈 120,000달러','B 화물 10,000달러, 부두 3,333.33달러, B 선박 6,666.67달러, 선원 추가 40,000달러']]:
   [[49,'3,200달러','12,800달러','A의 순일반비 29,600달러','A는 B에게 12,800달러를 내고 B에게서 3,200달러를 받아요. A에게 남는 일반비는 29,600달러']]
  for(const [year,wrong,right,title,spoken]of trials){
   if(year===40)await tap('40회 충돌')
   assert.equal(await verify.count(),0)
   await fit(first,-1)
   await tap(wrong)
   assert.match(await verify.innerText(),/^틀렸어요/)
   await fit(title,-2)
   const figure=pane.locator('svg[role=img]').nth(year===49?0:2)
   assert.equal(await figure.getAttribute('aria-label'),spoken)
   await tap(right)
   assert.match(await verify.innerText(),/^맞아요/)
   await fit(title,-3)
   if(assets){
    await figure.evaluate(el=>el.scrollIntoView({block:'center'}))
    await figure.screenshot({path:resolve(assets,'sea-test-'+year+'-'+width+'.png')})
    await p.screenshot({path:resolve(assets,'sea-screen-'+year+'-'+width+'.png')})
   }
   if(year===49){
    for(const [button,amount] of [['받는 쪽','3,960달러'],['막는 쪽','38,760달러'],['최종 지급','962,720달러'],['공통비 나누기','5,920달러']]){
     await tap(button)
     await fit(amount,-4)
    }
   }
   await pane.locator('.sn-source summary').click()
   assert((await pane.locator('.sn-source a').count())>=3)
   await fit(first,-5)
  }
  await head.click()
  await verify.waitFor({state:'detached'})
 }
 if(unit==='A8'){
  const pane=board.locator('.sn-machines')
  const press=label=>pane.getByRole('button',{name:label,exact:true}).click()
  await pane.locator('summary').first().click()
  for(const lift of [false,true]){
   if(lift)await press('41회 작업차')
   const fig=pane.locator('svg[role=img]').first()
   assert((await fig.getAttribute('aria-label')).includes(lift?'작업대':'컨테이너'))
   assert.equal(await pane.locator('.sn-signal').count(),0)
   await fit(first,-11)
   if(assets){
    await fig.evaluate(el=>el.scrollIntoView({block:'center'}))
    await p.screenshot({path:resolve(assets,'work-site-'+(lift?41:38)+'-'+width+'.png')})
    await fig.screenshot({path:resolve(assets,'work-drawing-'+(lift?41:38)+'-'+width+'.png')})
   }
   await press(lift?'청소 완료':'장비 대여')
   const check=pane.locator('.sn-machine-test .sn-signal')
   assert.match(await check.innerText(),/^틀렸어요/)
   await fit(first,-12)
   await press(lift?'장비 대여':'청소 완료')
   assert.match(await check.innerText(),/^맞아요/)
   const line=await check.boundingBox()
   assert(line.y>=96&&line.y+line.height<=p.viewportSize().height-64,JSON.stringify(line))
   const bars=pane.locator('svg[role=img]').nth(1)
   const due=await bars.getAttribute('aria-label')
   assert.equal(due,lift?'갑 대인Ⅰ 0원, 갑 대인Ⅱ 0원, 을 무보험차 200,000,000원':'갑 대인Ⅰ 120,000,000원, 갑 대인Ⅱ 280,000,000원, 을 무보험차 0원')
   if(lift){
    for(const change of [false,true]){
     if(change)await press('차주 쪽 주도')
     const self=pane.locator('.sn-allowance')
     assert(!(await self.evaluate(el=>el.open)))
     if(change)assert.equal(await bars.getAttribute('aria-label'),'갑 대인Ⅰ 180,000,000원, 갑 대인Ⅱ 20,000,000원, 을 무보험차 0원')
     await self.locator('summary').click()
     assert.equal(await self.locator('svg[role=img]').getAttribute('aria-label'),'부상 30,000,000원, 후유장애 100,000,000원')
     assert.match(await self.innerText(),/130,000,000원/)
     await fit(first,-13)
     if(assets){
      await bars.evaluate(el=>el.scrollIntoView({block:'center'}))
      await p.screenshot({path:resolve(assets,'work-bars-'+(change?1:0)+'-'+width+'.png')})
     }
    }
   }
   const sources=pane.locator('details.sn-source')
   await sources.locator('summary').click()
   assert((await sources.locator('a').count())>=notes['신체-자동차보험-'+(lift?'41':'38')+'-1'][9].split(' ').length)
   await fit(first,-14)
  }
  await pane.locator('summary').first().click()
  await pane.locator('.sn-machine-test').waitFor({state:'detached'})
 }
 if(unit==='W5c'){
  const limits=board.locator('.sn-play-limit')
  await limits.locator('summary').click()
  const clickPick=async(label,i)=>limits.getByRole('group',{name:label,exact:true}).getByRole('button').nth(i).click()
  const slider=limits.getByRole('slider')
  const won=v=>(v*10000).toLocaleString('ko-KR')+'원'
  const samples=[
   [[1500,800,800,700,700,400,400,180,180,120,120,60,60,60],[2000,1000,1000,900,900,500,500,240,240,160,160,80,80,80]],
   [[8000,7200,6400,5600,4800,4000,3200,2400,1800,1500,1200,1000,800,500],[10000,9000,8000,7000,6000,5000,4000,3000,2250,1880,1500,1250,1000,630]],
   [[8000],[10000]],[[200],[250]]]
  for(const [i,[before,after]] of samples.entries()){
   await clickPick('피해 종류',i)
   assert.equal(await slider.count(),i<2?1:0)
   for(const [j,old] of before.entries()){
    if(i<2)await slider.evaluate((el,n)=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,n)
      el.dispatchEvent(new Event('input',{bubbles:true}))
    },j+1)
    const note=limits.locator('.sn-signal').first()
    assert.equal(await note.locator('b').textContent(),['부상','장해','사망','재산'][i]+(i<2?' '+(j+1)+'급':'')+' · 최소 가입한도')
    assert((await note.innerText()).includes(won(old)+'에서 개정 후 '+won(after[j])+'으로 '+won(after[j]-old)))
    assert.equal(await limits.locator('.sn-signal').count(),1)
    if(j===before.length-1){
     for(const day of [0,1]){
      await clickPick('갱신일',day)
      await clickPick('적용할 한도표',1-day)
      const last=limits.locator('.sn-signal').last()
      assert((await last.innerText()).startsWith('틀렸어요'))
      await clickPick('적용할 한도표',day)
      assert((await last.innerText()).startsWith('맞아요'))
      assert((await last.innerText()).includes((day?'개정':'종전')+' 표의 '+won(day?after[j]:old)))
     }
     await fit(first,-10-i)
     const line=await limits.locator('.sn-limit-check .sn-signal').boundingBox()
     assert(line.y>=104&&line.y+line.height<=p.viewportSize().height-75,JSON.stringify({width,i,line}))
     if(assets&&i===1){
       await p.screenshot({path:resolve(assets,'play-limits-'+width+'.png')})
       await limits.locator('svg[role=img]').first().evaluate(el=>el.scrollIntoView({block:'center'}))
       await p.screenshot({path:resolve(assets,'play-bars-'+width+'.png')})
     }
    }
   }
  }
  await limits.locator('summary').click()
 }
 if(unit==='A3a'){
  const award=board.locator('.sn-allowance')
  await award.locator('summary').click()
  const sliders=award.getByRole('slider')
  const amend=async(i,n)=>sliders.nth(i).evaluate((el,value)=>{
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value)
   el.dispatchEvent(new Event('input',{bubbles:true}))
  },n)
  for(const [i,amount] of [200,176,152,128,75,50,40,30,25,20,20,15,15,15].entries()){
   await amend(0,i+1)
   assert.equal(await award.locator('.sn-signal b').first().innerText(),'부상 '+(i+1)+'급 · '+(amount*10000).toLocaleString('ko-KR')+'원')
  }
  for(const [rate,amount] of [[1,50],[5,80],[9,100],[14,120],[20,160],[27,200],[35,240],[45,400],[49,400]]){
   await amend(1,rate)
   assert.equal(await award.locator('.sn-signal b').last().innerText(),'상실률 '+rate+'% · '+(amount*10000).toLocaleString('ko-KR')+'원')
  }
  await fit(first,-3)
  await award.locator('summary').click()
 }
 if(supplement&&notes[paperId][9]){
  const sources=board.locator('details.sn-source').first()
  await sources.locator('summary').click()
  assert.match(await sources.innerText(),/문항의 근거/)
  assert((await sources.locator('a').count())>=notes[paperId][9].split(' ').length)
  await fit(first,-2)
  await sources.locator('summary').click()
 }
 const enlarge=board.locator('button.sn-enlarge').first()
 if(await enlarge.count()){
  const viewer=p.getByRole('dialog',{name:'학습 그림 크게 보기'})
  await enlarge.click()
  await viewer.waitFor()
  assert.equal(await viewer.locator('[data-tap]').count(),0)
  assert.equal(await viewer.locator('output').innerText(),'100%')
  await viewer.getByRole('button',{name:'그림 확대'}).click()
  await viewer.getByRole('button',{name:'그림 확대'}).click()
  await viewer.getByRole('button',{name:'그림 확대'}).click()
  assert.equal(await viewer.locator('output').innerText(),'300%')
  assert(await viewer.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.querySelector('.sn-pan').scrollWidth>=el.clientWidth*2.95))
  await viewer.getByRole('button',{name:'그림 축소'}).click()
  const mini=viewer.locator('.sn-map')
  await mini.click({position:{x:3,y:5}})
  assert.ok(await viewer.locator('.sn-pan').evaluate(x=>x.scrollLeft<1))
  if(assets&&!asPaper)await p.screenshot({path:resolve(assets,'zoom-'+unit+'-'+width+'.png')})
  if(asPaper)await viewer.getByRole('button',{name:'닫기'}).click()
  else await p.keyboard.press('Escape')
  await viewer.waitFor({state:'detached'})
  assert(await enlarge.evaluate(el=>el===document.activeElement))
  await fit(first,-1)
 }
 const chooser=board.getByRole('combobox',{name:'계산 단계 선택'})
 const sequential=!!(await chooser.count())
 for(const [n,[pick,expected]]of steps.entries()){
  if(sequential){
   await board.getByRole('button',{name:'다음 계산',exact:true}).click()
   assert.equal(await chooser.inputValue(),String(n+1))
   assert.equal(await chooser.locator('option:checked').textContent(),pick)
   assert(await chooser.evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().top>=63&&e.getBoundingClientRect().bottom<innerHeight-68))
  }else await board.getByRole('button',{name:pick,exact:true}).first().click()
  await fit(expected,n+1)
  if(unit==='M4'&&n===2){
   assert.match(await board.innerText(),/500\/µL 이하/)
   const checkUnit=async (index,label)=>{
    await board.locator('[data-tap="'+index+'"]').click()
    const fig=board.locator('svg[role=img]').first()
    assert.ok((await fig.textContent()).includes(label))
    assert.equal(await board.locator('button[aria-pressed]').nth(index).getAttribute('aria-pressed'),'true')
    await fit(steps[index-1][1],index)
   }
   await checkUnit(4,'20,000,000개 이하')
   await checkUnit(3,'20,000개 이하')
  }
 }
 if(await board.locator('.sn-try-amount').count()){
  const lab=board.locator('.sn-try-amount')
  const press=label=>lab.getByRole('button',{name:label,exact:true}).click()
  const field=lab.locator('input'),data=require('./amounts.json')[unit]
  const heading=()=>lab.locator('.sn-signal b').textContent()
  const expected=[first,...steps.map(a=>a[1])]
  assert(sequential)
  await press('이전 계산')
  assert.equal(await heading(),expected.at(-2))
  await press('다음 계산')
  await press('첫 계산으로')
  assert.equal(await heading(),expected[0])
  assert(await lab.getByRole('button',{name:'이전 계산'}).isDisabled())
  await press('결과 가리고 계산하기')
  for(const [i,raw] of data.entries()){
   await chooser.selectOption(String(i))
   assert.equal(await chooser.inputValue(),String(i))
   assert.equal(await lab.locator('.sn-signal').count(),0)
   assert.match(await lab.locator('svg[role=img]').first().getAttribute('aria-label'),/빈칸/)
   assert.equal(await field.inputValue(),'')
   if(i===0){
    await field.fill('2,00')
    assert.ok(await lab.getByRole('button',{name:'답 확인',exact:true}).isDisabled())
    await field.fill(String(raw.at(-1)===0?7:raw.at(-1)*10000))
    await press('답 확인')
    assert.match(await lab.locator('[role=status]').innerText(),/자릿수|차이/)
    assert.equal(await heading(),expected[i])
    await press('다시 계산하기')
   }
   if(raw.at(-1)<0){
    await field.fill(String(-raw.at(-1)))
    await press('부호 바꾸기')
   }else await field.fill(String(raw.at(-1)))
   if(raw.at(-1)>=1000)await field.blur()
   await press('답 확인')
   assert.ok(await lab.locator('.sn-hit').count())
   assert.equal(await heading(),expected[i])
   await fit(expected[i],-4)
  }
  await press('다시 계산하기')
  await press('풀이 보기')
  assert.equal(await lab.locator('[role=status]').count(),0)
  await press('풀이로 돌아가기')
  if(unit==='K26a'){
   await chooser.selectOption('2')
   await press('결과 가리고 계산하기')
   await field.fill('12345')
   await p.reload()
   await p.getByRole('button',{name:/답안·해설 닫기/}).first().waitFor()
   await entry.click()
   await chooser.waitFor()
   assert.equal(await chooser.inputValue(),'2')
   assert.equal(await field.inputValue(),'')
   assert.equal(await lab.locator('.sn-signal').count(),0)
   await press('풀이로 돌아가기')
   assert.equal(await heading(),expected[2])
  }
 }
 if(process.env.TEST_HITS){
  for(const spot of await board.locator('[data-tap]').all()){
   const n=Number(await spot.getAttribute('data-tap'))
   const [x,y]=await spot.evaluate(el=>{
     const r=el.getBoundingClientRect()
     for(const a of [.5,.25,.75])for(const b of [.5,.25,.75]){
       const others=[...el.parentElement.querySelectorAll('[data-tap]')].slice([...el.parentElement.children].indexOf(el)+1)
       const covered=others.some(node=>{
         const c=node.getBoundingClientRect(),u=r.left+a*r.width,v=r.top+b*r.height
         return u>=c.left&&u<=c.right&&v>=c.top&&v<=c.bottom
       })
       if(!covered)return [a*r.width,b*r.height]
     }
     throw Error('그림 선택 영역이 전부 가려짐')
   })
   await spot.click({position:{x,y}})
   assert.equal(await board.locator('button[aria-pressed]').nth(n).getAttribute('aria-pressed'),'true',unit+' 클릭 '+n)
   await fit(n===0?first:steps[n-1][1],-2)
  }
 }
 assert.ok(await board.locator('.sn-listen').count(),unit+' 듣기')
 await entry.click()
 await board.waitFor({state:'detached'})
 assert.deepEqual(errors,[])
 console.log('OK',unit,width,asPaper?'기출':'이론',steps.length)
 if(!series)await ctx.close()
}
function cases(){
 const work=[]
 for(const unit of units.length?units:[...Object.keys(pages),...Object.keys(extra.pages)]){
   if(!extra.pages[unit])work.push([unit,false])
   if(paper[unit]||extra.pages[unit])work.push([unit,true])
 }
 return work
}
module.exports={pages,paper,cases}
if(require.main===module)(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
 for(const [unit,asPaper] of cases()){
   try{await check(browser,unit,asPaper)}
   catch(e){console.error('FAILED',unit,width,asPaper?'기출':'이론');throw e}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
