import { useStore } from '../store'
import { PLANETS } from '../utils/planetData'

export default function InfoPanel() {
  const selectedPlanet = useStore((s) => s.selectedPlanet)
  const setSelectedPlanet = useStore((s) => s.setSelectedPlanet)
  const setCameraMode = useStore((s) => s.setCameraMode)

  if (!selectedPlanet) return null

  const planet = PLANETS.find((p) => p.name === selectedPlanet)
  if (!planet) return null

  const close = () => {
    setSelectedPlanet(null)
    setCameraMode('free')
  }

  return (
    <div style={styles.panel}>
      <button style={styles.close} onClick={close}>x</button>
      <h2 style={styles.name}>{planet.name}</h2>

      <div style={styles.stats}>
        <Stat label="Distance" value={`${planet.distanceAU} AU`} />
        <Stat label="Radius" value={`${planet.radius.toLocaleString()} km`} />
        <Stat label="Gravity" value={planet.gravity} />
        <Stat label="Orbital Period" value={`${planet.orbitalPeriodDays.toLocaleString()} days`} />
        <Stat label="Moons" value={planet.moons} />
        <Stat label="Mass" value={planet.mass} />
      </div>

      <div style={styles.factsSection}>
        {planet.facts.map((fact, i) => (
          <p key={i} style={styles.fact}>{fact}</p>
        ))}
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div style={styles.stat}>
      <span style={styles.label}>{label}</span>
      <span style={styles.value}>{value}</span>
    </div>
  )
}

const styles = {
  panel: {
    position: 'absolute',
    top: 24,
    right: 24,
    width: 280,
    background: 'rgba(10, 12, 20, 0.85)',
    backdropFilter: 'blur(16px)',
    borderRadius: 12,
    padding: 20,
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#fff',
    zIndex: 20,
    animation: 'slideIn 0.3s ease-out',
  },
  close: {
    position: 'absolute',
    top: 12,
    right: 12,
    background: 'none',
    border: 'none',
    color: 'rgba(255,255,255,0.4)',
    cursor: 'pointer',
    fontSize: 16,
    fontFamily: 'monospace',
  },
  name: {
    margin: 0,
    fontSize: 22,
    fontWeight: 600,
    letterSpacing: '0.02em',
    marginBottom: 16,
  },
  stats: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    marginBottom: 16,
  },
  stat: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
  },
  label: {
    color: 'rgba(255,255,255,0.4)',
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    fontSize: 10,
    letterSpacing: '0.08em',
  },
  value: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  factsSection: {
    borderTop: '1px solid rgba(255,255,255,0.08)',
    paddingTop: 12,
  },
  fact: {
    fontSize: 12,
    lineHeight: 1.5,
    color: 'rgba(255,255,255,0.65)',
    margin: '0 0 8px 0',
  },
}
