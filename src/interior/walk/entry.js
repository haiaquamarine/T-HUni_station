import {mount} from '../view.js'
import {openWalk} from './viewer.js'
const atlas=mount(document.getElementById('app'),null,async()=>({openWalk}))
atlas.refresh()
atlas.explore('F01-L02-R01')
