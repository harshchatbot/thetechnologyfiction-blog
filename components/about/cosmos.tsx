"use client";

import { useEffect, useRef } from "react";

/**
 * Page-wide "close to the sun" backdrop for the profile page, drawn by one
 * WebGL fragment shader: a boiling solar surface seen from very close, corona,
 * prominences and periodic flare bursts, three lit planets, nebula gas and
 * twinkling stars. Scrolling pulls the camera away from the sun and past the
 * planets. Renders at reduced resolution, pauses when the tab is hidden, and
 * draws a single still frame for prefers-reduced-motion. Falls back to the CSS
 * gradient behind it when WebGL is unavailable.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 R;      // resolution (px)
uniform float T;     // time (s)
uniform float S;     // scroll progress 0..1
uniform vec2 M;      // smoothed pointer -0.5..0.5

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n2(p);p=m*p;a*=.5;}return v;}
float fbm3(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*n2(p);p=m*p;a*=.5;}return v;}

vec3 stars(vec2 uv,float scale,float seed){
  vec2 g=uv*scale;vec2 id=floor(g);vec2 f=fract(g)-.5;
  float r=h21(id+seed);
  if(r<.9)return vec3(0.);
  vec2 o=vec2(h21(id+seed+3.1),h21(id+seed+7.7))-.5;
  float d=length(f-o*.7);
  float tw=.6+.4*sin(T*(1.5+r*3.)+r*40.);
  float s=smoothstep(.08,0.,d)*tw*(r-.9)*10.;
  vec3 c=mix(vec3(1.,.85,.7),vec3(.7,.85,1.),h21(id+seed+11.));
  return c*s;
}

// lit sphere planet; returns rgb premultiplied with alpha in .a
vec4 planet(vec2 uv,vec2 c,float r,vec3 base,vec3 band,float bands,vec2 sunP,float ring){
  vec2 d=(uv-c)/r;float l=dot(d,d);
  vec4 o=vec4(0.);
  // ring behind/in front (simple ellipse band)
  if(ring>0.){
    vec2 rd=d*mat2(.94,-.34,.34,.94);
    float e=length(vec2(rd.x,rd.y*3.4));
    float band2=smoothstep(1.3,1.45,e)*smoothstep(2.2,2.0,e);
    float stripes=.7+.3*sin(e*16.);
    if(band2>0.&&(l>1.||rd.y>0.)){o=vec4(vec3(.95,.8,.6)*stripes*.55*band2,band2*.8*ring);}
  }
  if(l>1.)return o;
  float z=sqrt(1.-l);vec3 n=vec3(d,z);
  vec3 L=normalize(vec3(sunP-c,.55));
  float dif=max(dot(n,L),0.);
  float v=fbm(vec2(d.x*2.,d.y*bands)+vec2(T*.02,0.));
  vec3 col=mix(base,band,smoothstep(.35,.7,v));
  float rim=pow(1.-z,3.)*max(dot(normalize(vec3(d,0.)),normalize(vec3(L.xy,0.))),0.);
  col=col*(.03+dif*1.15)+vec3(1.,.55,.25)*rim*.9;
  float edge=smoothstep(1.,.96,l);
  return vec4(col*edge,edge);
}

void main(){
  vec2 frag=gl_FragCoord.xy;
  vec2 uv=(frag-.5*R)/R.y;                // y up, height = 1
  float asp=R.x/R.y;
  float wide=step(1.,asp);
  vec2 par=M*vec2(.06,-.04);

  // --- camera path: start right next to the sun, drift away as you scroll
  float e=smoothstep(0.,1.,S);
  vec2 sunC=mix(vec2(asp*.5*mix(.25,.62,wide),mix(-1.08,-.95,wide)),vec2(asp*.5*mix(.35,.78,wide),.32),e)+par*.4;
  float sunR=mix(mix(.58,.78,wide),.07,pow(e,.7));

  // --- deep space + nebula gas
  vec3 col=vec3(.012,.01,.03);
  vec2 q=uv*1.4+vec2(S*.6,-S*.9)+par;
  float neb=fbm(q+fbm(q*1.7+T*.015));
  col+=vec3(.42,.12,.38)*pow(neb,3.)*.55;
  col+=vec3(.95,.35,.12)*pow(fbm(q*.8-3.1),4.)*.45;
  col+=stars(uv+par*.3+vec2(0.,S*.35),60.,1.);
  col+=stars(uv+par*.6+vec2(0.,S*.7),28.,7.)*1.3;

  // --- sun
  vec2 sp=uv-sunC;float dist=length(sp);float rn=dist/sunR;
  float ang=atan(sp.y,sp.x);
  // corona + streamers
  float streams=fbm3(vec2(ang*3.,rn*1.5-T*.05))*.9+.4;
  float corona=exp(-(rn-1.)*3.2)*streams;
  float out_=smoothstep(.97,1.02,rn);
  col+=vec3(1.,.42,.12)*corona*.55*out_;
  col+=vec3(1.,.62,.3)*exp(-max(rn-1.,0.)*14.)*out_*.9;
  // prominences / flare loops lifting off the limb
  if(rn>.98&&rn<1.6){
    float hgt=rn-1.;
    vec2 pq=vec2(ang*7.5,hgt*6.-T*.35);
    float f=fbm(pq+fbm(pq*1.6+T*.1)*1.6);
    float loops=smoothstep(.58,.82,f)*smoothstep(.55,0.,hgt);
    col+=mix(vec3(1.,.3,.06),vec3(1.,.75,.35),loops)*loops*1.6;
  }
  // gas explosion: a coronal burst every ~7s at a wandering angle
  float cyc=T/7.;float k=fract(cyc);float idx=floor(cyc);
  float ba=(h21(vec2(idx,2.))-.5)*2.6+1.57;
  float bd=abs(mod(ang-ba+3.14159,6.28318)-3.14159);
  float shell=exp(-pow((rn-1.-k*1.1)*7.,2.))*smoothstep(.75,0.,bd)*(1.-k)*out_;
  float bf=fbm(vec2(ang*10.,rn*5.-T));
  col+=vec3(1.,.5,.18)*shell*bf*2.4;
  // surface: boiling granulation with limb darkening
  if(rn<1.){
    float z=sqrt(max(1.-rn*rn,0.));
    vec2 su=sp/sunR/(.55+z)*2.;
    float g=fbm(su*3.+vec2(T*.05,-T*.03)+fbm(su*2.-T*.04)*1.8);
    float gran=fbm3(su*8.+T*.12);
    float heat=g*.75+gran*.35;
    vec3 surf=mix(vec3(.55,.08,0.),vec3(1.,.42,.05),smoothstep(.25,.6,heat));
    surf=mix(surf,vec3(1.,.86,.45),smoothstep(.6,.85,heat));
    float spots=smoothstep(.72,.78,fbm(su*1.3+11.))*.7;
    surf*=1.-spots;
    surf*=.5+.7*pow(z,.45);
    col=mix(col,surf*1.25,smoothstep(1.,.97,rn));
  }

  // --- planets (parallax past the camera as you scroll)
  vec4 p1=planet(uv,vec2(asp*mix(.38,.45,wide),mix(.42,.4,wide))+vec2(0.,S*.9)+par*1.2,mix(.03,.035,wide),vec3(.55,.28,.18),vec3(.85,.5,.3),3.,sunC,0.);
  col=mix(col,p1.rgb,p1.a);
  vec4 p2=planet(uv,vec2(asp*mix(.3,.06,wide),mix(.05,.33,wide))+vec2(0.,S*1.4)+par*1.8,mix(.06,.07,wide),vec3(.12,.2,.45),vec3(.45,.65,.9),9.,sunC,1.);
  col=col*(1.-p2.a)+p2.rgb;
  vec4 p3=planet(uv,vec2(asp*mix(.4,.03,wide),mix(.12,-.3,wide))+vec2(0.,S*.6)+par*.7,.02,vec3(.75,.7,.65),vec3(.4,.38,.4),2.,sunC,0.);
  col=mix(col,p3.rgb,p3.a);

  // heat haze glow near the sun, film tone, vignette
  col+=vec3(1.,.38,.1)*exp(-dist*2.2/max(sunR,.2))*.18;
  col=1.-exp(-col*1.25);
  float vig=smoothstep(1.25,.35,length(uv*vec2(.8,1.)));
  col*=.55+.45*vig;
  gl_FragColor=vec4(col,1.);
}`;

export function Cosmos() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn("cosmos shader", gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "R");
    const uT = gl.getUniformLocation(prog, "T");
    const uS = gl.getUniformLocation(prog, "S");
    const uM = gl.getUniformLocation(prog, "M");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 700;
    const scale = small ? 0.55 : 0.66;
    const size = () => {
      canvas.width = Math.round(window.innerWidth * scale);
      canvas.height = Math.round(window.innerHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uR, canvas.width, canvas.height);
    };
    size();
    canvas.classList.add("is-on");

    let raf = 0, s = 0, mx = 0, my = 0, tx = 0, ty = 0, last = 0;
    const t0 = performance.now();
    const scrollP = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, window.scrollY / max) : 0;
    };
    const draw = (now: number) => {
      // ~40 fps cap keeps it light on laptops
      if (now - last < 24) { raf = requestAnimationFrame(draw); return; }
      last = now;
      s += (scrollP() - s) * 0.08;
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.uniform1f(uS, s);
      gl.uniform2f(uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    const still = () => {
      s = scrollP();
      gl.uniform1f(uT, 12);
      gl.uniform1f(uS, s);
      gl.uniform2f(uM, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const onMove = (e: PointerEvent) => { tx = e.clientX / window.innerWidth - 0.5; ty = e.clientY / window.innerHeight - 0.5; };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) raf = requestAnimationFrame(draw); };
    const onResize = () => { size(); if (reduce) still(); };
    const onScroll = () => { if (reduce) still(); };

    if (reduce) still(); else raf = requestAnimationFrame(draw);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    if (window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="nx-cosmos" aria-hidden="true" />;
}
