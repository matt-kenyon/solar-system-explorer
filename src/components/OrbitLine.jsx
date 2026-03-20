import { useMemo } from 'react'
import * as THREE from 'three'
import { getOrbitPoints } from '../utils/orbits'
import { eclipticToDisplay } from '../utils/scales'

export default function OrbitLine({ name, visible = true }) {
  const geometry = useMemo(() => {
    const rawPoints = getOrbitPoints(name, 256)
    const scaledPoints = rawPoints.map(([ex, ey, ez]) => {
      const [x, y, z] = eclipticToDisplay(ex, ey, ez)
      return new THREE.Vector3(x, y, z)
    })
    return new THREE.BufferGeometry().setFromPoints(scaledPoints)
  }, [name])

  if (!visible) return null

  return (
    <line geometry={geometry}>
      <lineBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.08}
        depthWrite={false}
      />
    </line>
  )
}
