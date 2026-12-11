import { useState } from 'react'
import laws from './laws.json'
import cases from './cases.json'
import { TRACK, courseName } from './course'

// Key explanations by citation, so a reordered file does not change their meaning.
const lawNotes: Record<string, [string, string]> = {
  "보험업법 개정 제21907호|제2조제21호, 제84조제2항 등": ["보험 모집 자격","보험을 판매하는 일을 맡길 때 어떤 법을 어겼는지 따지는 범위가 넓어져요."],
  "보험업법 개정 제20242호|제185조, 제186조의2 등": ["손해사정의 공정성","보험사가 직접 조사할 때와 다른 곳에 맡길 때 지킬 약속을 나눠 봐요."],
  "보험업법|제185조제1항·제2항": ["손해사정사 선임","보험금을 받을 쪽이 따로 조사할 사람을 정했을 때 보험사가 동의해야 하는 조건이 있어요."],
  "보험업감독규정|제9-16조제1~3항": ["선임 의사를 알리는 때","보험사가 조사를 시작하기 전에 따로 사람을 정하겠다고 알렸는지 봐요."],
  "보험업감독규정 개정 고시 제2024-18호|제9-16조의2·제9-18조의3·제9-18조의4": ["위탁 평가의 기준","보험금을 적게 줄수록 조사한 사람에게 높은 점수를 주면 공정한 판단이 어려워져요."],
  "보험업법 시행령|제96조의4제1~2항": ["교육 주기","처음 등록한 날과 보조인으로 일하기 시작한 날을 구별해요."],
  "보험업법 시행령 제34659호|부칙 제1~2조": ["기존 종사자의 교육","제도가 시작될 때 이미 오래 일하던 사람은 교육 날짜를 세는 기준이 달라요."],
  "보험업법 시행령|별표 7의2 제4호": ["교육시간","외부에서 받는 교육도 전체 교육시간에 들어가요."],
  "보험업법|제188조": ["손해사정사의 일","무슨 일이 있었는지, 약속한 보장에 드는지, 얼마를 줄지 차례로 살펴요."],
  "보험업법|제189조제1~3항": ["손해사정서와 금지행위","조사 결과를 누구에게 알려야 하는지, 조사를 하면서 무엇을 하면 안 되는지 나눠 봐요."],
  "상법|제651조": ["계약 전 알릴 의무","보험사가 사실을 안 날과 보험을 든 날부터 각각 시간을 세요. 두 기한을 모두 지켜야 해요."],
  "상법|제655조": ["해지와 보험금","계약을 끝낼 권리가 있어도, 빠뜨린 정보가 사고와 무관했다는 증명이 있으면 보험금은 달라져요."],
  "상법|제662조": ["청구권의 시효","고객이 보험금을 달라는 경우와 보험사가 보험료를 받으려는 경우는 기다려 주는 기간이 달라요."],
  "상법|제672조제1~3항": ["중복보험","같은 사고를 여러 보험이 맡아도 피해액을 여러 번 받는 건 아니에요."],
  "상법|제680조제1항": ["손해방지비용","사고가 난 뒤 더 망가지지 않도록 쓴 돈은 따로 계산해요."],
  "상법|제682조제1~2항": ["보험자대위","보험사가 손해를 갚아 주면 그 범위에서 가해자에게 돈을 요구할 권리가 넘어갈 수 있어요."],
  "K-IFRS 제1118호|재무제표의 표시와 공시": ["영업손익 표시 변경","같은 회사의 영업이익도 어떤 회계 기준과 연도를 쓰는지에 따라 표시가 달라질 수 있어요."],
  "K-IFRS 제1107호·제1109호|자연에 의존하는 전력구매계약": ["전력구매계약","날씨에 따라 생산량이 달라지는 전기를 사서 직접 쓰는 경우의 회계 규칙이에요."],
  "IFRS Foundation · IAS 2|재고자산 측정·원가배분": ["재고자산","물건을 사 온 값과 앞으로 팔아 남길 수 있는 금액을 비교해 낮은 쪽으로 적어요."],
  "IFRS Foundation · IAS 16|유형자산의 인식·최초 측정": ["유형자산","오래 쓸 기계를 회사의 재산으로 기록하려면 앞으로 쓸모가 있을지, 얼마를 썼는지 알아야 해요."],
  "상법|제694조·제694조의2·제694조의3": ["공동해손과 구조료","배와 짐을 구하려고 쓴 돈을 나눠 내는 경우와 구조해 준 사람에게 주는 돈을 구별해요."],
  "상법|제696~698조": ["선박과 화물의 보험가액","배와 배에 실은 짐은 값을 매기는 때가 달라요."],
  "상법|제699~700조": ["바닷길 보험의 시작과 끝","짐을 싣기 시작한 때와 실제 건넨 때를 표시해 봐요. 따로 정한 출발지도 중요해요."],
  "상법|제710조제2호": ["선박의 보험위부","크게 부서진 배를 고치는 돈이 고친 배 값보다 많이 들 때 따질 수 있는 권리예요."],
  "상법 해상편|제797조": ["운송인 책임한도","상자 수와 무게로 따로 계산해 큰 값을 고르되, 한도를 쓸 수 없는 경우도 살펴요."],
  "상법 해상편|제814조": ["운송물 청구기간","짐을 건넨 날이나 건넸어야 할 날이 기준이에요. 재판을 통해 청구할 기한을 살펴요."],
  "협회적하약관 ICC(A) · CL382|제1~4조": ["적하약관 A의 보장 범위","화물 손해를 넓게 다루지만 보상에서 빠지는 사고도 따로 적혀 있어요."],
  "협회적하약관 ICC(A) · CL382|제8조 운송기간": ["적하약관 A의 운송기간","창고에서 화물을 왜 옮겼는지에 따라 보장이 시작되는 때가 달라져요."],
  "협회적하약관 ICC(B)|제1조": ["적하약관 B의 담보위험","짐이 젖었다면 어떤 물이 어디로 들어왔는지부터 살펴요."],
  "협회적하약관 ICC(C)|제1조": ["적하약관 C의 담보위험","화물이 상한 원인이 약관 목록에 들어 있는지 찾아봐요."],
  "상법|제674조": ["일부보험","값이 1천만원인 물건에 600만원만 가입하면 기본 비례 계산에서 손해의 60%를 보상해요."],
  "상법|제676조제1항": ["손해액의 기준","사고가 난 때 그곳의 물건값이 기준이에요. 새것 값으로 계산하는 약속도 있을 수 있어요."],
  "화재보험법|제8조": ["특수건물의 가입금액","내 건물의 값과 남에게 물어줘야 하는 금액을 따로 봐요."],
  "화재보험법 시행령|제5조제1항": ["화재 배상책임 한도","사람이 입은 피해는 한 사람씩, 물건 피해는 사고 하나씩 한도를 따져요."],
  "풍수해·지진재해보험법|제4~5조": ["풍수해·지진 보험 대상","가게를 빌려 쓴다면 건물 주인과 가게 안 물건의 주인이 다를 수 있어요."],
  "상법|제724조": ["피해자의 직접청구","피해자가 사고 책임자의 보험회사에 직접 돈을 요구할 수 있는 경우예요."],
  "자동차손해배상 보장법 시행령|제3조제3항": ["의무보험의 대물 한도","차 여러 대가 함께 망가졌어도 한 사고에 적용하는 한도부터 봐요."],
  "자동차손해배상 보장법|제5조의2": ["의무보험 면제","오랫동안 차를 못 쓰면 정해진 절차에 따라 보험에 들 의무를 잠시 면제받을 수 있어요."],
  "자동차보험 표준약관|제45조제3항": ["보험기간 유예","차를 운행하지 못해 보험기간을 미루려면 보험사에도 제때 알려야 해요."],
  "보험업감독업무시행세칙|별표 15 자동차보험 개정 적용례": ["자동차보험 적용 날짜","서명한 날과 보험사가 사고를 맡기 시작한 날은 다를 수 있어요."],
  "자동차보험 표준약관|대물배상 지급기준 6. 자동차시세 하락손해 (별표 15, 138쪽)": ["자동차 시세하락손해","차를 고쳐도 값이 떨어졌다면 차가 나온 지 얼마나 됐는지와 수리비를 함께 봐요."],
  "자동차보험 표준약관|대물배상 지급기준 7. 견인비용 (별표 15, 138쪽)": ["견인비용","움직이지 못하는 차를 고칠 곳까지 옮기는 데 필요한 돈이에요."],
  "자동차손해배상 보장법|제15조의2": ["자동차보험정비협의회","보험사와 정비업체가 수리에 걸리는 시간과 일값을 함께 논의해요."],
  "자동차관리법|제58조제5항": ["정비업자의 의무","차를 맡긴 사람이 어떤 부품을 쓸지 고를 수 있게 알려 줘야 해요."],
  "자동차관리법|제30조의7제1항": ["핵심장치 안전성인증","전기차 배터리 같은 특정 장치는 정해진 안전 기준에 맞는지 정부 인증을 받아요."],
  "자동차관리법|제30조의2제1항": ["부품 자기인증","대상 부품을 만든 쪽에서 스스로 안전 기준을 지켰다고 확인하는 제도예요."],
  "제9차 한국표준질병·사인분류|KCD-9": ["질병분류표","질병에 붙이는 번호표도 바뀌어요. 진단받은 날과 보험 약속에 적힌 표를 같이 봐요."],
  "보험업감독업무시행세칙|2026. 5. 6. 부칙 제1~2조": ["표준약관 적용 날짜","같은 날 약관을 고쳐도 보험 종류에 따라 새 내용을 쓰는 날짜가 달라요."],
  "5세대 실손의료보험|급여 입원·통원": ["5세대 실손 급여","외래 진료에서는 내가 내야 할 돈을 여러 방식으로 계산한 뒤 가장 큰 금액을 적용해요."],
  "5세대 실손의료보험|특약 1 중증 비급여": ["5세대 중증 비급여","어떤 병으로 어느 병원에 입원했는지에 따라 내 부담에 윗선이 생길 수 있어요."],
  "5세대 실손의료보험|특약 2 비중증 비급여": ["5세대 비중증 비급여","중증이 아닌 치료에는 별도 특약과 한도가 있어요. 치료 항목에 따라서도 달라요."],
  "자동차손해배상 보장법 시행령|제3조제1항·별표 1~2": ["자동차 책임보험 한도","사망·부상·치료 뒤 남은 장애에 따라 보상액을 보는 표가 달라요."],
  "자동차손해배상 보장법 시행령|대통령령 제36572호 부칙 제1~3조": ["장기치료 적용 날짜","다친 날이 언제인지에 따라 치료를 이어 가기 위한 절차가 달라져요."],
  "자동차손해배상 보장법 시행령|제11조": ["경상환자의 8주 기준","8주가 지났다고 치료가 무조건 끝나지는 않아요. 더 필요한지 판단하는 절차가 있어요."],
  "자동차손해배상 보장법 시행령|제11조의2": ["장기치료 자료 제출","사고가 난 날부터 세는 기한과 서류를 받은 날부터 세는 기한을 구분해요."],
  "자동차손해배상 보장법 시행령|제11조의3": ["장기치료 이의신청","검토 결과에 동의하지 않으면 결과를 통지받은 날부터 신청할 시간을 세요."],
  "보험업감독업무시행세칙|2026. 8. 28. 부칙 제1~2조": ["향후치료비 적용 날짜","같은 날 사고가 나도 보험사가 보장을 시작한 날에 따라 앞으로의 치료비 기준이 달라질 수 있어요."],
  "산업재해보상보험법|제36조제7항": ["산재 평균임금의 예외","다친 근로자에게 어떤 돈을 줄지에 따라 최저 금액을 적용하는 방식이 달라요."],
  "고용노동부 고시 제2025-84호|산재보험 최고·최저 보상기준 금액": ["산재 보상기준 금액","산재보험 계산에 쓰는 하루 임금의 윗값과 아랫값이에요. 해마다 달라질 수 있어요."],
  "산업재해보상보험법|제52조·제53조제1항": ["휴업급여와 부분휴업급여","다쳐서 일을 못 한 날과 조금 일해서 급여를 받은 날은 따로 계산해요."],
  "산업재해보상보험법|제71조": ["산재 장례비","일 때문에 숨진 근로자의 장례를 누가 치렀는지와 그해의 지급 한도를 함께 봐요."],
  "고용노동부 고시 제2025-85호|장례비 최고·최저 금액": ["장례비 최고·최저액","평균임금 120일분을 계산한 뒤에도 그해의 장례비 한도를 살펴야 해요."],
}
const caseNotes: Record<string, string> = {
  "2023다297141": "이 사건에서는 같은 종류의 손해에서 이미 받은 산재급여를 뺀 다음 근로자 잘못의 비율을 반영해요.",
  "2026다203157": "가족 물건이 보장에서 빠진다는 내용을 이 계약자가 미리 예상할 수 있었는지 봤어요.",
  "2024다205361": "차를 고치는 동안 다른 차가 왜 필요했고 빌린 값이 왜 알맞았는지 피해자가 보여 줘야 해요.",
  "2024다208865": "렌터카 비용을 받을 권리를 다른 사람에게 넘겨도 비용이 적절하다는 증명은 여전히 필요해요.",
  "2023다228244": "보험사끼리 돈을 주고받았어도 내 몫까지 대신 받을 권한이 있었는지는 따로 따져요.",
  "2022다287284": "내가 직접 낸 수리비 중 상대방이 책임질 부분은 내가 따로 요구할 수 있어요.",
  "2022다233713": "리콜을 받지 않은 사정만으로 불이 번져 생긴 모든 손해를 차 주인 책임으로 돌릴 수는 없었어요.",
  "2024다324200": "세입자가 든 보험으로 이미 어떤 손해까지 갚았는지부터 확인해야 해요.",
  "2025다211931": "건물과 가게 안 물건의 주인이 다르면 보험사가 대신 받아낼 금액도 나눠 따져요.",
  "2024다270860": "수입 화물을 받아야 할 사람이 받지 못했다면 누가 짐을 내보내는 데 관여했는지 살펴요.",
  "2024다250286": "같은 아파트 보험에 들어 있어도 불이 난 집과 피해를 본 집의 재산은 서로 다를 수 있어요.",
  "2020다246913": "계약자에게 돈을 요구하지 않기로 한 약속이 다른 보험회사에도 적용되는지 따진 사건이에요.",
  "2022다252936": "잘못을 따지지 않는 보험이라도 법으로 피해를 갚을 책임이 있는지는 살펴야 해요.",
  "2023다282927": "가해자가 이미 같은 치료비를 냈다면 나중에 돈을 돌려줬어도 결국 누가 부담했는지 봐요.",
  "2025다212067": "공단이 실제로 치료비를 돌려준 날과 다른 보험사가 먼저 돈을 낸 날의 순서가 중요했어요.",
  "2026다201325": "보험기간 안에 일어나야 하는 일이 사고인지 실종선고인지 약관 문장을 나눠 읽어요.",
  "2026다200089·2026다200090": "보험계약이 처음부터 유효했는지와 이번 치료가 보장되는지는 다른 문제예요.",
  "2025다210218": "공단이 낸 돈과 책임보험사가 낸 돈이 같은 피해를 메웠는지 항목별로 따져요.",
  "2025다211106": "운전자가 보험사에 내는 부담금과 보험사끼리 서로 갚을 돈을 구분해요.",
  "2022다250008": "장비를 빌려준 사람도 같은 지시를 받으며 함께 위험한 작업을 했다면 판단이 달라져요.",
  "2025다211789": "약속한 기간 안에 사고가 나고 나중에 사망했어요. 이 약관에서는 보장받을 수 있었어요.",
  "2022다214040": "같은 작업장에서 서로 같은 위험을 안고 일했는지가 중요해요. 고용계약서만 보지 않아요.",
  "2025다211133": "마음의 고통에 대해 받은 돈을 앞으로 못 벌 소득에서 그대로 빼면 손해의 종류가 섞여요.",
  "2024다223949": "제약사가 돈을 돌려줬다면 내가 실제로 낸 약값이 얼마인지 다시 따져요.",
  "2020다271650": "사고 때문에 못 번 돈을 구할 때 한 달에 며칠 일했을지를 당시 자료로 따져요.",
  "2023다283913": "건강보험공단이 돌려준 돈을 빼고 환자가 끝까지 낸 병원비가 얼마인지 살펴요.",
  "2026다200535": "한 보험금을 달라고 소송한 것이 다른 보험금도 요구하겠다는 뜻으로 보이는지 따져요.",
  "2024다289680": "약관을 설명했는지와 법에 따라 위험이 커졌다고 알려야 하는지는 따로 살펴요.",
  "2022다306048·306055·306062": "보험금을 받기로 한 사람이 먼저 숨지면 그 뒤 누가 언제 살아 있었는지 순서대로 살펴요.",
  "2022다238633": "여러 보험 중 한 곳에만 알렸을 때 같은 회사 안에서 실제로 정보가 전달됐는지가 중요했어요.",
  "2024다219766": "처음부터 직업을 잘못 알린 일과 가입 뒤 실제로 직업이 달라진 일을 나눠요.",
}

