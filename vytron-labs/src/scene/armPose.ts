import { MathUtils, Object3D, Quaternion, Vector3, type Bone } from 'three'
import type { Reveal } from './reveal'

/**
 * The arm is modelled, sculpted and skinned in its final pointing pose, so that pose is exact.
 * Everything here is an offset, in degrees, that fades to zero as the arm arrives.
 * Bones are rolled in Blender so that local -X is flexion for every joint.
 */
type Offset = { bone: string; flex: number; twist?: number; swing?: number; by: keyof Reveal }

const OFFSETS: Offset[] = [
  { bone: 'upperarm01', flex: -7, by: 'reach' },
  { bone: 'lowerarm01', flex: 15, by: 'reach' },
  { bone: 'wrist', flex: 13, by: 'reach' },
  { bone: 'finger2_1', flex: 16, by: 'reach' },
  { bone: 'finger2_2', flex: 20, by: 'reach' },
  { bone: 'finger2_3', flex: 10, by: 'reach' },
  { bone: 'finger3_1', flex: -8, by: 'reach' },
  { bone: 'finger4_1', flex: -10, by: 'reach' },
  { bone: 'finger5_1', flex: -12, by: 'reach' },
  { bone: 'finger1_2', flex: 8, by: 'reach' },
]

const X = new Vector3(1, 0, 0)
const Y = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const q = new Quaternion()

export function createArmPose(root: Object3D) {
  const rest = new Map<string, Quaternion>()
  const bones = new Map<string, Object3D>()
  root.traverse((o) => {
    if ((o as Bone).isBone) {
      bones.set(o.name, o)
      rest.set(o.name, o.quaternion.clone())
    }
  })

  return (r: Reveal, time: number, alive: number) => {
    for (const o of OFFSETS) {
      const bone = bones.get(o.bone)
      if (!bone) continue
      const k = 1 - r[o.by]
      bone.quaternion.copy(rest.get(o.bone)!)
      if (o.twist) bone.quaternion.multiply(q.setFromAxisAngle(Y, MathUtils.degToRad(o.twist * k)))
      if (o.swing) bone.quaternion.multiply(q.setFromAxisAngle(Z, MathUtils.degToRad(o.swing * k)))
      bone.quaternion.multiply(q.setFromAxisAngle(X, MathUtils.degToRad(-o.flex * k)))
    }
    // a held arm is never perfectly still: breath at the shoulder, a trace of tremor at the finger
    const breath = Math.sin(time * 1.15) * 0.22 + Math.sin(time * 0.47 + 1.3) * 0.16
    const strain = Math.sin(Math.PI * r.muscle)
    const tremor = Math.sin(time * 7.3) * 0.05 + Math.sin(time * 4.1 + 0.6) * 0.09 + Math.sin(time * 41) * 0.10 * strain
    const life = (name: string, deg: number) =>
      bones.get(name)?.quaternion.multiply(q.setFromAxisAngle(X, MathUtils.degToRad(deg * alive)))
    life('upperarm01', breath)
    life('lowerarm01', -breath * 0.6)
    life('wrist', tremor)
    life('finger2_1', tremor * 1.4)
    life('finger3_1', breath * 0.9)
    life('finger4_1', breath * 1.1)
  }
}
