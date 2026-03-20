import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../store'
import { PLANETS } from '../utils/planetData'
import { getPlanetPosition } from '../utils/orbits'
import { eclipticToDisplay, scaleRadius } from '../utils/scales'

const _targetPos = new THREE.Vector3()
const _cameraTarget = new THREE.Vector3()
const _lookAt = new THREE.Vector3()

export default function CameraController() {
  const controlsRef = useRef()
  const { camera } = useThree()
  const cameraMode = useStore((s) => s.cameraMode)
  const selectedPlanet = useStore((s) => s.selectedPlanet)
  const flyInProgress = useRef(false)
  const flyInAlpha = useRef(0)
  const prevSelected = useRef(null)

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      const num = parseInt(e.key)
      if (num >= 1 && num <= 9) {
        const planet = PLANETS[num - 1]
        if (planet) {
          useStore.getState().setSelectedPlanet(planet.name)
          useStore.getState().setCameraMode('follow')
        }
        return
      }

      switch (e.key) {
        case ' ':
          e.preventDefault()
          useStore.getState().togglePause()
          break
        case 'r':
        case 'R':
          useStore.getState().resetTime()
          useStore.getState().setSelectedPlanet(null)
          useStore.getState().setCameraMode('free')
          break
        case 'o':
        case 'O':
          useStore.getState().toggleOrbits()
          break
        case 'Escape':
          useStore.getState().setSelectedPlanet(null)
          useStore.getState().setCameraMode('free')
          break
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Detect planet selection changes — trigger fly-in
  useFrame(() => {
    if (selectedPlanet !== prevSelected.current) {
      prevSelected.current = selectedPlanet
      if (selectedPlanet && cameraMode === 'follow') {
        flyInProgress.current = true
        flyInAlpha.current = 0
      }
    }
  })

  // Handle follow mode:
  // - During fly-in: lerp camera position toward planet offset
  // - After fly-in: only track the orbit controls target (so scroll zoom works)
  useFrame(() => {
    if (cameraMode !== 'follow' || !selectedPlanet || !controlsRef.current) return

    const planetData = PLANETS.find((p) => p.name === selectedPlanet)
    if (!planetData) return

    const simTime = useStore.getState().simulationTime
    const date = new Date(simTime)
    const [ex, ey, ez] = getPlanetPosition(planetData.name, date)
    const [dx, dy, dz] = eclipticToDisplay(ex, ey, ez)

    _targetPos.set(dx, dy, dz)

    if (flyInProgress.current) {
      // Fly-in: lerp camera to a nice viewing angle
      const displayRadius = scaleRadius(planetData.radius)
      const offset = displayRadius * 4 + 2

      _cameraTarget.copy(_targetPos)
      _cameraTarget.y += offset * 0.3
      _cameraTarget.x += offset * 0.7
      _cameraTarget.z += offset * 0.7

      camera.position.lerp(_cameraTarget, 0.03)
      flyInAlpha.current += 0.03

      // End fly-in once camera is close enough
      if (flyInAlpha.current > 1 || camera.position.distanceTo(_cameraTarget) < 0.1) {
        flyInProgress.current = false
      }
    }

    // Always track the planet's moving position as the orbit target
    controlsRef.current.target.lerp(_targetPos, 0.05)
    controlsRef.current.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={1}
      maxDistance={200}
      enabled={cameraMode === 'free' || cameraMode === 'follow'}
    />
  )
}
