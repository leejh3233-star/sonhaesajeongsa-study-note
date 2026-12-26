import skeleton from '../skeleton.webp?url'
import knee from '../knee.png?url'
import raw92 from './Gray92.png?url'
import raw112 from './Gray112.png?url'
import raw213 from './Gray213.png?url'
import raw219 from './Gray219.png?url'
import raw268 from './Gray268.png?url'
import raw326 from './Gray326.png?url'
import raw341 from './Gray341.png?url'
import raw355 from './Gray355.png?url'
import raw357 from './Gray357.png?url'
import raw491 from './Gray491.png?url'
import raw506 from './Gray506.png?url'
import raw869 from './Gray869.png?url'
import raw921 from './Gray921.png?url'
import raw965 from './Gray965.png?url'
import raw1086 from './Gray1086.png?url'
import raw1128 from './Gray1128.png?url'

// 원도판의 실제 픽셀 크기를 사용한다.
export const plates={
 0:[skeleton,872,1684],
 347:[knee,301,550],
 92:[raw92,500,266],
 112:[raw112,436,600],
 213:[raw213,700,1245],
 219:[raw219,650,831],
 268:[raw268,638,1195],
 326:[raw326,452,500],
 341:[raw341,512,500],
 355:[raw355,600,487],
 357:[raw357,550,469],
 491:[raw491,500,438],
 506:[raw506,375,464],
 869:[raw869,600,481],
 921:[raw921,600,469],
 965:[raw965,400,500],
 1086:[raw1086,675,465],
 1128:[raw1128,602,600],
} as const
export type Plate=keyof typeof plates
