import * as THREE from 'three'

export const defaultFov = 37
export const minimumPersonDistance = .00062

// Keep the deck targets by reference. Navigation uses identity to set zoom speed.
export function createPresets(camera, deck) {
  function fit(direction, target, distance, fov = defaultFov) {
    const radius = distance * Math.max(.86, 1.65 / camera.aspect)
    return {
      target, position: target.clone().addScaledVector(direction.normalize(), radius),
      nearLimit: Math.min(13, distance * .50), farLimit: Math.max(150, radius * 1.4), fov, title: '',
    }
  }

  function preset(name) {
    const center = new THREE.Vector3(0, .9, 0)
    switch (name) {
      case 'top': return { ...fit(new THREE.Vector3(.029, 1, .93), new THREE.Vector3(0, .07, 0), Math.max(58, camera.aspect * 32.7), 17), title: 'Nhìn từ trên' }
      case 'side': return { ...fit(new THREE.Vector3(0, 0, 1), center, 57, 17), title: 'Nhìn ngang' }
      case 'bow': return { ...fit(new THREE.Vector3(-.94, .48, .85), new THREE.Vector3(-5, 2.0, .75), 25), title: 'Mũi & chỉ huy' }
      case 'stern': return { ...fit(new THREE.Vector3(1.4, .08, .76), new THREE.Vector3(6.4, .6, 0), 25, 29), title: 'Đuôi & động cơ' }
      case 'underside': return { ...fit(new THREE.Vector3(.86, -.29, 1.05), new THREE.Vector3(2.41, .48, 0), 35, 25), title: 'Nhìn từ dưới' }
      case 'person': return {
        target: deck.faceTarget, position: camera.position.clone(), nearLimit: minimumPersonDistance,
        farLimit: Math.max(160, camera.position.distanceTo(deck.faceTarget)), fov: camera.fov,
        title: 'Người làm mốc',
      }
      case 'deck': return {
        target: deck.faceTarget, position: deck.deckPosition, nearLimit: minimumPersonDistance,
        farLimit: 160, title: 'Sàn bảo trì',
      }
      case 'face': return {
        target: deck.faceTarget, position: deck.facePosition, nearLimit: .000235, farLimit: .025, title: 'Cận khuôn mặt',
      }
      case 'flank': return {
        ...fit(new THREE.Vector3(.24, .11, 1), deck.group.position.clone().add(new THREE.Vector3(.07, .27, -.41)), 3.24, 36),
        nearLimit: .35, farLimit: 44, title: 'Khoang tiếp nhận',
      }
      default: return { ...fit(new THREE.Vector3(-.49, .31, 1), new THREE.Vector3(-1.05, .91, 0), 38, 25), title: 'Toàn cảnh' }
    }
  }

  return preset
}
