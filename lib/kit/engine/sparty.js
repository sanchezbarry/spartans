/* eslint-disable react-hooks/rules-of-hooks, @typescript-eslint/no-unused-vars -- verbatim kit code: use() binds a WebGL program, not a React hook, and the kit names unused catch bindings */
/* Port of the SPARTANS Designer Kit Source/sparty.js (mountSparty), kept as
   close to the kit as possible; every change is marked "port:".
   Client only: nothing touches window or document at import time. */
import { isQuiet } from './runtime.js';
import { freshCanvas, restoreCanvas } from './dom.js';

/* SPARTY. The atlas is the original design sheet. Its upper-left square is
   the bind pose for each independently jointed surface. +Z faces the viewer. */
/**
 * Careers mascot: `.careers .character` holding the SPARTY <img> (the texture
 * atlas) and a <canvas>. Returns a cleanup function; a no-op when absent.
 * @returns {() => void}
 */
export function mountSparty(){ // port: the kit passed `()=>quiet`; isQuiet now comes from runtime.js
  const root=document.querySelector('.careers .character');
  if(!root)return ()=>{};
  const original=root.querySelector('canvas'), image=root.querySelector('img');
  if(!original||!image)return ()=>{};
  const canvas=freshCanvas(original); // port: fresh canvas, restored on cleanup

  function sculpt(light=false){
    const coords=[], normals=[], indices=[], specks=[];
    const {PI,sin,cos,hypot}=Math;
    let seed=159;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Loft an asymmetric closed volume through profiles [y, left, right,
    // axis depth, front radius, optional offset of the forward ridge].
    function loft(bone,sections,n=40,m=48){
      if(light){
        n=Math.max(sections.length*2,Math.round(n*.44));
        m=Math.max(10,Math.floor(m*.22)*2);
      }
      const start=coords.length/4;
      function point(t,a){
        const f=Math.min(sections.length-1.000001,Math.max(0,t)*(sections.length-1));
        const i=Math.floor(f), q=f-i;
        const A=sections[Math.max(0,i-1)],B=sections[i],C=sections[i+1],D=sections[Math.min(sections.length-1,i+2)];
        function s(j){
          const a=A[j]||0,b=B[j]||0,c=C[j]||0,d=D[j]||0;
          return b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*b-3*c+d-a)));
        }
        const l=s(1),r=s(2),u=cos(a),v=sin(a);
        const x=.5*(l+r+Math.max(1,r-l)*u)+s(5)*(1.-Math.sqrt(.015+u*u))/0.88;
        return [x,s(0),s(3)+v*s(4)*(v>0?1:.84)];
      }
      // Winding is outward. Finite differences preserve the curved highlights
      // across the front of the helmet and each individually faceted fin.
      for(let i=0;i<=n;i++){
        for(let j=0;j<m;j++){
          const t=i/n,a=2*PI*j/m;
          const p=point(t,a),c=point(t,a+.001),d=point(t+.001,a);
          if(i===n){const u=point(t-.001,a);for(let k=0;k<3;k++)d[k]=2*p[k]-u[k]}
          const ax=d[0]-p[0],ay=d[1]-p[1],az=d[2]-p[2],bx=c[0]-p[0],bz=c[2]-p[2];
          const x=ay*bz,y=az*bx-ax*bz,z=-ay*bx,L=hypot(x,y,z)||1;
          coords.push(...p,bone);
          normals.push(x/L,y/L,z/L);
          if(i){
            const k=start+(i-1)*m+j,h=start+(i-1)*m+(j+1)%m;
            indices.push(k,k+m,h,h,k+m,h+m);
          }
        }
      }
      for(const end of [0,n]){
        const v=start+end*m;
        for(let j=1;j<m-1;j++)indices.push(v,v+j+(end?1:0),v+j+(end?0:1));
      }
    }
    // Breastplate and rear shoulder
    loft(0,[[406,402,441,-79,16],[425,328,502,-76,56],[470,266,690,-71,103,65],
      [509,247,750,-58,138,85],[561,233,798,-43,177,110],[650,238,829,-36,209,120],
      [702,261,830,-32,216,109],[788,273,816,-35,224,110],[888,280,789,-45,220,104],
      [952,267,772,-48,208,96],[1060,246,780,-51,197,100]],56,80);
    loft(1,[[545,749,782,-93,19],[569,724,828,-97,45],[616,724,868,-98,67],
      [697,749,884,-100,79],[760,765,877,-96,61],[847,755,884,-115,65],
      [960,734,917,-130,77],[1080,705,974,-148,82]],36,42);
    // Near arm and separately sprung shoulder plate
    loft(2,[[485,248,356,102,52],[518,200,416,119,98],[591,169,431,124,133],
      [683,125,396,127,114],[766,84,332,122,111],[889,35,315,124,90],
      [1080,-34,310,128,78]],39,48);
    loft(3,[[425,317,351,94,10],[435,293,408,113,60],[457,269,447,124,90],
      [485,228,471,133,135],[511,198,482,138,151],[568,176,491,143,162],
      [612,159,489,144,165],[656,136,471,133,141],[695,124,452,127,119],
      [721,113,401,107,73],[731,102,319,83,56],[749,94,221,71,42],[765,97,162,65,19]],50,64);
    // Neck under the articulated head
    loft(4,[[258,494,563,-29,44],[287,483,616,-29,81],[339,483,655,-22,102],
      [374,465,660,-22,110],[409,441,661,-25,135],[462,420,672,-26,133],
      [496,479,694,-19,121],[534,579,702,26,105],[579,666,689,95,46]],44,50);
    // Helmet skull, peak and right cheek
    loft(5,[[116,596,631,3,19],[119,574,646,4,31],[135,536,682,7,68,8],
      [161,507,666,9,105,14],[189,486,693,11,131,19],[232,470,717,15,163,32],
      [274,465,726,56,143,43],[288,467,727,76,131,45],[302,505,723,95,116,47],
      [332,527,717,111,104,39],[364,527,700,118,98,35],[381,530,690,126,88,32],
      [411,578,678,133,83,18],[440,613,670,149,71,10],[457,633,662,163,56,6]],76,86);
    loft(5,[[306,696,721,118,26],[337,683,716,128,43],[373,676,706,139,40],
      [420,674,696,153,36],[451,678,689,162,24],[470,682,684,169,11]],30,24);
    // Crystal crest. Each vane has real thickness and moves with the skull.
    [
      [[18,688,695],[24,685,719],[32,682,737],[66,672,713],[111,657,688],[133,652,675]],
      [[14,644,658],[18,621,666],[67,618,653],[124,613,640]],
      [[23,593,601],[33,566,607],[80,572,606],[127,576,602]],
      [[48,543,548],[65,520,553],[108,538,563],[146,550,570]],
      [[83,502,505],[108,482,514],[139,497,531],[164,515,544]],
      [[129,467,469],[143,464,484],[181,503,525]],
      [[150,459,464],[179,446,498],[211,495,508]],
      [[186,448,452],[207,444,493],[228,481,495]],
      [[204,439,444],[216,437,478],[233,434,486],[237,470,481]],
      [[229,448,456],[243,437,478],[260,466,481]],
      [[246,469,477],[255,431,482],[279,431,443],[285,433,435]],
      [[263,465,477],[293,432,473],[322,432,438],[326,432,434]]
    ].forEach((rows,i)=>loft(6,rows.map(([y,l,r])=>[y,l,r,13-i*5,Math.min(14,(r-l)*.5)]),15,16));

    if(light)return {coords,indices,normals};
    // Shards lifted from the actual surfaces, free particles and three
    // inclined orbital paths. All share the same camera and depth buffer.
    for(let i=0;i<7600;i++){
      const k=Math.floor(random()*coords.length/4);
      if(normals[3*k+2]<.1)continue;
      specks.push(...coords.slice(k*4,k*4+4),random(),random(),random(),0);
    }
    for(let i=0;i<3;i++)for(let j=0;j<2100;j++){
      specks.push(j/2100,i,0,-1,random(),random(),random(),1);
    }
    for(let i=0;i<4900;i++){
      specks.push(random(),Math.floor(random()*7),random(),-2,random(),random(),random(),2);
    }
    return {coords:new Float32Array(coords),normals:new Float32Array(normals),
      indices:new Uint16Array(indices),specks:new Float32Array(specks)};
  }

  const common=`
    precision highp float;
    uniform mediump float T,entry;
    uniform float scroll,size;
    uniform mediump vec2 aim;
    mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    vec3 rig(vec4 joint){
      vec3 p=joint.xyz;
      float b=joint.w;
      float breath=sin(T*1.35)+.18*sin(T*2.7);
      float pose=scroll-.5;
      float awaken=1.-entry;
      if(b>3.5){
        // Head tracks independently, with a flexible neck at the collar.
        float w=b>4.5?1.:1.-smoothstep(301.,501.,p.y);
        p-=vec3(571.,360.,15.);
        p.xz=rot(w*(-.08*aim.x+.048*sin(.71*T)-.076*pose-.076*awaken))*p.xz;
        p.yz=rot(w*(-.055*aim.y+.031*cos(.94*T)-.105*pose-.111*awaken))*p.yz;
        p.xy=rot(w*(.024*sin(T*.97)+.052*aim.x+.103*pose+.12*awaken))*p.xy;
        p+=vec3(571.,360.,15.);
      }else if(b>1.5){
        p-=vec3(346.,557.,128.);
        float flex=.028*breath+.083*pose+.038*aim.y+.075*awaken;
        p.xy=rot(flex*(b>2.5?.83:1.23))*p.xy;
        p.yz=rot(.046*breath+.11*pose+.068*aim.y)*p.yz;
        p+=vec3(346.,557.-5.*breath,128.);
      }else if(b>.5){
        p-=vec3(780.,604.,-90.);
        p.xy=rot(-.068*pose+.017*sin(T*1.35+.4))*p.xy;
        p+=vec3(780.,604.-4.*breath,-90.);
      }
      p.y-=5.*breath*(1.-smoothstep(460.,1000.,p.y));
      p-=vec3(514.,513.,50.);
      p.xz=rot(-.062*aim.x-.103*pose+.019*sin(.48*T)-.075*awaken)*p.xz;
      p.yz=rot(-.033*aim.y-.025*cos(.55*T)-.043*pose)*p.yz;
      return p;
    }
    vec4 camera(vec3 p){
      float w=1.-p.z*.000083;
      return vec4(p.xy*vec2(.001838,-.001838)-vec2(0.,.037)*w,-p.z*.001,w);
    }
  `;
  const bodyVS=common+`
    attribute vec4 joint;
    attribute vec3 normal;
    varying mediump vec3 N;
    varying mediump vec2 uv;
    varying mediump float metal;
    void main(){
      vec3 v=rig(joint);
      gl_Position=camera(v);
      uv=joint.xy/vec2(1536.,1024.);
      N=normal;
      metal=step(4.5,joint.w);
    }
  `;
  const bodyFS=`
    precision mediump float;
    uniform sampler2D plate;
    uniform mediump float T,entry;
    uniform mediump vec2 aim;
    varying mediump vec3 N;
    varying mediump vec2 uv;
    varying mediump float metal;
    void main(){
      vec3 col=texture2D(plate,clamp(uv,vec2(0.),vec2(.665,.998))).rgb;
      vec2 q=uv*vec2(1.5,1.);
      vec3 n=normalize(N);
      float facing=clamp(n.z,0.,1.);
      float contour=pow(1.-facing,2.);
      float bright=max(col.r,max(col.b,col.g));
      vec3 halfDir=normalize(vec3(.5*sin(T*.83)+aim.x*.38,-.44+aim.y*.4,.95));
      float gloss=pow(max(0.,dot(n,halfDir)),26.);
      float streak=pow(max(.0,cos(14.*q.x-6.2*q.y-1.86*T-1.6*aim.x)),20.);
      float visor=metal*smoothstep(.23,.30,q.y)*(1.-smoothstep(.405,.46,q.y))*max(0.,col.b-col.r);
      float wave=1.-smoothstep(.0,.1,abs(q.y+.19*q.x-1.21*entry));
      col*=smoothstep(-.15,.14,n.z)*.84+.16;
      col*=.95+.09*facing+.18*gloss+.26*streak+(.37+.33*sin(T*2.4))*visor;
      col+=vec3(.15,.57,1.)*(.087*contour+.16*gloss+.45*wave)*(.18+bright);
      col*=smoothstep(.0,.1,q.x)*(1.-smoothstep(.90,1.0,q.y));
      gl_FragColor=vec4(col,smoothstep(.0,.09,max(col.r,max(col.g,col.b))));
    }
  `;
  const dustVS=common+`
    attribute vec4 joint,seed;
    varying mediump vec3 tint;
    void main(){
      vec3 p;
      float width=2.;
      float fade=1.;
      vec3 ice=vec3(.29,.74,1.);
      tint=ice;
      if(seed.w<.5){
        p=rig(joint);
        float dissolve=1.-smoothstep(.06+.36*seed.x,.63+.36*seed.x,entry);
        float free=smoothstep(.82,.97,seed.y);
        float phase=6.283*seed.x+T*(.7+.52*seed.z);
        p+=vec3(50.*cos(phase),-45.+27.*sin(phase),53.+28.*sin(phase))*(free+4.*dissolve);
        p.z+=2.;
        fade=(dissolve+.48*free)*(.55+.45*cos(phase*3.));
        width=1.6+3.8*pow(seed.z,8.);
        tint=mix(ice,vec3(1.,.64,.38),step(.82,seed.x));
      }else if(seed.w<1.5){
        float j=joint.y;
        float arc=joint.x;
        float a=6.283*arc+(1.-j)*1.7+T*(.21+.044*j);
        float r=231.+58.*j;
        p=vec3(cos(a)*r,sin(a)*r*.945,0.);
        p.xz=rot(.31-.35*j+.13*aim.x-.11*scroll)*p.xz;
        p.yz=rot(.37-.27*j+.1*aim.y)*p.yz;
        p+=vec3(45.-aim.x*24.,-173.-aim.y*24.,-205.);
        float tail=exp(-arc*22.);
        float star=1.-smoothstep(.0,.0022,arc);
        width=1.25+1.25*tail+6.*star;
        fade=.14+.78*tail+star;
        if(arc>.65 && mod(floor(arc*2100.),8.)>0.)fade=0.;
        tint=mix(ice,vec3(1.,.64,.36),step(.5,j));
      }else{
        // Particle filaments drift around the upper arm and trail the turn.
        float j=joint.y;
        float q=fract(joint.x+.019*T);
        float phase=q*5.23+.63*j+.37*T;
        float loose=pow(seed.z,5.);
        p=vec3(q*(j>3.5?995.:680.)-555.,-68.+j*78.+91.*sin(phase),32.+277.*cos(phase));
        p+=vec3(seed.x-.5,seed.y-.5,joint.z-.5)*(9.+219.*loose);
        if(j<3.5){
          p.y+=29.*sin(q*7.+j+T*.23);
          p.z-=106.;
        }
        p.xz=rot(.18*scroll+.074*aim.x)*p.xz;
        p.y+=aim.y*36.+16.*sin(q*12.+T);
        width=1.75+3.2*pow(seed.x,12.);
        fade=(.17+.68*pow(seed.x,18.))*(.61+.39*cos(T*2.+seed.y*6.))*(1.-smoothstep(.51,1.,q));
        tint=mix(ice,vec3(.71,.49,1.),seed.y);
      }
      fade*=1.-smoothstep(430.,535.,max(abs(p.x),abs(p.y)));
      gl_Position=camera(p);
      gl_PointSize=clamp(width*size,1.,12.);
      tint*=fade*clamp(1.4/size,1.,2.3);
    }
  `;
  const dustFS=`
    precision mediump float;
    varying mediump vec3 tint;
    void main(){
      vec2 v=gl_PointCoord-.5;
      float fall=max(0.,1.-dot(v,v)*4.);
      gl_FragColor=vec4(tint,min(1.,max(tint.r,max(tint.g,tint.b))))*fall*fall;
    }
  `;

  // If a device has WebGL disabled, project the same jointed surfaces with
  // a smaller software depth buffer. Sampling stays within the original atlas.
  function software(){
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable');
    const atlas=document.createElement('canvas');
    atlas.width=atlas.height=1024;
    const src=atlas.getContext('2d');
    src.drawImage(image,0,0);
    const pixels=src.getImageData(0,0,1024,1024).data;
    const {coords:j,indices,normals}=sculpt(true),view=new Float32Array(j.length);
    const {sin,cos,max,min,round}=Math;
    let depth,buffer,w=0,last=-1;
    function frame(t,x,y,s,e){
      const n=min(640,round(canvas.clientWidth*1.36));
      if(w!==n){
        canvas.width=canvas.height=w=n;
        depth=new Float32Array(w*w);
        buffer=ctx.createImageData(w,w);
      }else if(t&&t-last<.038)return;
      last=t;
      const px=buffer.data;
      depth.fill(-1000);px.fill(0);
      const b=sin(1.35*t),turn=s-.5;
      const a=-.064*x-.105*turn+.023*sin(.48*t)-.076*(1-e);
      const pan=-.078*x+.045*sin(.71*t)-.075*turn-.075*(1-e);
      const nod=-.054*y+.029*cos(.94*t)-.105*turn-.105*(1-e);
      const roll=.024*sin(.97*t)+.05*x+.1*turn+.12*(1-e);
      const lift=.029*b+.084*turn+.036*y+.075*(1-e);
      const scale=.000919*w;
      for(let i=0;i<j.length;i+=4){
        let X=j[i],Y=j[i+1],Z=j[i+2],bone=j[i+3],u;
        if(bone>=4){
          const f=bone>=5?1:max(0,min(1,(501-Y)/200));
          X-=571;Y-=360;Z-=15;
          u=X*cos(f*pan)-Z*sin(f*pan);Z=X*sin(f*pan)+Z*cos(f*pan);X=u;
          u=Y*cos(f*nod)-Z*sin(f*nod);Z=Y*sin(f*nod)+Z*cos(f*nod);Y=u;
          u=X*cos(f*roll)-Y*sin(f*roll);Y=X*sin(f*roll)+Y*cos(f*roll);
          X=u+571;Y+=360;Z+=15;
        }else if(bone>=2){
          X-=346;Y-=557;
          u=X*cos(lift)-Y*sin(lift);Y=X*sin(lift)+Y*cos(lift);
          X=u+346;Y+=557-5*b;
        }else if(bone===1)Y-=4*b;
        X-=514;Y-=513+5*b*max(0,min(1,(1000-Y)/540));Z-=50;
        u=X*cos(a)-Z*sin(a);Z=X*sin(a)+Z*cos(a);
        const k=scale/(1-Z*.000083);
        view[i]=w*.5+u*k;view[i+1]=w*.5185+Y*k;
        view[i+2]=Z;view[i+3]=max(.19,min(1,normals[i/4*3+2]*4+.34));
      }
      for(let i=0;i<indices.length;i+=3){
        const h=4*indices[i],k=4*indices[i+1],l=4*indices[i+2];
        const ax=view[h],ay=view[h+1],bx=view[k],by=view[k+1],cx=view[l],cy=view[l+1];
        const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
        if(area<.002)continue;
        const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(w-1,Math.floor(max(ax,bx,cx)));
        const y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(w-1,Math.floor(max(ay,by,cy)));
        const dx=(cy-ay)/area,dy=(ax-cx)/area,ex=(ay-by)/area,ey=(bx-ax)/area;
        for(let v=y0;v<=y1;v++){
          let d=(x0-ax)*dx+(v-ay)*dy,g=(x0-ax)*ex+(v-ay)*ey;
          for(let u=x0;u<=x1;u++,d+=dx,g+=ex){
            const f=1-d-g;
            if(d<-.00001||g<-.00001||f<-.00001)continue;
            const idx=v*w+u,z=f*view[h+2]+d*view[k+2]+g*view[l+2];
            if(z<=depth[idx])continue;
            depth[idx]=z;
            const U=max(0,round(f*j[h]+d*j[k]+g*j[l])),V=round(f*j[h+1]+d*j[k+1]+g*j[l+1]);
            if(V>1023)continue;
            const from=(U+1024*V)*4,to=4*idx;
            const light=(f*view[h+3]+d*view[k+3]+g*view[l+3])*min(1,(1024-V)*.01,U*.01);
            px[to]=pixels[from]*light;px[to+1]=pixels[from+1]*light;px[to+2]=pixels[from+2]*light;px[to+3]=255;
          }
        }
      }
      ctx.putImageData(buffer,0,0);
      ctx.save();
      ctx.globalCompositeOperation='destination-over';
      ctx.translate(w*(.549-.016*x),w*(.36-.017*y));
      for(let i=0;i<3;i++){
        const r=scale*(222+i*55),angle=i*2.1+.24*t;
        ctx.strokeStyle=i?'#fdaf7844':'#4ecbfa55';
        ctx.beginPath();ctx.arc(0,0,r,angle,angle+4.7);ctx.stroke();
        ctx.fillStyle=i?'#ffbf95':'#65d5ff';
        ctx.beginPath();ctx.arc(cos(angle)*r,sin(angle)*r,1.35,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    return {frame,close(){}};
  }

  function renderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return software();
    const mesh=sculpt();
    function buffer(data,target=gl.ARRAY_BUFFER){
      const b=gl.createBuffer();
      gl.bindBuffer(target,b);
      gl.bufferData(target,data,gl.STATIC_DRAW);
      return b;
    }
    function program(vs,fs){
      const p=gl.createProgram();
      for(const [src,type] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,src);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);
        gl.deleteShader(shader);
      }
      gl.bindAttribLocation(p,0,'joint');
      gl.bindAttribLocation(p,1,vs===bodyVS?'normal':'seed');
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const keys=['T','scroll','size','entry','aim'];
      return [p,...keys.map(k=>gl.getUniformLocation(p,k))];
    }
    const body=program(bodyVS,bodyFS),dust=program(dustVS,dustFS);
    const joint=buffer(mesh.coords),normal=buffer(mesh.normals),speck=buffer(mesh.specks);
    buffer(mesh.indices,gl.ELEMENT_ARRAY_BUFFER);
    const count=mesh.indices.length,points=mesh.specks.length/8;
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE,gl.ONE);
    function frame(t,x,y,progress,enter){
      const size=Math.max(1,Math.min(1240,Math.round(canvas.clientWidth*Math.min(2,window.devicePixelRatio||1))));
      if(canvas.width!==size||canvas.height!==size){
        canvas.width=canvas.height=size;
        gl.viewport(0,0,size,size);
      }
      function use([p,time,scroll,res,entry,aim]){
        gl.useProgram(p);
        gl.uniform1f(time,t);
        gl.uniform1f(scroll,progress);
        gl.uniform1f(res,size/865);
        gl.uniform1f(entry,enter);
        gl.uniform2f(aim,x,y);
      }
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      use(body);
      gl.bindBuffer(gl.ARRAY_BUFFER,joint);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,normal);
      gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
      use(dust);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.bindBuffer(gl.ARRAY_BUFFER,speck);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0);
      gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
      gl.drawArrays(gl.POINTS,0,points);
    }
    function close(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
    return {frame,close};
  }

  let scene,active=true,raf=0,tx=0,ty=0,x=0,y=0,t=0,stamp=0;
  const clamp=v=>Math.max(-1,Math.min(1,v));
  function target(e){
    if(isQuiet())return;
    const b=canvas.getBoundingClientRect();
    tx=clamp(1.6*(e.clientX-b.left)/b.width-.92);
    ty=clamp(1.6*(e.clientY-b.top)/b.height-.54);
  }
  function reset(){tx=ty=0}
  function tick(ms){
    raf=0;
    if(!active||document.hidden||!image.complete||!image.naturalWidth)return;
    const box=canvas.getBoundingClientRect();
    if(box.bottom<=0||box.top>=innerHeight||box.width<=0){stamp=0;return}
    const quiet=isQuiet();
    const dt=stamp?Math.min(.055,(ms-stamp)/1000):0;
    stamp=ms;
    if(!quiet){
      const ease=1-Math.exp(-5.4*dt);
      t+=dt;
      x+=ease*(tx-x);
      y+=ease*(ty-y);
    }
    const progress=quiet ? .5 : Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight+box.height)));
    try{
      if(!scene){
        scene=renderer();
        canvas.style.background='radial-gradient(ellipse 44% 42% at 53% 40%,#17477e88,transparent 99%)';
      }
      scene.frame(quiet?0:t,quiet?0:x,quiet?0:y,progress,quiet?1:1-Math.pow(1-Math.min(t/2,1),3));
      image.style.opacity='0';
      canvas.style.visibility='visible';
    }catch(err){
      image.style.opacity='';
      canvas.style.visibility='hidden';
      active=false;
      return;
    }
    if(!quiet)kick();
  }
  function kick(){if(active&&!raf)raf=requestAnimationFrame(tick)}
  function lost(e){
    e.preventDefault();
    image.style.opacity='';
    canvas.style.visibility='hidden';
    active=false;
    scene=null;
  }
  function restore(){active=true;kick()}
  const events=[[window,'pointermove',target],[document,'pointerleave',reset],[window,'scroll',kick],
    [window,'resize',kick],[document,'visibilitychange',kick],[image,'load',kick],
    [canvas,'webglcontextlost',lost],[canvas,'webglcontextrestored',restore]];
  for(const [el,type,fn] of events)el.addEventListener(type,fn,{passive:type!=='webglcontextlost'});
  kick();
  return ()=>{
    active=false;
    if(raf)cancelAnimationFrame(raf);
    for(const [el,type,fn] of events)el.removeEventListener(type,fn);
    if(scene)scene.close();
    canvas.style.background='';
    image.style.opacity='';
    canvas.style.visibility='hidden';
    restoreCanvas(canvas,original); // port
  };
}
