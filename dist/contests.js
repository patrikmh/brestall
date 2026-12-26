// What there is to win where the car is: the four challenges on the car park
// or laps on the lake. Both answer to the same names.
import {atLake} from './place.js'
import * as depot from './trials.js'
import * as laps from './laps.js'
export const {trials,shown,medal,createTrials}=atLake?laps:depot
// What the button in the menu and its page are called.
export const contests=atLake?'Varvtider':'Utmaningar'
