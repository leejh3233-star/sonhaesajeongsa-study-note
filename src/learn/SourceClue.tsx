// 외부 문서의 검색 표지. 시험의 출제 근거나 시행 시점을 대신하지 않는다.
const titles=[
 ['Insurance_150512','메리츠종금증권 2015년 5월 12일 외제차 증가 중 자보 손해율 향방은 11쪽 표 14'],
 ['doi.org/10.1177/1529100612453266','Dunlosky 2013 Improving Students’ Learning'],
 ['id=95086986','국토교통부 2022년 7월 28일 사고부담금'],
 ['idx=1055','국토교통부 자동차운영보험과 337호 뇌진탕'],
 ['knia.or.kr/file-manager/101631','제8차 자동차사고 과실비율 인정기준 개정 주요 내용'],
 ['knia.or.kr/file-manager/101352','자동차사고 과실비율 분쟁 등의 심의에 관한 상호협정'],
 ['knia.or.kr/file-manager/104271','2022년 손해보험 분쟁 관련 주요 대법원 판결 및 시사점 상편'],
 ['moj.go.kr/bbs/moj/182/491790','법무부 개정 상법 자기주식 질의응답'],
 ['q_bbscttSn=20251223102125989','경찰청 홍보콘텐츠 음주운전 0.03%'],
 ['IP02200002/SP20211223055708QNX5','삼성화재 업무배상책임보험 2509 간병인 특별약관'],
 ['MediaID=fcd1951f-a5a2-4438-bbec-28fc5116a531','GL 03 00 07 81 Deductible Liability Insurance'],
 ['CELEX%3A32023R1803','EUR-Lex 32023R1803'],
 ['care/article/49/Supplement_1/S27','ADA Diagnosis and Classification of Diabetes 2026'],
 ['pediatrics/article/136/4/819','The Apgar Score Pediatrics 2015 136(4)'],
 ['gplearning.racgp.org.au/Content/check/2013/PDF/Apr','RACGP Check Paediatrics April 2013'],
 ['professional.heart.org/en/science-news/2025-high','AHA High Blood Pressure Guideline 2025'],
 ['9781589065147/ch008','IMF 9781589065147 Chapter 8'],
 ['c4isl58_en.pdf','UNCTAD General Average A Preliminary Review'],
 ['nepia.com/publications/an-introduction-to-pi-insurance','North An Introduction to P&I Insurance and Loss Prevention 3rd'],
 ['parliament.uk/pa/ld200607/ldjudgmt/jd070516/date-3','Datec v UPS 2007 UKHL 23'],
 ['zf.com/press/en/releases/release_2985','ZF Active Control Retractor Seat Belt'],
 ['zf.com/press/en/media/media_613','ZF Electric Park Brake'],
 ['3m.com/mws/media/1084651O','3M Metal Working 1084651O'],
 ['3m.com/3M/en_US/collision-repair-us/featured-products/random-orbital','3M Random Orbital Standard Operating Procedure'],
 ['3m.com/3M/en_US/collision-repair-us/applications/seam-sealers','3M Seam Sealers and Coatings'],
 ['storyid=2fc00ae9','3M The Core Four Corrosion Protection'],
 ['aaa.com/connect/blogs/5c/auto/why-is-my-car-overheating','AAA Why Is My Car Overheating'],
 ['hopkinsmedicine.org/health/conditions-and-diseases/torn-meniscus','Johns Hopkins Torn Meniscus'],
 ['ama-assn.org/practice-management/ama-guides/ama-guides-evaluation-permanent-impairment-overview','AMA Guides Permanent Impairment'],
 ['justia.com/cases/colorado/supreme-court/1959/18038','Standard Marine Insurance Co v Peck 1959'],
]
function queryFor(url:string){
 const pmid=url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/)?.[1]
 if(pmid)return 'PubMed '+pmid
 const provider=url.includes('www.irmi.com/')?'IRMI':url.toLowerCase().includes('www.heart.org/en/health-topics/')?'AHA':''
 if(provider){
  const slug=url.split(/[?#]/)[0].split('/').filter(Boolean).at(-1)
  if(slug)return provider+' '+slug.replaceAll('-',' ')
 }
 return titles.find(([key])=>url.includes(key))?.[1]
}
export function SourceClue({url}:{url:string}){
 const query=queryFor(url)
 return query?<span className="sn-small sn-find">안 열리면 검색 · {query}</span>:null
}
