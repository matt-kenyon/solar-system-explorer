import { useRef, useState } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import Atmosphere from './Atmosphere'
import SaturnRings from './SaturnRings'
import { scaleRadius } from '../utils/scales'
import { useStore } from '../store'

export default function Planet({ data, position }) {
  const meshRef = useRef()
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const selectedPlanet = useStore((s) => s.selectedPlanet)
  const setSelectedPlanet = useStore((s) => s.setSelectedPlanet)

  const displayRadius = scaleRadius(data.radius)
  const isSelected = selectedPlanet === data.name

  // Load texture
  const texture = useLoader(THREE.TextureLoader, `/textures/${data.texture}`)
  texture.colorSpace = THREE.SRGBColorSpace

  // Self-rotation — derived from absolute simulation time
  // Uses IAU W0 (prime meridian at J2000) as phase offset for accurate orientation
  const J2000_MS = 946728000000 // Jan 1 2000 12:00 TT in Unix ms
  const DEG_TO_RAD = Math.PI / 180

  useFrame(() => {
    if (meshRef.current && data.rotationPeriodHours) {
      const simTime = useStore.getState().simulationTime
      const daysSinceJ2000 = (simTime - J2000_MS) / 86400000
      const dir = data.rotationPeriodHours < 0 ? -1 : 1
      const rotations = (daysSinceJ2000 * 24) / Math.abs(data.rotationPeriodHours)
      const w0Offset = (data.w0 || 0) * DEG_TO_RAD
      meshRef.current.rotation.y = w0Offset + dir * rotations * Math.PI * 2
    }
  })

  const handleClick = (e) => {
    e.stopPropagation()
    setSelectedPlanet(isSelected ? null : data.name)
  }

  return (
    <group ref={groupRef} position={position}>
      {/* Axial tilt wrapper */}
      <group rotation-z={data.axialTilt * (Math.PI / 180)}>
        {/* Planet sphere — rotation.y driven by useFrame */}
        <mesh
          ref={meshRef}
          onClick={handleClick}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default' }}
        >
          <sphereGeometry args={[displayRadius, 64, 64]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      </group>

      {/* Atmosphere glow */}
      {data.atmosphere && (
        <Atmosphere
          radius={displayRadius}
          color={data.atmosphere.color}
          intensity={data.atmosphere.intensity * (hovered ? 1.5 : 1)}
          opacity={data.atmosphere.opacity}
        />
      )}

      {/* Saturn rings */}
      {data.hasRings && <SaturnRings planetRadius={displayRadius} />}

      {/* Selection indicator */}
      {isSelected && (
        <mesh rotation-x={-Math.PI / 2}>
          <ringGeometry args={[displayRadius * 1.8, displayRadius * 1.85, 64]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      )}

      {/* Name label on hover */}
      {hovered && !isSelected && (
        <sprite position={[0, displayRadius + 0.8, 0]} scale={[2, 0.5, 1]}>
          <spriteMaterial transparent opacity={0} />
        </sprite>
      )}
    </group>
  )
}
