import * as THREE from 'three'
import { randomSequence } from '../core/random.js'

export function drawingSurface(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}

export function surfaceTexture(context, color = false) {
  const texture = new THREE.CanvasTexture(context.canvas)
  texture.anisotropy = 4
  texture.wrapT = THREE.RepeatWrapping
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function steelTone(value, tint = 0) {
  const tone = Math.round(value)
  return 'rgb(' + [tone + tint, tone, tone - tint].join(',') + ')'
}

export function createArmorMaps() {
  const random = randomSequence(3910)
  const width = 4096
  const height = 2048
  const color = drawingSurface(width, height)
  const relief = drawingSurface(width, height)
  const roughness = drawingSurface(width / 2, height / 2)
  roughness.scale(.5, .5)
  color.fillStyle = '#343438'
  color.fillRect(0, 0, width, height)
  relief.fillStyle = '#262626'
  relief.fillRect(0, 0, width, height)
  roughness.fillStyle = '#dbdbdb'
  roughness.fillRect(0, 0, width, height)

  const rows = 94
  for (let row = 0; row < rows; row++) {
    const top = row * height / rows
    const rowHeight = height / rows
    let left = -124 * random()
    while (left < width) {
      const plateWidth = 21 + (random() ** .79) * 98
      const replaced = random() < .17
      const tone = (replaced ? 105 : 119) + 19 * (random() - .36)
      const tint = Math.floor(random() * 8) - 3
      const sheen = (replaced ? 173 : 152) + 43 * random()
      const x = left + 0.55
      const y = top + .55
      const w = plateWidth - 1.1
      const h = rowHeight - 1.1
      const wash = color.createLinearGradient(x, y, x + w * .7, y + h)
      wash.addColorStop(0, steelTone(tone + 13, tint))
      wash.addColorStop(.36, steelTone(tone + 3, tint))
      wash.addColorStop(.80, steelTone(tone - 10, tint))
      wash.addColorStop(1, steelTone(tone - 24, tint))
      color.fillStyle = wash
      color.fillRect(x, y, w, h)
      relief.fillStyle = '#a4a4a4'
      relief.fillRect(x, y, w, h)
      roughness.fillStyle = steelTone(sheen)
      roughness.fillRect(x, y, w, h)
      color.fillStyle = steelTone(tone + 27, tint)
      color.fillRect(x + 1, y + 1, w - 2, .65)
      color.fillStyle = '#23232966'
      color.fillRect(x + 1, y + h - 2, w - 2, 1.4)

      // Scuffed edges and brushing run mostly aft, with dark deposits in seams.
      for (let j = 0; j < 12; j++) {
        const inset = j % 3 === 0 ? 2 + 7 * random() : 2 + (h - 4) * random()
        const start = x + 2 + (w - 5) * random()
        const length = Math.min(x + w - start - 1, 1 + random() ** 2 * w * .45)
        const bright = j % 4 === 0
        color.fillStyle = bright ? '#cdcac285' : '#2424283c'
        color.fillRect(start, y + inset, length, .35 + random() * .70)
        if (bright) {
          roughness.fillStyle = '#74747480'
          roughness.fillRect(start, y + inset, length, .9)
        }
      }

      for (const side of [y + 3.8, y + h - 5]) {
        for (let bolt = x + 5; bolt < x + w - 3; bolt += 10 + 3 * random()) {
          color.fillStyle = '#2a2726ac'
          color.fillRect(bolt, side, 1.85, 1.65)
          color.fillStyle = '#d9d8c3ae'
          color.fillRect(bolt + .42, side + .30, .74, .63)
        }
      }

      if (random() < .30 && w > 61) {
        const outline = steelTone(tone - 32, tint)
        const repairX = x + 8 + random() * w * .39
        const repairW = w * (.22 + .24 * random())
        color.fillStyle = outline
        color.fillRect(repairX, y + 8, repairW, 12)
        relief.fillStyle = '#bcbcbc'
        relief.fillRect(repairX + 1, y + 9, repairW - 2, 10)
        color.fillStyle = steelTone(tone - 14, tint)
        color.fillRect(repairX + 1, y + 9, repairW - 2, 10)
        color.fillStyle = steelTone(tone + 21, tint)
        color.fillRect(repairX + 2, y + 9, repairW - 4, .85)
      }
      // Recessed access panels, radiator fins and painted inspection tabs.
      if (random() < .24) {
        const start = x + w * .52
        color.fillStyle = '#292932'
        color.fillRect(start, y + 4, w * .36, 7)
        relief.fillStyle = '#555'
        relief.fillRect(start, y + 4, w * .36, 7)
        color.fillStyle = steelTone(tone - 18)
        for (let i = 1; i < w * .36; i += 2) color.fillRect(start + i, y + 4, .9, 6)
      }
      if (random() < .1) {
        color.fillStyle = '#cea577'
        color.fillRect(x + 3, y + 2, w * .3, 1.5)
      }
      left += plateWidth
    }
  }

  // Fine grain breaks up specular highlights without a repeating image tile.
  const grain = color.getImageData(0, 0, width, height)
  for (let i = 0; i < grain.data.length; i += 4) {
    const grainValue = (random() - .5) * 27
    for (let c = 0; c < 3; c++) grain.data[i + c] += grainValue
  }
  color.putImageData(grain, 0, 0)
  return {
    map: surfaceTexture(color, true),
    bumpMap: surfaceTexture(relief),
    roughnessMap: surfaceTexture(roughness),
  }
}

function createEquipmentMaps() {
  const random = randomSequence(224)
  const size = 512
  const coating = drawingSurface(size, size)
  const abrasion = drawingSurface(size, size)
  const roughness = drawingSurface(size, size)
  coating.fillStyle = '#d4d4d2'
  coating.fillRect(0, 0, size, size)
  abrasion.fillStyle = '#939393'
  abrasion.fillRect(0, 0, size, size)
  roughness.fillStyle = '#a8a8a8'
  roughness.fillRect(0, 0, size, size)

  for (let tile = 0; tile < 8; tile++) {
    const y = tile * size / 8
    const wash = coating.createLinearGradient(0, y, size, y + size / 8)
    const tint = tile % 3 - 1
    wash.addColorStop(0, steelTone(223 - 27 * random(), tint))
    wash.addColorStop(.7, steelTone(208 - 17 * random(), tint))
    wash.addColorStop(1, steelTone(180 - 26 * random(), tint))
    coating.fillStyle = wash
    coating.fillRect(0, y + .9, size, size / 8 - 1.7)
    coating.fillStyle = '#656665bb'
    coating.fillRect(0, y, size, 1.3)
    coating.fillStyle = '#eeeecebb'
    coating.fillRect(0, y + 1.2, size, .9)
    abrasion.fillStyle = '#555'
    abrasion.fillRect(0, y, size, 1.3)
    roughness.fillStyle = steelTone(129 + 74 * random())
    roughness.fillRect(0, y, size, size / 8)
  }

  for (let i = 0; i < 520; i++) {
    const x = random() * size
    const y = random() * size
    const width = 2 + random() ** 2 * 66
    coating.fillStyle = i % 4 === 0 ? '#ffffff76' : '#37353840'
    coating.fillRect(x, y, width, .45 + random() * .9)
    if (i % 4 === 0) {
      roughness.fillStyle = '#76767680'
      roughness.fillRect(x, y, width, .84)
    }
  }

  return {
    map: surfaceTexture(coating, true),
    bumpMap: surfaceTexture(abrasion),
    roughnessMap: surfaceTexture(roughness),
  }
}

export function materialPalette() {
  const finish = createEquipmentMaps()
  const metal = (name, color, metalness, roughness = .88) => new THREE.MeshStandardMaterial({
    ...finish, name, color, metalness, roughness, bumpScale: .008,
  })
  const light = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false })
  return {
    armor: metal('Armored steel', 0x9d9e9c, .86),
    casing: metal('Oxidized casings', 0x747570, .75, .97),
    bright: metal('Bare machined steel', 0xc0c2bf, .93, .72),
    gunmetal: metal('Dark structural steel', 0x515657, .81, .95),
    black: new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: .88, metalness: .19, name: 'Bay interiors' }),
    glass: new THREE.MeshStandardMaterial({ color: 0x192a32, roughness: .24, metalness: .62, name: 'Tinted windows' }),
    rust: metal('Warm accent metal', 0x9f7556, .65, 1),
    white: light(0xd9e6eb), cyan: light(0x72c7df), warm: light(0xffb56e),
    brass: metal('Anodized titanium', 0xc09a71, .76),
    dim: light(0xbd854c),
    red: light(0xf47464), hot: light(0xc0e9f3),
  }
}
