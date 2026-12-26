import {ConditionRide} from './ConditionRide'
import {FireNeighbours} from './FireNeighbours'
import {CrewBalance,LegalCosts} from './MarineBudget'
import {MachineCases} from './MachineCases'
import {PlayLimits} from './PlaygroundComparison'
import {ReportQuiz} from './LawLab'
import type {ConditionId} from './conditionMarks'

export function Revisit({id}:{id:ConditionId}){
 switch(id){
  case 'V4':case 'V6':return <ConditionRide fare={id==='V6'}/>
  case 'F21':return <FireNeighbours/>
  case 'S37':return <CrewBalance/>
  case 'S39':return <LegalCosts/>
  case 'A8':return <MachineCases/>
  case 'W5c':return <PlayLimits/>
  case 'B8':return <ReportQuiz annual={false}/>
 }
}
