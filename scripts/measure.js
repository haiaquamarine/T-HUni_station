import { measureStation } from './station-metrics.js'
import { cameraSettings } from './camera-settings.js'
import { createStation } from '../src/hull.js'
import { mkdir, writeFile } from 'node:fs/promises'
const dir = 'artifacts/metrics'
await mkdir(dir, { recursive: true })
for (const [key, value] of Object.entries({ station: measureStation(createStation), cameras: cameraSettings() })) {
  await writeFile(dir + '/' + key + '.json', JSON.stringify(value, null, 2) + '\n')
}
