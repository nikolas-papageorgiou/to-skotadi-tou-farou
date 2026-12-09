/* Το Σκοτάδι του Φάρου — gl: the WebGL post-processing stage (Γ5α1 + Γ5α2; classic script, loaded right after js/render.js).
   The Canvas 2D renderer (RND) keeps drawing every frame into <canvas id="cv"> exactly as before — tests read its pixels.
   When WebGL works, a second canvas <canvas id="gl"> sits over #cv (under the SVG input layer #sv), and at the end of
   each RND frame (the same ~15 fps throttle under overlays and close-ups, because RND calls the hook) it:
     1. uploads #cv as a texture (on «low», a 800×500 copy of it: Γ5α1 note 2);
     2. bright pass (soft knee on the brightest channel, warm light favoured over the cold moon) at ½ res (high) or ¼ (low),
        and a plain box-filtered copy of the scene at the same size (the «source» for the rays and the stone's relief);
     3. separable gaussian blur, ping-pong FBOs; a second, 4× smaller level for the wide «light in fog» halo;
     4. Γ5α2 god-rays: screen-space light scattering at ⅙ (high) / 1/12 (low) — radial samples from each pixel toward the
        moon and the lamp's core (or the cave lantern), 24 / 10 samples, only the light's own neighbourhood emits, so
        clouds, the tower and figures between cut dark shafts through it; one blur pass;
     5. composite: screen-blended bloom + rays; the beam as light in sea mist (a fog cone along the beam with drifting fbm);
        a low mist that glows only where the beam / lantern / moon reach it; the lantern's warm grazing relief on the stone
        (height from the scene's luminance: lit faces turned to the flame brighten, faces turned away sink); the glitch
        (row tearing, chroma split) and a slow wave warp (judgement); then the film grade (slight chromatic aberration
        toward the edges ≤1.5 px at 800, hash grain, a gentle vignette, a faint teal in the deepest ink).
   Reduced motion: no drift, no jitter, no grain animation, no glitch/warp (everything static).
   Light data comes from RND every frame via GLX.light({beam,beamB,lantern,moon}) (0..1 of the 800×500 stage, y up — the
   texture is flipped). The glitch is driven by the story: GLX.cue(who,cue) from say()/ask() (short pulses for ΑΡΓΟΣ and its
   console cues) and #stage.judge (sustained warp while «Η συνείδησή σου» judges, stronger while it speaks).
   Γ5: GLX.step(now) is called by RND every drawn frame (with or without WebGL), so GLX.glitch()/warp/argos are live for the
   2D fallback in js/atmo.js too. ΑΡΓΟΣ speaking (#dlg[data-who=argos], set by show() in engine.js — Γ5α2 note 5) keeps a
   low sustained interference with seeded spikes; the shader adds wide block shifts, a one-frame jump, a stronger RGB split
   and scanlines; the judgement adds a breathing lens (slow zoom + barrel), a slow chromatic drift and a vignette that
   closes in with each breath. The beam's fog cone no longer darkens the 2D core below ~⅔ (Γ5α2 note 1).
   Fallback: no WebGL, ?gl=0, a shader that will not compile, any GL exception, or a lost context → #gl is hidden and the
   page is pure Canvas 2D, as before (console.warn at most). Exposes one global: GLX. */
