// JPL Keplerian orbital elements — approximate positions for 3000 BC to 3000 AD
// Source: ssd.jpl.nasa.gov/planets/approx_pos.html (Table 1 + Table 2b)
//
// Each planet has base elements (a0, e0, I0, L0, wbar0, Omega0)
// and century rates (da, de, dI, dL, dwbar, dOmega).
// Units: AU, degrees (except a in AU).

const DEG = Math.PI / 180
const TWO_PI = Math.PI * 2

// Table 1: Keplerian elements and rates (J2000, valid 1800-2050)
const ELEMENTS = {
  Mercury: {
    a0: 0.38709927, da: 0.00000037,
    e0: 0.20563593, de: 0.00001906,
    I0: 7.00497902, dI: -0.00594749,
    L0: 252.25032350, dL: 149472.67411175,
    wbar0: 77.45779628, dwbar: 0.16047689,
    Omega0: 48.33076593, dOmega: -0.12534081,
  },
  Venus: {
    a0: 0.72333566, da: 0.00000390,
    e0: 0.00677672, de: -0.00004107,
    I0: 3.39467605, dI: -0.00078890,
    L0: 181.97909950, dL: 58517.81538729,
    wbar0: 131.60246718, dwbar: 0.00268329,
    Omega0: 76.67984255, dOmega: -0.27769418,
  },
  Earth: {
    a0: 1.00000261, da: 0.00000562,
    e0: 0.01671123, de: -0.00004392,
    I0: -0.00001531, dI: -0.01294668,
    L0: 100.46457166, dL: 35999.37244981,
    wbar0: 102.93768193, dwbar: 0.32327364,
    Omega0: 0.0, dOmega: 0.0,
  },
  Mars: {
    a0: 1.52371034, da: 0.00001847,
    e0: 0.09339410, de: 0.00007882,
    I0: 1.84969142, dI: -0.00813131,
    L0: -4.55343205, dL: 19140.30268499,
    wbar0: -23.94362959, dwbar: 0.44441088,
    Omega0: 49.55953891, dOmega: -0.29257343,
  },
  Jupiter: {
    a0: 5.20288700, da: -0.00011607,
    e0: 0.04838624, de: -0.00013253,
    I0: 1.30439695, dI: -0.00183714,
    L0: 34.39644051, dL: 3034.74612775,
    wbar0: 14.72847983, dwbar: 0.21252668,
    Omega0: 100.47390909, dOmega: 0.20469106,
    // Table 2b additional terms for outer planets
    b: -0.00012452, c: 0.06064060, s: -0.35635438, f: 38.35125000,
  },
  Saturn: {
    a0: 9.53667594, da: -0.00125060,
    e0: 0.05386179, de: -0.00050991,
    I0: 2.48599187, dI: 0.00193609,
    L0: 49.95424423, dL: 1222.49362201,
    wbar0: 92.59887831, dwbar: -0.41897216,
    Omega0: 113.66242448, dOmega: -0.28867794,
    b: 0.00025899, c: -0.13434469, s: 0.87320147, f: 38.35125000,
  },
  Uranus: {
    a0: 19.18916464, da: -0.00196176,
    e0: 0.04725744, de: -0.00004397,
    I0: 0.77263783, dI: -0.00242939,
    L0: 313.23810451, dL: 428.48202785,
    wbar0: 170.95427630, dwbar: 0.40805281,
    Omega0: 74.01692503, dOmega: 0.04240589,
    b: 0.00058331, c: -0.97731848, s: 0.17689245, f: 7.67025000,
  },
  Neptune: {
    a0: 30.06992276, da: 0.00026291,
    e0: 0.00859048, de: 0.00005105,
    I0: 1.77004347, dI: 0.00035372,
    L0: -55.12002969, dL: 218.45945325,
    wbar0: 44.96476227, dwbar: -0.32241464,
    Omega0: 131.78422574, dOmega: -0.00508664,
    b: -0.00041348, c: 0.68346318, s: -0.10162547, f: 7.67025000,
  },
  Pluto: {
    a0: 39.48211675, da: -0.00031596,
    e0: 0.24882730, de: 0.00005170,
    I0: 17.14001206, dI: 0.00004818,
    L0: 238.92903833, dL: 145.20780515,
    wbar0: 224.06891629, dwbar: -0.04062942,
    Omega0: 110.30393684, dOmega: -0.01183482,
    b: -0.01262724, c: 0, s: 0, f: 0,
  },
}