type Category = '전체' | '법령·기준' | '판례'
const categories: Category[] = ['전체', '법령·기준', '판례']
const local = (row: {track:string}) => row.track.split('·').includes(TRACK)
const normalize = (s:string) => s.toLowerCase().normalize('NFC').replace(/[\s·.,_()\-]/g, '')
const materials = [
  ...cases.filter(local).map(row => ({
    kind: '판례' as const,
    id: row.case,
    subject: row.subject,
    title: row.issue,
    citation: row.case,
    date: row.date + ' 선고',
    note: caseNotes[row.case] || '',
    summary: row.holding,
    caution: row.case === '2022다306048·306055·306062' ? '생명보험 수익자 지정에 관한 상법 제733조 사례예요.' :
      row.case === '2024다208865' ? '관련 판결 2024다205361' : row.caveat,
    url: row.url,
    badge: '',
  })),
  ...laws.filter(local).map(row => {
    const id = row.title + '|' + row.article
    const [title,note] = lawNotes[id] || [row.article, '']
    const scheduled = row.status.includes('예정')
    const badge = scheduled ? (row.title.startsWith('K-IFRS') ? '원칙 적용 예정' : '시행 예정')
      : row.status.includes('한시') ? '2026년 한정' :
      /과거 시행|2025년 개정|이후 개정/.test(row.status) ? '과거 판본' : ''
    const dateLabel = scheduled ? '부터' :
      row.status.includes('판본') || row.status.includes('약관 2009') ? ' 기준판' :
      row.title.startsWith('5세대') ? ' 출시' : ' 적용'
    return {
      kind: '법령·기준' as const,
      id, subject: row.subject, title,
      citation: row.title + ' · ' + row.article,
      date: row.effective ? row.effective + dateLabel : '',
      note, summary: row.finding, url: row.url, badge,
      caution: scheduled ? '시험에서 지정한 기준일과 문제의 적용 조건을 함께 살펴요.' : '',
    }
  }),
].map(row => ({
  ...row, search: normalize([row.subject, row.title, row.citation, row.date, row.note, row.summary, row.caution, row.badge].join(' '))
}))

