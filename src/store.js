import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Time simulation
  simulationTime: Date.now(),
  timeSpeed: 1,
  paused: false,

  // Selection
  selectedPlanet: null,
  setSelectedPlanet: (name) => set({ selectedPlanet: name }),

  // Camera
  cameraMode: 'free', // 'free' | 'follow' | 'tour'
  setCameraMode: (mode) => set({ cameraMode: mode }),

  // Display
  showOrbits: true,
  toggleOrbits: () => set((s) => ({ showOrbits: !s.showOrbits })),

  // NEO data (Phase 5)
  neoData: [],
  setNeoData: (data) => set({ neoData: data }),

  // Time controls
  togglePause: () => set((s) => ({ paused: !s.paused })),
  setTimeSpeed: (speed) => set({ timeSpeed: speed }),
  resetTime: () => set({ simulationTime: Date.now(), paused: false, timeSpeed: 1 }),

  // Tick simulation forward — timeSpeed is in days per second
  tick: (delta) => {
    const { paused, timeSpeed, simulationTime } = get()
    if (paused) return
    const MS_PER_DAY = 86400000
    set({ simulationTime: simulationTime + delta * MS_PER_DAY * timeSpeed })
  },
}))
