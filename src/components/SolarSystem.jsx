import { useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import Planet from './Planet'
import Sun from './Sun'
import OrbitLine from './OrbitLine'
import { PLANETS } from '../utils/planetData'
import { getPlanetPosition } from '../utils/orbits'
import { eclipticToDisplay, scaleRadius } from '../utils/scales'
import { useStore } from '../store'

export default function SolarSystem() {
  const positionsRef = useRef({})
  const showOrbits = useStore((s) => s.showOrbits)

  // Update planet positions each frame based on simulation time
  useFrame((_, delta) => {
    // Tick simulation forward using actual frame delta
    useStore.getState().tick(delta)

    const simTime = useStore.getState().simulationTime
    const date = new Date(simTime)

    PLANETS.forEach((planet) => {
      const [ex, ey, ez] = getPlanetPosition(planet.name, date)
      positionsRef.current[planet.name] = eclipticToDisplay(ex, ey, ez)
    })
  })

  return (
    <group>
      <Sun />

      {PLANETS.map((planet) => (
        <PlanetWrapper
          key={planet.name}
          data={planet}
          positionsRef={positionsRef}
        />
      ))}

      {PLANETS.map((planet) => (
        <OrbitLine
          key={`orbit-${planet.name}`}
          name={planet.name}
          visible={showOrbits}
        />
      ))}
    </group>
  )
}

// Distance-adaptive scaling constants
const MIN_SCREEN_FRACTION = 0.012  // minimum ~1.2% of screen height
const LABEL_NEAR = 15              // distance where labels start fading in
const LABEL_FAR = 40               // distance where labels reach max opacity
const LABEL_MAX_OPACITY = 0.6

// Wrapper that reads position from ref each frame and applies distance-adaptive scale
function PlanetWrapper({ data, positionsRef }) {
  const groupRef = useRef()
  const scaleGroupRef = useRef()
  const [labelOpacity, setLabelOpacity] = useState(0)
  const { camera } = useThree()
  const displayRadius = scaleRadius(data.radius)

  useFrame(() => {
    const pos = positionsRef.current[data.name]
    if (!pos || !groupRef.current) return

    groupRef.current.position.set(pos[0], pos[1], pos[2])

    // Distance-adaptive scale: inflate small planets when camera is far
    const camDist = camera.position.distanceTo(groupRef.current.position)
    const apparentSize = displayRadius / camDist
    const scaleFactor = Math.max(1, MIN_SCREEN_FRACTION / apparentSize)
    scaleGroupRef.current.scale.setScalar(scaleFactor)

    // Label opacity: fade in when far, fade out when close
    const opacity = Math.min(Math.max((camDist - LABEL_NEAR) / (LABEL_FAR - LABEL_NEAR), 0), LABEL_MAX_OPACITY)
    setLabelOpacity(opacity)
  })

  return (
    <group ref={groupRef}>
      <group ref={scaleGroupRef}>
        <Planet data={data} position={[0, 0, 0]} />
      </group>
      {labelOpacity > 0.01 && (
        <Html
          position={[0, displayRadius + 0.3, 0]}
          center
          style={{
            color: 'white',
            fontFamily: 'monospace',
            fontSize: '11px',
            letterSpacing: '0.05em',
            opacity: labelOpacity,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            textShadow: '0 0 4px rgba(0,0,0,0.8)',
            userSelect: 'none',
          }}
        >
          {data.name}
        </Html>
      )}
    </group>
  )
}
