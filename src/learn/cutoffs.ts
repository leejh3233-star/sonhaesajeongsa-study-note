// 보험개발원 보험전문인시험 공지. 제37~47회는 공지 표, 제48·49회는 원본 첨부 표.
// 종목마다 [커트라인, 최고득점] 순서. 정수 1은 0.01점이며 열 이름으로 구별한다.
type Result=readonly [cutoff:number,top:number]
export type Division='신체'|'재물'|'차량'
export type Published={round:number;notice:number;date:string}&Record<Division,Result>
export const published:Published[]=[
 {round:37,notice:335,date:'2014-10-24',재물:[4456,7217],차량:[5283,7000],신체:[4233,7445]},
 {round:38,notice:368,date:'2015-10-23',재물:[4278,7511],차량:[5375,7134],신체:[4408,7167]},
 {round:39,notice:2528,date:'2016-09-30',재물:[4172,6372],차량:[5667,7050],신체:[5025,7617]},
 {round:40,notice:2568,date:'2017-10-26',재물:[5367,7533],차량:[5634,7234],신체:[4442,6789]},
 {round:41,notice:2601,date:'2018-10-18',재물:[5200,7222],차량:[5484,7883],신체:[5083,6925]},
 {round:42,notice:2635,date:'2019-09-26',재물:[5467,7333],차량:[5217,6850],신체:[5042,6875]},
 {round:43,notice:2713,date:'2020-11-27',재물:[5489,7222],차량:[5350,7584],신체:[5125,6550]},
 {round:44,notice:2763,date:'2021-10-01',재물:[4945,6889],차량:[5450,7333],신체:[5350,6792]},
 {round:45,notice:2849,date:'2022-09-30',재물:[5855,7644],차량:[5150,7150],신체:[5500,7167]},
 {round:46,notice:2920,date:'2023-09-22',재물:[5700,7000],차량:[5433,7350],신체:[5817,7500]},
 {round:47,notice:2955,date:'2024-10-04',재물:[5967,7289],차량:[5384,7834],신체:[5625,7475]},
 {round:48,notice:3013,date:'2025-09-26',재물:[6011,7756],차량:[5383,7334],신체:[5988,7808]},
 {round:49,notice:3061,date:'2026-09-18',재물:[4855,7078],차량:[5367,7250],신체:[5583,7238]}
]
export const announcement=(row:Published)=>'https://certi.kidi.or.kr:10443/exam/exam-guide/notice/view/'+row.notice
export const publishedScore=(n:number)=>(n/100).toFixed(2)
