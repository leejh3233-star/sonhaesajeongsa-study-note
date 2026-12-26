// 그림에서 바꿔 보는 가상의 거래와 기출 사례. 각 표는 항목이 같은 단위를 사용한다.
export const studyAmounts={
 K45a(n:number){
  return [[2000,600,(2000*600)],[2000,0,200,((2000*(0/100))*200)],[2000,50,(2000*(50/100))],[1000,250,(1000*250)],[1200000,0,250000,((1200000+0)+250000)]][n]
 },
 K44a(n:number){
  return [[30000,120000,((30000/120000)*100)],[6000000,50,25,((6000000*(50/100))*(25/100))],[49000,140000,((49000/140000)*100)],[6000000,40,35,((6000000*(40/100))*(35/100))],[750000,840000,(750000+840000)]][n]
 },
 K49a(n:number){
  return [[300,250,100,((300+250)+100)],[800,10,(800*(10/100))],[800,650,80,((800-650)-80)],[70,10000,(70*10000)]][n]
 },
 K43a(n:number){
  return [[942500,47500,(942500+47500)],[990000,30,(990000/30)],[33000,120,(33000/(120/100))],[27500,30,(27500*30)]][n]
 },
 K48a(n:number){
  return [[1000,20,(1000*(20/100))],[200000,100000,(200000+100000)],[300000,200,(300000/200)],[240000,100000,(240000+100000)],[340000,200,(340000/200)],[1700,200,240000,((1700*200)-240000)]][n]
 },
 K46b(n:number){
  return [[200000,50000,(200000/50000)],[200000,6000,(200000-6000)],[194000,4,(194000/4)],[48500,2,(48500/2)]][n]
 },
 K46a(n:number){
  return [[1600000,4000,(1600000/4000)],[240000,400,(240000/400)],[4000,600,(4000-600)]][n]
 },
 K52a(n:number){
  return [[40000,125000,((40000/125000)*100)],[40000,45,12000,((40000*(45/100))-12000)],[6000,24000,((6000/24000)*100)],[46000,149000,Number(((46000/149000)*100).toFixed(2))],[24000,15,(24000*(15/100))],[6000,3600,(6000-3600)]][n]
 },
 K2a(n:number){
  return [[10000,5000,(10000+5000)],[0,15000,(0-15000)],[120000,10000,(120000-10000)],[95000,5000,(95000+5000)],[110000,100000,Number(((110000/100000)*100).toFixed(0))]][n]
 },
 K34a(n:number){
  return [[3,1,(3-1)],[1000000,3,(1000000*(3/100))],[30000,2,12,((30000*2)/12)],[1000000,5000,(1000000-5000)]][n]
 },
 K17a(n:number){
  return [[200,5000,(200*5000)],[3000000,1000000,(3000000-1000000)],[400,5000,(400*5000)],[5500000,2000000,(5500000-2000000)]][n]
 },
 K22c(n:number){
  return [[9000,2,36000,(((9000*2)/36000)*100)],[45000,50,18000,((45000*(50/100))-18000)],[31500,50400,((31500/50400)*100)],[45000,12.5,(45000*(12.5/100))],[13500,5625,(13500-5625)],[45000,37.5,(45000*(37.5/100))],[18900,16875,(18900-16875)],[7875,2025,(7875+2025)]][n]
 },
 K22b(n:number){
  return [[1050000,1400000,(1050000+1400000)],[2450000,3500000,((2450000/3500000)*100)],[1050000,3500000,((1050000/3500000)*100)],[4000000,40,(4000000*(40/100))],[1600000,1400000,(1600000-1400000)]][n]
 },
 K22a(n:number){
  return [[6000,14000,(6000+14000)],[6000,20000,((6000/20000)*100)],[17500,7500,(17500+7500)],[17500,25000,((17500/25000)*100)],[30000,40,(30000*(40/100))],[17500,6000,(17500-6000)],[12000,11500,(12000-11500)]][n]
 },
 K41e(n:number){
  return [[1200000,80000,100000,((1200000+80000)-100000)],[300000,100000,150000,((300000+100000)-150000)],[150000,250000,200000,((150000+250000)-200000)],[1180000,200000,(1180000-200000)],[200000,170000,170000,((200000+170000)-170000)],[980000,200000,(980000-200000)]][n]
 },
 K41d(n:number){
  return [[1000000,100000,150000,((1000000+100000)-150000)],[500000,100000,50000,((500000+100000)-50000)],[550000,80000,40000,((550000+80000)-40000)]][n]
 },
 K41c(n:number){
  return [[20000,30000,(20000+30000)],[100000,50000,(100000-50000)]][n]
 },
 K41b(n:number){
  return [[40000,70000,40000,((40000+70000)+40000)],[50000,30000,(50000+30000)],[80000,150000,(80000-150000)],[1000000,70000,(1000000+70000)]][n]
 },
 K41a(n:number){
  return [[1200,750,5300,750,(((1200+750)+5300)+750)],[3850,1150,(3850+1150)],[8000,5000,((8000/5000)*100)],[4350,800,(4350+800)],[5150,500,100,200,(((5150-500)+100)-200)],[4550,150,50,((4550+150)-50)]][n]
 },
 K21b(n:number){
  return [[100000,80,(100000*(80/100))],[80000,2,(80000*(2/100))],[100000,1600,(100000-1600)],[100000,80000,(100000-80000)],[20000,98,(20000*(98/100))]][n]
 },
 K21a(n:number){
  return [[300,1640,260,((300+1640)-260)],[1680,1652,(1680-1652)],[28,2,(28/(2/100))]][n]
 },
 K14a(n:number){
  return [[4500,3450,(4500-3450)],[1670,1050,(1670-1050)],[120000,1050,620,((120000+1050)+620)]][n]
 },
 K4f(n:number){
  return [[200000,10,(200000*(10/100))],[200000,0.8163,(200000*0.8163)],[20000,2.6243,(20000*2.6243)],[163260,52486,(163260+52486)],[20000,3,200000,((20000*3)+200000)],[260000,215746,(260000-215746)]][n]
 },
 K4e(n:number){
  return [[1000000,8,2,((1000000*(8/100))/2)],[1000000,0.7462,(1000000*0.7462)],[40000,5.0757,(40000*5.0757)],[746200,203028,(746200+203028)],[949228,5,Number((949228*(5/100)).toFixed(0))],[949228,47461,40000,((949228+47461)-40000)]][n]
 },
 K4d(n:number){
  return [[1000000,8,2,((1000000*(8/100))/2)],[1000000,0.7049,(1000000*0.7049)],[40000,4.9173,(40000*4.9173)],[704900,196692,(704900+196692)],[901592,54096,40000,((901592+54096)-40000)],[915688,54941,40000,((915688+54941)-40000)],[930629,6,Number((930629*(6/100)).toFixed(0))],[930629,55838,40000,((930629+55838)-40000)],[946467,6,Number((946467*(6/100)).toFixed(0))],[55838,56788,(55838+56788)]][n]
 },
 K4c(n:number){
  return [[189107,3782140,((189107/3782140)*100)],[189107,120000,(189107-120000)],[4000000,3782140,(4000000-3782140)],[120000,3,217860,((120000*3)+217860)]][n]
 },
 K4b(n:number){
  return [[973250,6,(973250*(6/100))],[981645,973250,(981645-973250)],[58395,8395,(58395-8395)],[50000,1000000,((50000/1000000)*100)]][n]
 },
 K4a(n:number){
  return [[1000000,10,(1000000*(10/100))],[100000,3,(100000*3)],[1166510,1000000,(1166510-1000000)],[300000,166510,(300000-166510)]][n]
 },
 K30a(n:number){
  return [[5500000,4700000,(5500000-4700000)],[4700000,5500000,(4700000-5500000)],[5500000,5000000,(5500000-5000000)],[500000,800000,(500000-800000)]][n]
 },
 K7b(n:number){
  return [[4,3,2,1,(((4+3)+2)+1)],[100000,40,50,((100000*(40/100))*(50/100))],[100000,30,50,((100000*(30/100))*(50/100))],[20000,15000,(20000+15000)],[100000,4,1.5,((100000/4)*1.5)],[100000,37500,42500,((100000-37500)-42500)]][n]
 },
 K7a(n:number){
  return [[200000,50000,(200000-50000)],[5,4,3,2,1,((((5+4)+3)+2)+1)],[150000,15,(150000/15)],[10000,5,(10000*5)],[10000,4,(10000*4)],[50000,40000,(50000+40000)]][n]
 },
 K28d(n:number){
  return [[200000,80000,75000,((200000-80000)-75000)],[75000,3,(75000/3)],[75000,25000,(75000-25000)],[200000,120000,(200000-120000)],[80000,50000,(80000-50000)]][n]
 },
 K28c(n:number){
  return [[500000,5,(500000/5)],[100000,3,(100000*3)],[500000,300000,(500000-300000)],[200000,125000,(200000-125000)]][n]
 },
 K28b(n:number){
  return [[1000,10,2,((1000/10)*2)],[1000,200,400,((1000-200)-400)],[300,60,150,((300-60)+150)],[5,1,2,((5-1)+2)],[390,6,(390/6)]][n]
 },
 K28a(n:number){
  return [[500000,5,0.5,((500000/5)*0.5)],[500000,50000,360000,((500000-50000)-360000)],[360000,4.5,(360000/4.5)],[360000,80000,(360000-80000)],[500000,150000,(500000-150000)],[350000,280000,(350000-280000)],[70000,80000,(70000-80000)]][n]
 },
 K31a(n:number){
  return [[1000000,10,(1000000/10)],[100000,0,(100000+0)]][n]
 },
 K26d(n:number){
  return [[200000,2.48685,(200000*2.48685)],[100000,497370,(100000+497370)],[597370,10,(597370/10)]][n]
 },
 K26c(n:number){
  return [[70000,30000,(70000+30000)],[20000,5000,(20000-5000)],[100000,15000,(100000+15000)]][n]
 },
 K26b(n:number){
  return [[100000,150000,(100000+150000)],[100000,250000,((100000/250000)*100)],[225000,40,(225000*(40/100))],[90000,10000,(90000-10000)],[80000,5,(80000/5)],[16000,6,12,((16000*6)/12)]][n]
 },
 K26a(n:number){
  return [[5000000,80000,150000,((5000000+80000)+150000)],[2000000,10,(2000000/10)],[200000,3,(200000*3)],[2000000,600000,400000,((2000000-600000)+400000)],[10,3,2,((10-3)+2)],[1800000,9,(1800000/9)]][n]
 },
 K42d(n:number){
  return [[2000000,200000,(2000000+200000)],[2200000,50000,(2200000+50000)],[350000,1500000,300000,((350000+1500000)-300000)],[2250000,1550000,(2250000-1550000)],[700000,1.4,Number((700000/1.4).toFixed(0))],[1550000,500000,(1550000+500000)]][n]
 },
 K42c(n:number){
  return [[340000,110000,100000,((340000+110000)-100000)],[350000,30000,35000,((350000+30000)-35000)],[20000,125000,25000,((20000+125000)-25000)],[345000,120000,(345000-120000)],[225000,1.8,(225000/1.8)],[120000,125000,(120000+125000)]][n]
 },
 K42b(n:number){
  return [[300000,70000,(300000+70000)],[500000,2000000,300000,((500000+2000000)-300000)],[2200000,450000,370000,((2200000+450000)+370000)]][n]
 },
 K42a(n:number){
  return [[200,700,(200+700)],[150,500,250,200,(((150+500)+250)+200)],[900,1100,(900+1100)]][n]
 },
 K40c(n:number){
  return [[400000,2,(400000*2)],[150000,4,(150000*4)],[800000,600000,(800000-600000)],[400000,250000,(400000-250000)],[150000,150000,(150000-150000)]][n]
 },
 K40b(n:number){
  return [[10,50,(10*(50/100))],[6000000,2,(6000000/2)],[3000000,15,(3000000*15)]][n]
 },
 K40a(n:number){
  return [[8000,2,(8000/2)],[4000,10,(4000*10)],[2000,15,(2000*15)],[40000,30000,(40000-30000)],[10000,40000,((10000/40000)*100)]][n]
 },
 K9c(n:number){
  return [[1000000,20000,50000,20000,(((1000000+20000)+50000)-20000)],[500000,1050000,300000,((500000+1050000)-300000)]][n]
 },
 K9b(n:number){
  return [[300000,20,(300000*(20/100))],[300000,60000,(300000-60000)],[30000,250000,240000,((30000+250000)-240000)]][n]
 },
 K9a(n:number){
  return [[100000,22000,(100000-22000)],[78000,18000,(78000+18000)]][n]
 },
 K23h(n:number){
  return [[850,100,(850*100)],[2000,15000,4500,((2000+15000)+4500)],[85000,21500,(85000-21500)],[39000,1300,(39000/1300)],[2,450,(2*450)]][n]
 },
 K23g(n:number){
  return [[720,60,(720/60)],[40,12,(40*12)],[1000,80,(1000/80)],[12.5,12,(12.5-12)],[0.5,40,(0.5*40)]][n]
 },
 K23f(n:number){
  return [[48000,400,(48000/400)],[250,120,(250*120)],[30000,15500,(30000+15500)],[45500,350,(45500/350)],[250,130,(250*130)]][n]
 },
 K23e(n:number){
  return [[10000,22000,36000,26000,(((10000+22000)+36000)+26000)],[94000,13000,(94000-13000)],[94000,800,(94000/800)],[117.5,100,(117.5*100)]][n]
 },
 K23d(n:number){
  return [[60,45,(60-45)],[55,130,(55+130)],[10,15,(10*15)],[185,150,(185-150)]][n]
 },
 K23c(n:number){
  return [[180000,1000,(180000/1000)],[180,400,(180*400)],[120000,800,(120000/800)],[30000,60000,(30000+60000)],[90000,400,(90000/400)],[225,20,(225*20)]][n]
 },
 K23b(n:number){
  return [[81000,60,(81000/60)],[1350,10,(1350*10)],[900,10,(900*10)],[81000,9000,(81000-9000)]][n]
 },
 K23a(n:number){
  return [[100,360,(100+360)],[460,240,(460+240)],[40,35,(40-35)],[5,14,(5*14)]][n]
 },
 K24b(n:number){
  return [[10,10,(10*10)],[200,255,(200+255)],[455,35,(455/35)],[100,260,(100+260)],[5,13,(5*13)]][n]
 },
 K24a(n:number){
  return [[6500,5000,(6500-5000)],[6500,400,(6500-400)]][n]
 },
 S30a(n:number){
  const base=5000+2000,normal=base+2500
  return [[5000,2000,base],[normal,3000,normal+3000]][n]
 },
 S41a(n:number){
  const own=3000000+2000000,others=4000000+5000000,base=own+others,full=base+2000000,d=350000
  return [[3000000,2000000,own],[4000000,5000000,others],[own,others,base],[base,d,base-d],[full,d,full-d]][n]
 },
 S23a(n:number){
  const unit=1100000/1000,wet=20*unit,net=wet-2000,dust=unit*30/10
  return [[unit*20*4/10,0],[wet,2000,net],[30*unit,dust],[net,dust,net+dust]][n]
 },
 S43a(n:number){
  const damage=300000,net=1000000-150000-damage,sub=damage/3,restore=damage-sub,later=net+restore,paid=later/10,first=later-paid-200000
  return [[1000000,150000,damage,net],[damage,sub,restore],[net,restore,later],[later,paid],[later,paid,200000,first]][n]
 },
 S35c(n:number){
  const extra=Math.min((40-10)*2000,100000-60000),base=60000+20000+40000+40000+100000,total=base+extra,portion=total*900000/1800000,raw=1200000*3/4,cap=1000000*3/4,pay=Math.min(raw,cap)
  return [[100000,60000,extra],[base,extra,total],[portion,100000,portion-100000],[raw,cap,pay],[400000,portion,pay,400000+portion+pay]][n]
 },
 S35b(n:number){
  const value=2000000,scrap=500000,hull=Math.min(value,scrap),due=1200000,cap=value*3/4,gross=Math.min(cap,due*3/4),pay=gross-100000
  return [[value,scrap,hull],[due,cap,gross],[gross,100000,pay],[hull,pay,hull+pay]][n]
 },
 S35a(n:number){
  const docks=20000+(8-2)*2000,part=docks/2,a=34000+part,b=80000+part+2*2000,removal=(10000+20000)*a/(a+b),hull=10000+a+removal-30000,other=100000+20000+30000,due=other*8/10,collision=due*3/4,back=50000*2/10
  return [[20000,12000,docks,part],[a,b,removal],[44000,part+removal,30000,hull],[other,due,collision],[hull+collision,back,hull+collision-back]][n]
 },
 S29a(n:number){
  const site=40000,privateWork=120000,total=site+privateWork,move=20000+10000,share=move*site/total,pay=site+80000+share
  return [[site,privateWork,total],[20000,10000,move],[move,share],[site,80000,pay,pay-10000]][n]
 },
 S17c(n:number){
  const good=99+98+97+98,base=good/4,remaining=49,lost=base-remaining,each=5000/5
  return [[good,base],[remaining,lost,lost*100/base],[each,each*lost/base]][n]
 },
 S17b(n:number){
  const normal=24500-500,each=normal/500,base=each*400,bag=(10000-400)*8/10,recovered=8000*6/10,loss=base-bag-recovered
  return [[normal,each,base],[bag,recovered,bag+recovered],[loss,loss*100/base,loss*400*24/base]][n]
 },
 S17a(n:number){
  const full=[240,250,257,252,256],base=1000/full.length,excess=base*3/100,liquid=full.map(v=>v-60),leak=liquid.map(v=>base-v),covered=leak.map(v=>Math.max(0,v-excess)),all=covered.reduce((a,b)=>a+b,0)
  return n<5?[full[n],liquid[n],leak[n],covered[n]]:[all,all*2500/1000]
 },
 S4b(n:number){
  const car=33000000/1000,fire=car*10+300000,harbour=car+50000,c=fire+harbour,b=c+car*5
  return [[car*10,300000,fire],[car,50000,harbour],[fire,harbour,c],[c,car*5,b],[b,10000,5000,b+10000+5000]][n]
 },
 S4a(n:number){
  const bag=220000/1000,ground=bag*200,missing=(10-8)*bag,c=ground+missing+1000,b=c+bag,sweat=100*bag/2,rain=10*bag*4/10
  return [[ground,missing,1000,c],[c,bag,b],[b,sweat,rain,b+sweat+rain]][n]
 },
 F37a(n:number){
  const capA=100000000,capB=300000000,loss=n===2?300000000:200000000,a=n===1?loss*capA/(capA+capB):n===3?0:Math.min(loss/2,capA)
  return [loss,a,Math.min(capB,loss-a)]
 },
 D19a(n:number){
  const face=100000000,amount=face/10,part=amount/5,night=30000,hospital=night*20
  return [[face,amount],[amount,part],[night,hospital],[part,hospital,part+hospital]][n]
 },
 D23a(n:number){
  const thyroid=2000000/2,breast=10000000,high=20000000,extra=high-breast,diag=thyroid+breast+extra,ops=500000+2000000,blood=4000000*2
  return [[2000000,thyroid],[breast,high,extra],[thyroid,breast,extra,diag],[ops,blood,ops+blood],[diag,ops+blood,diag+ops+blood]][n]
 },
 D6a(n:number){
  const cost=12000000,self=Math.min(cost/5,2000000),first=cost-self+Math.min(3000000/2,30*100000),inj=3000000*4/5/2,shot=1000000*7/10,avail=2500000-shot
  return [[cost,self,first],[inj,shot,inj+shot],[20000000,first,20000000-first],[2500000,shot,Math.min(3000000*7/10,avail)],[cost,self,cost-self]][n]
 },
 D14c(n:number){
  const ce=(200000+400000)*7/10,g=300000*7/10,used=ce+g,left=3500000-used,gross=4200000*7/10,manual=Math.min(gross,left),benefit=300000*4/5,mri=300000*7/10
  return [[ce,g,used],[3500000,used,left],[gross,left,manual],[benefit,mri,benefit+mri+manual]][n]
 },
 D14b(n:number){
  const doctor=50000,drug=10000,d1=Math.max(10000,doctor/5),d2=Math.max(8000,drug/5),sum=doctor+drug,d3=Math.max(10000,sum/5)
  return [[doctor,d1,doctor-d1],[drug,d2,drug-d2],[doctor-d1,drug-d2,sum-d1-d2],[sum,d3,sum-d3]][n]
 },
 D14a(n:number){
  const clinic=40000,visit=clinic+200000,drug=10000+50000,d1=Math.max(15000,visit/5),d2=Math.max(8000,drug/5),last=70000-Math.max(8000,70000/5)
  return [[clinic,200000,visit],[visit,d1,visit-d1],[drug,d2,drug-d2],[last,50000,Math.min(50000,last)]][n]
 },
 W28a(n:number){
  const month=3000,daily=120,first=month*4,last=month*7/10,pay=first+last,base=daily*1300,special=40000,survivor=Math.max(base+special,70000),funeral=Math.max(120*daily,4500),local=daily*90
  return [[first,last,pay],[base,special,survivor],[funeral,local,funeral+local],[4000+pay,survivor,funeral+local,4000+pay+survivor+funeral+local]][n]
 },
 W22b(n:number){
  const daily=[100000,150000,200000][n]
  return [daily,daily*73/100]
 },
 W13a(n:number){
  const later=1100000,years=2,rate=5/100,divisor=n===0?1+rate*years:(1+rate)**years,present=Math.round(later/divisor)
  return [later,later-present,present]
 },
 W18a(n:number){
  const cap=150000000,inj=30000000,hurt=100000000,ac=10000000,ad=60000000,a=2*cap+ac+ad,b=(250000000-cap)+Math.min(inj-ac,ac)+Math.min(hurt-ad,ad)
  return [[200000000,cap,0],[250000000,cap,250000000-cap],[inj,ac,Math.min(inj-ac,ac)],[hurt,ad,Math.min(hurt-ad,ad)],[a,b,a+b],[a,0,a]][n]
 },
 W12a(n:number){
  const rate=50+(100-50)*20/100,salary=3000000,loss=salary*rate/100,pre=loss*(50-20)*7/10,post=90000*(n===5?30:22)*(100-50)*rate/100*7/10,earn=pre+post,ret=salary*11/1.25,prior=salary*6,retLoss=(ret-prior)*rate/100*7/10,monthly=90000*30,care=monthly*(180-20)*7/10,total=earn+retLoss+care,cap=200000000
  return [[salary,loss,pre],[pre,post,earn],[ret,prior,retLoss],[monthly,care],[earn,total,cap,Math.min(total,cap)],[earn,total,cap,Math.min(total,cap)]][n]
 },
 W19a(n:number){
  const wage=2900000,care=4000000+2000000,inj=care+wage*3,dis=wage/10*(23-3),add=200000+500000,paid=Math.min(inj,n===2?30000000:15000000),allow=Math.min(dis,n===2?10000000:5000000)
  return n===0?[care,wage*3,inj]:[paid,allow,add,paid+allow+add]
 },
 W7c(n:number){
  const one=2000000,rate=one+one/2,care=rate*50,costs=10000000+40000000,part=(care+costs)/2,due=part+30000000
  return [[one,one/2,rate],[rate,care],[care,costs,part],[part,30000000,due],[due,1000000,Math.min(due-1000000,200000000)]][n]
 },
 W7b(n:number){
  const loss=19500000+7000000+8500000,share=loss/5,due=loss-share,base=due-500000,first=Math.min(base,20000000),rest=base-first,self=first/10+rest/5
  return [[loss,share,due],[due,500000,base],[first,first/10],[rest,rest/5],[base,self,base-self]][n]
 },
 W7a(n:number){
  const actual=5000000+5000000,net=actual*8/10,part=net/2,funeral=4000000/2,loss=(n===2?part:net)+funeral
  return n===0?[actual,net,part]:n===1?[4000000,funeral]:[loss,loss*3/10-100000,loss*7/10-500000]
 },
 W21b(n:number){
  const wage=3000000,care=10000000-10000000,medical=(care+3000000+2000000)*6/10,absent=wage*5,before=wage/5*(155-5),after=100000*20/5*(205-155),total=before+after,left=total-40000000,income=left*6/10,base=100000000,pain=base/5*76/100,sum=medical+income+pain
  return [[care,3000000,2000000,medical],[absent,15000000,absent-15000000],[before,after,total],[total,40000000,left,income],[base,base/5,pain],[sum,200000,Math.min(sum-200000,200000000)]][n]
 },
 W5d(n:number){
  const worker=20000000,welfare=10000000,pain=5000000,harm=40000000+10000000,lift=Math.min(harm,12000000),rest=harm-lift,deduct=100000
  return [[worker,welfare,pain,worker-welfare+pain],[40000000,10000000,harm],[harm,lift,rest],[rest,deduct,rest-deduct]][n]
 },
 W5b(n:number){
  const judgment=70000000,court=8000000,aid=1000000,loss=judgment+court+aid,aa=Math.min(30000000,judgment-1000000+court),b0=judgment-10000000,a=aa+aid,b=Math.min(100000000,b0+court)+aid,sum=a+b
  return [[judgment,court,aid,loss],[aa,aid,a],[b0,court,aid,b],[a,b,sum],[loss*a/sum,loss*b/sum,loss]][n]
 },
 W15d(n:number){
  const total=500000,expense=20000,a=Math.min(3000,5000),b=200000,bCost=Math.min(25000,expense),remain=total-a-b,fire=Math.min(135000,100000),balance=remain-fire
  return [[a,b,remain],[25000,expense,bCost],[a+b,bCost,a+b+bCost],[remain,fire,balance],[300000,balance,Math.min(300000,balance)],[40000,bCost,Math.min(40000,expense-bCost)]][n]
 },
 A3a(n:number){
  const age=[64,64,65,64,65][n],care=n>2,base=age<65?(care?80000000:45000000):(care?50000000:40000000)
  return n===0?[4000000]:[base,base/2,base/2*85/100]
 },
 A7c(n:number){
  const death=220000000,other=death/5,cap=30000000,hurt=40000000/2,disability=60000000/2,sum=hurt+disability
  return [[death,other],[death-other,cap,Math.min(death-other,cap)],[hurt,disability,sum],[sum,sum*4/5,sum/5]][n]
 },
 A7b(n:number){
  const harm=20000000,portion=harm/10,care=10000000,cap=9000000,liability=Math.min(cap,Math.max(care,portion)),rest=harm-liability,limit=5000000
  return [[harm,portion],[care,cap,liability],[harm,liability,rest],[rest,limit,Math.min(limit,rest)]][n]
 },
 A7a(n:number){
  const total=300000000,own=total/5,due=total-own,cap=100000000,half=due/2
  return [[total,own,due],[cap,due-cap,due],[cap,cap,due-2*cap,due],[due,half,cap,half-cap]][n]
 },
 V27c(n:number){
  const price=200000
  return [300000,price,n===0?price/4:price/5]
 },
 V34a(n:number){
  const major=52800000,sales=100000000,etc=sales*107/1000,annual=sales-major-etc,daily=annual/365,days=20-6+1
  return n===0?[major,etc,annual]:n===1?[annual,365,daily]:[daily,days,daily*days]
 },
 V22a(n:number){
  const a=60+[0,10,10,20,-10,0,0,0,0][n]-[0,0,0,0,0,10,20,-10,-20][n]
  return [a,100-a]
 },
 E4a(n:number){
  const v=(n?72:36)/3.6,time=n===2?2:1
  const coast=v*time,brake=v*v/(2*5)
  return [coast,brake,coast+brake]
 },
 R257(n:number){
  const harm=[10000000,170000000,1200000000][n],low=n===2?0:20000000,high=n===2?1000000000:150000000
  return [harm,low,high,Math.max(low,Math.min(harm,high))]
 },
 R262(n:number){
  const threshold=20000000/5,repair=n===0?4000000:5000000,age=[1,1,2,5,6][n],pct=age<=1?20:age<=2?15:age<=5?10:0
  return [threshold,repair,repair>threshold?repair*pct/100:0]
 },
 R263(n:number){
  const early=9000000,final=[8000000,12000000,0][n]
  return [early,final,Math.max(0,final-early),Math.max(0,early-final)]
 },
 R268(n:number){
  const lowDays=[30,20,0][n],per=3650000/365,low=per*6/100*lowDays,high=per*12/100*(30-lowDays)
  return [low,high,low+high]
 },
 R270(n:number){
  const max=130000,mean=100000,offer=[100000,120000,130000,140000][n]
  return [max-mean,offer-mean,max-offer]
 },
 R248(n:number){
  const bill=200000,publicPart=[100000,140000,140000][n],paid=bill-publicPart,covered=n===2?paid-10000:paid,ins=covered*8/10
  return [publicPart,paid,ins,paid-ins]
 },
 R252(n:number){
  const dc=70000000,irp=n===2?10000000:50000000,cap=n===0?50000000:100000000
  return [dc,irp,cap,Math.min(dc+irp,cap)]
 },
 R254(n:number){
  const legal=1000000000/2,reserved=legal/2,got=[0,100000000,300000000][n]
  return [legal,reserved,got,Math.max(0,reserved-got)]
 },
 R232(n:number){
  const extra=n===1?0:300000
  return [1000000+extra,extra,n===2?0:extra]
 },
 R239(n:number){
  const total=n===1?80000:40000,worker=n===2?total/2:0
  return [total,total-worker,worker]
 },
 R218(n:number){
  const start=1000000,cut=n===0?200000:n===1?start*20/100:0
  return [start,cut,start-cut]
 },
 R220(n:number){
  const a=6000000,b=4000000,cut=n===0?0:Math.min(a,n===1?3000000:7000000)
  return [cut,a-cut,b,a-cut+b]
 },
 R221(n:number){
  const future=3150000*2/3,present=Math.round(future*100/(100+n*5))
  return [future,future-present,present]
 },
 R188(n:number){
  const start=100000000,used=n<2?60000000:0,extra=n===2?start/10:n?used:0
  return [start,used,extra,start-used+extra]
 },
 R192(n:number){
  const paid=[100000,120000,80000][n],old=100000
  return [paid,old,paid-old]
 },
 R193(n:number){
  const loss=15000000,retained=[10000000,12000000,15000000][n]
  return [loss,retained,Math.max(0,loss-retained)]
 },
 R198(n:number){
  const a=[100000000,50000000,150000000][n],side=a/5
  return [a,a-side,side]
 },
 R201(n:number){
  const estimate=500000,loss=n===1?400000:estimate,after=loss-100000,cap=n===2?250000:1000000
  return [estimate,loss,after,Math.min(cap,after)]
 },
 R179(n:number){
  const loss=300000000,recovered=[0,100000000,200000000][n]
  return [loss,recovered,loss-recovered]
 },
 R183(n:number){
  const loss=[1500000,2000000,3000000][n],raw=loss/5
  return [loss,raw,Math.min(500000,raw)]
 },
 R186(n:number){
  const a=[750000,1000000,1200000].slice(0,n+1).reduce((t,v)=>t+Math.min(1000000,Math.max(0,v-500000)),0),b=Math.min(a,1000000)
  return [a,b,a-b]
 },
 R173(n:number){
  const a=[15000000,20000000,25000000][n],total=40000000,loss=12000000,share=loss*a/total
  return [a,total-a,loss-share,share]
 },
 R174(n:number){
  const loss=[600000000,200000000,800000000][n],a=Math.min(loss,200000000),b=Math.min(loss,800000000),paid=loss*a/(a+b)
  return [a,b,loss-paid,paid]
 },
 R175(n:number){
  const loss=[15000000,60000000,120000000][n],c=Math.min(loss/3,10000000),b=Math.min((loss-c)/2,40000000)
  return [loss-b-c,b,c]
 },
 R176(n:number){
  const loss=[60000000,20000000,110000000][n],a=Math.min(loss,20000000),b=Math.min(loss-a,80000000)
  return [loss,a,loss-a-b,b]
 },
 R177(n:number){
  const loss=[6000000,3000000,1000000][n],a=Math.min(2000000,loss),b=Math.min(8000000,loss)
  return [loss/5,loss*a/(a+b),Math.min(loss/2,a),a]
 },
 R161(n:number){
  const rest=(n===1?80000:100000)-10000,principal=n===2?rest-30000:Math.min(rest,80000)
  return [10000,principal,rest-principal]
 },
 R164(n:number){
  const value=900000,fee=n===2?120000:100000,gain=n===1?150000:0
  return [value,fee,gain,value+fee+gain]
 },
 R169(n:number){
  const after=100000000,cost=[90000000,100000000,110000000][n]
  return [after,cost,cost-after]
 },
 R156(n:number){
  const days=[1,4,10][n],daily=200000
  return [1000000,daily,daily*days]
 },
 R127(n:number){
  const a=[500000,2000000,3000000].map(v=>n===1?Math.max(v-1000000,0):v>(n===2?400000:1000000)?v:0)
  return [...a,a.reduce((s,v)=>s+v,0)]
 },
 R132(n:number){
  const value=100000000,cover=60000000,loss=[0,20000000,80000000][n]
  return [value,cover,loss,Math.min(cover,loss)]
 },
 R135(n:number){
  const price=n===2?1200000:1000000,wear=n===1?400000:250000
  return [800000,price,wear,price-wear]
 },
 R136(n:number){
  const cost=3000000,wear=n?0:800000,amount=cost-wear
  return [cost,wear,amount,Math.min(n===2?2500000:cost,amount)]
 },
 R137(n:number){
  const loss=n===2?70000000:10000000,cover=50000000
  return [loss,cover,n?Math.min(loss,cover):loss*cover/100000000]
 },
 R143(n:number){
  const cost=n?110000000:100000000,limit=n===2?88000000:80000000
  return [cost,limit,cost-limit]
 },
 R99(n:number){
  const a=[10,5,0][n],b=10
  return [20000,80000,(a*20000+b*80000)/(a+b)]
 },
 R102(n:number){
  const count=[100,200,500][n],cost=1000000/count
  return [30000,cost,cost+30000]
 },
 R66(n:number){
  const own=[100000,300000,300000][n],pay=1000000-own
  return [pay,n===2?pay/2:0,own]
 },
 R41(n:number){
  const sum=(n?10:1)*20000000,ceded=n===2?sum*3/4:0
  return [sum,ceded,sum-ceded]
 },
 R44(n:number){
  const people=[100,200,200][n],count=[5,5,10][n],unit=2000000
  return [unit,unit*count,unit*count/people]
 },
 R51(n:number){
  const mean=100000,sd=n?20000:10000,k=n===2?3:2
  return [mean,sd*k,mean+sd*k]
 },
 R32(n:number){
  const loss=600000,paid=[loss,loss-200000,loss/2][n]
  return [loss,paid,loss-paid]
 },
 R33(n:number){
  const cost=n?8000000:2000000,ins=n===2?5000000:0,own=cost-ins
  return [cost,ins,own,Math.max(0,own-3000000)]
 },
 R37(n:number){
  const saved=1000000,cost=[1300000,1000000,600000][n]
  return [saved,cost,cost-saved]
 },
 R39(n:number){
  const sd=120000,count=[4,16,16][n]
  return [sd,n===2?sd:sd/Math.sqrt(count)]
 },
 R17(n:number){
  return [[-100000,0],[-20000,30000],[-20000,0]][n]
 },
 R25(n:number){
  const count=[10,1,2][n],cost=1000000/count
  return [cost,cost*count/100]
 },
 R3(n:number){
  const count=[2,1,2][n],size=[500000,500000,300000][n]
  return [size,count*size,count*size/10]
 },
 R6(n:number){
  const loss=[80000,400000,800000][n],rest=Math.max(0,loss-100000)
  return [loss,rest,Math.min(rest,500000)]
 },
 C251(n:number){
  const amount=3000000,other=[0,1000000,3000000][n]
  return [amount,other,amount-Math.min(other,amount)]
 },
 C239(n:number){
  const cost=[8000000,5000000,0][n],drop=[0,2500000,7000000][n]
  return [cost,drop,cost+drop]
 },
 C240(n:number){
  const price=7000000,fee=[0,1000000,1500000][n],kept=price-fee
  return [price,fee,kept,10000000-kept]
 },
 C244(n:number){
  const part=[10000000,6000000,2500000][n],ratio=part*100/10000000
  return [ratio,100-ratio,ratio]
 },
 C227(n:number){
  const price=5000000,load=n===1?400000:200000,insurance=n===2?150000:100000
  return [price,load,insurance,price+load+insurance]
 },
 C218(n:number){
  const limit=10000000,stock=[7000000,10000000,12000000][n]
  return [limit,stock,Math.min(limit,stock)]
 },
 C224(n:number){
  const fee=1200000,insured=[12000000,10000000,8000000][n],base=12000000,out=fee*Math.max(0,base-insured)/base
  return [fee,out,fee-out]
 },
 C211(n:number){
  const total=8000000,first=[8000000,6000000,4000000][n],share=total/2
  return [first,total-first,share,first-share]
 },
 C197(n:number){
  const w=n===2?[0,2,0]:n===1?[3,2,2]:[3,2,0],step=35000000/(w[0]+w[1]+w[2]),shares=w.map(p=>p*step)
  return [...shares,shares.reduce((a,b)=>a+b)]
 },
 C174(n:number){
  const each=n===0?1000000:n===1?1000000/2:1600000/2
  return [each,each,each*2]
 },
 C175(n:number){
  const total=1200000,count=[1,4,12][n]
  return [total,total/count]
 },
 C149(n:number){
  const loss=900000,cost=n?200000:50000,limit=1000000
  return [loss,cost,loss+cost,Math.max(0,loss+cost-limit)]
 },
 C152(n:number){
  const total=10000000,first=[8000000,2000000,5000000][n]
  return [first,total-first,first+(total-first)]
 },
 C136(n:number){
  const paid=n===2?600000:1000000,received=n===2?0:400000,share=n===0?100:50,net=paid-received
  return [paid,received,net,net*share/100]
 },
 C138(n:number){
  const loss=1000000,liability=[0,600000,1000000][n],limit=700000
  return [loss,liability,limit,Math.min(limit,liability)]
 },
 C122(n:number){
  const pay=900000,expense=[0,100000,200000][n]
  return [pay,expense,pay+expense]
 },
 C124(n:number){
  const share=[100,60,25][n]
  return [share,100-share,share]
 },
 C126(n:number){
  const pay=1000000,charge=[0,100000,250000][n]
  return [charge,pay+charge,pay]
 },
 C130(n:number){
  const loss=[10000000,60000000,10000000][n],pay=[8000000,36000000,8000000][n],owed=[6000000,40000000,1200000][n],gap=loss-pay,first=Math.min(gap,owed)
  return [owed,gap,first,Math.min(pay,owed-first)]
 },
 C113(n:number){
  const total=[1200000000,50000000,100000000][n],parts=n===0?[1,2,3]:[5,3,2],one=total/(parts[0]+parts[1]+parts[2])
  return [total,...parts.map(p=>one*p)]
 },
 C114(n:number){
  const total=10000000,weights=[4,6,10],one=total/weights.reduce((a,b)=>a+b)
  return [total,one*weights[0],one*weights[1]]
 },
 C115(n:number){
  const loss=50000000,a=90000000,b=60000000,base=n===1?100000000:a+b
  return [loss,base,loss*a/base,loss*b/base]
 },
 C102(n:number){
  const used=800000,fresh=2500000
  return [used,fresh,n===2?fresh:used]
 },
 C108(n:number){
  const loss=n===2?7000000:1000000,limit=5000000
  return [loss,limit,n?Math.min(limit,loss):loss*limit/10000000]
 },
 C109(n:number){
  const loss=1000000,pay=n===1?loss*8000000/10000000:n===0?loss*6000000/10000000:loss*60/100
  return [loss,loss-pay,pay]
 },
 C95(n:number){
  const value=100000000,debt=[30000000,100000000,120000000][n]
  return [value,debt,Math.min(value,debt)]
 },
 C98(n:number){
  const loss=600000,profit=n===2?500000:200000
  return [loss,profit,loss+(n?profit:0)]
 },
 C80(n:number){
  const covered=900000,cost=[50000,100000,180000][n]
  return [1000000,covered,cost,covered+cost]
 },
 C74(n:number){
  const total=240000,used=total/12*[2,6,11][n]
  return [total,used,total-used]
 },
 C65(n:number){
  const d=n*100000
  return [800000+d,d,800000]
 },
 C43(n:number){
  const a=(n+1)*10000000,b=a/5
  return [a,b,a-b]
 },
 C7(n:number){
  const price=[8000000,8000000,6000000][n],replacement=10000000
  return [price,replacement,n===1?replacement:price]
 },
 B123(n:number){
  const a=10000000
  return [a,a*[100,50,30][n]/100]
 },
 B110(n:number){
  const due=[75000000,125000000,150000000][n],p=due*80/100
  return [due,p,100000000,Math.min(p,100000000)]
 },
 B111(n:number){
  const a=([10000000,30000000,110000000][n]+30000000)/2,b=(20000000+40000000)/2,amount=100000000
  return [a,b,amount,amount*a/(a+b)]
 },
 B97(n:number){
  const profit=10000000,proposed=profit*[8,10,12][n]/100,cap=profit*10/100,share=Math.min(proposed,cap)
  return [proposed,cap,share,profit-share]
 },
 B87(n:number){
  const limit=500,debt=[300,300,410][n],hybrid=[80,200,150][n]
  return [limit,debt,hybrid,Math.max(0,limit-debt-hybrid)]
 },
 B82(n:number){
  const a=[800000000000,800000000000,1500000000000][n]/1000,b=1000000000,c=[799999999,800000000,1000000000][n]
  return [a,b,Math.min(a,b),c]
 },
 B75(n:number){
  const base=n===2?300+80+20:1500,other=n===0?400:0
  return [base,30,other,base-30-other]
 },
 B78(n:number){
  const general=[3,7,12][n],special=[5,10,15][n]
  return [1000*general/100,1000*special/100]
 },
 B52(n:number){
  const a=[60000000,60000000,800000000,10100000000][n],b=[90000000,90000000,400000000,7500000000][n],low=n===0?100000000:300000000
  return [a,b,low,Math.min(10000000000,Math.max(low,a,b))]
 },
 B25(n:number){
  const part=[800000000000,1200000000000,1200000000000][n]/1000,flat=1000000000,revenue=[1100000000,1200000000,1200000001][n]
  return [part,flat,Math.max(flat,part),revenue]
 },
 B29(n:number){
  const shares=100000
  return [shares*10/10000,shares/100000,[1,99,100][n]]
 },
 B14(n:number){
  const first=[100,200,200,150][n],second=[50,100,150,0][n],total=first+second
  return [first,second,total,Math.min(total,300)]
 },
 F65(n:number){
  const days=15000000*(n===1?50:100)/100,saved=n===2?2000000:0,limit=Math.max(0,120000000*11/100-saved)
  return [days,saved,limit,Math.min(limit,days)]
 },
 F47(n:number){
  const sum=[1200,1000,1500][n],cost=2400000000,part=cost*sum/1500
  return [cost,part,100000000,part-100000000]
 },
 F50(n:number){
  const base=[1200000000-10000000,70000000,200000000][n],part=base*(n===2?70:80)/100,fee=n===1?0:10000000
  return [base,part,fee,part-fee]
 },
 F52(n:number){
  const sales=[0,40000000,40000000][n],extra=[0,9000000,16000000][n],gap=100000000-sales,lost=gap*30/100,paid=Math.min(extra,sales*30/100)
  return [gap,lost,paid,lost+paid]
 },
 F37(n:number){
  const used=200000000-1000000+1000000,extra=[22000000,20000000,0][n]
  return [used,extra,used+extra]
 },
 F18(n:number){
  const cap=400000000,damage=(500000000-20000000)*.8,clear=n?Math.min(30000000*.8,cap-damage):0,other=n===2?2*5000000*.8+3000000:0
  return [damage,clear,other,damage+clear+other]
 },
 F20(n:number){
  const total=[2000000000,1000000000,500000000][n],weights=[[20,5,0],[6,6,0],[5,3,2]][n],sum=weights.reduce((a,b)=>a+b,0)
  return [...weights.map(x=>total*x/sum),total]
 },
 F8(n:number){
  const base=n===2?1000000000:40000000,rate=n===2?4:8,months=[6,12,24][n],last=base*20/100,use=base*rate/100*months/12
  return [last,use,last+use]
 },
 F9(n:number){
  const repair=[70,49,50,80][n],age=repair<50?7:repair>=80?3:(7+3)/2,amount=100000000*8*age/100
  return [100000000,amount,100000000-amount]
 },
 F10(n:number){
  const base=30000000,adj=base*[7,10,14][n]/10,income=adj*60/100,family=base*40/100
  return [adj,income,family,income+family]
 },
 F13(n:number){
  const actual=100000000,declared=[90000000,100000000,60000000][n],loss=80000000
  return [actual,declared,loss,Math.min(loss,100000000)*declared/actual]
 },
 F2(n:number){
  const normal=5000000000,sales=[1000000000,3000000000,5000000000][n],gap=normal-sales
  return [normal,sales,gap,gap*.5]
 },
 S49(n:number){
  const cost=100000,extra=[0,60000,100000][n],special=Math.min(cost+extra,cost*2),regular=[70000,180000,150000][n]
  return [cost,special,regular,Math.max(special,regular)]
 },
 S31(n:number){
  const engine=Math.max(0,[8000,10000,25000][n]-10000),defense=20000*400000/500000
  return [engine,5000,defense,Math.max(0,engine+5000+defense-10000)]
 },
 S32(n:number){
  const drop=800000-700000,repair=n===1?80000:150000,loss=n===2?0:Math.min(drop,repair)
  return [drop,repair,loss,Math.max(0,loss-50000)]
 },
 S37(n:number){
  const claims=[200000,240000,40000,120000],total=claims.reduce((a,b)=>a+b,0),cap=[300000,450000,700000][n],each=claims.map(x=>x*Math.min(total,cap)/total)
  return [...each,each.reduce((a,b)=>a+b,0)]
 },
 S38(n:number){
  const liability=[2400000,1600000,1800000][n]*3/4,limit=1600000*3/4,over=Math.max(0,liability-limit),hull=Math.max(0,Math.min(limit,liability)-100000),extra=Math.min(over,200000)
  return [liability,over,hull,extra,hull+extra]
 },
 S19(n:number){
  const part=n===2?0:10000*.5,work=n===2?0:n===1?3000:3000*.5
  return [part,work,part+work]
 },
 S9(n:number){
  const paid=[60000,80000,100000][n]
  return [paid,100000,1000000*paid/100000]
 },
 S16(n:number){
  const a=50*30-(600-100),b=20*30*(40-36)/40
  return [a,n?b:0,a+(n?b:0)]
 },
 K52(n:number){
  const lost=[300,0,450][n]*(200-120)/600
  return [40,10,lost,40+10+lost]
 },
 K42(n:number){
  const start=[44000,47000,20000][n],inflow=[66000,750000,767000][n],end=[20000,30000,58000][n]
  return [start,inflow,end,start+inflow-end]
 },
 K43(n:number){
  const hours=[600,400,800][n],applied=800000/1600*hours
  return [300000,500000,applied,800000+applied]
 },
 K44(n:number){
  const all=[800000,900000,1500000,600000],used=[300,1000,200,200],whole=[500,1500,300,300],out=all.map((x,i)=>x*(n===0?used[i]:n===1?whole[i]-used[i]:whole[i])/whole[i])
  return [...out,out.reduce((a,b)=>a+b,0)]
 },
 K46(n:number){
  const cost=[100000,116000,114400][n],hours=n===2?5400:5000,b=22*hours,s=22*5200
  return [cost,b,s,(cost-b)+(b-s)]
 },
 K37(n:number){
  const start=105154,b=start+Math.round(start*.08)-10000,d=b+Math.round(b*.08)-10000,cash=[108000,111851,113000][n]-10000
  return [d,cash,d-cash]
 },
 K38(n:number){
  const first=Math.round(1000000*3.79079),interest=n?Math.round(first*.1):0,received=n===2?1000000:0
  return [first,interest,received,first+interest-received]
 },
 K39(n:number){
  const cash=[2000000,1000000,1600000][n],pv=Math.round(cash*3.167),loss=pv/4,interest=Math.round(pv*.1)
  return [cash,loss,interest,loss+interest]
 },
 K25(n:number){
  const sold=[1200,1600,2100][n],start=Math.max(0,1600-sold)*1120/1600,recent=(2000-Math.max(0,sold-1600))*1600/2000
  return [start,recent,start+recent]
 },
 K27(n:number){
  const base=n===2?375000:400000,delta=n===1?-20000:20000
  return [base,delta,base+delta]
 },
 K29(n:number){
  const value=[2850000,3000000,3100000][n],delta=value-(n?2850000:3000000),gain=Math.min(delta,150000)
  return [delta,gain,delta-gain]
 },
 K33(n:number){
  const required=1200000*2/1000+150000*15/1000+100000*3/100+50000/10,now=[5000,0,15000][n]
  return [required,now,required-now]
 },
 K15(n:number){
  const begin=n===1?1000:0,end=n===0?1000:0
  return [begin,end,begin-end,end-begin]
 },
 K16(n:number){
  const money=n===1?100000:0
  return [500000,money,500000-80000+money]
 },
 K17(n:number){
  const debt=n===1?30000:0,out=n===2?30000:0
  return [100000-out,debt,500000-debt-out]
 },
 K18(n:number){
  const owner=n?30000:0,dividend=n?10000:0,other=n===2?5000:0
  const income=100000-owner+dividend
  return [100000,income,income-other]
 },
 K3(n:number){
  const paid=[75000000,60000000,80000000][n],net=80000000-20000000
  return [paid,net,paid-net]
 },
 K5(n:number){
  const total=120000,count=[0,1,4][n],earned=total*count/4
  return [total,total-earned,earned]
 },
 K6(n:number){
  const count=n+9,margin=count*(5000-3000)
  return [margin,20000,margin-20000]
 },
 K7(n:number){
  const bought=6000000,base=bought-(n?1000000:0)
  return [bought,base,base/5*(n===2?0.5:1)]
 },
 K8(n:number){
  const price=[5000,6500,8000][n]
  return [100*price,5000*100,(price-5000)*100]
 },
}