export function Reference() {
  const [category,setCategory] = useState<Category>('전체')
  const [query,setQuery] = useState('')
  const [limit,setLimit] = useState(5)
  const [expanded,setExpanded] = useState('')
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const hits = materials.filter(row => words.every(word => row.search.includes(word)))
  const byCategory = (cat:Category) => hits.filter(row => cat === '전체' || row.kind === cat)
  // Keep both kinds visible on the first screen, including upcoming changes.
  const decisions = byCategory('판례')
  const standards = byCategory('법령·기준').sort((a,b) =>
    Number(b.badge.includes('예정')) - Number(a.badge.includes('예정')))
  const rows = category === '전체'
    ? Array.from({ length: Math.max(decisions.length, standards.length) }, (_, i) =>
        [decisions[i], standards[i]].filter(Boolean)).flat()
    : category === '판례' ? decisions : standards
  function resetResults() {
    setLimit(5)
    setExpanded('')
  }
  return (
    <section aria-label="판례와 법령 공부" className="mt-4 min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">판례와 법령 공부</h2>
        <span className="text-xs font-semibold text-[var(--dim)]">{courseName(TRACK)}</span>
      </div>
      <input type="search" value={query} aria-label="쟁점, 조문, 사건번호 검색"
        placeholder="쟁점, 조문, 사건번호 검색"
        className="mt-3 h-11 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 text-base outline-offset-2"
        onChange={event => { setQuery(event.target.value); resetResults() }} />
      <div className="mt-3 flex flex-wrap gap-1.5">
        {categories.map(cat => <button key={cat} type="button" aria-pressed={cat === category}
          className={'rounded-full px-3 py-2 text-sm font-semibold ' + (cat === category
            ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--surface2)] text-[var(--dim)]')}
          onClick={() => { setCategory(cat); resetResults() }}>
          {cat} {byCategory(cat).length}
        </button>)}
      </div>
      <span className="sr-only" role="status">{category} 검색 결과 {rows.length}건</span>
      <div className="mt-2 divide-y divide-[var(--border)]">
        {rows.slice(0,limit).map(row => {
          const open = row.id === expanded
          return <article key={row.id}>
            <button type="button" aria-expanded={open} className="flex w-full items-center justify-between gap-2 py-3 text-left"
              onClick={() => setExpanded(open ? '' : row.id)}>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--dim)]">
                  <span className="font-bold text-[var(--accent)]">{row.kind}</span>{row.subject}
                  {row.badge && <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-bold text-amber-900">{row.badge}</span>}
                </span>
                <span className="mt-1 block text-base font-semibold">{row.title}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--dim)]">{row.citation}{row.date && ' · ' + row.date}</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-xl text-[var(--dim)]">{open ? '−' : '+'}</span>
            </button>
            {open && <div className="mb-3 rounded-xl bg-[var(--surface2)] p-3 text-sm leading-6">
              {row.note && <><h3 className="font-bold text-[var(--accent)]">쉽게 말하면</h3><p className="mt-1">{row.note}</p></>}
              <h3 className="mt-3 font-bold">시험 핵심</h3>
              <p className="mt-1">{row.summary}</p>
              {row.caution && <p className="mt-2 text-[var(--dim)]">{row.caution}</p>}
              <a href={row.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center font-bold text-[var(--accent)] underline underline-offset-4">
                {row.kind === '판례' ? '판례 원문' : '근거 자료 원문'} ↗
              </a>
            </div>}
          </article>
        })}
      </div>
      {!rows.length && <div className="py-4 text-center text-sm">
        <p className="text-[var(--dim)]">일치하는 자료가 없어요.</p>
        <button type="button" className="mt-2 font-bold text-[var(--accent)]" onClick={() => {
          setQuery(''); setCategory('전체'); resetResults()
        }}>전체 자료 보기</button>
      </div>}
      {limit < rows.length && <button type="button" className="mt-1 w-full rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-semibold"
        onClick={() => setLimit(n => n + 5)}>더 보기 · {limit} / {rows.length}</button>}
    </section>
  )
}

