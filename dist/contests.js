// What there is to win where the car is: the challenges on the car park and in
// the woods, or laps on the lake. Both answer to the same names.
import {atLake} from './bana.js'
import * as depot from './trials.js'
import * as laps from './laps.js'
export const {trials,shown,medal,createTrials}=atLake?laps:depot
