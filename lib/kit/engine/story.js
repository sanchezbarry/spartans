/* eslint-disable react-hooks/rules-of-hooks, @typescript-eslint/no-unused-vars -- verbatim kit code: useImage() is a WebGL texture helper, not a React hook, and the kit names unused catch bindings */
/* Port of the SPARTANS Designer Kit Source/story.js: storyScreen, storyCut,
   storyCanvas and mountStory, kept as close to the kit as possible; every
   change is marked "port:". The storyPage() template is not here: the about
   page renders it as JSX, using the static copy re-exported below.
   Client only: nothing touches window or document at import time. */
import atlas from './atlas.js';
import { isQuiet } from './runtime.js';
import { freshCanvas, restoreCanvas } from './dom.js';
export { storyChapters, values } from './story-copy.js';

// Solid frames, scroll-driven fracture and reconstruction. The same coordinates
// drive the material mask and the points shed from its moving edge.
export function storyScreen(canvas,plates){
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)throw Error('Using canvas renderer');
 const uniforms=`
 precision highp float;
 uniform vec2 size,look;
 uniform vec4 cut;
 uniform sampler2D still;
 uniform float time,amount,direction,cloud,scene;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){
  vec2 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
 }
 float rankAt(vec2 uv){
   vec2 p=vec2(uv.x,1.-uv.y);
   p.x+=.11*sin(p.y*6.0+.033*scene);
   float broad=noise(p*4.5+scene*1.81);
   float grain=noise(p*29.0+scene);
   float grit=hash(floor(uv*size*.43));
   return .06+.44*mix(1.-p.x,p.x,direction)+.31*broad+.21*grain+.09*grit;
 }
 vec2 uvAt(vec2 point){return cut.xy+point*cut.zw;}
 `;
 const filmVS='attribute vec2 a;varying vec2 st;void main(){st=a;gl_Position=vec4(a*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}';
 const filmFS=uniforms+`
 // Film coordinates are independent of viewport cropping.
 vec3 interception(vec2 uv,vec3 lit){
  vec2 hit=vec2(.318,.518);
  vec2 rel=uv-hit;
  float along=dot(rel,vec2(.902,.432));
  float dist=abs(dot(rel,vec2(-.432,.902)));
  float radius=length(rel);
  float tick=mod(time+3.56,5.35);
  float age=tick-5.35;
  if(tick<2.9)age=tick;
  float burst=exp(-abs(age)*(age<0.?61.:5.3));
  // Reveal the incoming beam only as it flies through the camera volume.
  float rayBehind=1.-smoothstep(-.065,-.021,along);
  float rayMask=(1.-smoothstep(.012,.052,dist))*rayBehind;
  if(rayMask>.0001){
   vec2 flank=vec2(.431,-.902)*.061;
   vec3 night=texture2D(still,clamp((uv+flank)*.5,vec2(.005),vec2(.495))).rgb;
   vec3 shade=texture2D(still,clamp((uv-flank)*.5,vec2(.005),vec2(.495))).rgb;
   vec3 sky=mix(night,shade,.43);
   lit=mix(lit,sky,rayMask*.99);
  }
  float atRim=1.-smoothstep(.012,.098,radius);
  float pulse=.68+.32*sin(time*2.31);
  lit+=vec3(.173,.091,.014)*atRim*pulse;
  lit+=vec3(.5,.366,.17)*exp(-radius*115.)*pulse;
  vec3 amber=vec3(1.,.585,.22),white=vec3(1.,.897,.67),blue=vec3(.28,.56,1.);
  if(age>-.92&&age<1.6){
   float head=min(0.,age)*(.48+age*.08);
   float tail=head-along;
   float trail=smoothstep(-.008,.011,tail)*exp(-max(0.,tail)*6.9)*exp(-max(0.,age)*11.);
   float flare=length(vec2(tail*.78,dist));
   vec3 burn=(white*1.86*exp(-dist*620.)+amber*1.1*exp(-dist*112.)+amber*.25*exp(-dist*27.))*trail;
   burn+=white*(2.8*exp(-flare*111.)+.38*exp(-flare*26.))*exp(-max(0.,age)*9.);
   burn+=burst*(white*1.8*exp(-radius*41.)+amber*1.45*exp(-radius*11.)+blue*.15*exp(-abs(rel.y)*130.));
   float t=max(0.,age),sweep=abs(radius-.48*sqrt(t));
   burn+=(amber*.71+blue*.27)*exp(-sweep*56.)*exp(-t*4.)*step(0.,age)*smoothstep(-.04,.046,along);
   lit+=burn;
  }
  return lit;
 }


 varying vec2 st;
 void main(){
  vec3 pigment=texture2D(still,uvAt(st)).rgb;
  vec2 geo=uvAt(st)*2.;
  if(scene<.5)pigment=interception(geo,pigment);
  float band=rankAt(st)-amount;
  float coverage=smoothstep(-.052,.045,band);
  float edge=(1.-smoothstep(.01,.076,abs(band)))*cloud;
  // The scene remains optically solid. Only the drifting foreground haze moves.
  vec2 plume=(st-vec2(.011*time,.008*time)+look*.026)*vec2(3.6,4.7);
  float haze=noise(plume+noise(plume*.73))*.63+noise(2.7*plume)*.24+noise(6.2*plume)*.13;
  float c=dot(pigment,vec3(.24,.65,.11));
  vec3 bronze=vec3(.89,.56,.24);
  float rim=smoothstep(.03,.24,c)*(1.-smoothstep(.64,.98,c));
  float skylight=exp(-.71*pow(abs(st.x-.62-.14*look.x),2.))*max(0.,1.-st.y);
  pigment+=bronze*(haze-.38)*(.019+rim*.103)*skylight;
  pigment*=1.+.028*sin(time*.64+st.x*1.6+look.x)*rim;
  pigment+=bronze*edge*(.13+1.09*c);
  gl_FragColor=vec4(pigment*coverage,coverage);
 }`;
 const specksVS=uniforms+`
 attribute vec4 a;
 varying vec2 st;
 varying float alpha,heat;
 void main(){
   vec2 p=a.xy;
   float rank=rankAt(p);
   float gone=clamp((amount-rank+.066)/.77,0.,1.);
   float lift=smoothstep(0.,1.,gone);
   float hand=direction*2.-1.;
   float angle=5.3*a.z+2.4*gone+3.1*p.y+time*.21;
   float z=lift*(a.w-.34)*1.18;
   vec2 push=vec2(hand*(.285+.47*a.w),-.22-.33*a.z);
   vec2 turbulence=vec2(cos(angle)*.52,sin(angle)*.365);
   vec2 fly=p+(push+turbulence)*lift+look*.072*z;
   float d=1./(1.-.36*z);
   vec2 dest=(fly-.5)*d+.5;
   gl_Position=vec4(dest*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
   float scale=clamp(size.y/805.,.8,2.);
   gl_PointSize=scale*d*(1.65+2.6*a.z*a.z+.85*lift);
   st=uvAt(p);
   heat=a.w;
   alpha=cloud*smoothstep(-.04,.079,amount-rank)*(1.-smoothstep(.69,1.05,gone)*.94);
 }`;
 const specksFS=uniforms+`
 varying vec2 st;
 varying float alpha,heat;
 void main(){
   vec2 point=gl_PointCoord-.5;
   float film=1.-smoothstep(.05,.29,dot(point,point));
   vec3 c=texture2D(still,st).rgb;
   vec3 ash=c*1.5+mix(vec3(.14,.29,.58),vec3(.45,.265,.103),smoothstep(-.035,.065,c.r-c.b))*heat;
   float op=film*alpha*(.62+.38*heat);
   gl_FragColor=vec4(ash*op,op);
 }`;

 const embersVS=uniforms+`
 attribute vec4 a;
 varying float heat,alpha;
 void main(){
  float age=mod(time+3.56,5.35);
  float t=max(0.,age-a.x*.081);
  float impact=1.-smoothstep(.25,.93,amount);
  float side=step(.46,a.z);
  float theta=mix(1.9+1.74*a.y,3.47+1.33*a.y,side);
  vec3 impulse=vec3(cos(theta),sin(theta),a.z-.5)*(.11+.61*a.w*a.w);
  vec3 p=impulse*(1.-exp(-t*2.73))*.62;
  p.y+=.32*t*t;
  p.xy+=look*.061*p.z;
  vec2 q=vec2(.318,.518)+p.xy/(1.-.53*p.z);
  q=(q*.5-cut.xy)/cut.zw;
  gl_Position=vec4(q*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=(1.8+3.8*a.y*a.y)*clamp(size.y/924.,.72,1.6);
  heat=a.y;
  alpha=impact*(1.-smoothstep(.09,.44+.77*a.x,t))*smoothstep(0.,.024,t)*(.53+.46*a.z);
 }`;
 const embersFS=`precision highp float;
 varying float heat,alpha;
 void main(){
  vec2 d=gl_PointCoord-.5;
  float amount=alpha*exp(-16.*dot(d,d));
  gl_FragColor=vec4(mix(vec3(1.,.42,.084),vec3(1.,.91,.59),heat)*amount,amount);
 }`;


 function program(vs,fs){
  const id=gl.createProgram();
  for(const [kind,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(kind);gl.shaderSource(shader,code);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(id,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(id);
  if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id));
  const loc={};
  for(const name of ['size','cut','amount','time','look','scene','direction','cloud'])loc[name]=gl.getUniformLocation(id,name);
  return {id,loc,at:gl.getAttribLocation(id,'a')}
 }
 const image=program(filmVS,filmFS),dust=program(specksVS,specksFS),embers=program(embersVS,embersFS);
 function buffer(v){const id=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,id);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);return id}
 const quad=buffer(new Float32Array([0,0,1,0,0,1,1,1]));
 const n=innerWidth<=760?14800:38500,points=new Float32Array(n*4);
 let seed=3479;
 for(let i=0;i<points.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;points[i]=seed/4294967296}
 const particles=buffer(points);
 const textures=new Map();
 function useImage(source){
 if(textures.has(source)){gl.bindTexture(gl.TEXTURE_2D,textures.get(source));return}
 const tex=gl.createTexture();textures.set(source,tex);
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
 for(const flag of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,flag,gl.LINEAR);
 for(const flag of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,flag,gl.CLAMP_TO_EDGE);
 }
 gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 return {draw(position,time,x,y){
  const W=canvas.width,H=canvas.height;
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);
  function layer(i,f,reverse){
   if(i<0||i>=4||f>=1)return;
   const source=plates[i];
   if(!source.naturalWidth)return;
   useImage(source);
   const cut=storyCut(i,W/H,source);
   const amount=-.10+f*1.52;
   function bind(p,src,d){
    gl.useProgram(p.id);gl.bindBuffer(gl.ARRAY_BUFFER,src);
    gl.enableVertexAttribArray(p.at);gl.vertexAttribPointer(p.at,d,gl.FLOAT,false,0,0);
    const u=p.loc;
    gl.uniform2f(u.size,W,H);gl.uniform2f(u.look,x,y);gl.uniform4fv(u.cut,cut);
    gl.uniform1f(u.time,time);gl.uniform1f(u.amount,amount);gl.uniform1f(u.direction,reverse);
    gl.uniform1f(u.cloud,Math.min(1,6*f,6*(1-f)));gl.uniform1f(u.scene,i)
   }
   bind(image,quad,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   if(i===0&&(time+3.56)%5.35<1.38){
    bind(embers,particles,4);gl.blendFunc(gl.ONE,gl.ONE);
    gl.drawArrays(gl.POINTS,0,220);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
   }
   if(f>.025&&f<.995){bind(dust,particles,4);gl.drawArrays(gl.POINTS,0,n)}
  }
  const i=Math.floor(position),a=position-i;
  layer(i,Math.min(1,a*1.36),0);layer(i+1,Math.min(1,(1-a)*1.36),1)
 },close(){gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}

export function storyCut(i,ratio,source){
 if(i>=2){
  const aspect=source.naturalWidth/source.naturalHeight;
  const w=Math.min(1,ratio/aspect),h=Math.min(1,aspect/ratio);
  return [(1-w)*(i===2?.56:.54),(1-h)*(i===2?.48:.4),w,h]
 }
 const centre=[.46,.51,.50,.54][i],vertical=[.33,.43,.55,.41][i];
 const tile=source.naturalWidth/source.naturalHeight;
 const w=.485*Math.min(1,ratio/tile),h=.485*Math.min(1,tile/ratio);
 return [(i%2)*.5+.0075+(.485-w)*centre,Math.floor(i/2)*.5+.0075+(.485-h)*vertical,w,h]
}

export function storyCanvas(canvas,plates){
 const ctx=canvas.getContext('2d');
 return {draw(position){
  if(!ctx)return;
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const a=Math.floor(position),f=position-a;
  const scene=(i,alpha)=>{
   if(i<0||i>3||alpha<=0)return;
   const source=plates[i],W=source.naturalWidth,H=source.naturalHeight;
   if(!W||!H)return;
   ctx.globalAlpha=alpha;
   const [u,v,s,t]=storyCut(i,w/h,source);
   ctx.drawImage(source,u*W,v*H,s*W,t*H,0,0,w,h)
  };
  scene(a,Math.max(0,1-f*1.31));scene(a+1,Math.max(0,1-(1-f)*1.31));
  ctx.globalAlpha=1
 },close(){}}
}


/**
 * Our Story (`.spTale`): the five-chapter screen. Needs `.spScreen` holding
 * `.storyWindow` (three hidden <img>: formation.png, pass.jpg, beside.jpg;
 * `canvas.spPlate`; `canvas.spCosmos`), `.spIndex button[data-step]` and one
 * `.spChapters article` per chapter. Returns a cleanup function; a no-op when
 * `.spTale` is absent.
 * @returns {() => void}
 */
export function mountStory(){ // port: the kit passed `()=>quiet`; isQuiet now comes from runtime.js
 const root=document.querySelector('.spTale');
 if(!root)return ()=>{};
 const screen=root.querySelector('.spScreen'),holder=screen?.querySelector('.storyWindow'); // port: guard
 const plate=holder?.querySelector('.spPlate'),cosmos=holder?.querySelector('.spCosmos'); // port
 const [source,pass,beside]=holder?holder.querySelectorAll('img'):[]; // port
 if(!plate||!cosmos||!source||!pass||!beside)return ()=>{}; // port: markup guard
 let canvas=freshCanvas(plate); // port: fresh canvases, restored on cleanup
 const plates=[source,source,pass,beside],sky=freshCanvas(cosmos);
 const sections=[...root.querySelectorAll('article')],buttons=[...screen.querySelectorAll('[data-step]')];
 let target=0,current=0,step=-1,time=0,last=0,frame=0,visible=true,x=0,y=0,dx=0,dy=0,stopped=false;
 let strikeStart=0,film=null,galaxy=null,loaded=false,revealed=0,settle=0,first=true;
 const kick=()=>{if(!frame&&!stopped&&!document.hidden&&visible)frame=requestAnimationFrame(draw)};
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function load(){
  if(stopped||!source.naturalWidth)return;
  if(loaded){kick();return}
  loaded=true;
  try{film=storyScreen(canvas,plates)}catch(e){software()}
  resize()
 }
 function software(){
  const old=canvas;
  canvas=old.cloneNode(false);old.replaceWith(canvas);
  film?.close();film=storyCanvas(canvas,plates)
 }
 function draw(stamp){
  frame=0;
  if(stopped||!visible||document.hidden)return;
  const quiet=isQuiet(),dt=Math.min(.06,Math.max(0,(stamp-last)/1000));
  if(!quiet&&dt<.027){kick();return}
  last=stamp;
  if(quiet){current=Math.round(target);x=0;y=0;if(loaded)revealed=1}
  else{
   time+=dt;
   const follow=1-Math.exp(-10.2*dt);
   x+=(dx-x)*follow;y+=(dy-y)*follow;
   current+=(target-current)*(1-Math.exp(-8.1*dt));
   if(Math.abs(target-current)<.001)current=target;
   if(loaded)revealed=Math.min(1,revealed+dt*1.26)
  }
  const p=current<.32&&!quiet&&revealed<1?current-.62*(1-ease(revealed)):current;
  if(current>3.12&&galaxy===null){
   try{galaxy=atlas.system(sky,null,false,true)}
   catch(e){galaxy=false;holder.classList.add('flatSky')}
  }
  const strength=quiet?+(current===4):ease((current-3.39)/.58);
  if(strength&&galaxy)galaxy.draw(atlas.track(0),time+3,x,y,0,.26+.74*strength);
  sky.style.opacity=strength.toFixed(3);
  if(galaxy===false)holder.style.setProperty('--cosmos',strength.toFixed(3));
  if(film&&p<4){film.draw(p,quiet?1.805:(current<.5?time-strikeStart:time),x,y);canvas.style.opacity='1'}
  if(p>=4)canvas.style.opacity='0';
  if(!quiet&&(loaded||current>3.1))kick()
 }
 function bounds(){
  const top=parseFloat(getComputedStyle(screen).top)+(getComputedStyle(root).display==='grid'?0:screen.getBoundingClientRect().height);
  const area=window.innerHeight-top;
  return sections.map(el=>{
   const r=el.getBoundingClientRect(),entry=r.top-top-Math.max(0,(area-r.height)/2);
   return [entry,entry+Math.max(0,r.height-area)]
  })
 }
 function measure(){
  const rect=root.getBoundingClientRect();
  visible=rect.bottom>0&&rect.top<window.innerHeight;
  if(!visible)return;
  const stops=bounds();
  target=0;
  for(let i=1;i<stops.length;i++){
   const from=stops[i-1][1],to=stops[i][0];
   if(from>=0)break;
   const t=Math.max(0,Math.min(1,-from/Math.max(1,to-from)));
   target=i-1+ease((t-.16)/.68)
  }
  const active=Math.round(target);
  if(active!==step){
   buttons.forEach((b,i)=>i===active?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
   step=active
  }
  if(first){current=target;first=false}
  // Let every part of a tall chapter stay solid on a small phone.
  clearTimeout(settle);
  if(target!==active)settle=setTimeout(()=>{target=active;kick()},185);
  kick()
 }
 function resize(){
  const r=holder.getBoundingClientRect(),scale=Math.min(1.65,window.devicePixelRatio||1,1580/Math.max(1,r.width,r.height));
  canvas.width=Math.max(1,Math.round(r.width*scale));canvas.height=Math.max(1,Math.round(r.height*scale));
  measure()
 }
 function pointer(e){
  if(e.pointerType==='touch'||isQuiet()||!visible)return;
  dx=e.clientX/window.innerWidth*2-1;dy=e.clientY/window.innerHeight*2-1
 }
 function reset(){dx=dy=0}
 function jump(e){
  const b=e.target.closest('button[data-step]');
  if(!b){
   if(!isQuiet()&&step===0&&e.clientX>=holder.getBoundingClientRect().left&&e.clientY>=holder.getBoundingClientRect().top&&e.clientY<=holder.getBoundingClientRect().bottom){
    strikeStart=time-.95;kick()
   }
   return
  }
  const i=Number(b.dataset.step),pos=bounds()[i][0]+window.scrollY;
  window.scrollTo({top:Math.round(pos),behavior:isQuiet()?'instant':'smooth'})
 }
 const listeners=[[window,'resize',resize],[window,'scroll',measure],[document,'visibilitychange',measure],[root,'pointermove',pointer],[root,'pointerleave',reset],[root,'click',jump],[source,'load',load],[pass,'load',load],[beside,'load',load]];
 listeners.forEach(([el,type,fn])=>el.addEventListener(type,fn,{passive:true}));
 canvas.addEventListener('webglcontextlost',()=>{if(!stopped){software();resize()}},{once:true});
 resize();if(source.complete)load();
 return ()=>{
  stopped=true;clearTimeout(settle);
  cancelAnimationFrame(frame);film?.close();if(galaxy)galaxy.close();
  listeners.forEach(([el,type,fn])=>el.removeEventListener(type,fn));
  // port: undo what the kit left for its next innerHTML swap
  holder.classList.remove('flatSky');holder.style.removeProperty('--cosmos');
  restoreCanvas(canvas,plate);restoreCanvas(sky,cosmos)
 }
}
