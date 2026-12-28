/* eslint-disable */
// Ported verbatim from the SPARTANS Designer Kit Source/motion.js. Do not edit
// the body below; it must stay byte-identical to the kit so the visuals match.
// The only addition is the ES module export at the end. Nothing here touches
// window or document at import time.
/* SPARTANS • continuous journey. All geometry is generated on device.
   Coordinate system for the articulated character: image-space millimetres
   in the original 1024 square, z towards the viewer. */
const atlas=(()=>{
const {sin,cos,PI,sqrt,hypot,abs,floor,min,max,pow}=Math, TAU=2*PI;
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const mix=(a,b,t)=>a+(b-a)*t, sat=t=>max(0,min(1,t)), smooth=t=>sat(t)**2*(3-2*sat(t));
function at(rows,t){
 let k=t*(rows.length-1),i=floor(k),f=k-i;
 let a=rows[max(0,i-1)], b=rows[i],c=rows[min(i+1,rows.length-1)],d=rows[min(i+2,rows.length-1)];
 return b.map((v,j)=>v+.5*f*((c[j]-a[j])+f*((2*a[j]-5*v+4*c[j]-d[j])+f*(3*(v-c[j])+d[j]-a[j]))))
}
function sculpt(){
 let verts=[],faces=[],parts=[],areas=[],tri=[],sum=0;
 // Each part is a continuous surface with independent front and back profiles.
 // Segments share rings, including at the angular seam. The two poles are capped.
 function build(name,bone,n,m,surface,amount=1){
  let start=verts.length/4,first=faces.length/3;
  function face(i,j,k){
   faces.push(i,j,k);
   let X=verts[4*i],Y=verts[4*i+1],Z=verts[4*i+2],ax=verts[4*j]-X,ay=verts[4*j+1]-Y,bx=verts[4*k]-X,by=verts[4*k+1]-Y;
   let area=abs(ax*by-ay*bx);
   if(area>.00001&&Z>=-139){sum+=area*amount;areas.push(sum);tri.push(i*4,j*4,k*4)}
  }
  for(let a=0;a<=n;a++)for(let b=0;b<m;b++){
   let pos=surface(a/n,b*TAU/m);
   verts.push(...pos,bone);
   if(a){let i=start+(a-1)*m+b,j=start+(a-1)*m+(b+1)%m;face(i,j,i+m);face(j,j+m,i+m)}
  }
  for(let top of [false,true]){
   let i=start+(top?n:0)*m, pole=verts.length/4;
   for(let c=0;c<3;c++){let v=0;for(let b=0;b<m;b++)v+=verts[(i+b)*4+c];verts.push(v/m)}verts.push(bone);
   for(let b=0;b<m;b++){let u=i+b,v=i+(b+1)%m;top?face(pole,u,v):face(pole,v,u)}
  }
  parts.push({name,bone,start,count:verts.length/4-start,first,triangles:faces.length/3-first});
 }
 function form(name,bone,sections,n,m,detail,amount){
  build(name,bone,n,m,(t,a)=>{
   let [y,l,r,z,f,back]=at(sections,t),x=mix(l,r,.5+.5*cos(a)),k=sin(a);
   return [x,y,z+k*(k>0?f:back)+(detail&&k>0?detail(x,y,k):0)]
  },amount)
 }
 function stroke(name,bone,rows,n=34,m=14,amount=1){
  build(name,bone,n,m,(t,a)=>{
   let [x,y,z,r,h]=at(rows,t),p=at(rows,max(0,t-.002)),q=at(rows,min(1,t+.002));
   let u=q[0]-p[0],v=q[1]-p[1],l=hypot(u,v)||1;
   return [x+v/l*cos(a)*r,y-u/l*cos(a)*r,z+sin(a)*(h||r)]
  },amount)
 }
 const bump=(x,y,c,d,w,h)=>Math.exp(-(((x-c)/w)**2+((y-d)/h)**2));
 form('Thorax',0,[[472,434,510,-75,36,42],[506,342,561,-61,107,79],[559,297,658,-40,141,141],[609,289,753,-32,168,177],[672,294,790,-27,178,183],[731,306,832,-19,191,172],[797,316,854,-12,208,159],[878,332,811,-15,179,147],[968,344,791,-24,162,139],[1075,343,775,-25,167,130]],52,64,(x,y,k)=>k*(25*bump(x,y,636,730,141,137)-16*bump(x,y,754,759,45,192)));
 form('Neck',1,[[245,464,593,-36,103,83],[356,483,617,-43,108,93],[415,480,626,-47,104,99],[472,444,608,-59,135,115],[550,380,636,-48,139,107],[593,343,699,-52,163,113]],25,46);
 form('Shoulder and upper arm',0,[[499,285,357,84,32,28],[520,242,421,98,104,96],[591,195,465,112,128,129],[658,183,467,118,133,139],[735,207,398,122,113,102],[844,224,376,127,99,93],[988,227,359,147,84,80],[1051,259,361,153,73,71]],50,46);
 form('Cranium and face',2,[[19,590,640,-21,20,21],[29,547,685,-18,62,61],[61,491,744,-12,119,119],[112,459,775,-3,153,152],[175,452,790,3,173,155],[223,456,785,9,177,148],[259,461,778,16,172,138],[299,490,753,22,161,124],[345,515,743,29,143,106],[374,547,714,42,126,98],[401,589,688,55,98,77],[424,625,667,75,59,53],[433,646,656,86,19,18]],89,98,(x,y,k)=>k*(
    26*bump(x,y,707,272,87,173)+22*bump(x,y,701,305,19,56)+37*bump(x,y,704,331,19,13)+9*bump(x,y,682,334,14,10)
   -16*bump(x,y,648,249,44,26)-12*bump(x,y,743,282,21,13)+12*bump(x,y,649,215,54,11)
   +20*bump(x,y,598,296,41,50)+11*bump(x,y,732,318,21,28)+17*bump(x,y,676,365,39,9)+13*bump(x,y,671,377,33,9)
   +14*bump(x,y,647,401,38,23)-9*bump(x,y,564,241,38,54)+8*bump(x,y,747,155,27,32)),1.75);
 form('Ear',2,[[191,472,492,76,8,5],[209,460,503,93,37,23],[260,470,511,100,36,24],[288,494,513,101,18,14]],17,18);
 // Projected diadem follows the skull. Relief of the original emblem stays in its own orbit.
 stroke('Tiara',2,[[485,105,78,3],[566,87,124,7],[654,99,142,7],[709,131,142,5],[740,176,142,4],[753,182,126,2]],41,10,1.45);
 stroke('Temples',2,[[511,280,137,1],[516,192,144,5],[550,149,173,5],[638,119,175,6],[704,135,165,4],[735,183,154,3]],35,10,1.44);
 form('Tiara seal',2,[[129,741,750,160,8,4],[142,732,763,162,19,17],[163,735,769,157,21,16],[182,750,760,150,9,8]],17,22,null,2);
 stroke('Forearm',3,[[240,1051,196,19,25],[277,1005,212,62,65],[357,997,246,52,53],[492,1003,273,42,48],[633,964,292,37,46],[731,918,304,31,35],[792,885,312,34,36],[828,863,316,29,25]],50,32);
 stroke('Palm',4,[[751,908,311,18],[802,876,320,43,32],[854,862,330,47,33],[896,869,334,33,31],[945,852,332,27,22],[976,834,324,14,13]],37,26,1.4);
 stroke('Thumb',4,[[793,863,310,16],[843,819,316,15],[880,801,315,12],[913,775,307,10],[922,766,305,2]],23,12,1.8);
 stroke('Index',4,[[881,873,324,10],[918,842,316,17],[940,783,311,10],[952,749,303,2]],21,12,2);
 stroke('Middle',4,[[903,880,343,8],[943,851,341,18],[974,805,336,13],[993,756,320,10],[1007,741,315,2]],22,12,2);
 stroke('Ring',4,[[923,879,343,8],[970,839,345,14],[1002,789,334,12],[1020,766,323,7],[1025,757,320,2]],18,12,2);
 stroke('Little finger',4,[[935,883,349,5],[956,862,349,11],[981,846,342,9],[1002,831,337,2]],16,12,2);
 // Hair trails have independent depth and flex at the tips.
 const locks=[
 [[592,45,-74,22],[472,103,-91,42],[367,208,-115,34],[208,258,-135,27],[66,228,-131,34],[-70,153,-100,10]],
 [[482,139,-71,33],[390,233,-61,51],[294,279,-66,47],[186,332,-75,33],[61,315,-57,35],[-20,294,-117,7]],
 [[479,206,-70,51],[379,309,-80,54],[259,393,-96,47],[112,399,-88,48],[-25,441,-48,22]],
 [[500,229,-113,60],[429,346,-101,54],[315,438,-67,57],[186,453,-38,45],[76,495,-11,52],[-22,557,-72,13]],
 [[463,243,-51,25],[406,381,-75,36],[279,496,-45,61],[134,533,-51,51],[-54,696,11,28]],
 [[480,309,-121,33],[448,419,-107,56],[345,483,-125,43],[210,591,-94,64],[99,670,-79,48],[-34,784,-104,17]],
 [[374,467,-118,30],[267,560,-97,41],[165,690,-90,53],[70,810,-25,42],[-31,883,32,2]],
 [[269,570,-104,55],[177,749,-110,42],[151,878,-55,29],[42,1017,20,3]]
 ];
 locks.forEach((l,i)=>stroke('Filament '+(i+1),5,l.map(([x,y,z,r])=>[x,y,z,r,r*.38]),43,14,.44));
 const buf=new Float32Array(verts),index=new Uint16Array(faces);
 if(verts.length/4>65535)throw RangeError('Character index range');
 function sample(r){
  let pick=r()*sum,i=0,j=areas.length-1;
  while(i<j){let k=(i+j)>>1;if(areas[k]<pick)i=k+1;else j=k}
  let a=tri[i*3],b=tri[i*3+1],c=tri[i*3+2],s=sqrt(r()),v=s*r(),u=s-v;
  let val=k=>buf[a+k]*(1-s)+buf[b+k]*u+buf[c+k]*v;
  return [val(0),val(1),val(2),buf[a+3]]
 }
 return {buf,index,parts,sample}
}


function maker(seed){
 let r=seeded(seed),list=[],sum=0;
 const add=(weight,fn)=>{sum+=weight;list.push([sum,fn])};
 function sample(){
  let p=r()*sum,l=0,h=list.length-1;
  while(l<h){let m=(l+h)>>1;if(list[m][0]<p)l=m+1;else h=m}
  return list[l][1](r(),r(),r())
 }
 const wig=()=>r()+r()+r()-1.5;
 function line(a,b,t=.25,w=.006,f=1){
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  add(hypot(dx,dy,dz)*f,u=>[a[0]+dx*u+wig()*w,a[1]+dy*u+wig()*w,a[2]+dz*u+wig()*w,t])
 }
 function path(row,t,w,f){for(let i=1;i<row.length;i++)line(row[i-1],row[i],t,w,f)}
 function quad(a,b,c,d,t=.2,f=1,edge=true){
  if(edge)path([a,b,c,d,a],t,.006,.72);
  let area=hypot(...a.map((v,i)=>b[i]-v))*hypot(...a.map((v,i)=>d[i]-v));
  add(area*f*4,(u,v)=>[...a.map((x,i)=>mix(mix(x,b[i],u),mix(d[i],c[i],u),v)),t+2])
 }
 function ring(x,y,z,a,b,t,w=.009,f=1,start=0,range=TAU){
  add((a+b)*.5*abs(range)*f,u=>{let l=start+range*u;return [x+a*cos(l)+wig()*w,y+b*sin(l)+wig()*w,z+wig()*w,t]})
 }
 function oval(x,y,z,a,b,c,t,f=1){
  add((a*b+b*c+c*a)*7*f,(u,v)=>{let q=v*2-1,p=sqrt(1-q*q);return [x+a*cos(TAU*u)*p,y+b*q,z+c*sin(TAU*u)*p,t]})
 }
 function tube(a,b,w,v,t,d=1){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy)||.001;
  add(l*(w+v)*d*12,(u,k)=>{let h=mix(w,v,u),q=h*cos(k*TAU);return [a[0]+dx*u-q*dy/l,a[1]+dy*u+q*dx/l,a[2]+dz*u+h*sin(k*TAU),t]})
 }
 return {add,sample,line,path,quad,ring,oval,tube,r,wig}
}
function symbol(){
 const m=maker(67),{add,wig,r}=m;
 // The measured silhouette is preserved as separate dense edges and diffuse dust.
 function band(length,fn){
  add(length,(u,v,j)=>{
   let q=j<.219?(v<.5?-1:1)*(.974+wig()*.038):2*v-1;
   let [x,y]=fn(u,q*9.44);x=(x-442)/204.6;y=(204.6-y)/204.6;
   const z=.599*Math.sqrt(Math.max(0,1-x*x-y*y))+(r()-.5)*.035;
   return [x,y,z,(j<.219?1:0)+.01*r()]
  })
 }
 const arc=(radius,start,angle)=>band(radius*angle,(u,k)=>[442+(radius+k)*cos(start+angle*u),204.6+(radius+k)*sin(start+angle*u)]);
 function beam(x,y,X,Y){let d=X-x,e=Y-y,l=hypot(d,e);band(l,(u,k)=>[x+u*d-e/l*k,y+u*e+d/l*k])}
 arc(194.5,0,TAU);arc(155.58,PI,PI-.536);arc(155.58,0,2.56);
 beam(277,204.6,605,204.6);beam(308,296,444,132);beam(439,132,546,260);
 add(3470,(u,v,k)=>{
  let b=u*TAU;
  if(k<.33){
   let rho=.9+.156*Math.abs(wig())+1.61*v**3+.041*wig();
   return [rho*cos(b),rho*sin(b),.44*wig(),2.1]
  }
  if(k<.88){
   let rho=[1.78,2.57,3.45,4.82][floor(r()*4)]+wig()*.036+.43*wig()*v**3;
   return [b,rho,.023*wig()+.215*wig()*v**3,3.1]
  }
  return [(u-.5)*9.4,(v-.5)*4.6,(r()-.5)*4,4.1]
 });
 return m
}
function house(){
 const m=maker(80),{line,path,quad,oval,ring}=m;
 for(let z of [-.62,.53]){
  let A=[-.79,-.62,z],B=[.79,-.62,z],C=[.79,.24,z],D=[-.79,.24,z],E=[0,.88,z];
  quad(A,B,C,D,.11,.72);path([D,E,C],.65,.01,1.52);
  for(let k=-5;k<=5;k++)line([.12*k,.252,z],[.12*k,.85-abs(k)*.098,z],.16,.003,.24)
 }
 for(let s of [-1,1]){
  quad([s*.79,-.62,-.62],[s*.79,.24,-.62],[s*.79,.24,.53],[s*.79,-.62,.53],.12,.74);
  quad([s*.92,.17,-.73],[0,.91,-.73],[0,.91,.65],[s*.92,.17,.65],.42,.9);
  for(let k=0;k<19;k++)line([0,.90,k*.074-.71],[s*.92,.16,k*.074-.71],.24,.003,.37);
  line([s*.92,.16,.65],[0,.91,.65],.93,.009,1.4);
  for(let k=0;k<3;k++){
   let z=-.53+k*.347;
   quad([s*.8,-.315,z],[s*.8,.058,z],[s*.8,.058,z+.232],[s*.8,-.315,z+.232],.88,2)
  }
  for(let k=0;k<3;k++){
   let x=s*(.301+k*.14);quad([x,-.318,.55],[x,.06,.55],[x+.115*s,.06,.55],[x+.115*s,-.318,.55],.94,2);
   line([x,-.11,.55],[x+.115*s,-.11,.55],.52)
  }
 }
 quad([-.156,-.623,.552],[-.156,.025,.552],[.156,.025,.552],[.156,-.623,.552],.62,1);
 oval(.102,-.313,.57,.013,.013,.013,1,170);
 ring(0,.48,.552,.114,.114,1,.006,1.7);line([-.108,.48,.552],[.108,.48,.552],.9);line([0,.368,.552],[0,.599,.552],.92);
 quad([-.97,-.625,-.82],[.97,-.625,-.82],[.97,-.625,.82],[-.97,-.625,.82],.2,.37);
 for(let k=0;k<3;k++)path([[-.21-k*.037,-.617-.043*k,.61+k*.127],[.21+k*.037,-.617-.043*k,.61+k*.127]],.79,.005,1);
 for(let i=0;i<5;i++){let x=-.91+i*.11;oval(x,-.54,.684,.088,.073+.022*sin(2*i),.079,.34,2)}
 return m
}
function family(){
 const m=maker(92),{oval,tube,path,line,ring}=m;
 function person(x,y,h,z,woman,small,tone,left,right){
  const at=(a,b,c=0)=>[x+a*h,y+b*h,z+c*h],ball=(a,b,c,v,w,q,t=tone,d=1)=>oval(...at(a,b,c),h*v,h*w,h*q,t,d);
  let rad=small?.111:.086,H=1-rad;
  ball(0,H,0,rad*.85,rad,rad*.91,.84,1.5);
  if(woman){ball(.017,H+.015,-.037,rad*.96,rad,rad,.43,1);ball(.047,H+.06,-.084,.048,.05,.05,.76)}
  let shoulder=small?.114:.105;
  tube(at(0,.75),at(0,.87),.043*h,.038*h,.64);
  ball(0,.777,0,.116,.049,.07,tone);
  tube(at(0,.776),at(0,.54),h*.112,h*.083,tone);
  tube(at(0,.55),at(0,woman?.326:.459),h*.083,h*(woman?.175:.11),tone);
  for(let s of [-1,1]){
   let knee=at(.063*s,.248,s*.023),ankle=at(s*.087,.04,.021);
   tube(at(.049*s,woman?.365:.478),knee,h*.053,h*.037,tone);
   tube(knee,ankle,.038*h,.022*h,.3);
   ball(.089*s,.027,.052,.035,.025,.071,.54);
   let a=at(s*shoulder,.765),b=s===-1?left:right;
   if(!b)b=at(.137*s,.436,.05);
   let elbow=[mix(a[0],b[0],.51)+.016*s,mix(a[1],b[1],.54)-.045*h,z+.056];
   ball(.099*s,.756,0,.036,.04,.04);tube(a,elbow,.037*h,.028*h,tone);tube(elbow,b,.028*h,.018*h,.71);
   oval(...b,.028*h,.034*h,.024*h,.96,2)
  }
 }
 let L=[-.293,.038,.072],R=[.29,.031,.071];
 person(-.589,-.823,1.71,-.08,false,false,.18,null,L);
 person(.583,-.823,1.604,-.04,true,false,.38,R,null);
 person(0,-.827,1.022,.13,false,true,.99,L,R);
 for(let i=0;i<3;i++)ring(0,-.841,.06,1.018+.073*i,.015+i*.006,.41,.009,.38);
 return m
}
function voyage(){
 const m=maker(203),{add,r,path,line,ring,quad}=m;
 ring(-.19,.249,-.54,.614,.614,.98,.019,2.1,-.388,PI+.773);
 for(let j=0;j<28;j++){
  let y=.035+.028*j,x=sqrt(.38-(y-.249)**2);if(x>0)line([-.19-x,y,-.57],[-.19+x,y,-.57],.94,.005,.28)
 }
 for(let i=0;i<44;i++){
  let y=-.113-i*.017,z=-.29+i*.028;
  add(1.25-i*.016,(u,v,h)=>{let x=(u-.5)*(2.45-i*.017);return [x,y+.012*sin(x*12+i*.7)+.008*sin(x*6.52-i*.16)+.01*(h-.5),z+v*.026,abs(x+.19)<.17+.15*v?.96:.12+2]})
 }
 let x=.30,y=-.242,z=.27;
 path([[x-.519,y,z],[x-.435,y-.10,z],[x+.318,y-.1,z],[x+.47,y+.011,z],[x-.519,y,z]],.83,.008,2.4);
 line([x,y,z],[x,.671,z],.62,.005,2);
 for(let s of [-1,1]){
  let width=s<0?.435:.35,top=s<0?.628:.492;
  add(6.3,(u,v)=>{let h=u**.67;return [x+s*(.032+v*h*width+.053*sin(h*PI)),mix(top,y+.056,h),z+.135*sin(v*PI)*h,.36+2]});
  path([[x+s*.032,top,z],[x+s*.032,y+.056,z],[x+s*(.032+width),y+.056,z]],.37,.009,1.4);
  for(let k=0;k<30;k++){let f=a=>[x+s*(.032+a*width+.053*sin(a*PI)),mix(top,y+.056,a),z];line(f(k/30),f((k+1)/30),.54,.005,1.8)}
 }
 for(let [i,j,l] of [[.65,.62,.124],[.877,.78,.098],[.89,.527,.09],[-.93,.49,.075]])path([[i-l,j+.045,-.3],[i-.04,j+.034,-.26],[i,j,-.22],[i+.05,j+.053,-.24],[i+l,j+.077,-.27]],.66,.006,3.4);
 return m
}
function tree(){
 const m=maker(239),{r,tube,oval,line,add,ring}=m;
 function branch(a,yaw,bend,len,w,k,root){
  let b=[a[0]+sin(yaw)*len*cos(bend),a[1]+cos(yaw)*len*(root?-1:1),a[2]+len*sin(bend)];
  tube(a,b,w,w*.68,k>1?.66:.89,1.3);line(a,b,.73,.004,.32);
  if(k){
   for(let s of [-1,1])branch(b,yaw+s*(.28+r()*.49)-(root?0:yaw*.17),bend*.4+(r()-.5)*1.45,len*(.655+.189*r()),w*.65,k-1,root)
  }else if(!root){
   let size=.057+r()*.068,clr=r()<.27?.19:.71+.28*r();
   oval(...b,size,size*.78,size*.83,clr,.51)
  }
 }
 tube([0,-.63,0],[.033,-.176,0],.137,.08,.77,1.35);
 for(let i=0;i<7;i++)branch([.024,-.235+.07*r(),0],(i-3)*.432,(r()-.5)*1.22,.34+r()*.095,.05,4,false);
 for(let s of [-1,1])for(let j=0;j<4;j++)branch([0,-.499,0],s*(.27*j+.529),r()-.5,.158+j*.033,.04,3,true);
 ring(0,-.639,0,1.012,.04,.12,.015,.52);
 return m
}
function city(){
 const m=maker(472),{line,path,quad,ring,r}=m;
 for(let i=0;i<13;i++){
  let x=-1.08+i*.088,y=-.39+r()*.59;
  quad([x,-.483,-.41],[x+.079,-.483,-.41],[x+.079,y,-.41],[x,y,-.41],.19,.88);
  for(let j=-.432;j<y;j+=.053)if(r()<.81)line([x+.017,j,-.396],[x+.059,j,-.396],.93,.007,1)
 }
 for(let i=0;i<3;i++){
  let x=-.393+i*.285;
  for(let j=0;j<8;j++){let a=x+j*.018;path([[a-.097,-.5,0],[a-.045,-.224,0],[a,.08,0],[a,.289,0]],j===0?.98:.29,.006,.69)}
 }
 path([[-.61,.386,.01],[-.502,.293,.01],[.364,.293,.01],[.535,.376,.01],[-.61,.386,.01]],.89,.012,2.3);
 ring(.8,-.115,0,.294,.294,.61,.008,2);for(let j=0;j<24;j++){let a=j*TAU/24;line([.80,-.115,0],[.80+.294*cos(a),-.115+.294*sin(a),0],.23,.003,.57)}
 path([[.67,-.492,.06],[.8,-.115,.06],[.93,-.492,.06]],.76);
 for(let i=0;i<11;i++)line([-1.13+i*.027,-.502-i*.031,i*.044],[1.13-i*.027,-.502-i*.031,i*.044],i%4===0?.79:.18,.012,.45);
 for(let [x,y,s] of [[-.72,.548,.316],[.412,.75,.269],[.935,.415,.163]])for(let j=0;j<32;j++){let a=TAU*j/32,l=s*(.57+.53*r());line([x+.32*l*cos(a),y+.32*l*sin(a),-.49],[x+l*cos(a),y+l*sin(a),-.493],x>0?.83:.27,.006,.93)}
 return m
}


// Shared joint hierarchy for the character and the point cloud. The wrist
// and the light in the palm inherit the forearm's rotation.
const rigGL=`
precision highp float;
uniform float T,stage,frac,arrival,focus,energy,move,R,dpr;
uniform vec2 pointer,center,res;
uniform sampler2D plate;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 rig(vec3 p,float bone){
 vec3 v=p;
 float lift=move+.035*sin(T*1.24);
 if(bone>1.5 && bone<2.5){
  v-=vec3(531.,358.,-2.);
  v.xz=rot(-.105+.187*move+.023*sin(.68*T)+.056*pointer.x)*v.xz;
  v.xy=rot(.082-.129*move+.018*sin(T*.78))*v.xy;
  v.yz=rot(.053*move+.022*pointer.y)*v.yz;
  v+=vec3(531.,358.,-2.);
 }else if(bone>2.5 && bone<4.5){
  if(bone>3.5){
   v-=vec3(787.,889.,311.);
   v.xy=rot(-.131*lift)*v.xy;
   v.yz=rot(.18*lift)*v.yz;
   v+=vec3(787.,889.,311.);
  }
  v-=vec3(319.,1000.,234.);
  v.xy=rot(-.189*lift-.018*pointer.y)*v.xy;
  v.xz=rot(.095*lift)*v.xz;
  v+=vec3(319.,1000.,234.);
 }else if(bone>4.5){
  float f=1.-smoothstep(43.,495.,v.x);
  v.y+=f*(16.*sin(T*1.23+v.x*.009+v.z*.022)-42.*move);
  v.z+=f*39.*cos(v.y*.015+T*.68);
 }
 v.y+=3.8*sin(T*.94)*clamp(1.1-v.y*.00076,0.,1.);
 v-=vec3(502.,528.,63.);
 v.xz=rot(.073-.136*move+.048*pointer.x+.012*sin(T*.7))*v.xz;
 v.yz=rot(.025*pointer.y-.026*move)*v.yz;
 v.y*=-1.;
 return v/512.;
}
vec4 projectWorld(vec3 q){
 float h=1.-q.z*.071;
 return vec4(center*h+q.xy*R*2./res,-q.z*.15,h);
}
`;
const surfaceVS=rigGL+`
attribute vec4 coord;
varying mediump vec2 uv;
varying mediump float deep;
void main(){
 vec3 v=rig(coord.xyz,coord.w);
 gl_Position=projectWorld(v);
 uv=coord.xy;
 deep=v.z;
}`;
const surfaceFS=`precision highp float;
uniform sampler2D plate;
uniform float energy,T,move;
varying mediump vec2 uv;
varying mediump float deep;
void main(){
 vec2 q=uv/vec2(1536.,1024.);
 vec3 c=texture2D(plate,clamp(q,vec2(.001),vec2(.668,.998))).rgb;
 float f=smoothstep(.0,.115,uv.x/1024.)*(1.-smoothstep(995.,1026.,uv.x))*(1.-smoothstep(845.,1062.,uv.y));
 float noise=fract(sin(dot(floor(uv*.41),vec2(.141,.085)))*5142.);
 float sweep=(uv.y+.39*uv.x)/1420.;
 float part=smoothstep(sweep*.47+.23*noise,.29+sweep*.47+.23*noise,energy);
 float flash=.23*pow(max(0.,cos(uv.x*.014-uv.y*.006-T*1.22-move)),16.);
 c=c*(.98+deep*.067+flash);
 c+=vec3(.14,.462,.81)*part*(1.-part);
 gl_FragColor=vec4(c*part*f,smoothstep(.0,.098,max(c.r,max(c.g,c.b)))*part*f);
}`;
// The sky and luminous particles use the same inclined orbital plane,
// perspective division and circular Kepler orbits. Positive Z faces us.
const orbitsGL=`
#ifndef SPARTANS_ORBIT
#define SPARTANS_ORBIT
float orbitalRoll(){
 return .172-.038*cos(T*.057)+.053*pointer.x+.932*(1.-smoothstep(.52,1.24,res.x/res.y));
}
float inclination(){return .212+.017*sin(T*.077)+pointer.y*.035;}
float angularSpeed(float radius){return 1.12/(radius*sqrt(radius));}
float axis(float i){return i==0.?1.78:i==1.?2.57:i==3.?4.82:3.45;}
vec4 bodyAt(float i,float pitch){
 float rho=axis(i);
 float origin=i==0.?3.061:i==1.?4.218:i==2.?-.475:i==3.?2.265:3.984;
 float radius=i==0.?.158:i==1.?.188:i==2.?.213:i==3.?.103:.064;
 float phase=origin+T*angularSpeed(rho);
 float h=sin(phase)*rho;
 float z=-h*sqrt(1.-pitch*pitch);
 float scale=1./(1.-.071*z);
 return vec4(vec2(rho*cos(phase),h*pitch)*scale,z,radius*scale);
}
#endif
`;
const pointVS=rigGL+orbitsGL+`
attribute vec4 fromPoint,toPoint,seed;
varying mediump vec4 tone;
varying mediump float speck;
const float TAU=6.2831853;
void pose(float key,vec4 a,out vec3 p,out vec3 c,out float lum){
 float u=seed.x,v=seed.y,j=seed.z,k=seed.w;
 vec3 blue=vec3(.17,.54,1.),amber=vec3(1.,.692,.363),silver=vec3(.63,.865,1.);
 p=a.xyz;
 lum=1.;
 if(key<.5){
  float w=atan(p.y,p.x+.00001);
  float t=T*.077;
  float pitch=inclination(),roll=orbitalRoll();
  if(a.w<1.5){
   float edge=step(.5,a.w), r=length(p.xy);
   float glint=pow(clamp(.5+.5*cos(3.*w-.59*T+1.6*p.z+p.x),0.,1.),11.);
   float flicker=pow(.5+.5*sin(T*(1.+2.*j)+k*18.+u*54.),5.);
   float warm=smoothstep(-.46,.57,p.y+.3*p.x+.15*sin(2.*w+t+.43)+.32*(k-.5));
   vec3 metal=mix(vec3(.29,.643,1.),vec3(1.,.706,.335),warm);
   c=mix(metal,vec3(1.,.969,.889),.16+.63*pow(v,4.)+.14*glint);
   float fill=.441+.34*glint+.38*flicker;
   lum=(fill+edge*.17)*(.39+.78*pow(k,.82))*(.97+.36*(1.-smoothstep(.82,.93,r)));
   if(edge>.5)lum*=.84;
   lum*=mix(1.65,.94,smoothstep(.82,.91,r));
   if(u>.91){
    float f=pow((u-.91)/.09,2.);
    vec2 shift=vec2(cos(v*TAU+T*.37),sin(v*TAU+T*.37));
    p.xy+=.19*shift*f;p.z+=.44*f;
    lum*=.68;
   }
   p.z+=.018*sin(w*5.+T*.71+u*.92);
   p.xy*=1.+.002*sin(w*8.+T*1.15+v*3.);
   p.xy*=1.-.071*p.z;
   p.xz=rot(.015*sin(T*.47)+.052*pointer.x)*p.xz;
   p.yz=rot(.012*cos(T*.37)+.036*pointer.y)*p.yz;
  }else if(a.w<2.5){
   float ang=w+.041*T+.017*T*(u-.5);
   float rho=length(p.xy);
   p.xy=vec2(cos(ang),sin(ang))*rho;
   c=mix(vec3(.159,.49,.953),vec3(1.,.652,.353),smoothstep(-.44,.59,p.y+.3*p.x));
   lum=(.101+.36*j+.32*pow(k,6.))*exp(-abs(rho-1.07)*1.28)*smoothstep(.92,1.15,rho);
   p.z+=.24*sin(T*.45+ang*4.);
  }else if(a.w<3.5){
   float rho=p.y, phase=p.x+T*angularSpeed(rho);
   p=vec3(cos(phase),sin(phase)*pitch,-sin(phase)*sqrt(1.-pitch*pitch))*rho;
   p.y+=a.z;
   c=mix(blue,vec3(1.,.752,.463),smoothstep(-1.,1.,p.x));
   c=mix(c,silver,.56*u);
   p.xy=rot(roll)*p.xy;
   float orbitEdge=smoothstep(.992,1.05,length(p.xy)/(1.-.071*p.z));
   lum=(.123+.294*j+.165*pow(k,6.))*mix(.48*step(0.,p.z),1.,orbitEdge);
  }else{
   c=mix(amber,silver,u);
   lum=.06+.44*pow(j,4.);
   p.x+=.13*sin(j*13.+T*.22);
   p.y+=.2*sin(u*22.+T*.16);
  }
  float rise=1.-arrival;
  p.xy=rot(rise*(.47+1.55*u))*p.xy*(1.+rise*(1.17*v+.17));
  p.z+=rise*(j-.24)*3.;
  float zoom=1.+.14*rise+.78*smoothstep(.04,.53,frac);
  p.xy*=zoom;
  p.xy+=pointer*(.029*(1.-.071*p.z)-.031*p.z);
  // Mask additive points against the same disc silhouettes as the sky.
  // The far half of each orbit disappears into the sun at the limb.
  vec2 pos=rot(-roll)*(((p.xy+pointer*.031*p.z)/(1.-.071*p.z)-pointer*.029)/zoom);
  float edge=smoothstep(.984,1.008,length(pos));
  for(int l=0;l<5;l++){
   vec4 body=bodyAt(float(l),pitch);
   float limb=(length(pos-body.xy)-body.w)*R;
   float cover=(1.-smoothstep(.12,1.65,limb))*mix(edge,1.,step(0.,body.z));
   lum*=1.-cover*(1.-smoothstep(.0,.29,frac));
  }

 }else if(key<1.5){
  float i=floor(u*4.);
  float theta=v*TAU+T*(.201+.048*i)+.49*i;
  float ring=.934+.028*floor(k*5.)+.095*pow(2.*abs(j-.5),4.)*sign(j-.5);
  float sel=1.-smoothstep(0.,.91,abs(i-focus));
  p=vec3(cos(theta)*ring,sin(theta)*ring,.027*(k-.5));
  p.yz=rot(1.354+.044*pointer.y+.023*sin(T*.58+i))*p.yz;
  p.y+=(1.5-i)*.552;
  p.xz=rot(.095+.15*pointer.x)*p.xz;
  float tw=pow(.5+.5*sin(3.*theta-T*1.21),8.);
  c=mix(mix(vec3(.095,.295,.74),silver,.36*j+.23*tw),mix(amber,vec3(1.,.935,.728),v),sel);
  lum=(.29+.42*sel+.37*tw)*(.57+.73*j);
  if(k>.908){p.z+=.26*sin(T+u*18.);p.y+=.34*sin(T+j*25.);lum*=.44;}
 }else if(key<2.5){
  p=rig(a.xyz,a.w);
  c=mix(blue,silver,j);
  lum=(1.-energy*.953)*(.7+.48*k)*(1.-smoothstep(908.,1062.,a.y));
  if(a.w>5.5){
   if(a.w<6.5){
    float radius=.479+.003*floor(u*9.);
    float az=v*TAU+T*.17;
    p=vec3(radius*cos(az),radius*sin(az),-.15);
    p.yz=rot(.31+.28*cos(T*.6))*p.yz;
    p.xz=rot(-.15+u*.4+.28*move)*p.xz;
    p+=vec3(.17,.455,0.);
    c=mix(blue,amber,smoothstep(.36,.95,u));lum=.18;
   }else{
    float h=v*TAU+T*(.65+.16*floor(j*3.));
    float radius=k<.52?.094+.012*u:.033*pow(j,1.8);
    vec3 orbit=vec3(cos(h)*radius,sin(h)*radius,.003*j);
    orbit.yz=rot(1.15+.096*sin(T*.48))*orbit.yz;
    orbit.xy=rot(.3+1.08*floor(j*3.)+.34*T)*orbit.xy;
    p=rig(vec3(917.,685.-17.*sin(T*.9),330.),4.)+orbit;
    c=mix(amber,silver,k);lum=.43;
   }
  }else if(j<.064){
   float k1=1.+.24*sin(T*.73+u*11.);
   p+=vec3(-.44*u,.22*sin(T*.89+v*22.),.58*cos(T*.92+u*18.))*k1;
   lum=.52;
  }
 }else{
  float tint=mod(a.w,2.);
  c=mix(blue,mix(silver,amber,smoothstep(.48,.88,tint)),smoothstep(.1,.6,tint));
  lum=(a.w>1.5?.46:.89)*(.6+.61*j);
  if(key<3.5){
   p.xz=rot(-.464+.081*sin(T*.46)+pointer.x*.18)*p.xz;
   p.yz=rot(.194+.044*pointer.y)*p.yz;
  }else if(key<4.5){
   p.xy+=vec2(.012*cos(T+p.x*4.),.007*sin(T+p.x*5.))*smoothstep(-.48,.44,p.y);
   p.xz=rot(.18*sin(T*.57)+.21*pointer.x)*p.xz;
  }else if(key<5.5){
   if(p.z>-.4&&p.y<-.103){p.y+=.015*cos(T*1.25+5.*p.x+6.*p.z);}
   if(p.y>.42&&p.z>-.35&&p.z<-.2)p.xy+=vec2(.042*cos(T*.63),.02*sin(T*.9));
   p.xz=rot(.096*sin(T*.47)+.17*pointer.x)*p.xz;
  }else if(key<6.5){
   p.x+=.035*sin(T*1.11+p.y*3.)*smoothstep(-.22,.84,p.y);
   p.xz=rot(.21*sin(T*.55)+pointer.x*.26)*p.xz;
  }else{
   if(p.y<-.49)p.y+=.012*sin(T*1.35+p.x*8.+p.z*6.);
   if(p.y>.318&&p.z<-.465)lum*=.57+.42*sin(T*2.7+p.x*3.);
   p.xz=rot(.12*sin(T*.37)+pointer.x*.16)*p.xz;
  }
  if(k>.961){p+=vec3(.41*sin(T*.52+u*21.),.41*cos(T*.42+v*22.),.54*sin(T*.5+j*22.));lum=.31;}
  p.y+=.014*sin(T*.93);
 }
}
void main(){
 vec3 a,b,first,last;
 float lum1,lum2;
 pose(stage,fromPoint,a,first,lum1);
 if(frac>0.)pose(stage==1.?3.:(stage==6.?2.:min(7.,stage+1.)),toPoint,b,last,lum2);
 else {b=a;last=first;lum2=lum1;}
 float u=seed.x,v=seed.y,j=seed.z,k=seed.w;
 float f=smoothstep(.26*v,.74+.26*v,frac);
 float arc=sin(3.14159265*f);
 vec3 q=mix(a,b,f);
 float phase=TAU*j+3.33*f+sin(T*.257+u*7.);
 vec3 scatter=vec3(cos(phase),sin(phase)*.82,(k-.52)*3.3);
 // Falling through the eclipse, a spiral's radius collapses before the rings open.
 if(stage<.5){
   float spin=sin(3.141593*f);
   float gather=exp(-pow(abs((f-.501)*6.8),2.));
   float depth=sin(f*TAU);
   q=mix(a,b,smoothstep(.26,.79,f));
   q.xy*=1.+depth*.78*(.45+u);
   q.xy=rot((.45+j)*4.6*spin+3.*spin*spin)*q.xy;
   q+=scatter*spin*(.16+1.26*u);
   q.xy*=1.-.938*gather;
   q.z+=2.47*spin*k;
 }else{
   float side=stage<1.5?1.:-1.;
   float twist=arc*side*(1.41+1.13*j);
   q+=arc*scatter*(.18+u*1.35);
   q.xy=rot(twist)*q.xy;
   q.z+=arc*(.86+1.61*pow(v,3.));
 }
 q.xy+=pointer*.031*q.z;
 gl_Position=projectWorld(q);
 float size=1.13+1.57*pow(fract(7.83*u+2.21*j),6.)+step(.994,k)*3.5;
 float gain=mix(lum1,lum2,f)*(.8+.2*sin(T*2.+j*32.));
 vec3 c=mix(first,last,f);
 float ndc=gl_Position.y/max(.001,gl_Position.w);
 float floorFade=mix(smoothstep(-.528,-.384,ndc),smoothstep(-.87,-.73,ndc),smoothstep(.06,.29,-center.x));
 gain*=mix(.083,1.,floorFade);
 gain*=1.+.52*arc;
 if(stage<.5){
  float infall=exp(-pow(abs((f-.501)*7.1),2.));
  gain*=1.-.912*infall;
  size*=.88+.42*arc;
 }
 gain*=mix(.53,1.,smoothstep(.17,.93,arrival));
 float z=clamp(1.+q.z*.115,.65,1.53);
 gl_PointSize=clamp(size*z*dpr,1.08,12.);
 tone=vec4(c+vec3(.29)*step(.996,u),gain);
 speck=step(.993,k);
}`;
const pointFS=`precision mediump float;
varying mediump vec4 tone;
varying mediump float speck;
void main(){
 vec2 p=2.*gl_PointCoord-1.;
 float d=dot(p,p);
 float g=.8*exp(-d*4.)+.285*exp(-d*1.44);
 g+=speck*.2*exp(-abs(p.x*p.y)*42.);
 gl_FragColor=vec4(tone.rgb*tone.a*g,1.);
}`;

// One sky, one light source. The same camera drives the corona, 
// foreground dust, luminous trajectories and the articulated mesh.
const dialVS=`precision highp float;
attribute vec4 corner;
uniform float R;
uniform vec2 res,center;
varying highp vec2 xy;
void main(){xy=(corner.xy-center)*res/(2.*R);gl_Position=corner;}`;
const dialFS=`precision highp float;
uniform float R,T,stage,frac,arrival,focus,move;
uniform vec2 pointer,center,res;
varying highp vec2 xy;
const float TAU=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float iLine(vec2 p,vec2 a,vec2 b) {
 vec2 d=b-a;float l=length(d);vec2 q=p-a;vec2 t=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))/l;
 return max(max(-t.x,t.x-l),abs(t.y)-.048);
}
float glyph(vec2 p){
 float r=length(p);
 float border=abs(r-.9505)-.048;
 float ring=abs(r-.7604)-.048;
 float above=max(-p.y,p.x*.510-p.y*.86);
 float below=max(p.y,-p.x*.561+p.y*.829);
 float bar=max(abs(p.x)-.807,abs(p.y)-.048);
 float l=iLine(p,vec2(-.655,-.455),vec2(.032,.373));
 float rt=iLine(p,vec2(-.032,.373),vec2(.509,-.276));
 float lambda=max(min(l,rt),p.y+1.204*abs(p.x)-.413);
 return min(min(border,max(ring,min(above,below))),min(bar,lambda));
}
float hash(vec2 p){
 vec3 h=fract(vec3(p.xyx)*.1031);
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float val(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float haze(vec2 p){
 mat2 matrix=mat2(1.72,1.28,-1.28,1.72);
 float a=0.;float weight=.54;
 for(int i=0;i<5;i++){a+=weight*val(p);p=matrix*p+3.25;weight*=.48;}
 return a;
}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float glow(float x,float spread){return 1./(1.+sq(x/spread));}
float diamond(vec2 p, float w){
 vec2 q=abs(p)/w;
 return 1.6/(1.+dot(q,q))+.5/(1.+q.x*q.x*.005+q.y*q.y*6.)+.23/(1.+q.x*q.x*5.+q.y*q.y*.026);
}
float stars(vec2 p,float cell,float n,float seed){
 vec2 cellId=floor(p*cell);
 float v=hash(cellId+seed);
 vec2 pos=(fract(p*cell)-.15-.7*vec2(hash(cellId+18.7),hash(cellId+.37)));
 float flare=(.65+.35*sin(T*(1.1+v*.87)+hash(cellId)*54.));
 float distance=length(pos);
 float d=distance/(cell/R);
 return smoothstep(n,1.,v)*flare*(exp(-d*d*.93)+.16*glow(distance,.10));
}
${orbitsGL}
vec3 planet(vec2 q,vec4 body,float id,vec3 bg){
 vec2 local=(q-body.xy)/body.w;
 float r=length(local);
 float z=sqrt(max(0.,1.-r*r));
 float radius=axis(id);
 vec2 lightDir=-body.xy/max(.0001,length(body.xy));
 float incidence=dot(lightDir,local);
 // Surface normal dotted with the direction to the central star.
 float facing=incidence*length(body.xy)*(1.-.071*body.z)/radius-z*body.z/radius;
 float shine=sat(.51+.49*incidence/max(.0001,r));
 float scatter=.056+.944*pow(shine,3.);
 float pix=max(.013,.69/(R*body.w));
 float atmosphere=glow(r-1.,.067+pix*.38);
 float limb=glow(r-1.,pow(pix,.92));
 vec3 tint=id==0.?vec3(1.,.617,.312):id==1.?vec3(.284,.616,1.):id==2.?vec3(1.,.72,.354):id==3.?vec3(.35,.687,1.):vec3(.96,.784,.461);
 vec3 daylight=mix(tint,vec3(.992,.977,.95),.25);
 vec2 terrain=rot(.272*id)*local;
 terrain.x+=.06*T+.47*z;
 float cloud=val(terrain*vec2(5.,12.)+z*2.);
 float grain=val(terrain*vec2(11.,44.)+cloud);
 float albedo=.61+.24*cloud+.23*grain;
 float diffuse=sat(.092+facing)*sat(.7+2.*facing);
 vec3 shade=vec3(.004,.009,.023)+tint*(.012+.018*cloud+.021*grain)*(.28+.72*z);
 vec3 surface=shade+daylight*diffuse*(1.91/sqrt(radius))*albedo+tint*pow(1.-z,2.)*(.06+.26*shine);
 vec3 halo=tint*(.225*glow(r-1.,.197)+.115*glow(r-1.,.442))*scatter;
 float fade=smoothstep(-pix,pix,r-1.);
 return mix(surface,bg+halo,fade)+(.63*atmosphere*tint+.94*limb*daylight)*scatter;
}
void main(){
 vec2 p=xy;
 vec3 night=vec3(.004,.008,.016),blue=vec3(.184,.418,.88),mist=vec3(.355,.650,1.);
 vec3 gold=vec3(1.,.567,.24),ivory=vec3(1.,.845,.62);
 float t=T*.077;
 float a=mix(stage,stage==1.?3.:(stage==6.?2.:stage+1.),frac);
 float eclipse=1.-smoothstep(.08,.565,a);
 float travel=sin(3.141593*frac);
 vec3 color=vec3(0.);
 vec2 drift=p+pointer*.014;
 vec2 uv=gl_FragCoord.xy/res;
 vec2 beyond=(uv-.5)*res/min(res.x,res.y)*3.5+pointer*.023+vec2(t*.011,a*.053);
 vec2 plane=rot(-.207-.033*sin(t))*(drift+vec2(.05,.083));
 float distance=length(drift);
 float atmos=exp(-distance*distance*.96);
 float cloud=val(plane*vec2(1.7,3.3)+vec2(t*.18,9.56));
 float field=stars(beyond,34.,.922,13.4)+stars(beyond,15.,.934,38.8)*1.21;
 color+=mix(vec3(.34,.58,.91),ivory,cloud)*field*(.265+eclipse*.46+travel*.17);
 color+=blue*atmos*(.086+.13*cloud+.13*travel);
 if(eclipse>.0001){
  vec3 fieldColor=color;
  float zoom=1.+.14*(1.-arrival)+.78*smoothstep(.04,.53,frac);
  vec2 q=(xy-pointer*.029)/zoom;
  float r=length(q);
  float angle=atan(q.y,q.x+.00001);
  vec2 unit=q/max(.01,r);
  // Light leaves the outer edge of the original circular mark.
  float d=r-.996;
  
  float edge=smoothstep(-.018,.018,d);
  float orientation=.79+.148*sin(t*1.17)+.05*pointer.x;
  vec2 sun=vec2(cos(orientation),sin(orientation));
  vec2 apex=sun*.996;
  vec2 nadir=-apex;
  float lit=dot(unit,sun), reach=length(q-apex);
  vec2 stream=rot(-orbitalRoll())*q;
  float width=stream.y+.14*sin(1.6*stream.x)-.015*stream.x*stream.x;
  vec2 g=stream*vec2(.88,2.12)+vec2(41.9-t*.095,5.2);
  float w=haze(g+cloud*.42);
  float n=haze(g*3.+vec2(w*2.,-.067*t));
  float neb=abs(width)+.5*abs(n-.44)+.29*abs(w-.41);
  float bands=exp(-neb*1.44)*(.35+.95*w+.76*n);
  vec3 spectrum=mix(vec3(.112,.294,.63),vec3(.82,.385,.153),smoothstep(-.2,1.4,stream.x+.3*n));
  vec3 fog=spectrum*(.141+1.74*sq(n))*(.45+.65*w)*bands;
  fog+=mix(blue,ivory,smoothstep(.57,.93,w))*(.065+.32*cloud)*sq(w)*exp(-abs(stream.y)*.55);
  color+=fog*(.033+.967*edge);
  float grit=hash(floor(gl_FragCoord.xy));
  float filament=haze(rot(-t*.27+d*.43)*unit*vec2(12.7,14.2)+d*2.4);
  float plume=haze(rot(-t*.077+d*.2)*unit*89.3+d*8.7);
  float detail=filament*.73+plume*.27;
  float iris=exp(-abs(d)*(1.7+2.9*detail))*pow(detail,2.7);
  vec3 corona=mix(vec3(.14,.54,1.),vec3(1.,.586,.238),smoothstep(-.68,.8,lit+.155*sin(angle*4.)));
  float light=(.53+.54*sq(lit))*(.35+1.51*detail);
  color+=corona*(.213*glow(d,.046)+.106*glow(d,.155)+iris*2.43*edge)*light;
  color+=mix(mist,ivory,smoothstep(-.3,.61,lit))*glow(d,.0041)*(.23+.56*detail);
  color+=corona*glow(d,.011)*(.19+.34*detail);
  color+=vec3(.19,.4,.71)*iris*1.1*(1.-edge)*smoothstep(.38,.93,r);
  // Invert the same perspective projection at the inclined ring plane.
  float pitch=inclination();
  vec2 disk=stream/vec2(1.,pitch);
  disk/=max(.23,1.-.071*sqrt(1.-pitch*pitch)*disk.y);
  float nearSide=1.-smoothstep(-.07,.07,disk.y);
  float ringMask=mix(.66*nearSide,1.,edge);
  float ellipse=length(disk);
  float phase=atan(disk.y,disk.x+.001);
  vec3 hue=mix(mist,ivory,smoothstep(-1.,.98,stream.x));
  float diskTexture=val(vec2(ellipse*49.,sin(phase-t*.64)*4.));
  float spun=(.5+.5*cos(phase*2.+ellipse*3.9-1.07*t+w*.84));
  float spirals=pow(spun,7.)*(.25+.75*n)*exp(-.33*ellipse);
  color+=hue*mix(.15*nearSide,1.,edge)*spirals*(.4+1.07*diskTexture+.6*pow(grit,8.));
  for(int l=0;l<4;l++){
   float id=float(l);
   float orbit=axis(id);
   float width2=ellipse-orbit;
   float gleam=.39+.61*sq(cos(3.*(phase-T*angularSpeed(orbit))+id*1.44));
   float stroke=glow(width2,.012)*.49+glow(width2+.049,.006)*.129+glow(width2,.084)*diskTexture*.225;
   color+=hue*gleam*ringMask*stroke;
  }
  vec2 shine=q-apex;
  color+=gold*(.44*glow(reach,.26)+.85*glow(reach,.081))*mix(.48,1.,edge);
  color+=ivory*(diamond(shine,.016)*1.66+.22*glow(shine.y,.0022)*glow(shine.x,.4));
  color+=mist*(.49*glow(length(q-nadir),.118)+.6*diamond(q-nadir,.0065));
  float dust=pow(grit,14.)*pow(max(0.,detail),1.42);
  color+=corona*dust*(.81*exp(-abs(d)*4.1)+bands*.62*edge);
  // The crest's interior has dark counterforms and a soft, granular core.
  vec2 local=xy-pointer*.029;
  float dome=.599*sqrt(max(0.,1.-dot(local,local)));
  local+=dome*vec2(.015*sin(T*.47)+.052*pointer.x,.012*cos(T*.37)+.036*pointer.y);
  float crest=glyph(local);
  vec3 grainColor=mix(vec3(.311,.714,1.),vec3(1.,.72,.39),smoothstep(-.47,.63,local.y+.26*local.x));
  float sheen=.54+.46*cos(local.y*4.7+local.x*3.-T);
  float trace=glow(crest,.006)*.32+.39*glow(crest+.048,.023)+.22*glow(crest,.084);
  float shineIn=smoothstep(.7,1.,arrival)*(1.-smoothstep(0.,.147,frac))*(1.-smoothstep(1.01,1.12,length(local)));
  color+=grainColor*shineIn*trace*(.38+.19*sheen+.53*grit);
  color+=mix(mist,ivory,.64)*shineIn*(diamond(local-vec2(-.303,.0),.006)*(.36+sheen)+diamond(local-vec2(0.,.345),.007)*.56+diamond(local-vec2(.751,0.),.006)*.75);
  // Resolve overlapping bodies by camera depth, then occult the crest and
  // the background together. Only the back half passes behind the star.
  float rank=-8.,chosen=-1.;
  vec4 closest=vec4(vec2(0.,0.),0.,1.);
  for(int l=0;l<5;l++){
   float id=float(l);
   vec4 body=bodyAt(id,pitch);
   float radial=length(stream-body.xy)/body.w;
   float weight=radial<=1.?8.+body.z:-radial;
   if(radial<2.4 && weight>rank){
    chosen=id;rank=weight;closest=body;
   }
  }
  if(chosen>=0.){
   float radial=length(stream-closest.xy)/closest.w;
   float visible=mix(edge,1.,step(0.,closest.z))*(1.-smoothstep(1.78,2.4,radial));
   color=mix(color,planet(stream,closest,chosen,color),visible);
  }
  color*=mix(1.,.44+.56*arrival,eclipse);
  color=mix(fieldColor,color,eclipse);
 }
 if(eclipse<.999){
  float rings=(1.-smoothstep(.07,.39,abs(a-1.)));
  if(rings>.0){
   for(int i=0;i<4;i++){
    float ii=float(i);
    float offset=(1.5-ii)*.552;
    float sel=1.-smoothstep(.05,.94,abs(focus-ii));
    float dy=p.y-offset;
    float d=length(vec2(p.x,dy/(.212-.04*pointer.y)))-.988;
    color+=mix(blue,ivory,sel)*rings*(.032+.092*sel)*glow(d,.17);
   }
  }
  float tilt=.19-.07*cos(a*.85)+.048*pointer.x;
  vec2 wide=rot(-tilt)*p;
  float band=exp(-abs(wide.y+.12*sin(wide.x*2.5))*.79);
  float flow=haze(wide*vec2(1.05,2.53)+vec2(a*.363+t*.042,8.13));
  float warp=length(wide*vec2(1.,3.91));
  float wave=sin(atan(wide.y*3.91,wide.x+.0001)*2.+warp*4.19-.83*t+flow*1.6);
  float silk=.037+.072*wave*wave+.24*glow(warp-2.88,.014)+.15*glow(warp-1.95,.009);
  float surround=(1.-eclipse)*smoothstep(.46,1.13,distance);
  vec3 ambient=mix(blue,ivory,.37+.31*sin(a*1.739+wide.x*.637));
  color+=ambient*surround*band*(.5*sq(flow)+silk*.64)*(.6+.65*cloud);
  float spinning=pow(max(0.,travel),3.);
  float radius=.08+.77*(1.-spinning);
  color+=(1.-eclipse)*mix(mist,gold,.5+.5*sin(a*2.2))*(.26*glow(distance-radius,.092)+diamond(drift,.028))*spinning;
  color+=mist*glow(distance-.93,.15)*.035;
  color+=mix(blue,ivory,.27)*.045*exp(-sq(plane.y-.17)*4.)*cloud;
 }
 float guard=smoothstep(.172,.32,uv.y);
 float m=1.-smoothstep(.59,.89,res.x/res.y);
 float cap=1.-smoothstep(.054,.159,uv.y);
 color*=1.-cap*m*.58;
 color*=1.-m*.68*smoothstep(.7,.796,uv.y);
 color*=.124+.876*guard;
 float fade=smoothstep(0.,.42,min(1.,uv.y*3.5))*smoothstep(0.,.36,min(1.,(1.-uv.y)*2.9));
 gl_FragColor=vec4(night+color*(.46+.54*fade),1.);
}`;

const timeline=[0,1,1.59,2.18,2.77,3.65,4.50,5.36,6.22,7.08,8.16];
const flight=[0,1,1,1,1,1,3,4,5,6,2];
function track(scroll,paused=false){
 const last=timeline.length-1;
 let i=0;
 while(i<last&&scroll>=timeline[i+1])i++;
 const p=i===last?0:sat((scroll-timeline[i])/(timeline[i+1]-timeline[i]));
 const index=i+Math.round(p);
 // The pause at the centre of the transition holds the cloud around the life-stage title.
 let key=flight[i],next=flight[i+1]??key;
 const phase=paused?Math.round(p):sat((p-.18)/.64);
 let f=i===4?phase*.5:i===5?.5+.5*phase:key===next?0:phase;
 if(i===4)next=3;
 if(f>=1){key=next;f=0}
 const en=key===6?smooth((f-.65)/.35):key===2?1:0;
 const focus=paused?min(3,max(0,index-1)):min(3,max(0,i-1+smooth((p-.24)/.52)));
 return {key,next,f,index,focus,en,move:paused?.44:smooth((scroll-7.66)/1.1)}
}
function camera(node,w,h,small){
 let {key,f}=node,blend=smooth(f);
 const split=!small||w>h*1.18;
 function cam(i){
  if(i===7)return [0,.188,min(w*.372,h*.308)];
  if(i===0)return [0,0,min(w*.33,h*.218)];
  if(i===1)return split?[-.46,-.026,min(w*.179,h*.302)]:[0,.286,min(w*.337,h*.204)];
  if(i===2)return split?[-.48,-.035,min(w*.237,h*.387)]:[0,.357,min(w*.43,h*.204)];
  return [0,.202,min(w*.35,h*.220)*(i===6?.84:1)]
 }
 let a=cam(key),b=cam(node.next??key);
 return a.map((v,i)=>{
  let value=mix(v,b[i],blend);
  if(key===1&&nextIsHouse(node)&&f>0){
    const bloom=smooth(1-abs(f-.5)*2);
    if(i<2)return value*(1-bloom);
    return value*(1+.43*bloom)
  }
  return i===2?value*(1.+(key===0?.31:.12)*sin(f*PI)):value
 })
}
function nextIsHouse(node){return node.next===3}
const forms=[symbol,null,null,house,family,voyage,tree,city];
let model=null;function character(){return model||(model=sculpt())}
function makeData(idx,N){
 const buf=new Float32Array(4*N),r=seeded(4301+idx);
 if(idx===-1){for(let i=0;i<buf.length;i++)buf[i]=r();return buf}
 if(idx===1)return buf;
 let shape=idx===2?character():forms[idx]();
 for(let i=0;i<N;i++){
  let k=idx===2?r():0;
  let point=k>.922?[0,0,0,k>.97?7:6]:shape.sample(r);
  buf.set(point,i*4)
 }
 return buf
}
function system(canvas,img,eventMode,skyOnly=false){
 const g=canvas.getContext('webgl',{alpha:false,premultipliedAlpha:false,antialias:true,depth:true,powerPreference:'high-performance'});
 if(!g)throw Error('No WebGL device');
 function compile(type,source){
  let s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
  return s
 }
 function program(v,f){
  let p=g.createProgram();
  for(let [type,src] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){let s=compile(type,src);g.attachShader(p,s);g.deleteShader(s)}
  g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
  let slots={};
  return {p,uni:(name,...values)=>{let loc=slots[name]??(slots[name]=g.getUniformLocation(p,name));if(loc!==null)g['uniform'+values.length+'f'](loc,...values)},
   bind:(name,b)=>{let slot=g.getAttribLocation(p,name);g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(slot);g.vertexAttribPointer(slot,4,g.FLOAT,false,0,0)}}
 }
 const N=eventMode?36500:canvas.clientWidth<=760?31500:73500;
 const lights=program(pointVS,pointFS),skin=eventMode||skyOnly?null:program(surfaceVS,surfaceFS);
 const blocks=new Map();
 function buffer(array,target=g.ARRAY_BUFFER){
  let b=g.createBuffer();g.bindBuffer(target,b);g.bufferData(target,array,g.STATIC_DRAW);return b
 }
 function bundle(i){
  if(!blocks.has(i))blocks.set(i,buffer(makeData(i,N)));
  return blocks.get(i)
 }
 const sky=program(dialVS,dialFS);
 const quad=buffer(new Float32Array([-1,-1,0,1,1,-1,0,1,-1,1,0,1,1,1,0,1]));
 const seed=bundle(-1);bundle(eventMode?7:0);
 let tex,vert,faces;
 function loadModel(){
  if(tex)return true;
  if(!img?.complete||!img.naturalWidth)return false;
  let obj=character();vert=buffer(obj.buf);faces=buffer(obj.index,g.ELEMENT_ARRAY_BUFFER);
  tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
  for(let e of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,e,g.LINEAR);
  for(let e of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,e,g.CLAMP_TO_EDGE);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);
  return true
 }
 let limit=2260000,previous=-1,slow=0;
 const draw=(node,t,x,y,focus,arrival)=>{
  if(t>0&&previous>=0){
   const dt=t-previous;
   slow=dt>.046?slow+1:Math.max(0,slow-2);
   if(slow>21&&limit>890000){limit=Math.max(880000,limit*.68);slow=0}
  }
  previous=t;
  let cw=canvas.clientWidth,ch=canvas.clientHeight;
  if(!cw||!ch)return;
  let d=min(2,window.devicePixelRatio||1,sqrt(limit/(cw*ch)));
  let w=Math.round(cw*d),h=Math.round(ch*d);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;g.viewport(0,0,w,h)}
  let [cx,cy,r]=camera(node,w,h,cw<=760);
  if(skyOnly){cx=cw<=680&&cw/ch<1.4?0:.065;cy=.046;r=min(w*.294,h*.254)}
  let {key,f,move,en}=node,energy=en&&loadModel()?en:0;
  let pixelScale=max(.73,min(3.4,r/(N<50000?156:222)));
  function use(p){
   g.useProgram(p.p);
   p.uni('res',w,h);p.uni('center',cx,cy);p.uni('R',r);p.uni('dpr',pixelScale);p.uni('pointer',x,y);
   p.uni('T',t);p.uni('stage',key);p.uni('frac',f);p.uni('arrival',arrival);p.uni('focus',focus);p.uni('energy',energy);p.uni('move',move)
  }
  g.clearColor(.0039,.00784,.01568,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  {
   use(sky);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);
   sky.bind('corner',quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);
  }
  if(energy>0){
   use(skin);g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
   skin.bind('coord',vert);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,faces);
   g.drawElements(g.TRIANGLES,character().index.length,g.UNSIGNED_SHORT,0)
  }
  g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
  use(lights);
  lights.bind('seed',seed);lights.bind('fromPoint',bundle(key));lights.bind('toPoint',bundle(f===0?key:node.next));
  g.drawArrays(g.POINTS,0,N)
 };
 let tasks=[],dead=false;
 if(!eventMode&&!skyOnly){
  let next=()=>{if(dead||!tasks.length)return;let key=tasks.shift();bundle(key);if(key===2&&img?.complete)loadModel();if(tasks.length)schedule()};
  let schedule=()=>window.requestIdleCallback?window.requestIdleCallback(next,{timeout:1100}):window.setTimeout(next,145);
  tasks=[1,2,3,4,5,6];schedule()
 }
 return {draw,close:()=>{dead=true;g.getExtension('WEBGL_lose_context')?.loseContext()}}
}
return {dialVS,dialFS,track,timeline,camera,system,character,makeData,pointVS,pointFS,surfaceVS,surfaceFS}
})();

export default atlas;
