import assert from 'node:assert/strict'
import test from 'node:test'
import { BoxGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, MeshStandardMaterial, PerspectiveCamera } from 'three'
import { band,boundaries,createDetail,projectionScale } from '../src/core/detail.js'

test('seven detail levels have separate enter and leave thresholds',()=>{
  for (const [i,d] of boundaries.entries()) {
    assert.equal(band(d*.99),i)
    assert.equal(band(d*1.01),i+1)
    assert.equal(band(d*1.1,i),i)
    assert.equal(band(d*.9,i+1),i+1)
    assert.equal(band(d*1.13,i),i+1)
    assert.equal(band(d*.87,i+1),i)
  }
  assert.equal(band(.001,6),0)
  assert.equal(band(200,0),6)
  assert.ok(projectionScale(1080,37)>projectionScale(1080,70))
})

test('reverse travel, frustum rejection and exact restoration for shadows and full mode',()=>{
  const group = new Group(), camera = new PerspectiveCamera(37,1,.00001,400)
  const mesh = new InstancedMesh(new BoxGeometry(),new MeshStandardMaterial(),3)
  for (const [i,x] of [0,30,0].entries()) {
    const size = i===2 ? .0003 : 1
    mesh.setMatrixAt(i,new Matrix4().makeScale(size,size,size).setPosition(x,0,0))
  }
  const before = mesh.instanceMatrix.array.slice()
  group.add(mesh)
  const lod = createDetail(group)
  for (const z of [5,.5,.05,.5,5]) {
    camera.position.z=z
    lod.update(camera,1080,z,'auto')
    assert.equal(mesh.count,z===5?1:2)
  }
  for (const [mode,shadow] of [['auto',true],['full',false]]) {
    lod.update(camera,1080,5,'economy')
    lod.update(camera,1080,5,mode,shadow)
    assert.equal(mesh.count,3)
    assert.deepEqual(mesh.instanceMatrix.array,before)
  }
})

test('subpixel silhouettes use a cheaper mesh and reverse travel restores the original',()=>{
  const camera = new PerspectiveCamera(37,1,.00001,400)
  const root = new Group()
  const mesh = new InstancedMesh(new CylinderGeometry(.5,.5,1,48),new MeshStandardMaterial(),1)
  mesh.setMatrixAt(0,new Matrix4().makeScale(.07,.07,.07))
  root.add(mesh)
  const lod=createDetail(root)
  const proxy=root.children[1]
  for (const z of [50,2,50,2]) {
    camera.position.z=z
    lod.update(camera,1080,z,'auto')
    assert.equal(mesh.count+proxy.count,1)
    assert.equal(proxy.visible,z===50)
    assert.ok(mesh.geometry.index.count>proxy.geometry.index.count)
  }
  lod.update(camera,1080,2,'full')
  assert.ok(!proxy.visible && mesh.visible)
})
