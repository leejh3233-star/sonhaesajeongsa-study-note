import {MoneySketch} from './MoneySketch'
import {VehicleSketch} from './VehicleSketch'
import {PropertySketch} from './PropertySketch'
import {BodySketch} from './BodySketch'

export function SketchPicture({scene,index}:{scene:string;index:number}){
 return <svg viewBox="0 0 360 210" fill="none" aria-hidden="true" focusable="false" strokeLinejoin="round">
    <BodySketch scene={scene} index={index}/>
    <MoneySketch scene={scene} index={index}/>
    <VehicleSketch scene={scene} index={index}/>
    <PropertySketch scene={scene} index={index}/>
 </svg>
}
