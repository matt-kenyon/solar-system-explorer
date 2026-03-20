import { useStore } from '../store'
import { PLANETS } from '../utils/planetData'

export default function Toolbar() {
  const showOrbits = useStore((s) => s.showOrbits)
  const toggleOrbits = useStore((s) => s.toggleOrbits)
  const selectedPlanet = useStore((s) => s.selectedPlanet)
  const setSelectedPlanet = useStore((s) => s.setSelectedPlanet)
  const setCameraMode = useStore((s) => s.setCameraMode)

  const selectPlanet = (name) => {
    setSelectedPlanet(name)
    setCameraMode('follow')
  }

  return (
    <div style={styles.container}>
      {/* Planet quick-select */}
      <div style={styles.planets}>
        {PLANETS.map((p, i) => (
          <button
            key={p.name}
            style={{
              ...styles.planetBtn,
              ...(selectedPlanet === p.name ? styles.activePlanet : {}),
            }}
            onClick={() => selectPlanet(p.name)}
            title={`${p.name} (${i + 1})`}
          >
            {p.name[0]}
          </button>
        ))}
      </div>

      {/* Toggles */}
      <div style={styles.toggles}>
        <button
          style={{
            ...styles.toggleBtn,
            ...(showOrbits ? styles.activeToggle : {}),
          }}
          onClick={toggleOrbits}
          title="Toggle orbits (O)"
        >
          Orbits
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    position: 'absolute',
    top: 24,
    left: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    zIndex: 10,
  },
  planets: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  planetBtn: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.5)',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: 600,
    fontFamily: 'monospace',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePlanet: {
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    color: '#fff',
  },
  toggles: {
    marginTop: 8,
  },
  toggleBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.4)',
    padding: '4px 10px',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 10,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  activeToggle: {
    color: '#fff',
    background: 'rgba(255,255,255,0.12)',
  },
}
