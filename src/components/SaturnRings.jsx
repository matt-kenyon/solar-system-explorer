import { useRef, useMemo } from 'react'
import * as THREE from 'three'

export default function SaturnRings({ planetRadius }) {
  const ref = useRef()
  const innerRadius = planetRadius * 1.2
  const outerRadius = planetRadius * 2.3

  const geometry = useMemo(() => {
    const geo = new THREE.RingGeometry(innerRadius, outerRadius, 128)
    // Fix UVs for ring texture mapping
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const dist = Math.sqrt(x * x + y * y)
      const t = (dist - innerRadius) / (outerRadius - innerRadius)
      uv.setXY(i, t, 0.5)
    }
    return geo
  }, [innerRadius, outerRadius])

  return (
    <mesh ref={ref} rotation-x={-Math.PI * 0.5} rotation-y={0.47}>
      <primitive object={geometry} attach="geometry" />
      <meshStandardMaterial
        color="#c8b080"
        side={THREE.DoubleSide}
        transparent
        opacity={0.7}
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  )
}
