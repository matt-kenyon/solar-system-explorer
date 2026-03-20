// Scale management for solar system visualization
// Real scale makes inner planets invisible — use logarithmic distance scaling

const DISTANCE_SCALE = 20  // multiplier for log-scaled AU
const SIZE_SCALE = 0.00002  // km to display units (planet radii)
const MIN_PLANET_SIZE = 0.15
const SUN_DISPLAY_RADIUS = 1.8

// Logarithmic distance: preserves ordering and feel while keeping everything visible
export function scaleDistance(au) {
  return Math.log(au + 1) * DISTANCE_SCALE
}

// Planet radius in display units — preserves relative proportions
export function scaleRadius(radiusKm) {
  return Math.max(radiusKm * SIZE_SCALE, MIN_PLANET_SIZE)
}

export function getSunRadius() {
  return SUN_DISPLAY_RADIUS
}

// Convert ecliptic J2000 [x, y, z] (AU) to Three.js display coords
// Ecliptic x,y → Three.js xz plane; ecliptic z → Three.js y (up)
export function eclipticToDisplay(ex, ey, ez) {
  const r = Math.sqrt(ex * ex + ey * ey) // in-plane distance from Sun
  const angle = Math.atan2(ey, ex)
  const scaledR = scaleDistance(r)
  return [
    scaledR * Math.cos(angle),  // Three.js x
    ez * 0.5,                    // Three.js y (up) — flatten inclination
    scaledR * Math.sin(angle),  // Three.js z
  ]
}
