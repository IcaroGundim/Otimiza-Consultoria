// Shaders do fundo de ondas, portados de site_otimiza_github/components/gl
// (simulationMaterial, pointMaterial, vignetteShader) para WebGL2 puro.
//
// No original a simulação não tem estado: a posição de cada ponto é o ponto da
// grade mais um ruído periódico do tempo, escrita num FBO e lida de volta no
// vertex shader. Aqui a mesma conta roda direto no vertex shader (sem FBO e
// sem textura float, que falha em parte dos celulares). Brilho, revelação,
// cintilação e vinheta também saem por ponto no vertex shader: no original
// dependem só de varyings constantes no sprite, então o resultado é o mesmo
// e o fragment shader fica com o recorte do disco.
//
// Acréscimos desta versão: o cursor (calombo amortecido + ondas que se
// propagam e somem) e o teto de brilho sob o texto (contraste AA). O teto vai
// numa segunda passada, por pixel, sobre o brilho já somado: onde a onda dobra,
// vários pontos em foco se empilham no mesmo pixel e um teto por ponto não
// segura (medido: 238 de 255 sob o título).

export const MAX_RIPPLES = 8;
export const MAX_HOLES = 24;

const periodicNoise = /* glsl */ `
float periodicNoise(vec3 p, float time) {
  float noise = 0.0;
  noise += sin(p.x * 2.0 + time) * cos(p.z * 1.5 + time);
  noise += sin(p.x * 3.2 + time * 2.0) * cos(p.z * 2.1 + time) * 0.6;
  noise += sin(p.x * 1.7 + time) * cos(p.z * 2.8 + time * 3.0) * 0.4;
  noise += sin(p.x * p.z * 0.5 + time * 2.0) * 0.3;
  return noise * 0.3;
}`;

export const VERT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;

uniform int uSize;            // pontos por lado da grade
uniform float uScale;         // meia largura do plano (planeScale)
uniform mat4 uView;
uniform mat4 uProj;
uniform float uTime;
uniform float uNoiseScale;
uniform float uNoiseIntensity;
uniform float uTimeScale;
uniform float uLoopPeriod;
uniform float uFocus;
uniform float uBlur;
uniform float uPointSize;
uniform float uOpacity;
uniform float uRevealFactor;
uniform float uRevealProgress;
uniform vec2 uVignette;       // darkness, offset
uniform vec3 uPointer;        // x, z no plano; força do calombo (0..1)
uniform vec4 uRipples[${MAX_RIPPLES}]; // x, z, nascimento, amplitude

out float vAlpha;

${periodicNoise}

float sparkleNoise(vec3 seed, float time) {
  float hash = fract(sin(seed.x * 127.1 + seed.y * 311.7 + seed.z * 74.7) * 43758.5453);
  float sparkle = 0.0;
  sparkle += sin(time + hash * 6.28318) * 0.5;
  sparkle += sin(time * 1.7 + hash * 12.56636) * 0.3;
  sparkle += sin(time * 0.8 + hash * 18.84954) * 0.2;
  float hash2 = fract(sin(seed.x * 113.5 + seed.y * 271.9 + seed.z * 97.3) * 37849.3241);
  float sparkleMask = sin(hash2 * 6.28318) * 0.7 + sin(hash2 * 12.56636) * 0.3;
  if (sparkleMask < 0.3) sparkle *= 0.05;
  float n = (sparkle + 1.0) * 0.5;
  return 0.7 + mix(n, pow(n, 4.0), n * n) * 1.3;
}

