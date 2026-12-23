// Concept study, not a measured flight envelope. Ideal straight-line burn with
// constant mass and symmetric, oppositely canted thrust banks. SI units.
export const engineCant = Math.atan(.08)
export const clustersPerSide = 4
export const nozzleOffsets = [-.55, 0, .55]
const mass = 1e14
const nozzleThrust = 1e7

export function burn(fraction, seconds) {
  const throttle = Math.min(1, Math.max(0, fraction))
  const axialForce = 2 * clustersPerSide * nozzleOffsets.length * nozzleThrust * throttle * Math.cos(engineCant)
  return { axialForce, deltaV: axialForce * Math.max(0, seconds) / mass }
}