const GLX=(()=>{
 const KEY='faros.fx',Q=['high','low','off'],NAME={high:'υψηλά',low:'χαμηλά',off:'όχι'};
 const stage=document.getElementById('stage'),cv=document.getElementById('cv');
 const RMQ=RMOT;   // ΣΤ2: the shared reduced-motion switch (js/a11y.js)
 let forced=false;try{forced=new URLSearchParams(location.search).get('gl')==='0'}catch(e){}
 const store={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
 let quality=Q.includes(store.get())?store.get():'high';
 let gl=null,isGL2=false,supported=false,canvas=null,P=null,buf=null,tex=null,F={},W=0,H=0,lost=false,broken=false,frames=0;
 let TW=0,TH=0,lowC=null;   // the uploaded texture's size (a smaller copy of #cv on «low»)
 // Γ5α2 light uniforms, written by RND each frame: beam (x,y, signed length /800, strength), beamB (half-width at the tip /500,
 // facing s -1..1, tower half-width /800 while the beam points away, core flare), lantern (x,y, strength·flicker, flame visible),
 // moon (x,y, glow, 0)
 const L={beam:[0,0,0,0],beamB:[0,0,0,0],lantern:[0,0,0,0],moon:[0,0,0,0]};
 const DBG={rays:true,cone:true,mist:true,relief:true,gov:true};   // test hooks (GLX.debug)
 // the glitch: pulse (ΑΡΓΟΣ, decays ~.35 s) and judge (eased, sustained while #stage.judge)
 const GX={pulse:0,judge:0,last:0,u:0,w:0,base:0};

 /* ---------- shaders (GLSL ES 1.00: runs on WebGL1 and WebGL2) ---------- */
 const HEAD='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
 const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
 const HASH='float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}';
 // 4-tap box (½ texel apart) → bright pass: soft knee on max(r,g,b) so the gold lamp and the ΑΡΓΟΣ red bloom,
 // damped (×uTh.z) for cold/neutral light so the moon stays a quiet halo
 const FS_BRIGHT=HEAD+`varying vec2 v;uniform sampler2D uT;uniform vec2 uPx;uniform vec3 uTh;
 void main(){vec3 c=(texture2D(uT,v+uPx*vec2(-.5,-.5)).rgb+texture2D(uT,v+uPx*vec2(.5,-.5)).rgb+texture2D(uT,v+uPx*vec2(-.5,.5)).rgb+texture2D(uT,v+uPx*vec2(.5,.5)).rgb)*.25;
  float br=max(c.r,max(c.g,c.b)),k=uTh.y,s=clamp(br-uTh.x+k,0.,2.*k);s=s*s/(4.*k+1e-4);
  float w=max(s,br-uTh.x)/max(br,1e-4),warm=clamp((c.r-c.b)*2.6,0.,1.);
  gl_FragColor=vec4(c*w*mix(uTh.z,1.,warm),1.);}`;
 const FS_DOWN=HEAD+`varying vec2 v;uniform sampler2D uT;uniform vec2 uPx;
 void main(){gl_FragColor=vec4((texture2D(uT,v+uPx*vec2(-1.,-1.)).rgb+texture2D(uT,v+uPx*vec2(1.,-1.)).rgb+texture2D(uT,v+uPx*vec2(-1.,1.)).rgb+texture2D(uT,v+uPx*vec2(1.,1.)).rgb)*.25,1.);}`;
 // 9-tap gaussian in 5 linear fetches
 const FS_BLUR=HEAD+`varying vec2 v;uniform sampler2D uT;uniform vec2 uD;
 void main(){vec4 c=texture2D(uT,v)*.2270270;
  c+=(texture2D(uT,v+uD*1.3846154)+texture2D(uT,v-uD*1.3846154))*.3162162;
  c+=(texture2D(uT,v+uD*3.2307692)+texture2D(uT,v-uD*3.2307692))*.0702703;
  gl_FragColor=c;}`;
 /* god-rays (screen-space light scattering): from this pixel, uN samples along the line to each light; a sample emits only
    if it is bright AND inside the light's own disc of influence (w), so what stands between (a cloud, the tower, a figure)
    cuts a dark shaft. Jittered start (static under reduced motion) hides the banding; the result is blurred once. */
 const FS_RAYS=HEAD+`varying vec2 v;uniform sampler2D uS;uniform vec4 uP0,uP1;uniform vec3 uC0,uC1;uniform float uN,uJit,uT0,uTime,uOct;
 const vec2 ASP=vec2(1.6,1.);
 ${HASH}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h12(i),h12(i+vec2(1.,0.)),f.x),mix(h12(i+vec2(0.,1.)),h12(i+vec2(1.,1.)),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){if(float(i)>=uOct)break;s+=a*vn(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s/(1.-2.*a);}

 vec3 ray(vec4 P,vec3 col,float th){
  vec2 d=P.xy-v;float len=length(d*ASP);vec2 st=d*(.94/uN);float j=h12(gl_FragCoord.xy+uJit);vec2 tc=v+st*j;float acc=0.;
  vec2 da=d*ASP;float an=atan(da.y,da.x)*7.+uT0;float i0=floor(an),f0=fract(an);f0=f0*f0*(3.-2.*f0);
  float streak=.45+1.1*mix(h12(vec2(i0,P.x*91.)),h12(vec2(i0+1.,P.x*91.)),f0)*mix(1.,h12(vec2(floor(an*3.1),3.)),.35);   // crepuscular streaks
  for(int i=0;i<32;i++){if(float(i)>=uN)break;
   vec3 s=texture2D(uS,tc).rgb;float l=max(s.r,max(s.g,s.b));
   acc+=smoothstep(th,th+.45,l)*(1.-smoothstep(P.w*.35,P.w,length((tc-P.xy)*ASP)));tc+=st;}
  return col*(acc/uN)*P.z*streak/(1.+len*len*7.);}
 void main(){vec3 c=vec3(0.);
  if(uP0.z>0.)c+=ray(uP0,uC0,.28);
  if(uP1.z>0.)c+=ray(uP1,uC1,.5);
  // the drifting mist field (stretched along the horizontal beam), computed here at low res; the composite reads it from alpha
  vec2 P=v*vec2(800.,500.),q=vec2(P.x*.0085-uTime*.045,P.y*.021+uTime*.012);
  float n=fbm(q+vec2(.13*fbm(q*1.7+vec2(uTime*.03,0.)),0.));
  gl_FragColor=vec4(c,n);}`;
 const FS_COMP=HEAD+`varying vec2 v;uniform sampler2D uT,uB1,uB2,uR,uS;
 uniform vec4 uK;      // bloom near, bloom wide, CA (px at 800 wide), grain amplitude
 uniform vec3 uG;      // vignette strength, grain seed, shadow tint
 uniform float uGlitch,uWarp,uTime;
 uniform vec4 uBeam,uBeamB,uLantern,uMoon;   // Γ5α2 light sources (see GLX.light)
 uniform vec4 uFx;     // rays gain, beam-mist gain, low-mist gain, lantern relief gain
 uniform vec2 uSPx;    // one texel of uS (the scene source at ½ / ¼)
 const vec2 LOG=vec2(800.,500.);
 const vec3 GOLD=vec3(1.,.83,.48),GOLDHI=vec3(1.,.9,.66),SILVER=vec3(.81,.89,.91);
 ${HASH}
  float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 void main(){vec2 uv=v,d=v-.5;
  // judgement (Γ5): the lens breathes (~5.2 s: a slow zoom with a little barrel that swells and lets go), a slow wave warp
  // (readable — a few px), the colour fringes drift round slowly, the vignette closes in with each breath
  float br=0.;
  if(uWarp>0.){br=.5+.5*sin(uTime*1.21);float rw=dot(d,d);
   uv=.5+d*(1.-.016*uWarp*br)+d*rw*.06*uWarp*(br-.35);
   uv.x+=sin(uv.y*13.+uTime*1.25)*.0045*uWarp+sin(uv.y*41.-uTime*2.1)*.0009*uWarp;uv.y+=sin(uv.x*8.-uTime*.8)*.0018*uWarp;}
  // ΑΡΓΟΣ (Γ5): row tearing, wide block shifts on strong pulses, a one-frame vertical jump, then RGB split + scanlines below
  float gs=0.;
  if(uGlitch>0.){float tk=floor(uG.y*.37),row=floor(uv.y*48.),n=h12(vec2(row,tk));
   if(n<uGlitch*.5){uv.x+=(h12(vec2(tk,row))-.5)*.06*uGlitch;gs=uGlitch;}
   float blk=floor(uv.y*9.);
   if(uGlitch>.35&&h12(vec2(blk*3.1,tk+5.))<(uGlitch-.35)*.55){uv.x+=(h12(vec2(blk,tk*1.7))-.5)*.14*uGlitch;gs=max(gs,uGlitch);}
   if(h12(vec2(tk,11.))<uGlitch*.22)uv.y+=(h12(vec2(tk,3.))-.5)*.024*uGlitch;}
  float r2=dot(d,d)*2.;vec2 off=(length(d)>1e-4?normalize(d):vec2(0.))*(uK.z/800.)*r2+vec2(gs*.009+uWarp*.0022,gs*.0015)+vec2(cos(uTime*.31),sin(uTime*.31))*.003*uWarp;
  vec3 c=texture2D(uT,uv).rgb;
  if(uK.z>0.||gs>0.||uWarp>0.){c.r=texture2D(uT,uv+off).r;c.b=texture2D(uT,uv-off).b;}
  vec2 P=uv*LOG;
  float l0=lum(c);
  // (a) the lantern's warm relief: a height field from the scene's luminance, lit from the flame (z ≈ 70 px above the wall)
  if(uLantern.z>0.&&uFx.w>0.){vec2 Lp=uLantern.xy*LOG;float dl=length(P-Lp);
   float at=uLantern.z/(1.+dl*dl/14000.)*(1.-smoothstep(180.,340.,dl))*smoothstep(30.,110.,dl);   // not on the figure holding it
   if(at>.004){
    float hx=lum(texture2D(uS,uv+vec2(uSPx.x*1.5,0.)).rgb)-lum(texture2D(uS,uv-vec2(uSPx.x*1.5,0.)).rgb);
    float hy=lum(texture2D(uS,uv+vec2(0.,uSPx.y*1.5)).rgb)-lum(texture2D(uS,uv-vec2(0.,uSPx.y*1.5)).rgb);
    vec3 N=normalize(vec3(-hx*7.,-hy*7.,1.)),Ld=normalize(vec3(Lp-P,70.));
    float dif=dot(N,Ld),rel=dif-Ld.z,alb=smoothstep(.012,.2,l0);
    c+=c*clamp(rel*1.5,-.55,.7)*at*uFx.w+GOLD*max(dif,0.)*(1.-Ld.z)*at*alb*.035*uFx.w;}}
  // drifting procedural mist (one fbm, shared by the beam and the low mist); static under reduced motion (uTime = 0)
  float mist=0.,cone=0.,coneW=0.;
  if(uFx.y>0.||uFx.z>0.){
   float n=texture2D(uR,uv).a;
   // (b) the beam's fog cone: light in sea mist along the beam (the 2D beam is the core; here it breathes with the mist)
   if(uBeam.w>0.){float Lx=uBeam.z*LOG.x;vec2 o=P-uBeam.xy*LOG;float al=Lx!=0.?o.x/Lx:-1.;
    if(al>0.&&abs(Lx)>6.){float hw=mix(5.,uBeamB.x*LOG.y,clamp(al,0.,1.));
     float tw=uBeamB.z>0.?smoothstep(uBeamB.z*LOG.x*.85,uBeamB.z*LOG.x*1.6,abs(o.x)):1.;   // pointing away: none of it over the tower
     float face=.34+.3*max(0.,uBeamB.y),tip=1.-smoothstep(.8,1.3,al);
     cone=(1.-smoothstep(.3,1.05,abs(o.y)/hw))*tip*tw*face*uBeam.w*(1.-.45*clamp(al,0.,1.));
     coneW=(1.-smoothstep(.2,1.,abs(o.y)/(hw*1.9+14.)))*tip*tw*uBeam.w*(.6+.4*max(0.,uBeamB.y));}}
   if(uFx.y>0.&&cone>0.){float k=min(1.,cone*2.4)*uFx.y,m=smoothstep(.28,.78,n);c=c*mix(1.,.66+.9*m,k)+GOLD*cone*m*m*.4*uFx.y;}   // Γ5α2 note 1: the thin mist never cuts the 2D core below ~⅔
   // (c) a low drifting mist that glows only where light reaches it
   if(uFx.z>0.){float sy=1.-uv.y,hm=smoothstep(.42,.78,sy)*(1.-.4*smoothstep(.9,1.,sy));mist=hm*smoothstep(.38,.82,n);
    vec3 ill=vec3(0.);
    if(uMoon.z>0.){float dm=length((P-uMoon.xy*LOG)/vec2(1.,.7));ill+=SILVER*uMoon.z*(.12+.88*exp(-dm/240.))*.12;}
    if(uLantern.z>0.){float dl2=length(P-uLantern.xy*LOG);ill+=GOLD*uLantern.z*.11/(1.+dl2*dl2/7000.);}
    if(uBeam.w>0.)ill+=GOLDHI*coneW*.42;
    c+=ill*mist*uFx.z;}}
  vec3 b=texture2D(uB1,uv).rgb*uK.x+texture2D(uB2,uv).rgb*uK.y+texture2D(uR,uv).rgb*uFx.x;
  c=1.-(1.-c)*(1.-clamp(b,0.,1.));   // screen: light in fog adds, never clips the core
  float l=lum(c);
  c=mix(c,c*vec3(.93,1.,1.04),uG.z*(1.-smoothstep(0.,.3,l)));   // the deepest ink leans to the sea's teal
  float vg=1.-smoothstep(.35,1.05,length(d*vec2(1.,.82))*1.35);c*=mix(1.,vg,min(1.,uG.x+uWarp*(.22+.36*br)));
  if(uGlitch>0.){c*=1.-.24*uGlitch*step(.5,fract(gl_FragCoord.y*.25));}   // scanlines (the RGB split above gives the machine's red-cyan fringes; no red wash)
  float gn=h12(gl_FragCoord.xy+vec2(uG.y*13.17,uG.y*7.31))-.5;
  c+=gn*uK.w*(.4+.6*sqrt(l));
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

 function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error('shader: '+gl.getShaderInfoLog(s));return s}
 function prog(fs,names){const p=gl.createProgram(),v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,fs);
  gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('link: '+gl.getProgramInfoLog(p));
  const u={};for(const n of names)u[n]=gl.getUniformLocation(p,n);return {p,u}}
 function mkTex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);return t}
 function fbo(w,h){const t=mkTex(w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('framebuffer incomplete');
  return {t,f,w,h}}
 function freeF(){for(const k in F){const o=F[k];if(o&&o.t){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}}F={}}

 /* ---------- setup / teardown ---------- */
 function setup(){
  canvas=document.createElement('canvas');canvas.id='gl';canvas.setAttribute('aria-hidden','true');
  canvas.width=cv.width;canvas.height=cv.height;
  const o={alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'default'};
  gl=canvas.getContext('webgl2',o);isGL2=!!gl;
  if(!gl)gl=canvas.getContext('webgl',o)||canvas.getContext('experimental-webgl',o);
  if(!gl){canvas=null;return false}
  supported=true;
  cv.insertAdjacentElement('afterend',canvas);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;P=null;F={};tex=null;buf=null;apply();console.warn('GLX: WebGL context lost — Canvas 2D until it is restored')});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;try{init()}catch(e){fail(e)}apply()});
  init();return true;
 }
 function init(){
  P={bright:prog(FS_BRIGHT,['uT','uPx','uTh']),down:prog(FS_DOWN,['uT','uPx']),blur:prog(FS_BLUR,['uT','uD']),
     rays:prog(FS_RAYS,['uS','uP0','uP1','uC0','uC1','uN','uJit','uT0','uTime','uOct']),
     comp:prog(FS_COMP,['uT','uB1','uB2','uR','uS','uK','uG','uGlitch','uWarp','uTime','uBeam','uBeamB','uLantern','uMoon','uFx','uSPx'])};
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  tex=mkTex(0,0);F={};W=H=0;
 }
 function fail(e){broken=true;console.warn('GLX: WebGL post-processing off, Canvas 2D fallback —',e&&e.message||e);
  try{if(gl&&P&&!gl.isContextLost())freeF()}catch(_){}
  if(canvas){canvas.remove();canvas=null}gl=null;P=null;apply()}
 // size the FBO chain for the current #cv size and quality (reused frame to frame)
 function sized(){
  const low=quality==='low',div=low?4:2;
  TW=low?Math.min(cv.width,800):cv.width;TH=low?Math.min(cv.height,500):cv.height;   // low: a 1× copy is uploaded and the output is 1× (CSS scales it up)
  const w=TW,h=TH;
  if(w===W&&h===H&&F.div===div)return;
  freeF();canvas.width=w;canvas.height=h;W=w;H=h;
  const w1=Math.max(8,Math.round(cv.width/div)),h1=Math.max(8,Math.round(cv.height/div)),w2=Math.max(4,Math.round(w1/4)),h2=Math.max(4,Math.round(h1/4));
  const wr=Math.max(8,Math.round(w1/3)),hr=Math.max(8,Math.round(h1/3));   // rays + mist field: ⅙ res (high) / 1/12 (low) — soft by nature
  F={a1:fbo(w1,h1),b1:fbo(w1,h1),s1:fbo(w1,h1),a2:fbo(w2,h2),b2:fbo(w2,h2),r1:fbo(wr,hr),r2:fbo(wr,hr)};F.div=div;
 }
 // Γ5α1 note 2: on «low» a hi-DPI #cv is drawn into a 800×500 2D canvas and that smaller copy is uploaded
 function source(){
  if(TW===cv.width&&TH===cv.height)return cv;
  if(!lowC){lowC=document.createElement('canvas')}
  if(lowC.width!==TW||lowC.height!==TH){lowC.width=TW;lowC.height=TH}
  const x=lowC.getContext('2d',{alpha:false});x.imageSmoothingEnabled=true;x.drawImage(cv,0,0,TW,TH);return lowC;
 }

 /* ---------- the glitch, driven by the story ---------- */
 const PULSE={purge:.9,dead:.9,restore:.8,blink:.65,type:.35,corner:.8,temp:.45,vitals:.5};
 const dlg=document.getElementById('dlg');   // Γ5 (Γ5α2 note 5): say()/show() set #dlg[data-who] (argos | conscience | …)
 function cue(w,c){
  let v=0;if(w==='ΑΡΓΟΣ')v=.55;if(c&&PULSE[c])v=Math.max(v,PULSE[c]);
  if(!v)return;GX.pulse=Math.max(GX.pulse,v);
  if(on()&&frames>0&&!RMQ.matches){const cu=document.getElementById('cu');if(cu&&cu.classList.contains('art')){cu.classList.remove('glx');void cu.offsetWidth;cu.classList.add('glx');clearTimeout(cue.t);cue.t=setTimeout(()=>cu.classList.remove('glx'),400)}}
 }
 function glitchStep(now){
  const dt=GX.last?Math.max(0,Math.min(.25,(now-GX.last)/1000)):0;GX.last=now;
  GX.pulse*=Math.exp(-dt/.35);if(GX.pulse<.01)GX.pulse=0;
  const who=dlg?dlg.dataset.who:'',judge=stage.classList.contains('judge'),speaks=judge&&who==='conscience';
  const tg=judge?(speaks?1:.6):0;GX.judge+=(tg-GX.judge)*Math.min(1,dt*1.4);if(!judge&&GX.judge<.01)GX.judge=0;
  // Γ5: while ΑΡΓΟΣ speaks, a low sustained interference with sudden spikes (~every 2 s, seeded by time); none once it stops
  GX.base=0;if(who==='argos'){GX.base=.1;const b=Math.floor(now/90),hs=(Math.sin(b*12.9898)*43758.5453)%1,h=hs<0?hs+1:hs;if(h<.045&&now-(GX.spk||0)>340){GX.spk=now;GX.pulse=Math.max(GX.pulse,.38+.3*h/.045)}}   // ΣΤ2: never more than ~3 spikes a second
  GX.w=GX.judge*.85;GX.u=Math.min(1,Math.max(GX.pulse,GX.base,GX.judge*.32));
 }

 /* ---------- one frame ---------- */
 function pass(p,to,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,w,h);gl.useProgram(p.p);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 function bind(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)}
 function blur(A,B,spreads){const p=P.blur;gl.useProgram(p.p);gl.uniform1i(p.u.uT,0);
  for(const s of spreads){bind(0,A.t);gl.uniform2f(p.u.uD,s/A.w,0);pass(p,B,B.w,B.h);
   bind(0,B.t);gl.uniform2f(p.u.uD,0,s/A.h);pass(p,A,A.w,A.h)}}
 let over=null;   // GLX.compare: forced flags for one render
 function flag(k){return over&&k in over?over[k]:DBG[k]}
 let rc=0;
 function render(t,now,force){
  sized();const hi=quality==='high',rm=RMQ.matches;
  bind(0,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source());
  let p=P.bright;gl.useProgram(p.p);gl.uniform1i(p.u.uT,0);gl.uniform2f(p.u.uPx,F.div/2/TW,F.div/2/TH);
  gl.uniform3f(p.u.uTh,.6,.2,.3);pass(p,F.a1,F.a1.w,F.a1.h);
  p=P.down;gl.useProgram(p.p);gl.uniform1i(p.u.uT,0);gl.uniform2f(p.u.uPx,F.div/4/TW,F.div/4/TH);pass(p,F.s1,F.s1.w,F.s1.h);   // the scene, box-filtered (rays & relief)
  blur(F.a1,F.b1,hi?[1,2]:[1.2]);
  p=P.down;gl.useProgram(p.p);gl.uniform1i(p.u.uT,0);bind(0,F.a1.t);gl.uniform2f(p.u.uPx,1/F.a1.w,1/F.a1.h);pass(p,F.a2,F.a2.w,F.a2.h);
  blur(F.a2,F.b2,hi?[1,2.2]:[1.6]);
  // god-rays: the moon (silver) and the lamp's core (gold) — or, in the cave, the lantern
  const mo=L.moon,bm=L.beam,bb=L.beamB,ln=L.lantern;
  const k0=mo[2]>0?mo[2]*(bm[3]>0?.3:.55):0,core=bm[3]>0?bm[3]*(.2+.8*bb[3]):0,lan=ln[2]>0?ln[2]*ln[3]*.22:0;
  const rays=flag('rays')&&(k0>0||core>0||lan>0),fog=flag('cone')||flag('mist');
  rc++;   // the rays + mist field are soft and slow: refreshed every 2nd frame on «high», every 3rd on «low»
  if((rays||fog)&&(force||!F.rOk||rc%(hi?2:3)===0)){F.rOk=true;p=P.rays;gl.useProgram(p.p);bind(0,F.s1.t);gl.uniform1i(p.u.uS,0);
   gl.uniform4f(p.u.uP0,mo[0],mo[1],rays?k0:0,.09);gl.uniform3f(p.u.uC0,.81,.89,.91);
   if(!rays)gl.uniform4f(p.u.uP1,0,0,0,1);else if(core>0){gl.uniform4f(p.u.uP1,bm[0],bm[1],core,.075);gl.uniform3f(p.u.uC1,1,.86,.55)}
   else{gl.uniform4f(p.u.uP1,ln[0],ln[1],lan,.045);gl.uniform3f(p.u.uC1,1,.8,.45)}
   gl.uniform1f(p.u.uN,hi?24:10);gl.uniform1f(p.u.uT0,rm?0:t*.05);gl.uniform1f(p.u.uTime,rm?0:t%2000);gl.uniform1f(p.u.uOct,hi?4:3);gl.uniform1f(p.u.uJit,rm?0:(t*60)%97);
   pass(p,F.r1,F.r1.w,F.r1.h);blur(F.r1,F.r2,[1])}
  p=P.comp;gl.useProgram(p.p);
  bind(0,tex);bind(1,F.a1.t);bind(2,F.a2.t);bind(3,F.r1.t);bind(4,F.s1.t);
  gl.uniform1i(p.u.uT,0);gl.uniform1i(p.u.uB1,1);gl.uniform1i(p.u.uB2,2);gl.uniform1i(p.u.uR,3);gl.uniform1i(p.u.uS,4);
  gl.uniform4f(p.u.uK,.95,ln[2]>0?.42:.7,hi?1.5:0,hi?.045:.035);   // the cave: less wide bloom (Γ5α1 note 4: no milky haze over the dark)
  gl.uniform3f(p.u.uG,.3,rm?0:Math.floor(t*24)%997,.5);
  gl.uniform1f(p.u.uGlitch,rm?0:GX.u);gl.uniform1f(p.u.uWarp,rm?0:GX.w);   // no flicker, no warp under reduced motion
  gl.uniform1f(p.u.uTime,rm?0:t%2000);
  gl.uniform4fv(p.u.uBeam,bm);gl.uniform4fv(p.u.uBeamB,bb);gl.uniform4fv(p.u.uLantern,ln);gl.uniform4fv(p.u.uMoon,mo);
  gl.uniform4f(p.u.uFx,rays?1.8:0,flag('cone')?1:0,flag('mist')?1:0,flag('relief')?1:0);
  gl.uniform2f(p.u.uSPx,1/F.s1.w,1/F.s1.h);
  pass(p,null,W,H);
  bind(0,null);
 }
 /* the governor: if frames get slow while the stage runs (median interval > 42 ms over 45 full-rate frames: a weak
    GPU or a software renderer), step down high → low → off for this session (not stored; GLX.auto says why).
    Frames under an overlay or a close-up (RND's ~15 fps) and long gaps (a hidden tab) are not counted.
    ΣΤ3: a gap is «long» from 1.5 s (it was 250 ms, so a phone that really ran at 3–4 fps was never stepped down); the tab
    being hidden restarts the count. */
 const OVS=document.getElementsByClassName('ov show'),CUA=document.getElementsByClassName('cu art');
 let lastF=0,iv=[],auto='',strikes=0;
 function govern(){
  const n=performance.now(),d=n-lastF;lastF=n;
  if(!DBG.gov||OVS.length||CUA.length||d>1500||!d){return}
  if(typeof RND!=='undefined'&&n-(RND.builtAt||0)<900)return;   // ΣΤ5: a scene build (+ its GC) is a hitch, not a slow device
  iv.push(d);const fast=iv.length>=12&&iv.slice().sort((a,b)=>a-b)[6]>110;if(iv.length<45&&!fast)return;   // ΣΤ3: very slow (≥ 110 ms over 12 frames) steps down at once
  const m=iv.slice().sort((a,b)=>a-b)[iv.length>>1];iv=[];
  if(m>42&&!fast&&++strikes<2)return;   // ΣΤ5: a slow 45-frame window must happen twice in a row (one hitch no longer costs «υψηλά» for the session)
  if(m<=42){strikes=0;return}
  strikes=0;
  if(m>42){auto=quality+'→'+(quality==='high'?'low':'off')+' ('+Math.round(m)+' ms/καρέ)';
   quality=quality==='high'?'low':'off';if(quality==='off')frames=0;apply();console.info('GLX: slow frames, effects '+auto)}
 }
 function frame(now){
  if(!on())return;
  now=now||performance.now();
  try{render(now/1000,now);frames++;if(frames===1)apply();govern()}catch(e){fail(e)}
 }
 function on(){return !!(gl&&P&&!lost&&!broken&&quality!=='off')}
 // #stage.gl (+ data-gl) only once the GL canvas really shows a frame; otherwise #cv is what the player sees
 const TITLE0=(document.getElementById('bFx')||{}).title||'';
 function apply(){
  const live=on()&&frames>0;
  if(typeof RND!=='undefined'&&RND.dprCap)RND.dprCap(live&&quality==='low'?1.5:2);   // ΣΤ3: «low» shows a 1× frame — #cv is painted at 1× too
  stage.classList.toggle('gl',live);stage.dataset.gl=live?quality:'off';
  const b=document.getElementById('bFx');
  if(b){b.hidden=forced||!supported;b.textContent='Εφέ: '+NAME[broken||forced?'off':quality];
   b.title=auto?TITLE0+' — ο ρυθμιστής απόδοσης τα χαμήλωσε αυτόματα: '+NAME[auto.split('→')[0]]+' → '+NAME[quality]+(auto.match(/\(.*\)/)?' '+auto.match(/\(.*\)/)[0]:''):TITLE0;
   b.removeAttribute('aria-pressed');b.setAttribute('aria-label',b.textContent+' — πάτα για να αλλάξεις: υψηλά, χαμηλά, όχι');if(broken)b.disabled=true}   /* ΣΤ2: three states, not a toggle: the label says the state and what a press does */
 }
 function set(q){if(!Q.includes(q))return;quality=q;store.set(q);iv=[];auto='';if(q==='off')frames=0;
  if(typeof RND!=='undefined'&&RND.dprCap)RND.dprCap(on()&&frames>0&&q==='low'?1.5:2);   // ΣΤ3: before this frame is rendered from #cv
  if(on()){try{sized();render(performance.now()/1000,null,true);frames++}catch(e){fail(e)}}
  apply()}

 if(!forced){try{if(!setup())console.warn('GLX: no WebGL — Canvas 2D only')}catch(e){fail(e)}}
 apply();
 const btn=document.getElementById('bFx');
 if(btn)btn.addEventListener('click',()=>set(Q[(Q.indexOf(quality)+1)%Q.length]));
 document.addEventListener('visibilitychange',()=>{lastF=0;iv=[];strikes=0});   // ΣΤ3: a hidden tab is not a slow GPU

 function readStats(){const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);return px}
 return {
  get on(){return on()&&frames>0},get quality(){return forced||broken?'off':quality},set,frame,
  get gl2(){return isGL2},get auto(){return auto},
  step(now){glitchStep(now||performance.now())},   // Γ5: RND calls it every drawn frame (also without WebGL: js/atmo.js draws the 2D fallback from it)
  // Γ5α2: GLX.glitch() → the glitch now (0..1); GLX.glitch(v) → a pulse of v (decays ~.35 s)
  glitch(v){if(v===undefined)return +Math.max(GX.u,GX.pulse).toFixed(3);GX.pulse=Math.max(0,Math.min(1,+v||0))},
  get warp(){return +GX.w.toFixed(3)},
  get argos(){return +Math.max(GX.pulse,GX.base).toFixed(3)},   // Γ5: the part of the glitch that is the machine's (pulses, ΑΡΓΟΣ speaking), not the judgement's
  cue,   // from say()/ask(): the speaker and the close-up cue of each line
  light(o){if(!o)return;for(const k of ['beam','beamB','lantern','moon'])if(o[k])for(let i=0;i<4;i++)L[k][i]=+o[k][i]||0},
  // tests: the light uniforms as last given; flags to switch parts off (rays, cone, mist, relief, gov)
  state(){return JSON.parse(JSON.stringify({...L,glitch:GX.u,pulse:GX.pulse,judge:GX.judge,warp:GX.w,dbg:DBG,quality,auto,tex:[TW,TH],out:[W,H]}))},
  debug(o){if(o)for(const k in o)if(k in DBG)DBG[k]=!!o[k];return {...DBG}},
  // tests: render now and read the GL output back (same task, so no preserveDrawingBuffer needed)
  sample(){if(!on())return null;try{render(performance.now()/1000,null,true)}catch(e){fail(e);return null}
   const px=readStats();
   let sum=0,lit=0,max=0,n=0,dk=0;for(let i=0;i<px.length;i+=4*97){const l=.2126*px[i]+.7152*px[i+1]+.0722*px[i+2];sum+=l;n++;if(l>20)lit++;if(l<78)dk++;if(l>max)max=l}
   return {w:W,h:H,mean:sum/n,lit:lit/n,dark:dk/n,max,gl2:isGL2,quality}},
  // tests: the same frame (same #cv, same t) rendered as is and with some parts forced off → how much the output differs
  compare(off){if(!on())return null;const t=performance.now()/1000;
   try{over=null;render(t,null,true);const a=readStats();over=off||{};render(t,null,true);const b=readStats();over=null;render(t,null,true);
    let sum=0,n=0,ch=0,mx=0;for(let i=0;i<a.length;i+=4*13){const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;sum+=d;n++;if(d>2)ch++;if(d>mx)mx=d}
    return {mean:sum/n,changed:ch/n,max:mx}}catch(e){over=null;fail(e);return null}},
 };
})();
