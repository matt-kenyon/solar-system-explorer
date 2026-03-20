import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getSunRadius } from '../utils/scales'

// Animated sun surface shader — simplex-based turbulence for roiling plasma look
const sunVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const sunFragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  // Simplex-ish noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289((x * 34.0 + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  float turbulence(vec3 p) {
    float t = 0.0;
    t += 0.5 * abs(snoise(p));
    t += 0.25 * abs(snoise(p * 2.0));
    t += 0.125 * abs(snoise(p * 4.0));
    t += 0.0625 * abs(snoise(p * 8.0));
    return t;
  }

  void main() {
    float t = uTime * 0.15;

    // Sample turbulence at surface position
    vec3 samplePos = vPosition * 1.5 + vec3(t, t * 0.7, t * 0.3);
    float turb = turbulence(samplePos);

    // Color ramp: bright yellow core → orange → deep red at "cool" spots
    vec3 hot = vec3(1.0, 0.95, 0.7);     // bright white-yellow
    vec3 mid = vec3(1.0, 0.6, 0.1);      // orange
    vec3 cool = vec3(0.8, 0.2, 0.0);     // deep red-orange

    float blend = turb * 1.2;
    vec3 color = mix(hot, mid, smoothstep(0.2, 0.5, blend));
    color = mix(color, cool, smoothstep(0.5, 0.9, blend));

    // Bright spots (granulation)
    float bright = snoise(vPosition * 4.0 + vec3(t * 0.5));
    color += vec3(0.15, 0.12, 0.05) * smoothstep(0.3, 0.8, bright);

    // Limb darkening
    float rim = dot(vNormal, vec3(0.0, 0.0, 1.0));
    float limb = pow(max(rim, 0.0), 0.4);
    color *= mix(0.5, 1.0, limb);

    // Emissive boost for bloom
    gl_FragColor = vec4(color * 1.8, 1.0);
  }
`

// Corona ray shader — radial gradient with animated wisps
const coronaVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const coronaFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center);
    float angle = atan(center.y, center.x);

    // Radial falloff
    float glow = 1.0 - smoothstep(0.0, 0.5, dist);
    glow = pow(glow, 3.0);

    // Animated corona rays
    float rays = 0.0;
    for (float i = 0.0; i < 3.0; i++) {
      float speed = 0.1 + i * 0.05;
      float freq = 8.0 + i * 4.0;
      rays += sin(angle * freq + uTime * speed) * 0.5 + 0.5;
    }
    rays /= 3.0;
    rays = pow(rays, 2.0);

    // Combine
    float alpha = glow * mix(0.6, 1.0, rays) * uOpacity;

    // Punch out the center (the sphere covers it)
    alpha *= smoothstep(0.08, 0.2, dist);

    gl_FragColor = vec4(uColor, alpha);
  }
`

export default function Sun() {
  const meshRef = useRef()
  const coronaRef1 = useRef()
  const coronaRef2 = useRef()
  const radius = getSunRadius()

  const sunMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: sunVertexShader,
      fragmentShader: sunFragmentShader,
      uniforms: {
        uTime: { value: 0 },
      },
      toneMapped: false,
    })
  }, [])

  const coronaMaterial1 = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: coronaVertexShader,
      fragmentShader: coronaFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#ffaa33') },
        uOpacity: { value: 0.35 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  }, [])

  const coronaMaterial2 = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: coronaVertexShader,
      fragmentShader: coronaFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#ff6600') },
        uOpacity: { value: 0.15 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    // Update shader time
    sunMaterial.uniforms.uTime.value = t
    coronaMaterial1.uniforms.uTime.value = t
    coronaMaterial2.uniforms.uTime.value = t

    // Subtle pulse
    if (meshRef.current) {
      const pulse = 1 + Math.sin(t * 0.5) * 0.015
      meshRef.current.scale.setScalar(pulse)
    }

    // Corona billboarding — face camera
    if (coronaRef1.current) {
      coronaRef1.current.quaternion.copy(state.camera.quaternion)
    }
    if (coronaRef2.current) {
      coronaRef2.current.quaternion.copy(state.camera.quaternion)
      coronaRef2.current.rotateZ(t * 0.02)
    }
  })

  return (
    <group>
      <pointLight intensity={3} distance={200} decay={0.5} color="#fff5e0" />

      {/* Core sun sphere with animated shader */}
      <mesh ref={meshRef} material={sunMaterial}>
        <sphereGeometry args={[radius, 64, 64]} />
      </mesh>

      {/* Inner glow shell */}
      <mesh>
        <sphereGeometry args={[radius * 1.08, 32, 32]} />
        <meshBasicMaterial
          color="#ffcc44"
          transparent
          opacity={0.2}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      {/* Corona plane 1 — camera-facing billboard */}
      <mesh ref={coronaRef1} material={coronaMaterial1}>
        <planeGeometry args={[radius * 6, radius * 6]} />
      </mesh>

      {/* Corona plane 2 — slightly rotated, different color */}
      <mesh ref={coronaRef2} material={coronaMaterial2}>
        <planeGeometry args={[radius * 8, radius * 8]} />
      </mesh>
    </group>
  )
}
