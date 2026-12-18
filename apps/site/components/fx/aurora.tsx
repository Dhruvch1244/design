"use client";

import { useEffect, useRef } from "react";
import {
  isCoarsePointer,
  cssColor,
  isLightTheme,
  onLookChange,
  prefersReducedMotion,
} from "./env";

/**
 * The page backdrop: a raw-WebGL aurora (domain-warped fbm clouds and thin
 * filaments) in the current accent, violet and magenta, drawn over --void.
 * It replaces the static .mesh-gradient wash, which stays in the DOM as the
 * fallback when WebGL is unavailable (the canvas then never paints).
 *
 * - Colours are read from the CSS tokens, so the accent picker, the light
 *   theme and every Remix voice recolour it live (onLookChange).
 * - Scroll slides the clouds and shifts the palette weighting, so each
 *   section of a long page sits on a slightly different sky.
 * - Cost is capped, because this runs behind every page: it renders at a
 *   fixed fraction of CSS pixels whatever the device pixel ratio (a 3x
 *   phone at "half resolution" was still 1.3M fbm pixels a frame), at 20fps
 *   on desktop and 15fps on touch devices (the clouds move a few pixels a
 *   second, so the lower rate is invisible; every frame also makes the
 *   compositor re-blur each glass panel above it), with 4 fbm octaves, and only
 *   while the tab is visible. Measured on the home page at 4x CPU throttle,
 *   phone viewport: 13fps before, see the PR for after. Reduced motion
 *   renders one still frame.
 * - Shader colours are sRGB display values written straight to the canvas;
 *   no colour management layer exists to wash them out.
 */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform float uScroll;uniform vec2 uMouse;
uniform vec3 uVoid;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform float uLight;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;vec2 p=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);
  float t=uTime*.03;
  p+=uMouse*.04;
  p.y+=uScroll*.35;
  vec2 q=vec2(fbm(p*1.3+t),fbm(p*1.3-t+5.2));
  vec2 r=vec2(fbm(p*1.6+2.*q+vec2(1.7,9.2)+t*1.4),fbm(p*1.6+2.*q+vec2(8.3,2.8)-t));
  float f=fbm(p*1.4+2.4*r);
  float fil=pow(1.-abs(fbm(p*2.6+r*1.5+t)*2.-1.),7.);
  float s=sin(uScroll*2.1)*.5+.5;
  vec3 col=mix(uA,uB,clamp(q.x*1.4-.2+s*.3,0.,1.));
  col=mix(col,uC,clamp(r.y*1.3-.45+(1.-s)*.25,0.,1.));
  float a1=smoothstep(.35,.95,f);
  float a2=smoothstep(.55,1.,length(q));
  float glow=a1*.55+a2*.25+fil*.35;
  float vig=smoothstep(1.25,.2,length((uv-.5)*vec2(1.2,1.)));
  glow*=mix(.55,1.,vig);
  vec3 c;
  if(uLight>.5){
    c=mix(uVoid,mix(col,vec3(1.),.35),clamp(glow*.55,0.,.6));
  }else{
    c=uVoid+col*glow*.62;
    c+=col*fil*.12;
  }
  gl_FragColor=vec4(c,1.);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

export function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    } catch {
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("uRes"),
      uTime = u("uTime"),
      uScroll = u("uScroll"),
      uMouse = u("uMouse");
    const uVoid = u("uVoid"),
      uA = u("uA"),
      uB = u("uB"),
      uC = u("uC"),
      uLight = u("uLight");

    const norm = (c: [number, number, number]) =>
      c.map((v) => v / 255) as [number, number, number];
    function readColors() {
      gl!.uniform3fv(uVoid, norm(cssColor("--void", [7, 8, 12])));
      gl!.uniform3fv(uA, norm(cssColor("--glow-accent-color", [40, 224, 236])));
      gl!.uniform3fv(uB, norm(cssColor("--glow-violet", [154, 107, 255])));
      gl!.uniform3fv(uC, norm(cssColor("--glow-magenta", [255, 46, 126])));
      gl!.uniform1f(uLight, isLightTheme() ? 1 : 0);
    }
    readColors();

    const coarse = isCoarsePointer();
    function resize() {
      const scale = coarse ? 0.3 : 0.4;
      canvas!.width = Math.max(1, Math.round(window.innerWidth * scale));
      canvas!.height = Math.max(1, Math.round(window.innerHeight * scale));
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      gl!.uniform2f(uRes, canvas!.width, canvas!.height);
    }
    resize();

    const still = prefersReducedMotion();
    const frameMs = 1000 / (coarse ? 15 : 20);
    let lastDraw = 0;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scroll = 0;
    const start = performance.now();
    let raf = 0;

    function draw(now: number) {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      const target = window.scrollY / Math.max(1, window.innerHeight);
      scroll += (target - scroll) * 0.08;
      gl!.uniform1f(uTime, still ? 40 : (now - start) / 1000 + 40);
      gl!.uniform1f(uScroll, still ? target : scroll);
      gl!.uniform2f(uMouse, mouse.x, mouse.y);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (!canvas!.dataset.ready) {
        canvas!.dataset.ready = "1";
        // The canvas is opaque, so the CSS mesh fallback under it would
        // only cost paint time from here on.
        document.documentElement.dataset.aurora = "1";
      }
    }
    // A voice that draws its own backdrop sets --aurora: off (globals.css);
    // the canvas is display:none then, so stop rendering it altogether.
    const isOff = () =>
      getComputedStyle(document.documentElement).getPropertyValue("--aurora").trim() === "off";
    let off = isOff();
    function syncOff() {
      off = isOff();
      if (off) {
        cancelAnimationFrame(raf);
        delete document.documentElement.dataset.aurora;
        delete canvas!.dataset.ready;
      } else if (still || document.hidden) {
        draw(performance.now());
      } else {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      }
    }
    function loop(now: number) {
      if (now - lastDraw >= frameMs) {
        lastDraw = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    }
    function redraw() {
      if (off) return;
      if (still || document.hidden) draw(performance.now());
    }

    const stopLook = onLookChange(() => {
      readColors();
      const wasOff = off;
      if (isOff() !== wasOff) syncOff();
      else redraw();
    });
    function onMove(e: PointerEvent) {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    }
    function onResize() {
      resize();
      redraw();
    }
    function onScroll() {
      if (still && !off) draw(performance.now());
    }
    function onVisibility() {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still && !off) raf = requestAnimationFrame(loop);
    }
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!still)
      window.addEventListener("pointermove", onMove, { passive: true });

    if (off) {
      // Nothing to draw until a voice turns the aurora back on.
    } else if (still) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      stopLook();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="aurora-canvas" />;
}