// Convert calendar date to Julian Date Number
function dateToJD(date) {
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + 1
  const d = date.getUTCDate() +
    date.getUTCHours() / 24 +
    date.getUTCMinutes() / 1440 +
    date.getUTCSeconds() / 86400

  let yr = y, mo = m
  if (mo <= 2) { yr -= 1; mo += 12 }

  const A = Math.floor(yr / 100)
  const B = 2 - A + Math.floor(A / 4)

  return Math.floor(365.25 * (yr + 4716)) +
         Math.floor(30.6001 * (mo + 1)) +
         d + B - 1524.5
}

// J2000 epoch
const J2000 = 2451545.0

// Solve Kepler's equation: M = E - e*sin(E) via Newton-Raphson
function solveKepler(M, e) {
  // Normalize M to [0, 2pi]
  let Mn = M % TWO_PI
  if (Mn < 0) Mn += TWO_PI

  let E = Mn + e * Math.sin(Mn) // initial guess
  for (let i = 0; i < 10; i++) {
    const dE = (E - e * Math.sin(E) - Mn) / (1 - e * Math.cos(E))
    E -= dE
    if (Math.abs(dE) < 1e-8) break
  }
  return E
}

// Compute heliocentric ecliptic J2000 position [x, y, z] in AU
export function getPlanetPosition(name, date) {
  const el = ELEMENTS[name]
  if (!el) return [0, 0, 0]

  const JD = dateToJD(date)
  const T = (JD - J2000) / 36525 // centuries since J2000

  // Current elements
  const a = el.a0 + el.da * T
  const e = el.e0 + el.de * T
  const I = (el.I0 + el.dI * T) * DEG
  const L = (el.L0 + el.dL * T) * DEG
  const wbar = (el.wbar0 + el.dwbar * T) * DEG
  const Omega = (el.Omega0 + el.dOmega * T) * DEG

  // Argument of perihelion
  const w = wbar - Omega

  // Mean anomaly (add outer planet correction terms from Table 2b)
  let M = L - wbar
  if (el.b !== undefined) {
    const fT = el.f * T * DEG
    M += (el.b * T * T + el.c * Math.cos(fT) + el.s * Math.sin(fT)) * DEG
  }

  // Solve Kepler's equation
  const E = solveKepler(M, e)

  // Heliocentric coords in orbital plane
  const xp = a * (Math.cos(E) - e)
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E)

  // Rotate to ecliptic J2000
  const cosW = Math.cos(w), sinW = Math.sin(w)
  const cosO = Math.cos(Omega), sinO = Math.sin(Omega)
  const cosI = Math.cos(I), sinI = Math.sin(I)

  const x = (cosW * cosO - sinW * sinO * cosI) * xp +
            (-sinW * cosO - cosW * sinO * cosI) * yp
  const y = (cosW * sinO + sinW * cosO * cosI) * xp +
            (-sinW * sinO + cosW * cosO * cosI) * yp
  const z = (sinW * sinI) * xp +
            (cosW * sinI) * yp

  return [x, y, z]
}

// Get orbital ellipse points for drawing orbit lines
export function getOrbitPoints(name, segments = 256) {
  const el = ELEMENTS[name]
  if (!el) return []

  // Use current epoch for elements
  const T = 0 // J2000
  const a = el.a0
  const e = el.e0
  const I = el.I0 * DEG
  const wbar = (el.wbar0) * DEG
  const Omega = el.Omega0 * DEG
  const w = wbar - Omega

  const cosW = Math.cos(w), sinW = Math.sin(w)
  const cosO = Math.cos(Omega), sinO = Math.sin(Omega)
  const cosI = Math.cos(I), sinI = Math.sin(I)

  const points = []
  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * TWO_PI
    const xp = a * (Math.cos(E) - e)
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E)

    const x = (cosW * cosO - sinW * sinO * cosI) * xp +
              (-sinW * cosO - cosW * sinO * cosI) * yp
    const y = (cosW * sinO + sinW * cosO * cosI) * xp +
              (-sinW * sinO + cosW * cosO * cosI) * yp
    const z = (sinW * sinI) * xp +
              (cosW * sinI) * yp

    points.push([x, y, z]) // raw ecliptic coords, same as getPlanetPosition
  }
  return points
}

// Get all planet names
export function getPlanetNames() {
  return Object.keys(ELEMENTS)
}
