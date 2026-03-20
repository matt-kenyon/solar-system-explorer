uniform vec3 uColor;
uniform float uIntensity;
uniform float uOpacity;

varying vec3 vNormal;
varying vec3 vViewDirection;

void main() {
  float fresnel = pow(clamp(1.0 - dot(vNormal, vViewDirection), 0.0, 1.0), 3.0);
  vec3 atmosphere = uColor * fresnel * uIntensity;
  gl_FragColor = vec4(min(atmosphere, vec3(0.6)), fresnel * uOpacity);
}
