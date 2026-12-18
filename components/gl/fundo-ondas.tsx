"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { COMP_FRAG, COMP_VERT, FRAG, MAX_HOLES, MAX_RIPPLES, VERT } from "./shaders";

/**
 * Fundo de ondas de partículas, o mesmo do site original (Limpa), num único
 * canvas WebGL2 fixo atrás da página inteira.
 *
 * As seções em tinta (`section|footer[data-theme="ink"]`) ficam transparentes
 * (globals.css) e mostram o canvas; as de papel continuam opacas por cima.
 * Um contexto e um laço só: o laço roda enquanto alguma seção em tinta está na
 * tela e a aba está visível; fora disso para e o canvas some. Movimento
 * reduzido: quadro parado (t = 10 s), redesenhado só na rolagem e no resize,
 * porque o teto sob o texto acompanha o texto.
 *
 * Sem three/R3F de propósito: a cena é um draw de pontos (a simulação do
 * original não precisa de FBO, ver shaders.ts) mais uma composição de tela
 * cheia com o teto sob o texto, como o passe de vinheta do original.
 * Parâmetros = PARAMS do original.
 */

const P = {
  speed: 1.0,
  noiseScale: 0.6,
  noiseIntensity: 0.52,
  timeScale: 1,
  loopPeriod: 24,
  focus: 3.8,
  aperture: 1.79,
  pointSize: 10.0,
  opacity: 0.8,
  planeScale: 10.0,
  vignetteDarkness: 1.5,
  vignetteOffset: 0.4,
  revealSeconds: 3.5,
};
const EYE = [1.2629783123314589, 2.664606471394044, -1.8178993743288914];
const FOV = (50 * Math.PI) / 180;
const DPR_MAX = 1.5;
const PAPER = [245 / 255, 241 / 255, 232 / 255];

// Teto de brilho (alfa do ponto) sob o texto. Os blocos marcados com
// `data-halftone-hole="<teto>"` (nome herdado da rodada 3) trazem o próprio;
// sem valor = 0,07 (texto pequeno em muted). Títulos grandes: 0,42 (3:1 com
// folga; 0,5 deu 3,03:1 medido no pior pixel, por causa da borda dos glifos).
const HOLE_DEFAULT = 0.07;
const HOLE_TITLE = 0.42;
const HOLE_HEADER = 0.15; // links de 14 px: 0,3 deu 3,6:1 medido
const INK = ':is(section, footer)[data-theme="ink"]';

// ── Câmera (a padrão do R3F: perspectiva olhando para a origem) ────────────
const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: number[]) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const F = norm(sub([0, 0, 0], EYE)); // frente
const S = norm(cross(F, [0, 1, 0])); // direita
const U = cross(S, F); // cima
const VIEW = new Float32Array([
  S[0], U[0], -F[0], 0,
  S[1], U[1], -F[1], 0,
  S[2], U[2], -F[2], 0,
  -dot(S, EYE), -dot(U, EYE), dot(F, EYE), 1,
]);
const projection = (aspect: number, near = 0.01, far = 300) => {
  const f = 1 / Math.tan(FOV / 2);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) / (near - far), -1,
    0, 0, (2 * far * near) / (near - far), 0,
  ]);
};
/** Ponto do plano y = 0 sob o cursor (raio da câmera), ou null acima do horizonte. */
const onPlane = (nx: number, ny: number, aspect: number) => {
  const t = Math.tan(FOV / 2);
  const d = [0, 1, 2].map((i) => F[i] + S[i] * nx * t * aspect + U[i] * ny * t);
  if (d[1] >= -1e-3) return null;
  const k = -EYE[1] / d[1];
  return { x: EYE[0] + d[0] * k, z: EYE[2] + d[2] * k };
};

type Uniforms = Record<string, WebGLUniformLocation | null>;

function compile(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
  const loc: Uniforms = {};
  const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(prog, i)!.name.replace(/\[0\]$/, "");
    loc[name] = gl.getUniformLocation(prog, name);
  }
  return { prog, loc };
}

