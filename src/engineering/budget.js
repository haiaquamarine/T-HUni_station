import { Vector3 } from 'three'
import { radiatorBanks, nozzleOffsets } from './layout.js'

// Illustrative section masses, with compartment centroids in km. Zones span
// both sides of the spine. All force/energy calculations below are SI.
export const zones = [
  ['NAV', -10, .15, 4], ['CMD', -6, 1, 8], ['HAB', -3, .65, 20],
  ['AGR', 0, .6, 9], ['FRT', 3.5, -.55, 14], ['PWR', 5, 0, 13],
  ['TANK', 7, -.3, 17], ['DRV', 10, .1, 6], ['KEEL', 0, -.65, 9],
].map(([id, x, y, units]) => ({ id, center: new Vector3(x, y, 0), kg: units * 1e12 }))

export const mass = zones.reduce((sum, zone) => sum + zone.kg, 0)
export const centerMetres = zones.reduce((v, z) => v.addScaledVector(z.center, z.kg), new Vector3())
  .multiplyScalar(1000 / mass)
export const nozzleThrust = 10e6
export const exhaustSpeed = 15000
export const efficiency = .75
export const availableWatts = 2.5e12
export const effectiveArea = radiatorBanks.reduce((a, [, , length, width]) =>
  a + 2 * length * width * 1e6 * .36, 0)

export function heatBudget(totalThrust, kelvin = 1200) {
  const flow = totalThrust / exhaustSpeed
  const jet = totalThrust * exhaustSpeed / 2
  const power = jet / efficiency
  const waste = power - jet
  const flux = .88 * 5.670374419e-8 * (kelvin ** 4 - 3 ** 4)
  return { flow, jet, power, waste, rejected: effectiveArea * flux, requiredArea: waste / flux }
}

// Force on the vehicle is opposite the exhaust. Do not assume zero pitch
// moment just because port and starboard banks are mirrored.
export function wrench(mounts, levels) {
  const force = new Vector3(), torque = new Vector3()
  const rows = mounts.flatMap(({ position, aft, quaternion, size }, index) =>
    nozzleOffsets.map(z => {
      const r = new Vector3(.665, 0, z).multiplyScalar(size).applyQuaternion(quaternion)
        .add(position).multiplyScalar(1000).sub(centerMetres)
      const f = aft.clone().multiplyScalar(-nozzleThrust * levels[index])
      const moment = r.cross(f)
      force.add(f)
      torque.add(moment)
      return { force: f, torque: moment }
    }))
  return { force, torque, rows }
}
