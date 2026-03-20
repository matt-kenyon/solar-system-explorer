import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Leva } from 'leva'
import SolarSystem from './components/SolarSystem'
import Starfield from './components/Starfield'
import CameraController from './components/CameraController'
import TimeControls from './ui/TimeControls'
import InfoPanel from './ui/InfoPanel'
import Toolbar from './ui/Toolbar'
import MusicToggle from './ui/MusicToggle'
import './App.css'

export default function App() {
  return (
    <>
      <Leva collapsed />
      <Canvas
        camera={{ position: [0, 15, 30], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={['#030308']} />
        <ambientLight intensity={0.08} />

        <Suspense fallback={null}>
          <SolarSystem />
          <Starfield />
        </Suspense>

        <CameraController />

        <EffectComposer>
          <Bloom
            intensity={0.6}
            luminanceThreshold={0.4}
            luminanceSmoothing={0.9}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.1} darkness={0.7} />
        </EffectComposer>
      </Canvas>

      {/* HTML overlay UI */}
      <TimeControls />
      <InfoPanel />
      <Toolbar />
      <MusicToggle />

      <div className="shortcuts">
        <div><kbd>1</kbd>-<kbd>9</kbd> Select planet</div>
        <div><kbd>Space</kbd> Play/Pause</div>
        <div><kbd>O</kbd> Toggle orbits</div>
        <div><kbd>R</kbd> Reset</div>
        <div><kbd>Esc</kbd> Deselect</div>
      </div>
    </>
  )
}
