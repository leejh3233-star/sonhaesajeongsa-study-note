// 제49회 신체 2차 의학이론 원문과 아래 문헌을 대조한 학습 예시. 자동 채점에 쓰지 않는다.
export const bodySolutions:Record<string,{answer:string,explanation:string,source:string,url:string}>={
  '신체-의학이론-49-1':{
    answer:'⑴ 지방색전증후군(FES)이 가장 의심된다.\n⑵ 초기에는 저산소혈증을 교정하기 위해 산소를 공급한다.',
    explanation:'양쪽 대퇴골처럼 긴 뼈가 부러진 뒤 24~72시간이 지나 증상이 나타날 수 있다. 이 사례의 3일은 약 72시간이다. 호흡곤란은 호흡기 증상, 의식 저하는 신경계 증상, 흉부 점상출혈은 피부 증상이다. 이 세 단서가 함께 나타나므로 지방색전증후군을 의심한다. 두 번째 물음에는 산소 부족에 대응하는 초기 치료 한 가지를 쓴다.',
    source:'BJA Education · Fat embolism syndrome',
    url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8377378/',
  },
  '신체-의학이론-49-2':{
    answer:'⑴ 전방십자인대(ACL) 손상이 가장 의심된다.\n⑵ 라크만 검사(Lachman test)를 시행한다. 환자가 바로 누운 상태에서 무릎을 20~30도 굽힌다. 검사자는 대퇴골 아래쪽을 고정하고 경골 위쪽을 앞으로 당겨 반대쪽과 비교한다.',
    explanation:'착지할 때 무릎이 꺾이고 소리가 난 뒤 불안정감이 생겼다는 점이 단서다. 전방십자인대는 대퇴골에 비해 경골이 앞으로 지나치게 밀리는 것을 막는다. 다친 쪽 경골이 반대쪽보다 앞으로 더 많이 움직이고 끝에서 단단히 멈추는 느낌이 약하면 양성으로 본다.',
    source:'StatPearls · Lachman Test',
    url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK554415/',
  },
  '신체-의학이론-49-3':{
    answer:'⑴ 전위가 없는 골절은 장상지 부목으로 팔꿈치를 포함해 고정한다.\n⑵ 대표적인 후기 합병증은 전완부의 볼크만 허혈성 구축이다.',
    explanation:'첫 물음에서 전위가 없다는 말은 골절된 뼈가 원래 위치에서 어긋나지 않았다는 뜻이다. 두 번째 물음은 혈관 손상 후 시간이 지나 나타나는 결과를 묻는다. 혈류 장애로 구획증후군이 발생할 수 있고, 이후 전완 근육이 손상되어 굳고 짧아지면 볼크만 허혈성 구축이 남을 수 있다.',
    source:'멜버른 왕립어린이병원 · 소아 상완골 과상부 골절 진료지침',
    url:'https://www.rch.org.au/clinicalguide/guideline_index/fractures/supracondylar_fracture_of_the_humerus_emergency_department/',
  },
  '신체-의학이론-49-4':{
    answer:'① 견봉쇄골인대(AC 인대)\n② 오구쇄골인대(CC 인대)',
    explanation:'쇄골 바깥쪽 끝과 견갑골의 견봉이 만나는 곳이 견봉쇄골관절이다. 견봉쇄골인대가 이 관절을 직접 지지한다. 오구쇄골인대는 오구돌기와 쇄골을 이어 위아래 방향의 안정성을 유지한다. 원뿔인대와 마름인대는 모두 오구쇄골인대에 속한다.',
    source:'StatPearls · Acromioclavicular Joint Injury',
    url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK493188/?report=reader',
  },
  '신체-의학이론-49-5':{
    answer:'① 장무지외전근건과 단무지신근건이 침범된다.\n② 엄지를 움직일 때 엄지 쪽 손목 통증이 심해진다.\n③ 대표적인 신체검사는 핀켈스타인 검사(Finkelstein test)이다.',
    explanation:'두 힘줄은 손목 등쪽의 첫 번째 구획을 함께 지난다. 이 통로가 좁아지면 엄지를 벌리거나 펴는 동작에서 통증이 생긴다. 핀켈스타인 검사는 엄지 쪽 손목의 통증이 재현되는지 확인한다. 힘줄 이름은 ‘긴 벌림근’과 ‘짧은 폄근’을 짝지어 기억한다.',
    source:'StatPearls · De Quervain Tenosynovitis',
    url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK442005/',
  },
  '신체-의학이론-49-6':{
    answer:'① 이중에너지 X선 흡수계측법(DXA, DEXA)으로 골밀도를 측정한다.\n② 폐경 후 여성에서 요추, 대퇴골 경부 또는 전체 고관절의 유효한 T점수 중 하나라도 −2.5 이하면 골다공증으로 진단할 수 있다.',
    explanation:'폐경 후 여성이라는 조건에서 골밀도 판정에는 T점수를 쓴다. 젊은 성인의 기준 골밀도와 얼마나 차이가 나는지를 표준편차 단위로 나타낸 값이다. 기준에 경계값도 포함되므로 −2.5와 −2.6은 해당하고 −2.4는 이 기준에 미달한다.',
    source:'국제임상골밀도학회(ISCD) · 2023 성인 골밀도 판정 기준',
    url:'https://iscd.org/official-positions-2023/',
  },
  '신체-의학이론-49-8':{
    answer:'⑴ NYHA 기능분류는 심부전 증상으로 신체활동이 제한되는 정도를 네 등급으로 나눈다.\n⑵ Ⅰ등급은 일상 활동에 제한이 없다.\nⅡ등급은 안정 시 편안하나 일상 활동에서 증상이 나타난다.\nⅢ등급은 안정 시 편안하나 일상보다 적은 활동에서도 증상이 나타난다.\nⅣ등급은 안정 시에도 증상이 있고 신체활동을 하면 더 불편해진다.',
    explanation:'피로, 두근거림, 호흡곤란이 어느 정도의 활동에서 시작되는지 비교한다. Ⅱ등급과 Ⅲ등급 모두 가만히 있으면 편안하다. 평소 수준의 활동에서 증상이 생기면 Ⅱ등급, 그보다 가벼운 활동에서도 생기면 Ⅲ등급이다.',
    source:'미국심장협회(AHA) · 심부전의 NYHA 기능분류',
    url:'https://www.heart.org/en/health-topics/heart-failure/what-is-heart-failure/classes-of-heart-failure',
  },
}
