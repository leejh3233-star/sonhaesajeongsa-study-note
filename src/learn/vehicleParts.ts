// 직접 그린 구조도. 위치는 차종별 정비도가 아닌 원리 비교용 배치다.
export const references={
 hondaRing:['미국 혼다 · 오일 링 사례','https://static.nhtsa.gov/odi/tsbs/2016/SB-10083874-2280.pdf#page=1'],
 coolant:['HELLA · 냉각과 온도 조절','https://www.hella.com/techworld/us/technical/car-cooling-system/engine-cooling/'],
 protect:['혼다 · 차체의 부식 방지','https://rts.i-car.com/images/pdf/oem-info/honda/body-repair-news/40854.pdf#page=2'],
 spark:['NGK · 점화 불량','https://ngksparkplugs.com/en/resources/spark-plug-basics'],
 inj:['HELLA · 분사 밸브','https://www.hella.com/techworld/uk/technical/sensors-and-actuators/injection-nozzle/'],
 ring:['Motorservice · 피스톤 링','https://www.ms-motorservice.com/Rheinmetall%20Insurance%20Services/MediaAssets/piston-rings-for-combustion-engines_53094.pdf#page=19'],
 torch:['미국 에너지부 · 내연기관','https://www.energy.gov/cmei/vehicles/articles/internal-combustion-engine-basics'],
 coolfaq:['AAA · 엔진 과열','https://www.acg.aaa.com/connect/blogs/5c/auto/why-is-my-car-overheating'],
 pump:['HELLA · 냉각수 펌프','https://www.hella.com/techworld/en/technical/car-cooling-system/defective-water-pump/'],
 damper2:['Monroe · 감쇠력 저하','https://www.monroe.com/technical-resources/shocks-101/symptoms-worn-shock-struts.html'],
 wheel:['HELLA · 휠 속도 센서','https://www.hella.com/techworld/en/technical/sensors-and-actuators/check-and-change-abs-and-wheel-speed-sensors/'],
 caliper:['Brembo · 패드 편마모','https://www.bremboparts.com/en/media/page/documents/8b6fd884-e07b-4e99-96b2-16c493862e44#page=12'],
 er:['미국 에너지부 · 전기차','https://afdc.energy.gov/vehicles/how-do-all-electric-cars-work'],
 evbasic:['현대차 사용설명서 · 출력 제한 사례','https://ownersmanual.hyundai.com/full_webhelp/MEa/2026/en_US/topic_kz1_kw2_fcc.html'],
 evf:['Volvo · AC 충전 불가 사례','https://static.nhtsa.gov/odi/tsbs/2023/MC-10233254-9999.pdf#page=1'],
 inv:['NHTSA · 토요타 하이브리드 리콜 사례','https://static.nhtsa.gov/odi/rcl/2025/RCAK-25V869-6542.pdf#page=1'],
 panel:['3M · 내부 부식 방지','https://www.3m.com/3M/en_US/collision-repair-us/resources/collision-articles/full-story/?storyid=2fc00ae9-7a50-475e-8d67-e92e4c6b239c'],
 hlamp:['HELLA · LED 조명','https://www.hella.com/techworld/en/technical/automotive-lighting/led-headlights/'],
 lampbody:['Tesla 정비서 · 펜더 정렬','https://service.tesla.com/docs/ModelY/ServiceManual/en-us/GUID-B462C32D-8724-4BD1-9D2C-4FD0E6BC2A58.html'],
} as const
export type MapKey='fuel'|'cool'|'corner'|'power'|'outside'
type Component={
 name:string; at:string; does:string; sign:string
 pin:[number,number]; point:[number,number]; refs:(keyof typeof references)[]
}
type Section={name:string;note:string;parts:[Component,Component,Component]}
export const cutaways:Record<MapKey,Section>={
 fuel:{name:'가솔린 엔진 단면',note:'직접 분사 방식의 한 예예요. 분사와 점화가 일어나는 위치를 함께 표시했어요.',parts:[
  {name:'점화 플러그',at:'연소실 위쪽에서 끝부분이 연소실 안으로 나와요.',does:'압축된 공기와 연료의 혼합기에 전기 불꽃을 일으켜요.',sign:'전극에 오염이 쌓이면 불꽃이 제대로 생기지 않아 연소가 빠질 수 있어요. 이를 실화라고 해요.',pin:[256,34],point:[180,86],refs:['torch','spark']},
  {name:'인젝터',at:'그림의 왼쪽 위에서 연소실을 향한 분사 장치예요.',does:'정해진 시점에 필요한 양의 연료를 잘게 뿌려요.',sign:'분사 상태가 나빠지면 정차 중 엔진 회전수가 흔들리거나 가속할 때 힘이 부족할 수 있어요.',pin:[42,67],point:[123,87],refs:['inj','torch']},
  {name:'피스톤 링',at:'실린더 안을 오르내리는 피스톤의 옆면 홈을 둘러싸요.',does:'연소 가스가 빠져나가는 것을 줄이고 벽에 남는 오일의 양을 조절해요.',sign:'밀봉이나 오일 조절 기능이 약해지면 오일 소모가 늘 수 있어요. 오일이 새는 경우와 구분해요.',pin:[315,158],point:[227,147],refs:['hondaRing','ring']}
 ]},
 cool:{name:'냉각수가 도는 길',note:'엔진이 충분히 따뜻해져 큰 순환 길이 열린 모습이에요. 빨간 선은 뜨거운 쪽, 파란 선은 열을 내준 뒤예요.',parts:[
  {name:'워터 펌프',at:'이 예에서는 라디에이터를 지난 냉각수가 엔진으로 돌아오는 길에 있어요.',does:'날개를 돌려 냉각수가 엔진과 방열기 사이를 흐르도록 해요.',sign:'펌프에서 냉각수가 새거나 순환이 약해지면 엔진 온도가 너무 높아질 수 있어요.',pin:[218,201],point:[179,166],refs:['pump','coolfaq']},
  {name:'서모스탯',at:'그림 위쪽, 엔진에서 라디에이터로 나가는 관에 달린 밸브예요.',does:'온도에 맞춰 라디에이터로 흐르는 냉각수의 양을 조절해요.',sign:'닫힌 채 열리지 않으면 엔진이 뜨거워져도 열을 빼는 길이 막혀 과열될 수 있어요.',pin:[112,31],point:[172,65],refs:['coolant','coolfaq']},
  {name:'라디에이터',at:'앞쪽에서 바람을 받는 가느다란 관과 금속 핀의 묶음이에요.',does:'냉각수가 엔진에서 가져온 열을 바깥 공기에 내줘요.',sign:'열을 충분히 내주지 못하면 엔진 온도가 오를 수 있어요. 냉각수 순환과 공기 흐름을 나눠 생각하세요.',pin:[326,46],point:[291,93],refs:['coolant','coolfaq']}
 ]},
 corner:{name:'바퀴를 뺀 앞쪽 구조',note:'바퀴를 떼어 낸 쪽에서 본 예시예요. 안쪽 센서는 위치를 보이기 위해 앞으로 드러내 그렸어요.',parts:[
  {name:'캘리퍼',at:'바퀴와 함께 도는 원판 가장자리를 감싸요.',does:'안쪽 피스톤이 패드를 밀어 원판을 양쪽에서 누르면 마찰로 회전이 느려져요.',sign:'움직여야 할 부분이 걸리면 양쪽 패드의 닳는 정도가 달라질 수 있어요.',pin:[316,94],point:[232,127],refs:['caliper']},
  {name:'휠 속도 센서',at:'바퀴 중심을 지지하는 허브 근처에서 회전 신호를 읽어요.',does:'각 바퀴의 회전 속도를 제어기에 알려 제동과 자세 제어에 쓰이게 해요.',sign:'센서나 배선 등에 이상이 생기면 ABS 경고등이 켜질 수 있어요. 경고등만으로 고장 부위를 확정하지 않아요.',pin:[52,183],point:[133,151],refs:['wheel']},
  {name:'댐퍼',at:'이 예에서는 스프링 안쪽에 길게 놓인 원통이에요.',does:'스프링이 눌렸다 펴질 때 움직임을 누그러뜨려 차체의 출렁임을 줄여요.',sign:'감쇠력이 약해지면 요철을 지난 뒤 차체가 여러 번 위아래로 출렁일 수 있어요.',pin:[68,37],point:[157,59],refs:['damper2']}
 ]},
 power:{name:'전기차의 전력 경로',note:'위에서 본 배치 예예요. 왼쪽이 차 앞쪽입니다. 충전할 때와 달릴 때 전기를 바꾸는 부품이 달라요.',parts:[
  {name:'구동 배터리',at:'이 예에서는 차체 바닥의 넓은 공간에 여러 셀이 묶여 있어요.',does:'주행에 필요한 전기를 직류로 공급하고 충전하거나 감속할 때 에너지를 저장해요.',sign:'일부 차는 배터리 온도가 너무 낮거나 높으면 보호를 위해 출력을 제한해요. 제한 표시가 곧 파손을 뜻하지는 않아요.',pin:[213,199],point:[205,137],refs:['er','evbasic']},
  {name:'차내 충전기',at:'충전구와 배터리 사이에 연결되며 그림에서는 오른쪽 뒤에 놓였어요.',does:'외부에서 들어온 교류를 배터리가 저장할 수 있는 직류로 바꿔요. OBC라고도 불러요.',sign:'관련 회로나 연결부에 문제가 생기면 교류 충전이 되지 않을 수 있어요. 충전기와 차량 양쪽의 원인을 구분해요.',pin:[320,45],point:[270,90],refs:['er','evf']},
  {name:'구동 인버터',at:'고전압 배터리와 교류 구동 모터 사이에 있어요. 그림에서는 차 앞쪽에 놓였어요.',does:'배터리의 직류를 모터 구동에 맞는 교류로 바꿔요. 회생제동 중에는 반대 방향으로 에너지가 흘러요.',sign:'전력 전달이 끊기면 구동력을 잃을 수 있어요. 근거의 리콜은 특정 하이브리드 차종에서 발생한 사례예요.',pin:[48,46],point:[99,95],refs:['er','inv']}
 ]},
 outside:{name:'차체 옆면과 연결부',note:'왼쪽이 앞쪽이에요. 표면의 손상과 안쪽 이음부의 손상을 구분해요.',parts:[
  {name:'앞 펜더',at:'앞바퀴 위쪽, 보닛과 앞문 사이에 있는 바깥 판이에요.',does:'앞바퀴 위쪽을 덮고 보닛·문 등 옆 부품과 맞물려 차체 겉면을 이뤄요.',sign:'변형되거나 조립 위치가 바뀌면 옆 판과의 간격이나 단차가 어긋날 수 있어요. 틈만 보고 뼈대 손상까지 단정하지 않아요.',pin:[112,42],point:[122,118],refs:['lampbody']},
  {name:'LED 전조등',at:'차량 전면 양쪽에서 진행 방향을 비추는 등화장치예요.',does:'빛을 내는 소자와 빛을 모아 보내는 부분이 있고, 열을 밖으로 내보내는 구조도 있어요.',sign:'발생한 열을 제대로 빼내지 못하면 LED 수명이 짧아질 수 있어요.',pin:[36,66],point:[46,127],refs:['hlamp']},
  {name:'문턱 내부 방청층',at:'문 아래쪽 길게 이어진 차체 부재 안쪽이에요. 겉에서는 보이지 않는 곳이에요.',does:'속이 빈 금속 부재의 안쪽 면과 이음부를 덮어 부식을 줄여요.',sign:'수리 뒤 안쪽 보호층이 끊겨 있으면 겉면이 멀쩡해 보여도 내부에서 녹이 진행될 수 있어요.',pin:[200,201],point:[178,158],refs:['protect','panel']}
 ]}
}
// 단원의 첫 관심 부품. 같은 그림에서도 해당 단원에 맞는 부품부터 시작한다.
export const positions:Partial<Record<string,[MapKey,number]>>={
 E1:['fuel',0],E9:['fuel',1],E11:['fuel',1],E12:['cool',1],
 E3:['corner',1],E4:['corner',0],E16:['corner',2],E19:['corner',1],
 E6:['power',2],E22:['power',2],E23:['power',0],E24:['power',1],
 E8:['outside',0],E27:['outside',1],E28:['outside',0],E30:['outside',0],E31:['outside',2]
}