void main() {
  // Grade regular no plano y = 0 (getPlane do original).
  float side = float(uSize - 1);
  vec2 cell = vec2(float(gl_VertexID % uSize), float(gl_VertexID / uSize));
  vec3 orig = vec3((cell.x / side - 0.5) * 2.0 * uScale, 0.0, (cell.y / side - 0.5) * 2.0 * uScale);

  // Simulação (simulationMaterial): ruído periódico, laço de uLoopPeriod s.
  float ct = uTime * uTimeScale * (6.28318530718 / uLoopPeriod);
  vec3 ni = orig * uNoiseScale;
  vec3 pos = orig + vec3(
    periodicNoise(ni, ct),
    periodicNoise(ni + vec3(50.0, 0.0, 0.0), ct + 2.094),
    periodicNoise(ni + vec3(0.0, 50.0, 0.0), ct + 4.188)
  ) * uNoiseIntensity;

  // Cursor: calombo que sobe na direção da câmera (sai de foco, ganha
  // profundidade) e ondas em anel que se propagam e se dissipam.
  vec2 dm = orig.xz - uPointer.xy;
  float bump = uPointer.z * exp(-dot(dm, dm) * 1.6);
  float ripple = 0.0;
  for (int k = 0; k < ${MAX_RIPPLES}; k++) {
    vec4 r = uRipples[k];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 1.6) continue;
    float front = age * 1.5;
    float d = distance(orig.xz, r.xy) - front;
    float life = smoothstep(0.0, 0.18, age) * (1.0 - smoothstep(0.7, 1.6, age));
    ripple += r.w * cos(d * 7.0) * exp(-d * d * 5.0) * life / (1.0 + front * 1.2);
  }
  pos.y += bump * 0.24 + ripple * 0.11;
  pos.xz -= dm * bump * 0.12;

  vec4 mv = uView * vec4(pos, 1.0);
  gl_Position = uProj * mv;
  float dist = abs(uFocus - -mv.z);
  gl_PointSize = max(dist * uBlur * uPointSize, 3.0);

  // Revelação a partir do centro, com borda orgânica.
  float thr = uRevealFactor + periodicNoise(orig * 4.0, 0.0) * 0.3;
  float reveal = 1.0 - smoothstep(thr - 0.2, thr + 0.1, length(pos.xz));

  float alpha = (1.04 - clamp(dist, 0.0, 1.0))
    * clamp(smoothstep(-0.5, 0.25, pos.y), 0.0, 1.0)
    * uOpacity * reveal * uRevealProgress * sparkleNoise(orig, uTime);

  // Vinheta (vignetteShader), pelo centro do ponto na tela.
  vec2 ndc = gl_Position.xy / gl_Position.w;
  vAlpha = alpha * (1.0 - smoothstep(uVignette.y, uVignette.y + uVignette.x, dot(ndc, ndc)));

  // Ponto invisível ou atrás da câmera: fora do volume, não rasteriza.
  if (vAlpha < 0.002 || gl_Position.w <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const FRAG = /* glsl */ `#version 300 es
precision mediump float;
uniform vec3 uColor;
in float vAlpha;
out vec4 outColor;
void main() {
  vec2 c = 2.0 * gl_PointCoord - 1.0;
  if (dot(c, c) > 0.25) discard; // disco de raio 0,5 (sdCircle do original)
  outColor = vec4(uColor, vAlpha);
}`;

// Passada 2: compõe a textura dos pontos na tela, com o teto por pixel.
// Triângulo de tela cheia pelo gl_VertexID, sem atributos.
export const COMP_VERT = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const COMP_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uPoints;   // rgb e alfa pré-multiplicados
uniform vec2 uViewport;      // em px CSS
uniform float uDpr;
uniform vec4 uHoles[${MAX_HOLES}]; // esquerda, topo, direita, base (px CSS)
uniform float uHoleCap[${MAX_HOLES}];
uniform int uHoleCount;
out vec4 outColor;
void main() {
  vec4 c = texelFetch(uPoints, ivec2(gl_FragCoord.xy), 0);
  vec2 px = vec2(gl_FragCoord.x, uViewport.y * uDpr - gl_FragCoord.y) / uDpr;
  // Teto pleno dentro do bloco de texto, sobe suave até 1 em 64 px: sem borda dura.
  float cap = 1.0;
  for (int k = 0; k < ${MAX_HOLES}; k++) {
    if (k >= uHoleCount) break;
    vec4 h = uHoles[k];
    vec2 q = max(h.xy - px, px - h.zw);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    cap = min(cap, mix(uHoleCap[k], 1.0, smoothstep(0.0, 64.0, d)));
  }
  outColor = c * min(1.0, cap / max(c.a, 1e-4));
}`;
