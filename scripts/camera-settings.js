import { PerspectiveCamera } from 'three'
import { createPresets, defaultFov } from '../src/cinematic/presets.js'
import { createDeckLayout } from '../src/maintenance.js'

export const views = ['overview', 'top', 'side', 'bow', 'stern', 'flank', 'underside', 'deck', 'face']

export function cameraSettings() {
  const camera = new PerspectiveCamera(defaultFov, 960 / 540, .01, 400)
  const preset = createPresets(camera, createDeckLayout())
  const xyz = v => v.toArray().map(x => +x.toFixed(10))
  return Object.fromEntries(views.map(name => {
    const shot = preset(name)
    const fov = shot.fov ?? defaultFov
    camera.fov = fov
    return [name, {
      title: shot.title, positionKm: xyz(shot.position), targetKm: xyz(shot.target),
      verticalFovDeg: fov, focalLengthMm: +camera.getFocalLength().toFixed(5),
      nearLimitKm: shot.nearLimit, farLimitKm: shot.farLimit,
    }]
  }))
}
