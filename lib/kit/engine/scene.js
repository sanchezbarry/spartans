/* eslint-disable @typescript-eslint/no-unused-vars -- verbatim kit code: flatCloud keeps the kit's unused isEvent parameter */
/* Port of the SPARTANS Designer Kit Source/scene.js: flatCloud, mountScenes,
   pageMotion and skyTouch. The code is kept as close to the kit as possible
   so the visuals and behaviour match; every change is marked "port:".
   The kit globals are replaced as follows:
   - quiet / syncMotion / cancelPlayback / stopShow -> runtime.js
   - goToScene / showGoal -> journey.js, phaseCopy / labels -> home-copy.js
   Client only: nothing touches window or document at import time. */
import atlas from './atlas.js';
import { isQuiet, setQuiet, getCancelPlayback, setCancelPlayback } from './runtime.js';
import { goToScene, showGoal } from './journey.js';
import { phaseCopy, journeyLabels } from './home-copy.js';
import { freshCanvas, restoreCanvas } from './dom.js';

// Retain a scrollable, interactive preview even when hardware rendering is disabled.
export function flatCloud(canvas,photo,isEvent){
 const c=canvas.getContext('2d'),sky=document.querySelector('#artwork img+img'),n=16200,shapes=new Map(),seeds=atlas.makeData(-1,n);
 function get(k){if(!shapes.has(k))shapes.set(k,atlas.makeData(k,n));return shapes.get(k)}
 return {close(){},draw(node,time,x,y,focus){
  if(!c)return;
  let {key,f,en}=node,w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(1.5,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  let [cx,cy,r]=atlas.camera(node,w,h,w<=760);
  c.setTransform(d,0,0,d,0,0);c.fillStyle='#010204';c.fillRect(0,0,w,h);c.translate(w*(1+cx)/2,h*(1-cy)/2);
  if(key===0&&f<.53&&sky?.naturalWidth){
   c.save();let scale=r/156.96;
   c.globalAlpha=1-Math.min(1,f/.53);
   c.drawImage(sky,-640*scale,-360*scale,1280*scale,720*scale);c.restore()
  }else{
   let aura=c.createRadialGradient(0,0,0,0,0,r*2.95);
   aura.addColorStop(0,'#162e55');aura.addColorStop(.55,'#071324');aura.addColorStop(1,'#010204');
   c.fillStyle=aura;c.fillRect(-w,-h,2*w,2*h)
  }
  if(photo?.naturalWidth&&en){c.globalAlpha=en;c.drawImage(photo,0,0,1024,1024,-r,-r,2*r,2*r)}
  let a=get(key),b=get(f?node.next:key);
  function at(k,p,i){
   let u=seeds[i],v=seeds[i+1],a0=p[i],a1=p[i+1],a2=p[i+2];
   if(k===1){let phase=6.283*v+time*.16,r0=.89+.19*seeds[i+2];return [r0*Math.cos(phase),r0*.18*Math.sin(phase)+.55*(1.5-Math.floor(u*4))]}
   if(k===2){
    if(p[i+3]>5.5)return [.35*Math.sin(v*6.28),.47+.31*Math.cos(v*6.28)];
    return [(a0-512)/512,(512-a1)/512]
   }
   if(k===0&&p[i+3]>3&&p[i+3]<4){
    let an=a0+time*.135/a1;return [a1*Math.cos(an),a1*.275*Math.sin(an)+.16*a1*Math.cos(an)]
   }
   if(k===3)return [a0*.89+.42*a2,.96*a1-.22*a2];
   return [a0+a2*(x*.12+.07*Math.sin(time*.56)),a1]
  }
  c.globalAlpha=(key===0&&sky?.naturalWidth ? .17+.51*Math.min(1,f*2) : .68)*(1-en*.93);
  for(let j=0;j<n;j++){
   let i=j*4,q=at(key,a,i),z=f?at(node.next,b,i):q,s=Math.sin(f*Math.PI),theta=seeds[i+1]*6.28+f*2.8;
   let dust=seeds[i]*s*1.54;
   let X=q[0]+(z[0]-q[0])*f+dust*Math.cos(theta),Y=q[1]+(z[1]-q[1])*f+dust*Math.sin(theta);
   c.fillStyle=key===1?(Math.floor(seeds[i]*4)===Math.round(focus)?'#eec797':'#529cec'):seeds[i+3]>.77?'#f6cb90':seeds[i+2]>.6?'#ceeaff':'#5399e4';
   if(key!==1&&Y*r<-h*.315)continue;
   let size=Math.max(.9,.0056*r)*(1+seeds[i+1]**9);
   c.fillRect(X*r,-Y*r,size,size)
  }
  c.globalAlpha=1
 }}
}

/**
 * Home journey (`#journey` with `.sticky`, `canvas#field`, `.chapter` panels,
 * `.advance`, `.journeyFill`, `#phaseText`, `.phase`, `#goal`) or the events
 * glow (`canvas#event-glow`). Returns a cleanup function; a no-op when neither
 * root is in the DOM.
 * @returns {() => void}
 */
export function mountScenes(){
 const isPaused=isQuiet; // port: the kit passed `()=>quiet` as an argument
 const root=document.querySelector('#journey'),sticky=root?.querySelector('.sticky'),panels=root?[...root.querySelectorAll('.chapter')]:[];
 let city=document.querySelector('#event-glow'); // port: let, so it follows the canvas swaps below
 if(!root&&!city)return ()=>{};
 const photo=document.querySelector('#artwork img');
 // port: draw on a fresh clone of the canvas (Strict Mode, re-mounts); cleanup restores the original
 const original=document.querySelector('#field')||city,isCity=!!original&&original===city;
 let canvas=freshCanvas(original),engine,stop=false,raf=0,time=0,last=0,fromX=0,fromY=0,x=0,y=0,focus=0,oldIndex=-1,oldPanel=-1;
 if(isCity)city=canvas;
 function fallback(){
  const alt=canvas.cloneNode(false);canvas.replaceWith(alt);canvas=alt;
  if(isCity)city=alt; // port: keep measuring the live canvas
  engine=flatCloud(alt,photo,!!city)
 }
 if(canvas){
  try{
   engine=atlas.system(canvas,photo,!!city);
   canvas.addEventListener?.('webglcontextlost',()=>{
    if(stop)return;fallback();kick()
   },{once:true})
  }catch(e){console.warn(e.message);fallback()}
 }
 const sat=t=>Math.max(0,Math.min(1,t)),ease=t=>sat(t)**2*(3-2*sat(t));
 const phases=root?[...root.querySelectorAll('.phase')]:[];
 const labels=journeyLabels; // port: shared with the server-rendered markup
 // Let the particles reach their subject even if a swipe ends mid-flight.
 // This affects only the model and caption, never the user's scroll position.
 let lastQ=-1,lastInput=0,drift=0;
 function settle(q,ms,dt,paused){
  if(q!==lastQ){lastQ=q;lastInput=ms}
  const node=atlas.track(q,paused),stop=atlas.timeline[node.index];
  if(paused||getCancelPlayback()||q>=atlas.timeline[10]||Math.abs(q-stop)<.016){drift=0;return q} // port: cancelPlayback global
  const goal=(stop-q)*ease((ms-lastInput-170)/330);
  drift+=(goal-drift)*(1-Math.exp(-dt*19));
  if(Math.abs(drift)<.0001)drift=0;
  return Math.max(0,q+drift)
 }
 const ui=(q,node,rest)=>{
  const now=node.index,id=now===0?0:now<5?1:now===5?2:now<10?3:4;
  let opacity=1,shift=0;
  if(!rest){
   const t=atlas.timeline,dir=q<t[now]?-1:1,other=now+dir;
   if(other>=0&&other<t.length&&!(now>=1&&now<=4&&other>=1&&other<=4)){
    const distance=Math.abs((q-t[now])/(t[other]-t[now]));
    opacity=1-ease((distance-.21)/.285);
    shift=-dir*(1-opacity)*19
   }
  }
  panels.forEach((p,i)=>{
   if(i!==id&&oldPanel===id)return;
   p.style.opacity=i===id?opacity.toFixed(3):'0';
   p.style.visibility=i===id&&opacity>.0001?'visible':'hidden';
   p.style.transform=i===id?'translate3d(0,'+shift.toFixed(2)+'px,0)':'none';
   if(oldPanel!==id)p.inert=id!==i;
  });
  if(now!==oldIndex){
   oldIndex=now;
   const b=root.querySelector('.advance');
   if(b){ // port: guard
    const label=b.querySelector('.goLabel');if(label)label.textContent=labels[now];
    b.setAttribute('aria-label',now===0?labels[now]:'Continue to '+labels[now]);
    b.dataset.stop=now===10?'latest':String(now+1);
   }
   root.dataset.frame=now;
   if(now>=6&&now<=9)showGoal(now-6);
   if(id===1){
    phases.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===now-1)));
    const text=root.querySelector('#phaseText');if(text)text.textContent=phaseCopy[now-1]; // port: guard
   }
  }
  oldPanel=id;
  const fill=root.querySelector('.journeyFill');if(fill)fill.style.transform='scaleX('+sat(q/atlas.timeline[10])+')' // port: guard
 };
 function tick(ms){
  if(stop)return;
  raf=0;
  const paused=isPaused(),dt=last?Math.min(.06,(ms-last)*.001):.016;last=ms;
  if(!paused)time+=dt;
  const inView=(root||city).getBoundingClientRect();
  x=paused?0:x+.078*(fromX-x);y=paused?0:y+.078*(fromY-y);
  let visible=inView.bottom>0&&inView.top<innerHeight;
  let q=root?Math.max(0,-inView.top/sticky.offsetHeight):0;
  if(root)document.querySelector('#header')?.classList.toggle('overcopy',inView.bottom<innerHeight*.96); // port: optional #header
  if(root)q=settle(q,ms,dt,paused);
  let node=root?atlas.track(q,paused):{key:7,f:0,en:0,move:0};
  if(root){ui(q,node,paused);focus=node.focus}
  if(visible){
   if(engine){
    let arrival=paused||city||q>.1?1:ease(.16+time*.77);
    try{engine.draw(node,time,x,y,focus,arrival)}catch(e){console.warn(e.message);engine.close();fallback();engine.draw(node,time,x,y,focus,arrival)}
   }

  }
  if(!paused&&visible&&!document.hidden)kick()
 }
 function kick(){if(!stop&&!raf)raf=requestAnimationFrame(tick)}
 function point(e){
  fromX=e.clientX*2/innerWidth-1;fromY=1-e.clientY*2/innerHeight
 }
 let stageH=sticky?.offsetHeight;
 function resize(){
  if(root&&stageH&&sticky.offsetHeight!==stageH){
   const was=-root.getBoundingClientRect().top/stageH;
   stageH=sticky.offsetHeight;
   if(was>0&&was<8.85)window.scrollTo({top:Math.round(was*stageH),behavior:'instant'});
  }
  kick()
 }
 const events={pointermove:point,scroll:kick,resize,pageshow:kick};
 for(let [name,fn] of Object.entries(events))window.addEventListener(name,fn,{passive:true});
 document.addEventListener('visibilitychange',kick);
 const sky=document.querySelector('#artwork img+img'); // port: kept so cleanup can remove its listener
 photo?.addEventListener('load',kick);sky?.addEventListener('load',kick);
 const advance=root?.querySelector('.advance'); // port: guard
 if(advance)advance.onclick=e=>goToScene(e.currentTarget.dataset.stop);
 tick(performance.now());
 return ()=>{stop=true;cancelAnimationFrame(raf);for(let [name,fn] of Object.entries(events))window.removeEventListener(name,fn);
 document.removeEventListener('visibilitychange',kick);engine?.close();
 // port: release what the kit left for its next innerHTML swap
 photo?.removeEventListener('load',kick);sky?.removeEventListener('load',kick);
 if(advance)advance.onclick=null;
 if(root)document.querySelector('#header')?.classList.remove('overcopy');
 restoreCanvas(canvas,original);}
}