export function FundoOndas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Quantas seções em tinta estão na tela agora (o efeito da rota atualiza).
  const visibleRef = useRef(new Set<Element>());
  const wakeRef = useRef<() => void>(() => {});
  const pathname = usePathname();

  // Observa as seções em tinta da rota atual.
  useEffect(() => {
    const visible = visibleRef.current;
    visible.clear();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      wakeRef.current();
    });
    document.querySelectorAll(INK).forEach((el) => io.observe(el));
    wakeRef.current();
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
      alpha: true,
      antialias: false, // o original também desenha sem MSAA
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
    });
    if (!canvas || !gl) return; // sem WebGL2 fica a tinta lisa do body

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Celular: 256² = 65 mil pontos em vez de 262 mil (igual à Limpa).
    const size = window.matchMedia("(max-width: 767px)").matches ? 256 : 512;

    // Passada 1 (pontos) desenha numa textura RGBA8; a 2 compõe com o teto.
    let pts = { prog: null as WebGLProgram | null, loc: {} as Uniforms };
    let comp = { prog: null as WebGLProgram | null, loc: {} as Uniforms };
    let tex: WebGLTexture | null = null;
    let fbo: WebGLFramebuffer | null = null;
    const setup = () => {
      comp = compile(gl, COMP_VERT, COMP_FRAG);
      gl.useProgram(comp.prog);
      gl.uniform1i(comp.loc.uPoints, 0);
      pts = compile(gl, VERT, FRAG);
      gl.useProgram(pts.prog);
      const loc = pts.loc;
      gl.uniform1i(loc.uSize, size);
      gl.uniform1f(loc.uScale, P.planeScale);
      gl.uniformMatrix4fv(loc.uView, false, VIEW);
      gl.uniform1f(loc.uNoiseScale, P.noiseScale);
      gl.uniform1f(loc.uNoiseIntensity, P.noiseIntensity);
      gl.uniform1f(loc.uTimeScale, P.timeScale * P.speed);
      gl.uniform1f(loc.uLoopPeriod, P.loopPeriod);
      gl.uniform1f(loc.uFocus, P.focus);
      gl.uniform1f(loc.uBlur, P.aperture);
      gl.uniform1f(loc.uPointSize, P.pointSize);
      gl.uniform1f(loc.uOpacity, P.opacity);
      gl.uniform2f(loc.uVignette, P.vignetteDarkness, P.vignetteOffset);
      gl.uniform3fv(loc.uColor, PAPER);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      fbo = gl.createFramebuffer();
    };

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(DPR_MAX, Math.max(1, window.devicePixelRatio || 1));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(pts.prog);
      gl.uniformMatrix4fv(pts.loc.uProj, false, projection(w / Math.max(1, h)));
      gl.useProgram(comp.prog);
      gl.uniform2f(comp.loc.uViewport, w, h);
      gl.uniform1f(comp.loc.uDpr, dpr);
    };

    // ── Cursor: alvo no plano, seguidor amortecido, ondas em anel ───────────
    const ptr = { x: 0, z: 0, sx: 0, sz: 0, force: 0, has: false, touch: false };
    const ripples = new Float32Array(MAX_RIPPLES * 4);
    let nextRipple = 0;
    let lastSpawn = { t: -9, x: 1e3, z: 1e3 };
    const onPointer = (e: PointerEvent) => {
      if (motion.matches || !w) return;
      const hit = onPlane((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2, w / h);
      if (!hit) return;
      if (!ptr.has) Object.assign(ptr, { sx: hit.x, sz: hit.z, has: true });
      ptr.x = hit.x;
      ptr.z = hit.z;
      ptr.touch = e.pointerType === "touch";
    };

    let time = 0; // relógio da cena: só anda enquanto desenha
    let last = 0;
    let raf = 0;

    const holes = new Float32Array(MAX_HOLES * 4);
    const caps = new Float32Array(MAX_HOLES);
    const collectHoles = () => {
      let n = 0;
      const add = (el: Element, cap: number) => {
        if (n >= MAX_HOLES) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -64 || r.top > h + 64 || r.width === 0) return;
        holes.set([r.left, r.top, r.right, r.bottom], n * 4);
        caps[n++] = cap;
      };
      const bar = document.querySelector("[data-header-bar]");
      if (bar) add(bar, HOLE_HEADER);
      document.querySelectorAll<HTMLElement>(`${INK} [data-halftone-hole]`).forEach((el) =>
        add(el, Number(el.dataset.halftoneHole) || HOLE_DEFAULT)
      );
      document.querySelectorAll(`${INK} :is(h1, h2, h3)`).forEach((el) => add(el, HOLE_TITLE));
      gl.uniform4fv(comp.loc.uHoles, holes);
      gl.uniform1fv(comp.loc.uHoleCap, caps);
      gl.uniform1i(comp.loc.uHoleCount, n);
    };

    const draw = (dt: number) => {
      const still = motion.matches;
      time = still ? 10 : time + dt;

      // Seguidor amortecido; a força nasce da velocidade e decai devagar.
      const px = ptr.sx;
      const pz = ptr.sz;
      ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 7));
      ptr.sz += (ptr.z - ptr.sz) * (1 - Math.exp(-dt * 7));
      const speed = dt > 0 ? Math.hypot(ptr.sx - px, ptr.sz - pz) / dt : 0;
      const gain = ptr.touch ? 0.45 : 1; // toque: leve
      const target = still ? 0 : Math.min(1, speed * 0.5) * gain;
      ptr.force += (target - ptr.force) * (1 - Math.exp(-dt * (target > ptr.force ? 5 : 1.6)));
      if (
        !still &&
        speed > 0.4 &&
        time - lastSpawn.t > 0.2 &&
        Math.hypot(ptr.sx - lastSpawn.x, ptr.sz - lastSpawn.z) > 0.3
      ) {
        ripples.set([ptr.sx, ptr.sz, time, Math.min(1, speed * 0.35) * gain], nextRipple * 4);
        nextRipple = (nextRipple + 1) % MAX_RIPPLES;
        lastSpawn = { t: time, x: ptr.sx, z: ptr.sz };
      }

      const reveal = still ? 1 : Math.min(time / P.revealSeconds, 1);
      const eased = 1 - Math.pow(1 - reveal, 3);
      const loc = pts.loc;
      gl.useProgram(pts.prog);
      gl.uniform1f(loc.uTime, time);
      gl.uniform1f(loc.uRevealFactor, eased * 4);
      gl.uniform1f(loc.uRevealProgress, eased);
      gl.uniform3f(loc.uPointer, ptr.sx, ptr.sz, ptr.force);
      gl.uniform4fv(loc.uRipples, ripples);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.enable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, size * size);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.useProgram(comp.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      collectHoles();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const running = () => visibleRef.current.size > 0 && !document.hidden;
    const tick = (now: number) => {
      raf = 0;
      if (!running() || motion.matches) return;
      draw(Math.min(0.1, last ? (now - last) / 1000 : 0));
      last = now;
      raf = requestAnimationFrame(tick);
    };
    // Liga, desliga ou redesenha conforme visibilidade, aba e preferência.
    const wake = () => {
      const on = running();
      canvas.style.visibility = on ? "visible" : "hidden";
      if (!on || gl.isContextLost()) return;
      if (motion.matches) draw(0);
      else if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    let pending = 0;
    const onScroll = () => {
      if (!motion.matches || pending || !running()) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        draw(0);
      });
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onRestored = () => {
      try { setup(); } catch { return; } // shader falhou: fica a tinta lisa
      resize();
      wake();
    };

    try {
      setup();
    } catch {
      return; // shader não compilou nesta GPU: fica a tinta lisa do body
    }
    resize();
    wakeRef.current = wake;
    const ro = new ResizeObserver(() => {
      resize();
      if (motion.matches) wake();
    });
    ro.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("visibilitychange", wake);
    motion.addEventListener("change", wake);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    wake();

    return () => {
      wakeRef.current = () => {};
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", wake);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-fundo-ondas
      className="pointer-events-none fixed inset-x-0 top-0 z-0 block h-lvh w-full"
      style={{ visibility: "hidden" }}
    />
  );
}
