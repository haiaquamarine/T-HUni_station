import { MathUtils } from 'three'
import { nozzleThrust, availableWatts, mass, heatBudget, wrench } from './budget.js'
import { driveMounts } from '../hull.js'

const mounts = driveMounts()
const step = 1/30
const capacity = 3e10 // J/K for the active circuit, illustrative
const thrust = level => 3 * nozzleThrust * level
export const phases = ['Tắt','Khởi động','Chờ','Tăng lực','Ổn định','Giảm lực','Làm nguội']

export function powerLimit(offline, supply = availableWatts) {
  const count = offline < 0 ? 8 : 7
  return MathUtils.clamp(supply / heatBudget(thrust(count)).power,0,1)
}

export function plant(initial = 0) {
  let residue = 0, spool = initial ? 60 : 0, level = initial
  let temperature = 300, velocity = 0, phase = initial ? 4 : 0
  let cutoff = false
  return function advance(seconds, request, { offline = -1, supply = availableWatts, fault = false } = {}) {
    const count = offline < 0 ? 8 : 7
    const limit = powerLimit(offline,supply)
    residue += seconds
    while (residue + 1e-10 >= step) {
      residue -= step
      if (fault || temperature >= 1150) cutoff = true
      else if (temperature < 900) cutoff = false
      const target = cutoff ? 0 : Math.max(0, Math.min(request, limit))
      if (cutoff) level = 0
      level = Math.min(level,limit)
      if (target > 0 && spool < 60) {
        phase = ++spool <= 45 ? 1 : 2
      } else {
        level += Math.max(-.35*step,Math.min(.2*step,target-level))
        phase = level < target ? 3 : level > target ? 5 : level ? 4 : temperature > 310 || cutoff ? 6 : 0
        if (!level) spool = 0
      }
      const budget = heatBudget(thrust(level*count), temperature)
      temperature = Math.max(300,temperature + step * (budget.waste-budget.rejected) / capacity)
      velocity += step * thrust(level*count) * mounts[0].aft.x / mass
    }
    const levels = mounts.map((_,i) => i === offline ? 0 : level)
    return {phase:phases[phase], levels, temperature, velocity, cutoff,
      ...heatBudget(thrust(level*count),temperature), ...wrench(mounts,levels)}
  }
}

export function readout(state, running = true) {
  const vector = (v, unit) => v.toArray().map(x=>(x/unit).toFixed(2)).join(' / ')
  return [state.phase + (state.cutoff ? ' · Ngắt nhiệt' : ''),
    (state.power/1e12).toFixed(3)+' TW · '+state.flow.toFixed(0)+' kg/s · '+Math.round(state.temperature)+' K',
    'F xyz (MN)  '+vector(state.force,1e6),
    'M xyz (GN·m)  '+vector(state.torque,1e9),
    running ? 'Δv tích lũy '+(state.velocity*1e6).toFixed(2)+' µm/s' : 'Xem trước tức thời'].join('\n')
}