// The journey can run like a short film or be scrubbed in either direction.
/**
 * Home: "Play journey" autoplay (`.playStory`), `skyTouch` on `#journey`,
 * `.phase` and `.advance` clicks, `dialog.example` closing, the advisor
 * line-up rail (`.lineup`, `#prevAdvisor`, `#nextAdvisor`).
 * About: the six-values orbit canvas (`canvas#orbits`, `details.standard`).
 * Each part is skipped when its markup is absent. Returns a cleanup function.
 * @returns {() => void}
 */
export function pageMotion(){
 const scene=document.querySelector('#journey'),play=document.querySelector('.playStory');
 const stops=[];
 function watch(el,type,fn,options){if(!el)return;el.addEventListener(type,fn,options);stops.push(()=>el.removeEventListener(type,fn,options))}
 if(scene&&play){
  stops.push(skyTouch(scene));
  const stick=scene.querySelector('.sticky');
  const advance=scene.querySelector('.advance');
  const modals=[...document.querySelectorAll('dialog.example')]; // port: kept for cleanup
  for(const modal of modals)modal.onclick=e=>{if(e.target.closest('a,.close')||e.target===modal)modal.close()};
  const phases=Array.from(scene.querySelectorAll('.phase'));
  // Keep the timeline independent of refresh rate, and yield to manual input.
  let running=false,request=0,clock=0,lastMS=0;
  const hold=[2.45,2.6,2.6,2.6,2.8,1.9,2.95,2.95,3.6,2.95,4.2];
  const ramp=[2,.77,.77,.77,1.4,1.4,1.55,1.55,1.55,2.1,0],starts=[0];
  const count=atlas.timeline.length;
  for(let i=0;i<count;i++)starts.push(starts[i]+hold[i]+ramp[i]);
  const lock=()=>{
   running=false;cancelAnimationFrame(request);
   if(getCancelPlayback()===lock)setCancelPlayback(null); // port: cancelPlayback=null
   play.setAttribute('aria-pressed','false');
   play.setAttribute('aria-label','Play the journey automatically');
   play.querySelector('span').textContent='Play journey';
  };
  const frame=ms=>{
   if(!running)return;
   if(document.hidden){lastMS=0;request=requestAnimationFrame(frame);return}
   clock+=lastMS?Math.min(.075,(ms-lastMS)/1000):0;lastMS=ms;
   if(clock>=starts[count]){lock();play.querySelector('span').textContent='Replay';return}
   let i=0;while(i<count-1&&clock>=starts[i+1])i++;
   const elapsed=clock-starts[i];
   let z=i===count-1?0:Math.max(0,Math.min(1,(elapsed-hold[i])/ramp[i]));
   z=z*z*(3-2*z);
   let distance=atlas.timeline[i]+((atlas.timeline[i+1]??atlas.timeline[i])-atlas.timeline[i])*z;
   if(i===count-1)distance+=.54*elapsed/hold[i];
   window.scrollTo({top:Math.round(distance*stick.offsetHeight),behavior:'instant'});
   request=requestAnimationFrame(frame)
  };
  const stopInput=e=>{if(!running||(e.type!=='wheel'&&e.target instanceof Node&&play.contains(e.target)))return;lock()};
  for(const type of ['pointerdown','wheel','touchstart'])watch(window,type,stopInput,{passive:true});
  watch(window,'keydown',e=>{if(running&&['ArrowUp','ArrowDown','PageDown','PageUp','Home','End','Escape','Tab',' '].includes(e.key))lock()});
  play.onclick=()=>{
   if(running){lock();return}
   if(isQuiet())setQuiet(false); // port: kit `quiet=false;syncMotion();window.dispatchEvent(new Event('resize'))`
   const q=Math.max(0,-scene.getBoundingClientRect().top/stick.offsetHeight);
   let nearest=0;
   for(let i=1;i<count;i++)if(Math.abs(atlas.timeline[i]-q)<Math.abs(atlas.timeline[nearest]-q))nearest=i;
   clock=nearest===count-1?0:starts[nearest];lastMS=0;running=true;
   play.querySelector('span').textContent='Stop journey';play.setAttribute('aria-pressed','true');
   play.setAttribute('aria-label','Stop automatic playback');setCancelPlayback(lock); // port: cancelPlayback=lock
   request=requestAnimationFrame(frame)
  };
  phases.forEach((el,i)=>{el.onclick=()=>{goToScene(1+i)}});
  if(advance)advance.onclick=()=>goToScene(advance.dataset.stop);
  stops.push(lock);
  // port: release the property handlers set above and close any open notes
  stops.push(()=>{play.onclick=null;phases.forEach(el=>{el.onclick=null});if(advance)advance.onclick=null;for(const modal of modals){modal.onclick=null;if(modal.open)modal.close()}});
 }
 const rail=document.querySelector('.lineup');
 if(rail){
  const prev=document.querySelector('#prevAdvisor'),next=document.querySelector('#nextAdvisor');
  const sync=()=>{if(prev)prev.disabled=rail.scrollLeft<2;if(next)next.disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2}; // port: guards
  function slide(direction){
   if(rail.children.length<2)return; // port: guard
   const width=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
   rail.scrollBy({left:direction*width*Math.max(1,Math.floor(rail.clientWidth/width)-1),behavior:isQuiet()?'instant':'smooth'})
  }
  watch(prev,'click',()=>slide(-1));watch(next,'click',()=>slide(1));
  watch(rail,'scroll',sync,{passive:true});watch(window,'resize',sync);sync();
  watch(rail,'keydown',e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   e.preventDefault();
   const current=Array.from(rail.children).indexOf(e.target);
   const k=Math.max(0,Math.min(rail.children.length-1,current+(e.key==='ArrowLeft'?-1:1)));
   rail.children[k].focus()
  })
 }
 const orbitSource=document.querySelector('#orbits');
 if(orbitSource){
  const orbit=freshCanvas(orbitSource); // port: fresh canvas, restored on cleanup
  const ctx=orbit.getContext('2d'),items=Array.from(document.querySelectorAll('.standard'));
  let requested=0,time=0,selected=0,step=0,stamp=0;
  const draw=ms=>{
   requested=0;
   if(!ctx)return;
   const rec=orbit.getBoundingClientRect(),w=rec.width,h=rec.height;
   if(!w||!h||rec.bottom<0||rec.top>innerHeight)return;
   const DPR=Math.min(2,window.devicePixelRatio||1);
   if(orbit.width!==Math.round(w*DPR)||orbit.height!==Math.round(h*DPR)){
    orbit.width=Math.round(w*DPR);orbit.height=Math.round(h*DPR);
   }
   const dt=stamp?Math.min(.05,(ms-stamp)*.001):.016;stamp=ms;
   if(!isQuiet())time+=dt;
   step=isQuiet()?selected:step+(selected-step)*Math.min(1,6*dt);
   ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,w,h);ctx.translate(w*.50,h*.5);
   const r=Math.min(w*.48,h*.48);
   for(let j=0;j<6;j++){
    ctx.save();ctx.rotate(j*Math.PI/3+.12*Math.sin(time*.36)-step*.24);
    let active=j===selected;
    ctx.beginPath();ctx.ellipse(r*.38,0,r*.53,r*(.17+.034*Math.sin(j+time*.38)),0,0,Math.PI*2);
    ctx.lineWidth=active?1.15:.77;ctx.strokeStyle=active?'#f7cc89':'#7496c79b';ctx.stroke();
    for(let k=0;k<345;k++){
     let t=k*2.39996+time*(.35+j*.014),size=1.02+Math.sin(k*35.6)*.065;
     ctx.globalAlpha=(.34+.28*Math.cos(t*2.4+k))*(active?1:.79);
     ctx.fillStyle=active?'#ffda99':'#8cc5ff';
     ctx.fillRect(r*(.38+size*.53*Math.cos(t)),r*size*(.17+.034*Math.sin(j+time*.38))*Math.sin(t),active?1.54:1.15,active?1.54:1.15)
    }
    ctx.globalAlpha=1;ctx.shadowColor=active?'#ffc061':'#69adff';ctx.shadowBlur=12;ctx.fillStyle=active?'#fff2c5':'#9ecdff';ctx.beginPath();ctx.arc(r*.914,0,active?4:2.2,0,Math.PI*2);ctx.fill();ctx.restore()
   }
   if(!isQuiet()&&!document.hidden)kick()
  };
  const kick=()=>{if(!requested)requested=requestAnimationFrame(draw)};
  for(const [i,item] of items.entries())watch(item,'toggle',()=>{
    if(!item.open)return;
    selected=i;items.forEach((node,j)=>{if(i!==j)node.open=false});kick()
  });
  watch(window,'scroll',kick,{passive:true});watch(window,'resize',kick);watch(document,'visibilitychange',kick);
  kick();stops.push(()=>cancelAnimationFrame(requested));
  stops.push(()=>restoreCanvas(orbit,orbitSource)); // port
 }
 return ()=>{for(const stop of stops)stop()}
}

