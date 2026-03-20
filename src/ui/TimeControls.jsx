import { useStore } from '../store'

const REAL_TIME_SPEED = 1 / 86400 // 1 real second = 1 sim second

const SPEED_OPTIONS = [
  { label: 'Real', value: REAL_TIME_SPEED },
  { label: '1 d/s', value: 1 },
  { label: '10 d/s', value: 10 },
  { label: '30 d/s', value: 30 },
  { label: '1 yr/s', value: 365 },
  { label: '10 yr/s', value: 3650 },
]

export default function TimeControls() {
  const paused = useStore((s) => s.paused)
  const timeSpeed = useStore((s) => s.timeSpeed)
  const simulationTime = useStore((s) => s.simulationTime)
  const togglePause = useStore((s) => s.togglePause)
  const setTimeSpeed = useStore((s) => s.setTimeSpeed)
  const resetTime = useStore((s) => s.resetTime)

  const date = new Date(simulationTime)
  const dateStr = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div style={styles.container}>
      <div style={styles.date}>{dateStr}</div>
      <div style={styles.controls}>
        <button style={styles.btn} onClick={togglePause} title="Space">
          {paused ? '\u25B6' : '\u275A\u275A'}
        </button>
        {SPEED_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            style={{
              ...styles.speedBtn,
              ...(timeSpeed === opt.value ? styles.activeSpeed : {}),
            }}
            onClick={() => {
              if (opt.value === REAL_TIME_SPEED) {
                // Snap to actual current date/time
                useStore.setState({ simulationTime: Date.now(), paused: false })
              }
              setTimeSpeed(opt.value)
            }}
          >
            {opt.label}
          </button>
        ))}
        <button style={styles.btn} onClick={resetTime} title="R">
          Reset
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    position: 'absolute',
    bottom: 24,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    zIndex: 10,
  },
  date: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'monospace',
    letterSpacing: '0.05em',
    opacity: 0.7,
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(12px)',
    borderRadius: 8,
    padding: '6px 10px',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  btn: {
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff',
    padding: '4px 10px',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  speedBtn: {
    background: 'transparent',
    border: '1px solid transparent',
    color: 'rgba(255,255,255,0.4)',
    padding: '4px 8px',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  activeSpeed: {
    color: '#fff',
    background: 'rgba(255,255,255,0.12)',
    border: '1px solid rgba(255,255,255,0.15)',
  },
}
