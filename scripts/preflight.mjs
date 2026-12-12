import {spawnSync} from "node:child_process"
// Bun 기반 실제 빌드에는 검사를 포함한다. Node만 설치된 개발자의 로컬 빌드도 지원한다.
const result=spawnSync("bun",["scripts/check.ts"],{stdio:"inherit"})
if(result.error?.code==="ENOENT"&&!process.env.VERCEL&&!process.env.npm_config_user_agent?.startsWith("bun")){
 console.warn("Bun이 없는 환경에서는 콘텐츠 회귀 검사를 생략합니다. 배포 전 bun run check로 실행하세요.")
}else if(result.status!==0){
 throw result.error||new Error("학습 자료 검사에 실패했습니다.")
}else{
 const context=spawnSync("bun",["scripts/check-study-context.ts"],{stdio:"inherit"})
 if(context.status!==0)throw context.error||new Error("자료 검색 검사에 실패했습니다.")
}