// Pointer light follows the visitor across the full sky. It never captures input.
/**
 * Pointer light trail on `canvas#lightTrail` inside `root`. Returns a cleanup
 * function; a no-op when the canvas is missing.
 * @param {Element} root
 * @returns {() => void}
 */
export function skyTouch(root){
 const source=root.querySelector('#lightTrail');
 if(!source)return ()=>{};
 const sky=freshCanvas(source); // port: fresh canvas, restored on cleanup
 const ctx=sky.getContext('2d');
 if(!ctx){restoreCanvas(sky,source);return ()=>{}}
 let beam=[],raf=0,last=0,lastX,lastY;
 function update(){
  let d=Math.min(1.5,window.devicePixelRatio||1);
  sky.width=Math.max(1,Math.round(sky.clientWidth*d));sky.height=Math.max(1,Math.round(sky.clientHeight*d));
  ctx.setTransform(d,0,0,d,0,0);beam=[]
 }
 function emit(e){
  if(isQuiet()||document.hidden||e.target.closest('button,a,summary,dialog'))return;
  const b=sky.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  if(y<0||y>b.height*.75||x<0||x>b.width)return;
  const click=e.type==='pointerdown';
  const m=Math.hypot(x-(lastX??x),y-(lastY??y));
  lastX=x;lastY=y;
  const n=click?72:Math.min(10,1+Math.floor(m/4));
  for(let i=0;i<n;i++){
   let ang=Math.random()*Math.PI*2,s=(click?38:7)*(1+Math.random()*2.3);
   beam.push({x,y,u:s*Math.cos(ang),v:s*Math.sin(ang),z:.48+Math.random()*.88,size:Math.random()*1.3+.52,life:1,fade:.76+Math.random()*.74,warm:Math.random()<x/b.width})
  }
  if(beam.length>205)beam.splice(0,beam.length-205);
  if(!raf)raf=requestAnimationFrame(draw)
 }
 function draw(ms){
  raf=0;
  const delta=Math.min(.055,(ms-last)*.001);last=ms;
  ctx.clearRect(0,0,sky.clientWidth,sky.clientHeight);
  if(isQuiet())beam=[];
  ctx.globalCompositeOperation='lighter';
  for(const p of beam){
   p.life-=delta*p.fade;
   if(p.life<=0)continue;
   const move=delta*p.z;
   p.x+=move*(p.u-.56*p.v);p.y+=move*(p.v+.56*p.u);
   p.u*=1-delta*1.7;p.v*=1-delta*1.7;
   const r=Math.max(.12,p.size*p.z*p.life);
   ctx.fillStyle=p.warm?'#ffcb83':'#95ceff';
   ctx.globalAlpha=.109*p.life*p.life;ctx.beginPath();ctx.arc(p.x,p.y,4.2*r,0,Math.PI*2);ctx.fill();
   ctx.globalAlpha=.85*p.life;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill()
  }
  beam=beam.filter(p=>p.life>0);
  if(beam.length)raf=requestAnimationFrame(draw)
 }
 update();
 root.addEventListener('pointermove',emit,{passive:true});
 root.addEventListener('pointerdown',emit,{passive:true});
 window.addEventListener('resize',update,{passive:true});
 return ()=>{cancelAnimationFrame(raf);root.removeEventListener('pointermove',emit);root.removeEventListener('pointerdown',emit);window.removeEventListener('resize',update);restoreCanvas(sky,source)}
}
