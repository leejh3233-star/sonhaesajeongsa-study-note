import type {LabSet} from './LabTools'

// 단원 대표 그림과 초점이 다른 문항은 문제별 그림으로 연결한다.
// 과목을 열 때 그 과목의 그림만 준비한다. 서비스 워커와 단일 파일에는 모두 들어간다.
function book(labs:LabSet,scenes:LabSet,paperScenes:LabSet={}){
 const byQuestion:Record<string,string>=Object.fromEntries(
  Object.entries(paperScenes).flatMap(([scene,entry])=>entry[2].map(id=>[id,scene]))
 )
 return {exerciseSet:{...scenes,...labs},paperScenes,byQuestion}
}
export type LabBook=ReturnType<typeof book>
export const loadBook:Record<string,()=>Promise<LabBook>>={
 B:()=>Promise.all([
  import('./BusinessLab').then(m=>m.businessLab),
  import('./BusinessScenes').then(m=>m.businessScenes),
  import('./PaperRules').then(m=>m.paperRules)
 ]).then(all=>book(...all)),
 C:()=>Promise.all([
  import('./ContractLab').then(m=>m.contractLab),
  import('./ContractScenes').then(m=>m.contractScenes)
 ]).then(all=>book(...all)),
 R:()=>Promise.all([
  import('./RiskLab').then(m=>m.riskLab),
  import('./RiskScenes').then(m=>m.riskScenes)
 ]).then(all=>book(...all)),
 M:()=>Promise.all([
  import('./MedicalLab').then(m=>m.medicalLab),
  import('./BodyScenes').then(m=>m.bodyScenes),
  import('./PaperMedicine').then(m=>m.paperMedicine)
 ]).then(all=>book(...all)),
 W:()=>Promise.all([
  import('./WorkLab').then(m=>m.workLab),
  import('./WorkScenes').then(m=>m.workScenes),
  import('./PaperWork').then(m=>m.paperWork)
 ]).then(all=>book(...all)),
 D:()=>Promise.all([
  import('./ThirdLab').then(m=>m.thirdLab),
  import('./ThirdScenes').then(m=>m.thirdScenes),
  import('./PaperThird').then(m=>m.paperThird)
 ]).then(all=>book(...all)),
 A:()=>Promise.all([
  import('./AutoLab').then(m=>m.autoLab),
  import('./AutoScenes').then(m=>m.autoScenes),
  import('./PaperLiability').then(m=>m.paperLiability)
 ]).then(all=>book(...all)),
 K:()=>Promise.all([
  import('./AccountLab').then(m=>m.accountLab),
  import('./AccountScenes').then(m=>m.accountScenes),
  import('./PaperAccounts').then(m=>m.paperAccounts)
 ]).then(all=>book(...all)),
 S:()=>Promise.all([
  import('./MarineLab').then(m=>m.marineLab),
  import('./MarineScenes').then(m=>m.marineScenes),
  import('./PaperMarine').then(m=>m.paperMarine)
 ]).then(all=>book(...all)),
 F:()=>Promise.all([
  import('./PropertyLab').then(m=>m.propertyLab),
  import('./PropertyScenes').then(m=>m.propertyScenes),
  import('./PaperProperty').then(m=>m.paperProperty)
 ]).then(all=>book(...all)),
 E:()=>Promise.all([
  import('./EngineLab').then(m=>m.engineLab),
  import('./EngineScenes').then(m=>m.engineScenes),
  import('./PaperEngine').then(m=>m.paperEngine)
 ]).then(all=>book(...all)),
 V:()=>Promise.all([
  import('./MotorLab').then(m=>m.motorLab),
  import('./MotorScenes').then(m=>m.motorScenes),
  import('./PaperVehicle').then(m=>m.paperVehicle)
 ]).then(all=>book(...all)),
}
