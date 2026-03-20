import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import atmosphereVert from '../shaders/atmosphere.vert?raw'
import atmosphereFrag from '../shaders/atmosphere.frag?raw'

export default function Atmosphere({ radius, color = '#4488ff', intensity = 0.5, opacity = 0.4 }) {
  const ref = useRef()

  const uniforms = useMemo(() => ({
    uColor: { value: new THREE.Color(color) },
    uIntensity: { value: intensity },
    uOpacity: { value: opacity },
  }), [])

  return (
    <mesh ref={ref} scale={1.12}>
      <sphereGeometry args={[radius, 64, 64]} />
      <shaderMaterial
        vertexShader={atmosphereVert}
        fragmentShader={atmosphereFrag}
        uniforms={uniforms}
        transparent
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  )
}
