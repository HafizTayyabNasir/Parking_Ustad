export function initParkingUstad() {
if (typeof window === 'undefined' || !window.THREE) {
  throw new Error('THREE is not loaded');
}
let disposed = false;
let rafId = 0;
const $=s=>document.querySelector(s);
const T=window.THREE;
const touchDev=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&!matchMedia('(pointer:fine)').matches);
let save={stars:{},car:0,cols:{},q:'high',snd:1,v:3};
try{const o=JSON.parse(localStorage.getItem('pu-save')||'{}');if(o.v!==3)delete o.q;Object.assign(save,o,{v:3})}catch(e){}
const persist=()=>{try{localStorage.setItem('pu-save',JSON.stringify(save))}catch(e){}};

/* ---------- Cars ---------- */
const CARS=[
 {name:'Sapphire RS',vmax:200,tag:'Pakistani street favourite',kind:'Sedan',type:'sedan',l:4.65,w:1.80,h:1.42,col:0x1e4fa0,acc:3.4,top:9,steer:.6},
 {name:'Falcon Saloon',vmax:180,tag:'Pakistani family favourite',kind:'Sedan',type:'sedan',l:4.62,w:1.78,h:1.47,col:0xb8bec6,acc:2.9,top:8.5,steer:.62},
 {name:'Desert King V8',vmax:190,tag:'Pakistani VIP SUV',kind:'Full-size SUV',type:'suv',l:4.95,w:1.98,h:1.92,col:0x16181c,acc:3.1,top:8.5,steer:.55},
 {name:'Dragon X7',vmax:185,tag:'Chinese SUV',kind:'Crossover SUV',type:'suv2',l:4.6,w:1.86,h:1.72,col:0xa8142b,acc:3.1,top:8.5,steer:.6},
 {name:'Jade EV',ev:1,vmax:185,tag:'Chinese electric',kind:'EV sedan',type:'sedan',l:4.8,w:1.88,h:1.46,col:0x1d8585,acc:3.9,top:9,steer:.6},
 {name:'Kaze Hybrid',vmax:175,tag:'Japanese hybrid',kind:'Hatchback',type:'hatch',l:4.05,w:1.70,h:1.48,col:0x2457c5,acc:3.0,top:8,steer:.66},
 {name:'Mini Kei 660',vmax:140,tag:'Japanese kei car',kind:'Kei car',type:'kei',l:3.4,w:1.48,h:1.64,col:0xf2c230,acc:2.5,top:7,steer:.7},
 {name:'Rebel 4x4',vmax:170,tag:'Japanese double cab',kind:'Pickup',type:'pickup',l:5.3,w:1.86,h:1.82,col:0x5b636e,acc:2.9,top:8,steer:.52}
];
const PAINTS=[0xf4f4f4,0x15171a,0xb8bec6,0xa8142b,0x1e3f8a,0x1d8585,0xf2c230,0x5b636e,0x0f5c3a,0xe2671b];
const COLS=[0xf4f4f4,0x15171a,0xb8bec6,0x8a1020,0x1e3f8a,0x2e2e2e,0xd9d2c0,0x5b636e,0x0f5c3a];

/* ---------- Levels ---------- */
const PI=Math.PI;
const LV=[
 {n:'First Lesson',d:'Drive to the yellow spot and park gently.',tod:'day',t:90,st:[0,-12,0],rows:[{x:0,z:6,h:0,n:7,sp:3.2,tg:3,em:[1,2,4,5]},{x:0,z:-24,h:PI,n:7,sp:3.2,em:[0,3,6]}],dir:'any'},
 {n:'Tight Spot',d:'Cars on both sides. Go slow!',tod:'day',t:75,st:[-8,-12,0],rows:[{x:0,z:6,h:0,n:7,sp:3.2,tg:4,em:[0]},{x:0,z:-24,h:PI,n:7,sp:3.2,em:[2]}],cones:[[-3,-5],[3,-5],[9,-8]],dir:'any'},
 {n:'Reverse Master',d:'Reverse in, nose facing out.',tod:'sunset',t:100,st:[-14,-8,PI/2],rows:[{x:0,z:6,h:PI,n:7,sp:3.2,tg:3,em:[]},{x:0,z:-24,h:0,n:7,sp:3.2,em:[1,5]}],dir:'exact'},
 {n:'Parallel Parking',d:'Fit between two cars along the kerb.',tod:'day',t:110,st:[-20,-1.5,PI/2],par:{x:0,z:5,n:4,sp:7.4,tg:1},rows:[{x:0,z:-9,h:PI,n:9,sp:3.2,em:[2,6]}],dir:'any'},
 {n:'Basement Challenge',d:'Avoid the pillars and find the empty spot behind you.',tod:'night',t:100,st:[12,-1,-PI/2],rows:[{x:0,z:7,h:0,n:6,sp:3.3,tg:4,em:[0]},{x:0,z:-9,h:PI,n:6,sp:3.3,em:[3]}],pillars:[[-6.6,4.4],[0,4.4],[6.6,4.4],[-6.6,-6.4],[0,-6.4],[6.6,-6.4]],dir:'any'},
 {n:'Master Level',d:'Night, tight gaps, reverse parking. Prove you are the master!',tod:'night',t:90,st:[-16,-6,PI/2],rows:[{x:0,z:6,h:PI,n:8,sp:2.95,tg:5,em:[]},{x:0,z:-20,h:0,n:8,sp:2.95,em:[]}],cones:[[-6,-3],[-2,-7],[2,-3],[6,-7]],dir:'exact'},
 {n:'Shibuya Coin Parking',d:'Rainy Tokyo night. Find the glowing spot between the cars.',map:'tokyo',tod:'tokyo',t:90,st:[-12,0,PI/2],rows:[{x:0,z:9,h:0,n:6,sp:2.9,tg:2,em:[4]},{x:0,z:-9,h:PI,n:6,sp:2.9,em:[1]}],dir:'any'},
 {n:'Shinjuku Street',d:'Parallel park on a narrow Tokyo street.',map:'tokyo',tod:'tokyo',t:110,st:[-14,-3,PI/2],par:{x:0,z:5,n:4,sp:7.2,tg:2},rows:[{x:0,z:-11,h:PI,n:11,sp:2.9,em:[3,8]}],dir:'any'},
 {n:'Akihabara Squeeze',d:'Reverse into a tight gap under the neon.',map:'tokyo',tod:'tokyo',t:100,st:[-13,-1,PI/2],rows:[{x:0,z:8,h:PI,n:7,sp:2.75,tg:4,em:[]},{x:0,z:-10,h:0,n:7,sp:2.75,em:[]}],cones:[[-5,-2],[0,1.5],[5,-2]],dir:'exact'}
];

/* ---------- Renderer ---------- */
const cv=$('#c');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const scene=new T.Scene();
const cam=new T.PerspectiveCamera(55,1,.05,900);
const rearCam=new T.PerspectiveCamera(58,3.2,.05,300);
const hemi=new T.HemisphereLight(0xd6ebff,0x4a4236,.7);scene.add(hemi);
const sun=new T.DirectionalLight(0xffffff,2);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:140});
sun.shadow.bias=-.0007;sun.shadow.normalBias=.06;scene.add(sun,sun.target);
const cubeRT=new T.WebGLCubeRenderTarget(128,{format:T.RGBFormat,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});cubeRT.texture.encoding=T.sRGBEncoding;const cubeCam=new T.CubeCamera(.3,400,cubeRT);scene.add(cubeCam);let cubeN=0,isTk=false;
function mobileQ(){return touchDev}
function applyBloom(){if(!bloomP)return;bloomP.strength=isTk?.85:.32;bloomP.threshold=isTk?.7:.93;bloomP.radius=isTk?.6:.45}
let W=1,H=1,composer=null,bloomP=null,fxaaP=null,gradeP=null;
const GradeShader={uniforms:{tDiffuse:{value:null},vig:{value:.32},sat:{value:1.12},con:{value:1.06},tint:{value:new T.Vector3(1,1,1)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float vig,sat,con;uniform vec3 tint;varying vec2 vUv;void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;c=pow(max(c,0.),vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;c*=tint;vec2 d=vUv-.5;c*=1.-vig*dot(d,d)*2.2;gl_FragColor=vec4(clamp(c,0.,1.),1.);}'};
function buildComposer(){composer=null;if(save.q!=='high')return;try{composer=new T.EffectComposer(R);composer.addPass(new T.RenderPass(scene,cam));bloomP=new T.UnrealBloomPass(new T.Vector2(W,H),.32,.45,.93);composer.addPass(bloomP);applyBloom();gradeP=new T.ShaderPass(GradeShader);composer.addPass(gradeP);fxaaP=new T.ShaderPass(T.FXAAShader);composer.addPass(fxaaP)}catch(e){composer=null}}
function resize(){W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(composer){const pr=R.getPixelRatio();composer.setPixelRatio(pr);composer.setSize(W,H);fxaaP.material.uniforms.resolution.value.set(1/(W*pr),1/(H*pr))}$('#rot').classList.toggle('hide',!touchDev)}
addEventListener('resize',resize);
let basePR=1,dprS=1,fpsN=0,fpsT=0,lowStreak=0,frameN=0;
function setDPR(){R.setPixelRatio(basePR*dprS);if(composer){composer.setPixelRatio(R.getPixelRatio());composer.setSize(W,H);fxaaP.material.uniforms.resolution.value.set(1/(W*R.getPixelRatio()),1/(H*R.getPixelRatio()))}R.setSize(W,H,false)}
function adapt(dt){fpsN++;fpsT+=dt;if(fpsT<2)return;const fps=fpsN/fpsT;fpsN=0;fpsT=0;if(document.hidden)return;if(fps<45&&dprS>.55){dprS=Math.max(.55,dprS-.12);setDPR()}else if(fps>57&&dprS<1){dprS=Math.min(1,dprS+.06);setDPR()}if(fps<28&&dprS<=.56&&save.q!=='low'){if(++lowStreak>=2){lowStreak=0;cycleQ();if(save.q==='high')cycleQ();dprS=.8;setDPR();showMsg('Graphics lowered for smoother play',2)}}else lowStreak=0}
function applyQ(){const q=save.q;basePR=Math.min(devicePixelRatio||1,q==='low'?1:q==='med'?1.4:1.75);R.setPixelRatio(basePR*dprS);
 R.shadowMap.enabled=q!=='low';sun.castShadow=q!=='low';const s=q==='high'?2048:1024;
 if(sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});
 const lab={low:'Graphics: Low',med:'Graphics: Medium',high:'Graphics: Ultra'}[q];$('#bQ').textContent=lab;$('#pQ').textContent=lab;buildComposer();resize()}
function cycleQ(){save.q={low:'med',med:'high',high:'low'}[save.q];persist();applyQ();if(pCar){const p=pCar.position.clone(),r=pCar.rotation.y;makePlayer();pCar.position.copy(p);pCar.rotation.y=r;setHead()}rain.visible=isTk&&save.q!=='low'}

/* ---------- Textures ---------- */
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
function skyTex(a,b,c){return canvasTex(8,256,(g)=>{const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,a);gr.addColorStop(.47,b);gr.addColorStop(.5,c);gr.addColorStop(1,c);g.fillStyle=gr;g.fillRect(0,0,8,256)})}
const asphalt=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#45484d';g.fillRect(0,0,w,h);for(let i=0;i<120000;i++){const v=45+Math.random()*55|0;g.fillStyle=`rgba(${v},${v},${v+3},${.2+Math.random()*.5})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*1.5,1+Math.random()*1.5)}for(let i=0;i<14;i++){const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(20,22,26,.16)');gr.addColorStop(1,'rgba(20,22,26,0)');g.save();g.translate(Math.random()*w,Math.random()*h);g.scale(40+Math.random()*120,20+Math.random()*60);g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}g.strokeStyle='rgba(18,18,20,.35)';g.lineWidth=1.3;for(let i=0;i<4;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<10;k++){x+=(Math.random()-.5)*50;y+=(Math.random()-.5)*50;g.lineTo(x,y)}g.stroke()}});
asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(6,6);
const roughT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,w,h);for(let i=0;i<10;i++){const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(110,110,110,.9)');gr.addColorStop(.7,'rgba(150,150,150,.5)');gr.addColorStop(1,'rgba(200,200,200,0)');g.save();g.translate(Math.random()*w,Math.random()*h);g.rotate(Math.random()*3);g.scale(20+Math.random()*50,10+Math.random()*26);g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}},false);
roughT.wrapS=roughT.wrapT=T.RepeatWrapping;roughT.repeat.set(4,4);
const asphaltN=(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');let h=new Float32Array(n*n);for(let i=0;i<n*n;i++)h[i]=Math.random();for(let k=0;k<2;k++){const t=h.slice();for(let y=0;y<n;y++)for(let x=0;x<n;x++){let q=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)q+=t[((y+dy+n)%n)*n+(x+dx+n)%n];h[y*n+x]=q/9}}const im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h[y*n+(x+1)%n]-h[y*n+(x-1+n)%n])*7,dy=(h[((y+1)%n)*n+x]-h[((y-1+n)%n)*n+x])*7;const l=Math.hypot(dx,dy,1),i=(y*n+x)*4;im.data[i]=(-dx/l*.5+.5)*255;im.data[i+1]=(-dy/l*.5+.5)*255;im.data[i+2]=(1/l*.5+.5)*255;im.data[i+3]=255}g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
const grassT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#41602c';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){g.fillStyle=`hsla(${78+Math.random()*30},${35+Math.random()*25}%,${16+Math.random()*24}%,.8)`;g.fillRect(Math.random()*w,Math.random()*h,1,2+Math.random()*3)}});
grassT.wrapS=grassT.wrapT=T.RepeatWrapping;grassT.repeat.set(90,90);
const winT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=8;y<h-6;y+=16)for(let x=6;x<w-6;x+=14){const on=Math.random()<.45;g.fillStyle=on?`hsl(${35+Math.random()*15},90%,${55+Math.random()*20}%)`:'#0b0f16';g.fillRect(x,y,9,10)}});
const facT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#cfc9be';g.fillRect(0,0,w,h);for(let y=8;y<h-6;y+=16){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,y+12,w,2);for(let x=6;x<w-6;x+=14){g.fillStyle='#3d4d5f';g.fillRect(x,y,9,10);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x,y,9,3)}}});
const blobT=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.85)');gr.addColorStop(.55,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)},false);
const poolT=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,1,32,32,32);gr.addColorStop(0,'rgba(255,214,150,.9)');gr.addColorStop(1,'rgba(255,214,150,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
const leatherT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#5a463a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=Math.random();g.fillStyle=v<.5?'rgba(0,0,0,.12)':'rgba(255,255,255,.05)';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}g.strokeStyle='rgba(30,20,15,.6)';g.lineWidth=3;for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,32+k*64);g.lineTo(w,32+k*64);g.stroke()}g.strokeStyle='rgba(230,215,190,.55)';g.lineWidth=1.5;g.setLineDash([5,4]);for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,26+k*64);g.lineTo(w,26+k*64);g.stroke();g.beginPath();g.moveTo(0,38+k*64);g.lineTo(w,38+k*64);g.stroke()}});leatherT.wrapS=leatherT.wrapT=T.RepeatWrapping;
const petalT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#44602e';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){g.fillStyle=`hsla(${330+Math.random()*20},${60+Math.random()*30}%,${78+Math.random()*12}%,.9)`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,1.5+Math.random()*2,1+Math.random(),Math.random()*3,0,7);g.fill()}});petalT.wrapS=petalT.wrapT=T.RepeatWrapping;petalT.repeat.set(5,5);
const petalSpr=canvasTex(32,32,(g)=>{g.fillStyle='#ffc8dc';g.beginPath();g.ellipse(16,16,12,7,.6,0,7);g.fill();g.fillStyle='#ff9ec0';g.beginPath();g.ellipse(13,14,5,3,.6,0,7);g.fill()});
const PLATES=['LEB 2611','KHI 4420','ISB 0707','LEA 1992','RWP 5150','MNA 3088','FSD 1234','LEC 8008'];
const plateTex=PLATES.map(t=>canvasTex(256,64,(g,w,h)=>{g.fillStyle='#f5f5f0';g.fillRect(0,0,w,h);g.fillStyle='#0d7a3e';g.fillRect(0,0,w,12);g.fillStyle='#fff';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('PAKISTAN',w/2,10);g.fillStyle='#111';g.font='bold 40px Arial,sans-serif';g.fillText(t,w/2,54);g.strokeStyle='#222';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3)}));
const plateMs=plateTex.map(t=>new T.MeshStandardMaterial({map:t,roughness:.35,metalness:.1}));

/* ---------- Sky & reflections ---------- */
const TOD={
 day:{sky:'sim',elev:32,az:215,turb:4,ray:1.2,fog:0xbfd0e0,sun:0xfff1dc,si:2.6,hemi:[0xcfe4ff,0x4a4236,.7],exp:.55,lamp:0,head:0,win:0,grade:[1,1,1],env:1},
 sunset:{sky:'sim',elev:4,az:240,turb:8,ray:3,fog:0xc78860,sun:0xff9a50,si:2.6,hemi:[0xffbf9a,0x2f2424,.7],exp:.6,lamp:.6,head:1.8,win:.7,grade:[1.04,.98,.93],env:1},
 tokyo:{sky:['#07040f','#2a1240','#120a18'],fog:0x1b1026,sun:0xb7a0ff,si:.45,hemi:[0x8a70ff,0x201018,.5],exp:.95,lamp:.45,head:6,win:0,grade:[1.03,.96,1.08],env:1},
 night:{sky:['#01030a','#0d1830','#0b0f16'],fog:0x080e19,sun:0x9bb6ff,si:.55,hemi:[0x5070b0,0x141414,.35],exp:.9,lamp:1,head:6,win:1.5,grade:[.95,.98,1.06],env:.5}
};
const pmrem=new T.PMREMGenerator(R);const envCache={};
const skySim=new T.Sky();skySim.scale.setScalar(4000);skySim.visible=false;scene.add(skySim);
const skyMat=new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false});
const skyNight=new T.Mesh(new T.SphereGeometry(800,32,16),skyMat);skyNight.renderOrder=-1;skyNight.visible=false;scene.add(skyNight);
const stars=(()=>{const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2*PI,v=Math.random()*.95;const r=700;p[i*3]=Math.cos(u)*Math.sqrt(1-v*v)*r;p[i*3+1]=v*r;p[i*3+2]=Math.sin(u)*Math.sqrt(1-v*v)*r}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));return new T.Points(g,new T.PointsMaterial({color:0xdfe8ff,size:1.6,sizeAttenuation:false,fog:false}))})();stars.visible=false;scene.add(stars);
const sunDir=new T.Vector3();
function skyUni(t){const u=skySim.material.uniforms;u.turbidity.value=t.turb;u.rayleigh.value=t.ray;u.mieCoefficient.value=.005;u.mieDirectionalG.value=.8;const ph=T.MathUtils.degToRad(90-t.elev),th=T.MathUtils.degToRad(t.az);sunDir.setFromSphericalCoords(1,ph,th);u.sunPosition.value.copy(sunDir)}
function envFor(k){if(envCache[k])return envCache[k];const t=TOD[k];const es=new T.Scene();
 if(t.sky==='sim'){const s2=new T.Sky();s2.scale.setScalar(100);skyUni(t);Object.keys(skySim.material.uniforms).forEach(n=>{s2.material.uniforms[n].value=skySim.material.uniforms[n].value.clone?skySim.material.uniforms[n].value.clone():skySim.material.uniforms[n].value});es.add(s2);
  const gnd=new T.Mesh(new T.CircleGeometry(40,24),new T.MeshBasicMaterial({color:k==='day'?0x3a3d40:0x2a2220}));gnd.rotation.x=-PI/2;gnd.position.y=-2;es.add(gnd)}
 else{es.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.MeshBasicMaterial({map:skyTex(...t.sky),side:T.BackSide})));if(k==='tokyo')[[0xff2bd6,30,6,0],[0x26e6ff,-30,7,10],[0xffd23f,0,9,-30],[0xff4d4d,12,5,30],[0x7dff6a,-20,4,-22]].forEach(a=>{const m=new T.Mesh(new T.BoxGeometry(16,5,2),new T.MeshBasicMaterial({color:a[0]}));m.position.set(a[1],a[2],a[3]);m.lookAt(0,a[2],0);es.add(m)});const lb=new T.Mesh(new T.BoxGeometry(12,1,40),new T.MeshBasicMaterial({color:0xffd8a0}));lb.position.set(0,30,0);es.add(lb);[-20,20].forEach(x=>{const m=new T.Mesh(new T.BoxGeometry(3,1,3),new T.MeshBasicMaterial({color:0xffe0b0}));m.position.set(x,12,-20);es.add(m)})}
 return envCache[k]=pmrem.fromScene(es,.02).texture}
scene.fog=new T.Fog(0xbfd0e0,90,420);

/* ---------- Materials ---------- */
const MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
const paint=c=>mat('p'+c,()=>{const cc=new T.Color(c);const l=cc.getHSL({}).l;if(l>.8)cc.multiplyScalar(.82);if(l<=.8)cc.multiplyScalar(.75);return new T.MeshPhysicalMaterial({color:cc,metalness:l>.8?.15:.72,roughness:l>.8?.38:.26,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:l>.8?1:.85})});
const glassM=new T.MeshPhysicalMaterial({color:0x0b1016,metalness:.3,roughness:.03,clearcoat:1,envMapIntensity:1.6,side:T.DoubleSide});
const glassP=new T.MeshPhysicalMaterial({color:0x10161d,metalness:.2,roughness:.03,transparent:true,opacity:.42,envMapIntensity:1.5,side:T.DoubleSide,depthWrite:false});
const blackM=new T.MeshStandardMaterial({color:0x101113,roughness:.55,metalness:.1});
const trimM=new T.MeshStandardMaterial({color:0x08090a,roughness:.25,metalness:.4});
const chromeM=new T.MeshStandardMaterial({color:0xe8ecf0,metalness:1,roughness:.08});
const tireM=new T.MeshStandardMaterial({color:0x1a1a1b,roughness:.9});
const rimM=new T.MeshStandardMaterial({color:0xc9ced6,metalness:1,roughness:.18});
const rimDarkM=new T.MeshStandardMaterial({color:0x2a2d31,metalness:.8,roughness:.4});
const calM=new T.MeshStandardMaterial({color:0xc8141e,roughness:.4,metalness:.2});
const headM=new T.MeshPhysicalMaterial({color:0xffffff,emissive:0xfff3dc,emissiveIntensity:.6,roughness:.05,metalness:.2,clearcoat:1});
const tailM=new T.MeshStandardMaterial({color:0x5a0000,emissive:0xff1a10,emissiveIntensity:.35,roughness:.15});
const revM=new T.MeshStandardMaterial({color:0xdddddd,emissive:0xffffff,emissiveIntensity:0,roughness:.15});
const blobM=new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false});
const lineM=new T.MeshStandardMaterial({color:0xf2f2ee,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2});
const yLineM=new T.MeshStandardMaterial({color:0xf2c230,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2});
const concM=new T.MeshStandardMaterial({color:0xb4b6b8,roughness:.9});
const GC={};const geo=(k,f)=>GC[k]||(GC[k]=f());

/* ---------- Car geometry ---------- */
const BGU=T.BufferGeometryUtils;
const PROF={
 sedan:{c:.2,r:.33,wb:.59,wo:.01,hf:.56,cy:.64,cz:.31,rf:.47,rr:.3,dy:.67,dz:.14,ty:.64},
 hatch:{c:.2,r:.32,wb:.63,wo:0,hf:.56,cy:.64,cz:.25,rf:.42,rr:.1,dy:.72,dz:.03,ty:.68},
 kei:{c:.18,r:.28,wb:.67,wo:0,hf:.5,cy:.57,cz:.12,rf:.26,rr:.05,dy:.8,dz:.015,ty:.66},
 suv:{c:.3,r:.42,wb:.58,wo:0,hf:.59,cy:.64,cz:.28,rf:.4,rr:.05,dy:.84,dz:.02,ty:.62,rails:1},
 suv2:{c:.27,r:.39,wb:.6,wo:0,hf:.57,cy:.63,cz:.26,rf:.39,rr:.09,dy:.76,dz:.03,ty:.64,bar:1},
 pickup:{c:.3,r:.4,wb:.6,wo:.01,hf:.58,cy:.64,cz:.26,rf:.38,rr:.55,dy:.62,dz:0,ty:.62,bed:1}
};
function ni(g){if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();return g}
function smoothG(g){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k);g=BGU.mergeVertices(g,1e-4);g.computeVertexNormals();return g.toNonIndexed()}
function boxAt(w,h,d,x,y,z,rx=0,ry=0,rz=0){const g=new T.BoxGeometry(w,h,d);if(rx||ry||rz)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));g.translate(x,y,z);return ni(g)}
function qpts(a,cp,b,n=8){return new T.QuadraticBezierCurve(new T.Vector2(...a),new T.Vector2(...cp),new T.Vector2(...b)).getPoints(n).map(p=>[p.x,p.y])}
function ribbon(pts,hw,out,cy){const N=pts.length,o=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)];let tz=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tz,ty)||1;let nz=ty/l,ny=-tz/l;if(nz*p[0]+ny*(p[1]-cy)<0){nz=-nz;ny=-ny}return[p[0]+nz*out,p[1]+ny*out]});const pos=[];
 for(let i=0;i<N-1;i++){const[z0,y0]=o[i],[z1,y1]=o[i+1];pos.push(-hw,y0,z0,hw,y0,z0,hw,y1,z1,-hw,y0,z0,hw,y1,z1,-hw,y1,z1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
function wheelGeo(r,wd,sx,det){const k=r+'_'+sx+'_'+det;if(GC['wh'+k])return GC['wh'+k];
 const pr=[[r*.64,-wd/2],[r*.86,-wd/2-.012],[r*.96,-wd/2+.01],[r,-wd/2+.05],[r,wd/2-.05],[r*.96,wd/2-.01],[r*.86,wd/2+.012],[r*.64,wd/2]].map(p=>new T.Vector2(p[0],p[1]));
 const tire=new T.LatheGeometry(pr,det?32:20);tire.rotateZ(-PI/2);
 const rim=[],dark=[],cal=[];const fx=sx*(wd/2-.025);
 const lip=new T.TorusGeometry(r*.63,.016,6,det?32:18);lip.rotateY(PI/2);lip.translate(fx,0,0);rim.push(ni(lip));
 const ns=det?6:5;for(let i=0;i<ns;i++){const g=new T.BoxGeometry(.035,r*.56,.06);g.translate(0,r*.31,0);g.rotateX(i/ns*2*PI);g.translate(fx-sx*.01,0,0);rim.push(ni(g));if(det){const g2=new T.BoxGeometry(.03,r*.5,.03);g2.translate(0,r*.3,0);g2.rotateX(i/ns*2*PI+PI/ns);g2.translate(fx-sx*.015,0,0);rim.push(ni(g2))}}
 const cap=new T.CylinderGeometry(r*.12,r*.14,.04,16);cap.rotateZ(PI/2);cap.translate(fx,0,0);rim.push(ni(cap));
 const dish=new T.CylinderGeometry(r*.64,r*.64,.02,det?28:16);dish.rotateZ(PI/2);dish.translate(fx-sx*.07,0,0);dark.push(ni(dish));
 if(det){const disc=new T.CylinderGeometry(r*.5,r*.5,.025,24);disc.rotateZ(PI/2);disc.translate(fx-sx*.05,0,0);dark.push(ni(disc));const c=new T.BoxGeometry(.06,.1,.16);c.translate(fx-sx*.045,r*.38,-r*.12);cal.push(ni(c))}
 return GC['wh'+k]={tire:ni(tire),rim:BGU.mergeBufferGeometries(rim),dark:BGU.mergeBufferGeometries(dark),cal:cal.length?BGU.mergeBufferGeometries(cal):null}}

function carGeo(si,player){const key='car'+si+(player?'p':'');if(GC[key])return GC[key];
 const s=CARS[si],p=PROF[s.type],L=s.l,h=s.h,w=s.w,F=L/2,B=-L/2,r=p.r,c=p.c,Y=k=>k*h;
 const zf=L*p.wb/2+L*p.wo,zr=-L*p.wb/2+L*p.wo,RA=r+.07,belt=Y(p.cy);
 const P={paint:[],glass:[],black:[],trim:[],chrome:[],head:[],tail:[],rev:[]};
 // side profile
 const S=new T.Shape();S.moveTo(F-.14,c+.05);S.lineTo(zf+RA,c);S.absarc(zf,r,RA,0,PI,false);S.lineTo(zf-RA,c);S.lineTo(zr+RA,c);S.absarc(zr,r,RA,0,PI,false);S.lineTo(zr-RA,c);S.lineTo(B+.16,c+.04);
 S.quadraticCurveTo(B-.02,c+.06,B,Y(.34));S.quadraticCurveTo(B-.015,Y(p.ty),B+.05,Y(p.ty)+.02);
 const zRR=B+L*p.rr,zRF=F-L*p.rf,zC=F-L*p.cz;let rearG;
 if(p.bed){S.lineTo(B+.06,Y(p.dy));S.lineTo(zRR-.08,Y(p.dy));S.lineTo(zRR,Y(p.dy)+.06);S.quadraticCurveTo(zRR+.02,Y(.9),zRR+.06,h-.01);rearG=[[zRR+.01,Y(p.cy)+.08],[zRR+.05,h-.08]]}
 else{const d0=[B+L*p.dz+.1,Y(p.dy)];S.quadraticCurveTo(B+L*p.dz*.5,Y(p.dy)+.01,...d0);const cp=[zRR-.12,Y(p.dy)+(h-Y(p.dy))*.8];S.quadraticCurveTo(...cp,zRR,h);rearG=qpts(d0,cp,[zRR,h],8)}
 S.quadraticCurveTo((zRR+zRF)/2,h+.035,zRF,h-.005);
 const wcp=[zRF+(zC-zRF)*.72,h-(h-belt)*.18];S.quadraticCurveTo(...wcp,zC,belt);const wsPts=qpts([zRF,h-.005],wcp,[zC,belt],10);
 S.quadraticCurveTo(F-L*.12,Y(p.hf)+(belt-Y(p.hf))*.35,F-.09,Y(p.hf));S.quadraticCurveTo(F+.03,Y(p.hf)-.04,F,Y(.36));S.quadraticCurveTo(F-.01,c+.06,F-.14,c+.05);
 let body=new T.ExtrudeGeometry(S,{depth:w-.2,bevelEnabled:true,bevelThickness:.1,bevelSize:.045,bevelSegments:5,curveSegments:22,steps:1});
 body.translate(0,0,-(w-.2)/2);body.rotateY(-PI/2);
 const taperX=(x,y,z)=>{let f=1;if(y>belt)f-=.17*Math.min(1,(y-belt)/(h-belt));const q=Math.abs(z)/F;f*=1-.07*q**6;return x*f};
 const tp=g=>{const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setX(i,taperX(a.getX(i),a.getY(i),a.getZ(i)));a.needsUpdate=true;g.computeVertexNormals();return g};
 P.paint.push(smoothG(tp(body)));
 // glass
 P.glass.push(tp(ribbon(wsPts,w/2-.16,.055,h*.4)));
 if(p.bed)P.glass.push(tp(boxAt(w-.4,rearG[1][1]-rearG[0][1],.02,0,(rearG[0][1]+rearG[1][1])/2,zRR+.06-.07)));else P.glass.push(tp(ribbon(rearG,w/2-.17,.055,h*.4)));
 const wf=[zC-.1,belt+.04],wt1=[zRF-.06,h-.07],wt2=[zRR+(p.bed?.08:.12),h-.07];let wb2;
 if(p.bed)wb2=[zRR+.08,belt+.04];else{const t=Math.max(0,Math.min(1,(belt+.04-Y(p.dy))/(h-Y(p.dy))));const i=Math.min(rearG.length-1,Math.round(t*(rearG.length-1)));wb2=[rearG[i][0]+.14,belt+.04]}
 const win=[wf,wt1,wt2,wb2];
 const mkWin=(pts,x,grow)=>{const cx=pts.reduce((a,q)=>a+q[0],0)/4,cyy=pts.reduce((a,q)=>a+q[1],0)/4;const sh=new T.Shape(pts.map(q=>new T.Vector2(q[0]+(q[0]-cx)*grow,q[1]+(q[1]-cyy)*grow*2.2)));const g=new T.ShapeGeometry(sh);g.rotateY(-PI/2);g.translate(x,0,0);return tp(ni(g))};
 [-1,1].forEach(sx=>{P.glass.push(mkWin(win,sx*(w/2+.024),0));P.trim.push(mkWin(win,sx*(w/2+.014),.035));
  const bz=(wf[0]+wb2[0])/2+.05;if(wf[0]-wb2[0]>1.3)P.trim.push(tp(boxAt(.012,h-.1-belt,.09,sx*(w/2+.028),(h-.08+belt)/2,bz)));
  // door seams, handles, skirt
  const dz=[wf[0]+.05,bz,wb2[0]-.02];dz.forEach((z,i)=>{if(i===2&&wf[0]-wb2[0]<1.3)return;P.black.push(boxAt(.008,belt-c-.18,.012,sx*(w/2+.004),(belt+c+.1)/2,z))});
  [wf[0]-.5,bz-.45].forEach((z,i)=>{if(i&&wf[0]-wb2[0]<1.3)return;P.chrome.push(boxAt(.02,.028,.13,sx*(w/2+.012),belt-.1,z))});
  P.black.push(boxAt(.03,.09,(zf-zr)-2*RA-.05,sx*(w/2-.005),c+.02,(zf+zr)/2));
  // mirrors
  const mz=zC-.18,my=belt+.07;const mg=new T.SphereGeometry(1,14,10);mg.scale(.05,.065,.11);mg.translate(sx*(w/2+.13),my,mz);P.paint.push(ni(mg));P.black.push(boxAt(.12,.03,.05,sx*(w/2+.05),my-.03,mz+.03));
  // lights
  const hy=Y(p.hf)-.065,hx=sx*(w/2-.27);P.chrome.push(boxAt(w*.25,.1,.1,hx,hy,F-.1,-.35));P.head.push(boxAt(w*.23,.075,.06,hx,hy,F-.06,-.35));P.head.push(boxAt(w*.2,.016,.03,hx,hy-.075,F-.02));
  P.tail.push(boxAt(w*.22,.11,.07,sx*(w/2-.3),Y(p.ty)-.11,B-.02));P.chrome.push(boxAt(w*.235,.125,.05,sx*(w/2-.3),Y(p.ty)-.11,B+.005));P.rev.push(boxAt(.08,.05,.04,sx*(w/2-.42),Y(.4),B-.02));
  P.chrome.push(boxAt(.07,.07,.12,sx*(w/2-.45)*(p.bed?1:.0)+(p.bed?0:sx*.35),c+.12,B+.02));
 });
 if(p.bar||s.name==='Jade EV')P.tail.push(boxAt(w*.5,.035,.06,0,Y(p.ty)-.08,B-.035));
 // grille & intake
 const gw=w*(s.type==='suv'||p.bed?.56:.42),gh=Y(p.hf)-Y(.4)-.05;P.trim.push(boxAt(gw,gh,.08,0,Y(.4)+gh/2+.02,F+.005));
 if(s.type==='suv'||p.bed||s.type==='suv2')for(let i=0;i<3;i++)P.chrome.push(boxAt(gw*.96,.018,.03,0,Y(.4)+.05+i*gh/3,F+.05));else P.chrome.push(boxAt(gw*1.02,.02,.03,0,Y(.4)+gh+.03,F+.045));
 P.trim.push(boxAt(w*.66,.1,.06,0,c+.16,F-.03));P.black.push(boxAt(w*.9,.08,.08,0,c+.09,B+.06));
 // underbody liner
 P.black.push(boxAt(w-.48,.42,L-.5,0,c+.18,0));
 if(p.rails)[-1,1].forEach(sx=>P.trim.push(boxAt(.04,.05,(zRF-zRR)*.9,sx*(w/2*.83-.1),h+.04,(zRF+zRR)/2)));
 if(p.bed){const bl=zRR-B-.2;P.trim.push(boxAt(w-.28,.02,bl,0,Y(p.dy)+.006,B+.1+bl/2));P.chrome.push(boxAt(.04,.04,bl,-(w/2-.08),Y(p.dy)+.03,B+.1+bl/2),boxAt(.04,.04,bl,(w/2-.08),Y(p.dy)+.03,B+.1+bl/2))}
 const out={};for(const k in P)if(P[k].length){let m=BGU.mergeBufferGeometries(P[k].map(ni));if(['head','tail','rev','chrome','black'].includes(k))m=tp(m);out[k]=m}
 out.dims={L,h,w,r,c,zf,zr,belt,zC,zRF,zRR,F,B,hf:Y(p.hf),ty:Y(p.ty),wd:.24};
 if(!player){const t=[],rm=[],dk=[];for(const z of[zf,zr])for(const sx of[1,-1]){const wg=wheelGeo(r,.24,sx,false);const m=new T.Matrix4().makeTranslation(sx*(w/2-.15),r,z);t.push(wg.tire.clone().applyMatrix4(m));rm.push(wg.rim.clone().applyMatrix4(m));dk.push(wg.dark.clone().applyMatrix4(m))}out.tire=BGU.mergeBufferGeometries(t);out.rim=BGU.mergeBufferGeometries(rm);out.dark=BGU.mergeBufferGeometries(dk)}
 return GC[key]=out}

const PM={paint:null,glass:glassM,black:blackM,trim:trimM,chrome:chromeM,head:headM,tail:tailM,rev:revM,tire:tireM,rim:rimM,dark:rimDarkM};
let plateI=0;
function buildCar(s,color,player){
 const si=CARS.indexOf(s),G=carGeo(si,!!player),d=G.dims;const g=new T.Group();g.rotation.order='YXZ';
 const U0={};for(const k in G){if(k==='dims')continue;let m=k==='paint'?paint(color):PM[k];if(player&&k==='paint'&&save.q==='high'){m=paint(color).clone();m.envMap=cubeRT.texture;m.envMapIntensity=1.15;U0.cubeOn=true}if(player&&k==='tail')m=player.tail;if(player&&k==='rev')m=player.rev;if(player&&k==='glass')m=glassP;const o=new T.Mesh(G[k],m);if(k==='paint'||k==='tire'||k==='black'||k==='trim')o.castShadow=true;g.add(o)}
 const pm=plateMs[plateI++%plateMs.length];const pg=geo('plate',()=>new T.PlaneGeometry(.52,.13));const pf=new T.Mesh(pg,pm);pf.position.set(0,d.c+.2,d.F+.075);g.add(pf);const pb=new T.Mesh(pg,pm);pb.position.set(0,d.c+.32,d.B-.06);pb.rotation.y=PI;g.add(pb);
 const bl=new T.Mesh(geo('blob',()=>{const q=new T.PlaneGeometry(1,1);q.rotateX(-PI/2);return q}),blobM);bl.scale.set(d.w*1.45,1,d.L*1.2);bl.position.y=.015;g.add(bl);
 const U={l:d.L,w:d.w,h:d.h,r:d.r,c:d.c,wheels:[],cubeOn:!!U0.cubeOn};
 if(player){
  for(const z of[d.zf,d.zr])for(const sx of[1,-1]){const wg=wheelGeo(d.r,.24,sx,true);const pv=new T.Group();pv.position.set(sx*(d.w/2-.15),d.r,z);const sp=new T.Group();pv.add(sp);const t=new T.Mesh(wg.tire,tireM);t.castShadow=true;sp.add(t,new T.Mesh(wg.rim,rimM),new T.Mesh(wg.dark,rimDarkM));if(wg.cal)pv.add(new T.Mesh(wg.cal,calM));g.add(pv);U.wheels.push({pv,wm:sp,front:z>0})}
  // ---- detailed interior ----
  const intM=new T.MeshStandardMaterial({color:0x1b1d21,roughness:.8,envMapIntensity:.3}),softM=new T.MeshStandardMaterial({color:0x141518,roughness:.95,envMapIntensity:.25,side:T.DoubleSide}),leaM=new T.MeshStandardMaterial({color:0x8a6d5a,map:leatherT,roughness:.6,envMapIntensity:.4}),woodM=new T.MeshPhysicalMaterial({color:0x5a3520,roughness:.28,clearcoat:1,clearcoatRoughness:.06}),aluM=new T.MeshStandardMaterial({color:0x8d939b,metalness:1,roughness:.32,envMapIntensity:.6}),pianoM=new T.MeshPhysicalMaterial({color:0x050506,roughness:.12,clearcoat:1});
  const sx=-d.w*.22,eyeY=d.belt+(d.h-d.belt)*.6,eyeZ=d.zC-1.02,zc=d.zC,by=d.belt,dashZ=zc-.32;
  const add=(gm,m,x,y,z,rx=0,ry=0,rz=0,par=g)=>{const o=new T.Mesh(gm,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);par.add(o);return o};
  // sculpted dashboard
  const ds=new T.Shape();ds.moveTo(zc-.02,by);ds.quadraticCurveTo(zc-.22,by+.05,zc-.38,by+.04);ds.quadraticCurveTo(zc-.5,by+.03,zc-.54,by-.06);ds.lineTo(zc-.53,by-.17);ds.quadraticCurveTo(zc-.46,by-.36,zc-.36,by-.44);ds.lineTo(zc-.05,by-.44);ds.closePath();
  const dg=new T.ExtrudeGeometry(ds,{depth:d.w*.84,bevelEnabled:true,bevelThickness:.03,bevelSize:.02,bevelSegments:3,curveSegments:12});dg.translate(0,0,-d.w*.42);dg.rotateY(-PI/2);add(dg,softM,0,0,0);
  add(new T.BoxGeometry(d.w*.82,.04,.02),woodM,0,by-.1,zc-.552);
  add(new T.BoxGeometry(d.w*.82,.006,.022),aluM,0,by-.075,zc-.552);
  // instrument cluster hood + live screen
  const hg=new T.CylinderGeometry(.23,.23,.14,28,1,true,-PI/2,PI);hg.rotateX(-PI/2);hg.scale(1,.5,1);add(hg,softM,sx,by+.11,zc-.44);
  const cc=document.createElement('canvas');cc.width=512;cc.height=200;const ctex=new T.CanvasTexture(cc);ctex.encoding=T.sRGBEncoding;
  add(new T.PlaneGeometry(.44,.172),new T.MeshBasicMaterial({map:ctex,toneMapped:false}),sx,by+.075,zc-.44,.18,PI);
  // centre touch screen
  const scv=document.createElement('canvas');scv.width=320;scv.height=200;const stex=new T.CanvasTexture(scv);stex.encoding=T.sRGBEncoding;
  add(new T.BoxGeometry(.35,.23,.02),pianoM,0,by+.13,zc-.4,.12);
  add(new T.PlaneGeometry(.32,.2),new T.MeshBasicMaterial({map:stex,toneMapped:false}),0,by+.13,zc-.412,.12,PI);
  U.cluster={c:cc.getContext('2d'),t:ctex};U.screen={c:scv.getContext('2d'),t:stex};
  // air vents
  const vent=(x,y,w)=>{add(new T.BoxGeometry(w,.075,.04),pianoM,x,y,zc-.55);for(let i=-1;i<=1;i++)add(new T.BoxGeometry(w*.9,.007,.035),aluM,x,y+i*.02,zc-.565,.25)};
  vent(d.w*.36,by-.04,.18);vent(-d.w*.36,by-.04,.18);vent(.11,by-.04,.13);vent(-.11,by-.04,.13);
  // climate panel, knobs, hazard
  add(new T.BoxGeometry(.34,.09,.03),pianoM,0,by-.21,zc-.5,-.35);
  [-.12,.12].forEach(x=>add(new T.CylinderGeometry(.03,.03,.03,24),aluM,x,by-.21,zc-.52,PI/2-.35));
  add(new T.BoxGeometry(.05,.03,.02),new T.MeshStandardMaterial({color:0xc81e1e,emissive:0x400000}),0,by-.135,zc-.555);
  // centre console, gear lever, cup holders, armrest
  add(new T.BoxGeometry(.3,.32,1.05),intM,0,by-.57,zc-1.2);
  add(new T.BoxGeometry(.28,.02,.7),pianoM,0,by-.405,zc-1.0);
  add(new T.BoxGeometry(.27,.06,.42),leaM,0,by-.38,zc-1.55);
  [-.065,.065].forEach(x=>add(new T.CylinderGeometry(.04,.04,.02,20),new T.MeshStandardMaterial({color:0x050505}),x,by-.392,zc-1.2));
  add(new T.ConeGeometry(.055,.07,16),leaM,0,by-.36,zc-.92);
  {const lv2=new T.Group();lv2.position.set(0,by-.36,zc-.92);lv2.userData={x:0,z:zc-.92};g.add(lv2);add(new T.CylinderGeometry(.01,.012,.15,10),aluM,0,.08,0,0,0,0,lv2);add(new T.SphereGeometry(.04,20,14),leaM,0,.165,0,0,0,0,lv2);add(new T.TorusGeometry(.03,.004,6,20),aluM,0,.15,0,PI/2,0,0,lv2);U.lever=lv2}
  {const gt=canvasTex(128,32,(q)=>{q.fillStyle='#050608';q.fillRect(0,0,128,32);q.font='700 18px sans-serif';q.textAlign='center';q.textBaseline='middle';['P','R','N','D','M'].forEach((t,i)=>{q.fillStyle=i===3?'#5ee08a':'#9aa4b0';q.fillText(t,14+i*25,17)})});add(new T.PlaneGeometry(.14,.035),new T.MeshBasicMaterial({map:gt,toneMapped:false}),.0,by-.393,zc-1.05,-PI/2)}
  // ambient LED strips
  {const led=new T.MeshBasicMaterial({color:new T.Color(.2,1.3,1.6),toneMapped:false});add(new T.BoxGeometry(d.w*.8,.006,.006),led,0,by-.122,zc-.558);[-1,1].forEach(k=>add(new T.BoxGeometry(.006,.006,.9),led,k*(d.w/2-.115),by-.03,zc-1.05))}
  // seats with bolsters and headrests
  [sx,-sx].forEach(x=>{const z0=eyeZ-.05;add(new T.BoxGeometry(.46,.1,.5),leaM,x,by-.36,z0+.05);[-1,1].forEach(k=>add(new T.BoxGeometry(.07,.12,.48),leaM,x+k*.22,by-.31,z0+.05));
   const bk=new T.Group();bk.position.set(x,by-.3,z0-.2);bk.rotation.x=-.18;g.add(bk);add(new T.BoxGeometry(.44,.72,.1),leaM,0,.36,0,0,0,0,bk);[-1,1].forEach(k=>add(new T.BoxGeometry(.07,.6,.14),leaM,k*.22,.33,.02,0,0,0,bk));add(new T.BoxGeometry(.26,.18,.09),leaM,0,.84,0,0,0,0,bk);add(new T.CylinderGeometry(.006,.006,.08,6),aluM,-.07,.74,0,0,0,0,bk);add(new T.CylinderGeometry(.006,.006,.08,6),aluM,.07,.74,0,0,0,0,bk)});
  {const belt=new T.MeshStandardMaterial({color:0x101114,roughness:.7});const b0=new T.Vector3(-sx+(-sx>0?.22:-.22),by+.35,eyeZ-.22),b1=new T.Vector3(-sx+(-sx>0?-.15:.15),by-.3,eyeZ-.1);const m=new T.Mesh(new T.BoxGeometry(.05,b0.distanceTo(b1),.006),belt);m.position.copy(b0).add(b1).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b1.clone().sub(b0).normalize());g.add(m)}
  // rear-view mirror + hanging charm
  const mz=d.zRF-.2,my=d.h-.17;
  add(new T.BoxGeometry(.02,.08,.02),pianoM,0,my+.06,mz);
  add(new T.BoxGeometry(.28,.075,.035),pianoM,0,my,mz);
  add(new T.PlaneGeometry(.26,.06),chromeM,0,my,mz-.019,0,PI);
  const charm=new T.Group();charm.position.set(0,my-.04,mz);g.add(charm);
  add(new T.CylinderGeometry(.002,.002,.14,4),new T.MeshBasicMaterial({color:0x222222}),0,-.07,0,0,0,0,charm);
  add(new T.SphereGeometry(.022,14,10),new T.MeshPhysicalMaterial({color:0xd4a64a,metalness:1,roughness:.2}),0,-.15,0,0,0,0,charm);
  for(let i=0;i<6;i++)add(new T.SphereGeometry(.009,8,6),woodM,Math.cos(i)*.012,-.03-i*.016,Math.sin(i)*.012,0,0,0,charm);
  U.charm=charm;U.charmV=[0,0,0,0];
  // sun visors
  [-1,1].forEach(k=>add(new T.BoxGeometry(.42,.018,.17),softM,k*d.w*.22,d.h-.07,d.zRF-.16,.12));
  // door panels: armrest, handle, speaker
  [-1,1].forEach(k=>{const x=k*(d.w/2-.13);add(new T.BoxGeometry(.08,.045,.45),leaM,x,by-.22,eyeZ+.15);add(new T.BoxGeometry(.015,.03,.13),aluM,k*(d.w/2-.12),by-.06,zc-.8);
   const sp=add(new T.CircleGeometry(.07,24),new T.MeshStandardMaterial({color:0x101113,roughness:.9}),k*(d.w/2-.125),by-.4,zc-.9,0,-k*PI/2);add(new T.TorusGeometry(.07,.006,6,24),aluM,0,0,.001,0,0,0,sp);
   add(new T.BoxGeometry(.06,.035,.12),pianoM,k*(d.w/2-.14),by-.18,eyeZ+.3)});
  // steering wheel: leather rim, spokes, buttons, column, stalks
  const spv=new T.Group();spv.position.set(sx,eyeY-.38,eyeZ+.42);spv.rotation.x=.45;g.add(spv);const sw=new T.Group();spv.add(sw);
  const rimL=new T.MeshStandardMaterial({color:0x2a2a2c,map:leatherT,roughness:.55,envMapIntensity:.3});
  sw.add(new T.Mesh(new T.TorusGeometry(.185,.03,16,56),rimL));
  const st=new T.Mesh(new T.TorusGeometry(.185,.0035,6,56,PI*.5),new T.MeshBasicMaterial({color:0x8a8f96}));st.rotation.z=PI*.25;st.position.z=-.028;sw.add(st);
  const swM=new T.MeshStandardMaterial({color:0x17191c,roughness:.45,metalness:.3,envMapIntensity:.35});
  [[0,-.09,.04,.18],[.1,-.01,.19,.045],[-.1,-.01,.19,.045]].forEach(a=>{const m=new T.Mesh(new T.BoxGeometry(a[2],a[3],.03),swM);m.position.set(a[0],a[1],0);sw.add(m)});
  [[.1,.0],[.13,.0],[-.1,0],[-.13,0]].forEach(p=>{const b=new T.Mesh(new T.BoxGeometry(.018,.018,.01),aluM);b.position.set(p[0],p[1],-.02);sw.add(b)});
  const hub=new T.Mesh(new T.CylinderGeometry(.065,.07,.055,28),swM);hub.rotation.x=PI/2;sw.add(hub);
  const emb=new T.Mesh(new T.TorusGeometry(.025,.005,8,24),aluM);emb.position.z=-.03;sw.add(emb);
  const mk=new T.Mesh(new T.BoxGeometry(.02,.03,.035),new T.MeshBasicMaterial({color:0xe8e8e8}));mk.position.set(0,.185,0);sw.add(mk);
  const col=new T.Mesh(new T.CylinderGeometry(.045,.055,.28,16),softM);col.rotation.x=PI/2;col.position.z=.16;spv.add(col);
  [-1,1].forEach(k=>{const s2=new T.Mesh(new T.CylinderGeometry(.008,.008,.17,8),pianoM);s2.rotation.z=PI/2;s2.position.set(k*.1,.02,.08);spv.add(s2)});
  U.sw=sw;U.seat=new T.Vector3(sx,eyeY,eyeZ);
  {const bmM=new T.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});const bg=new T.ConeGeometry(1.7,12,24,1,true);bg.translate(0,-6,0);bg.rotateX(-PI/2);U.beams=[-1,1].map(k=>{const m=new T.Mesh(bg,bmM);m.position.set(k*d.w*.31,d.hf-.07,d.F+.05);m.rotation.x=.07;m.visible=false;g.add(m);return m})}
 U.seatLook=new T.Vector3(sx,eyeY-.75,eyeZ+8);
  U.rear=new T.Vector3(0,d.c+.55,d.B-.15);U.rearLook=new T.Vector3(0,d.c-.2,d.B-7);
  const hl=new T.SpotLight(0xfff2d8,0,55,.62,.5,1);hl.position.set(0,d.hf-.05,d.F);const ht=new T.Object3D();ht.position.set(0,0,d.F+14);g.add(hl,ht);hl.target=ht;U.head=hl;
 }
 g.userData=U;return g}

/* ---------- Static world ---------- */
function addM(gm,m,x,y,z,par=scene){const o=new T.Mesh(gm,m);o.position.set(x,y,z);par.add(o);return o}
const pre0=new Set(scene.children);
const grass=addM(new T.PlaneGeometry(900,900),new T.MeshStandardMaterial({map:grassT,roughness:1}),0,-.02,0);grass.rotation.x=-PI/2;grass.receiveShadow=true;
const lotM=new T.MeshStandardMaterial({map:asphalt,normalMap:asphaltN,normalScale:new T.Vector2(.18,.18),roughnessMap:roughT,roughness:1,metalness:0,envMapIntensity:.45});
const lot=addM(new T.PlaneGeometry(64,64),lotM,0,0,0);lot.rotation.x=-PI/2;lot.receiveShadow=true;
const swalkM=new T.MeshStandardMaterial({color:0xa9a49b,roughness:.9});
[[0,33.6,68,2.4],[0,-33.6,68,2.4],[33.6,0,2.4,64],[-33.6,0,2.4,64]].forEach(a=>{const m=addM(new T.BoxGeometry(a[2],.16,a[3]),swalkM,a[0],.08,a[1]);m.receiveShadow=true});
const road=addM(new T.PlaneGeometry(900,12),lotM,0,.005,44);road.rotation.x=-PI/2;road.receiveShadow=true;
for(let x=-200;x<200;x+=6){const m=addM(geo('dash',()=>{const q=new T.PlaneGeometry(3,.15);q.rotateX(-PI/2);return q}),lineM,x,.01,44)}
const wallObst=[];
const stripeT=canvasTex(64,16,(g)=>{g.fillStyle='#b5b8bb';g.fillRect(0,0,64,16);for(let i=0;i<8;i++){g.fillStyle=i%2?'#f2c230':'#1a1a1a';g.fillRect(i*8,11,8,5)}});stripeT.wrapS=T.RepeatWrapping;stripeT.repeat.set(16,1);
const wallM=new T.MeshStandardMaterial({map:stripeT,roughness:.85});
[[0,32.4,64.8,.5],[0,-32.4,64.8,.5],[32.4,0,.5,64.8],[-32.4,0,.5,64.8]].forEach(a=>{const m=addM(new T.BoxGeometry(a[2],.75,a[3]),wallM,a[0],.375,a[1]);m.castShadow=m.receiveShadow=true;wallObst.push({x:a[0],z:a[1],hw:a[2]/2,hl:a[3]/2,h:0})});
const winM=[0xd9d4ca,0xb9c3cc,0xcbb59a,0xa9b4bf].map(c=>new T.MeshStandardMaterial({color:c,map:facT,emissiveMap:winT,emissive:0xffd9a0,emissiveIntensity:0,roughness:.75,metalness:.05}));
const roofM=new T.MeshStandardMaterial({color:0x55595e,roughness:.9});
(()=>{const rs=(a,b)=>a+Math.random()*(b-a),M0=new Map();for(let i=0;i<30;i++){const ang=i/30*PI*2+rs(-.06,.06);const d=rs(58,82);const w=rs(12,22),dp=rs(12,18),h=rs(12,46);const x=Math.cos(ang)*d,z=Math.sin(ang)*d;if(Math.abs(z-44)<14&&Math.abs(x)<90)continue;bakeBox(M0,winM[i%4],w,h,dp,x,h/2,z,-ang);bakeBox(M0,roofM,w+.4,.5,dp+.4,x,h+.25,z,-ang)}flushMerged(M0,scene)})();
(()=>{const n=56,tr=new T.InstancedMesh(new T.CylinderGeometry(.13,.22,2,8),new T.MeshStandardMaterial({color:0x4d3626,roughness:1}),n);const cg=new T.IcosahedronGeometry(1.2,2);const cr=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true}),n*3);const m=new T.Object3D(),col=new T.Color();let j=0;
 for(let i=0;i<n;i++){const side=i%4,t=(Math.floor(i/4)/(n/4-1)-.5)*66+(Math.random()-.5)*2,o=36.5+Math.random()*3;const x=side<2?t:(side===2?o:-o),z=side<2?(side?o:-o):t;const s=.85+Math.random()*.5;m.position.set(x,s,z);m.scale.set(s,s,s);m.rotation.set(0,0,0);m.updateMatrix();tr.setMatrixAt(i,m.matrix);
  for(let k=0;k<3;k++){m.position.set(x+(Math.random()-.5)*1.4*s,(2.6+k*.7+Math.random()*.4)*s,z+(Math.random()-.5)*1.4*s);const q=s*(1.3-k*.25);m.scale.set(q,q*.9,q);m.rotation.set(Math.random(),Math.random()*6,0);m.updateMatrix();cr.setMatrixAt(j,m.matrix);col.setHSL(.24+Math.random()*.06,.45+Math.random()*.2,.2+Math.random()*.12);cr.setColorAt(j++,col)}}
 tr.castShadow=cr.castShadow=true;cr.receiveShadow=true;scene.add(tr,cr)})();
const lampHeadM=new T.MeshStandardMaterial({color:0xfff1d0,emissive:0xffd9a0,emissiveIntensity:0});
const poolM=new T.MeshBasicMaterial({map:poolT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});
const poleM=new T.MeshStandardMaterial({color:0x5a6068,metalness:.7,roughness:.35});
[[-33,-33],[33,-33],[-33,33],[33,33],[-33,0],[33,0],[0,-33],[0,33],[-33,-16],[33,16],[-16,33],[16,-33]].forEach(p=>{const pl=addM(new T.CylinderGeometry(.08,.13,8,10),poleM,p[0],4,p[1]);pl.castShadow=true;const dx=-Math.sign(p[0])*(Math.abs(p[0])>30?1:0),dz=-Math.sign(p[1])*(Math.abs(p[1])>30?1:0);const arm=addM(new T.BoxGeometry(Math.abs(dx)*1.4+.08,.08,Math.abs(dz)*1.4+.08),poleM,p[0]+dx*.7,7.95,p[1]+dz*.7);addM(new T.BoxGeometry(.7,.12,.35).rotateY(dx?PI/2:0),lampHeadM,p[0]+dx*1.35,7.85,p[1]+dz*1.35);const pool=addM(new T.PlaneGeometry(16,16),poolM,p[0]+dx*4,.03,p[1]+dz*4);pool.rotation.x=-PI/2});

const W0=new T.Group();scene.children.filter(o=>!pre0.has(o)).forEach(o=>{scene.remove(o);W0.add(o)});scene.add(W0);freeze(W0);
let curTod=TOD.day,todK='day';
function setTod(k){const t=TOD[k];todK=k;curTod=t;
 if(t.sky==='sim'){skyUni(t);skySim.visible=true;skyNight.visible=false;stars.visible=false;sun.position.copy(sunDir).multiplyScalar(60);sun.userData.off=[sunDir.x*60,Math.max(8,sunDir.y*60),sunDir.z*60]}
 else{skyMat.map=skyTex(...t.sky);skyMat.needsUpdate=true;skySim.visible=false;skyNight.visible=true;stars.visible=k==='night';sun.userData.off=[14,40,-24]}
 scene.fog.color.setHex(t.fog);scene.fog.near=k==='tokyo'?30:k==='night'?40:90;scene.fog.far=k==='tokyo'?260:k==='night'?240:420;
 hemi.color.setHex(t.hemi[0]);hemi.groundColor.setHex(t.hemi[1]);hemi.intensity=t.hemi[2];sun.color.setHex(t.sun);sun.intensity=t.si;R.toneMappingExposure=t.exp;
 scene.environment=envFor(k);lampHeadM.emissiveIntensity=t.lamp*3;poolM.opacity=t.lamp*.5;winM.forEach(m=>m.emissiveIntensity=t.win);ctWin.forEach(m=>m.emissiveIntensity=k==='day'?.05:k==='sunset'?.8:1.4);headM.emissiveIntensity=t.head?3:.6;
 GradeShader.uniforms.tint.value.set(...t.grade);if(gradeP)gradeP.uniforms.tint.value.set(...t.grade)}

/* ---------- Tokyo map ---------- */
let TK=null;const tkObst=[];
const NEON_TXT=['駐車場','ラーメン','カラオケ','居酒屋','寿司','ホテル','薬局','東京','珈琲','焼肉','ゲーム','PARKING','RAMEN','KARAOKE','24H','HOTEL','SUSHI','BAR'];
const NEON_COL=['#ff2bd6','#26e6ff','#ffd23f','#ff4d4d','#7dff6a','#b06bff','#ff8a1f','#3d8bff'];
const JPF='"Hiragino Sans","Noto Sans JP","Yu Gothic","Meiryo",sans-serif';
function neonTex(text,col,vert){const w=vert?96:384,h=vert?384:110;return canvasTex(w,h,(g)=>{g.fillStyle='#08040e';g.fillRect(0,0,w,h);g.strokeStyle=col;g.lineWidth=5;g.shadowColor=col;g.shadowBlur=16;g.strokeRect(7,7,w-14,h-14);g.textAlign='center';g.textBaseline='middle';
 const draw=(t,x,y)=>{g.shadowBlur=22;g.fillStyle=col;g.fillText(t,x,y);g.shadowBlur=0;g.globalAlpha=.75;g.fillStyle='#fff';g.fillText(t,x,y);g.globalAlpha=1};
 if(vert){const ch=[...text];const fs=Math.min(68,(h-34)/ch.length);g.font=`900 ${fs}px ${JPF}`;ch.forEach((c,i)=>draw(c,w/2,17+fs*(i+.5)))}
 else{g.font=`900 ${Math.min(64,(w-40)/Math.max(2,[...text].length)*1.5)}px ${JPF}`;draw(text,w/2,h/2+2)}})}
const tkWinT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let y=6;y<h-4;y+=14)for(let x=5;x<w-4;x+=12){const r=Math.random();g.fillStyle=r<.5?`hsl(${r<.25?40:200},${60+Math.random()*30}%,${50+Math.random()*25}%)`:'#05070b';g.fillRect(x,y,8,9)}});
const tkFacT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#4a4d55';g.fillRect(0,0,w,h);for(let y=6;y<h-4;y+=14){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y+10,w,3);for(let x=5;x<w-4;x+=12){g.fillStyle='#22262e';g.fillRect(x,y,8,9)}}});
const vendT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,w,h);g.fillStyle='#0e1a2a';g.fillRect(8,10,w-16,150);const cs=['#d22','#25c','#fb0','#2a4','#f60','#a3c','#0aa','#fff'];for(let r=0;r<4;r++)for(let c=0;c<6;c++){g.fillStyle=cs[(r*6+c)%cs.length];g.fillRect(14+c*17,18+r*36,11,26);g.fillStyle='#fff';g.fillRect(14+c*17,46+r*36,11,4)}g.fillStyle='#111';g.fillRect(20,180,w-40,22);g.fillStyle='#e33';g.fillRect(w-36,214,18,30)});
const pSignT=canvasTex(256,256,(g)=>{g.fillStyle='#ffd400';g.fillRect(0,0,256,256);g.fillStyle='#1037a8';g.beginPath();g.arc(128,96,74,0,7);g.fill();g.fillStyle='#fff';g.font='900 110px Arial,sans-serif';g.textAlign='center';g.fillText('P',128,134);g.fillStyle='#111';g.font=`800 34px ${JPF}`;g.fillText('24H',128,206);g.font=`700 22px ${JPF}`;g.fillText('¥300 / 20分',128,240)});
function buildTokyo(){TK=new T.Group();scene.add(TK);const rs=(a,b)=>a+Math.random()*(b-a),TM=new Map(),acM=new T.MeshStandardMaterial({color:0x9a9ea4});for(const t of[tkFacT,tkWinT])t.wrapS=t.wrapT=T.RepeatWrapping;
 const aT=asphalt.clone();aT.needsUpdate=true;aT.repeat.set(30,30);const wetM=new T.MeshStandardMaterial({map:aT,roughnessMap:roughT,normalMap:asphaltN,normalScale:new T.Vector2(.12,.12),roughness:.26,metalness:.1,envMapIntensity:1.6,color:0x8a8a92});
 const gnd=new T.Mesh(new T.PlaneGeometry(240,240),wetM);gnd.rotation.x=-PI/2;gnd.receiveShadow=true;TK.add(gnd);
 const swM=new T.MeshStandardMaterial({color:0x7c7a80,roughness:.6,envMapIntensity:.8});
 [[0,22,48,3.4],[0,-22,48,3.4],[22,0,3.4,40.6],[-22,0,3.4,40.6]].forEach(a=>{const m=addM(new T.BoxGeometry(a[2],.16,a[3]),swM,a[0],.08,a[1],TK);m.receiveShadow=true});
 // low fence around the lot
 const fM=new T.MeshStandardMaterial({color:0xc9cdd2,metalness:.7,roughness:.3});
 [[0,20.3,40.6,.12],[0,-20.3,40.6,.12],[20.3,0,.12,40.6],[-20.3,0,.12,40.6]].forEach(a=>{addM(new T.BoxGeometry(a[2],.08,a[3]),fM,a[0],.75,a[1],TK);addM(new T.BoxGeometry(a[2],.06,a[3]),fM,a[0],.35,a[1],TK);tkObst.push({x:a[0],z:a[1],hw:a[2]/2,hl:a[3]/2,h:0})});
 {const ps=[];for(let i=-10;i<=10;i++)ps.push([i*2,20.3],[i*2,-20.3],[20.3,i*2],[-20.3,i*2]);const im=new T.InstancedMesh(new T.CylinderGeometry(.04,.04,.85,6),fM,ps.length),o=new T.Object3D();ps.forEach((p,k)=>{o.position.set(p[0],.42,p[1]);o.updateMatrix();im.setMatrixAt(k,o.matrix)});TK.add(im)}
 // zebra crossing on the north street
 for(let i=0;i<8;i++){const z=addM(geo('zeb',()=>{const q=new T.PlaneGeometry(.5,3.6);q.rotateX(-PI/2);return q}),lineM,-4+i*1,.012,25.4,TK)}
 // buildings with neon signs
 const roofTk=new T.MeshStandardMaterial({color:0x2a2c31,roughness:.9});
 const bMats=[0x5a5e68,0x6e6a66,0x4a5060,0x7a7470].map(c=>new T.MeshStandardMaterial({color:c,map:tkFacT,emissiveMap:tkWinT,emissive:0xffe2b8,emissiveIntensity:1.3,roughness:.6,metalness:.1}));
 const sides=[{n:[0,-1],a:[1,0],c:[0,1]},{n:[0,1],a:[1,0],c:[0,-1]},{n:[-1,0],a:[0,1],c:[1,0]},{n:[1,0],a:[0,1],c:[-1,0]}];
 let ni2=0;
 sides.forEach((s,si)=>{let t=-46;while(t<46){const w=rs(6,11),dp=rs(9,14),h=rs(14,52),D=27+dp/2;const cx=s.c[0]*D+s.a[0]*(t+w/2),cz=s.c[1]*D+s.a[1]*(t+w/2);t+=w+rs(.3,1.6);
   const mm=bMats[(ni2+si)%4];const bw=s.a[0]?w:dp,bd=s.a[0]?dp:w;bakeBox(TM,mm,bw,h,bd,cx,h/2,cz);
   // ground-floor shop glow
   const fx=cx+s.n[0]*(dp/2+.02),fz=cz+s.n[1]*(dp/2+.02);const shop=new T.Mesh(new T.PlaneGeometry(w*.86,2.6),new T.MeshBasicMaterial({color:new T.Color(NEON_COL[ni2%NEON_COL.length]).multiplyScalar(.35).addScalar(.25),toneMapped:false}));shop.position.set(fx,1.5,fz);shop.lookAt(fx+s.n[0],1.5,fz+s.n[1]);TK.add(shop);
   const aw=new T.Mesh(new T.BoxGeometry(s.a[0]?w*.9:1.2,.12,s.a[0]?1.2:w*.9),new T.MeshStandardMaterial({color:NEON_COL[(ni2+3)%NEON_COL.length],roughness:.6}));aw.position.set(fx+s.n[0]*.6,3.05,fz+s.n[1]*.6);TK.add(aw);
   // blade sign (perpendicular)
   if(Math.random()<.85){const col=NEON_COL[ni2%NEON_COL.length],txt=NEON_TXT[(ni2*7)%NEON_TXT.length];const sh=rs(3.5,7);const sg=new T.Mesh(new T.PlaneGeometry(.95,sh),new T.MeshBasicMaterial({map:neonTex(txt,col,true),side:T.DoubleSide,toneMapped:false,color:new T.Color(1.5,1.5,1.5)}));
    const off=rs(-w*.35,w*.35);sg.position.set(fx+s.n[0]*.7+s.a[0]*off,rs(5,Math.min(h-sh/2-1,14)),fz+s.n[1]*.7+s.a[1]*off);sg.lookAt(sg.position.x+s.a[0],sg.position.y,sg.position.z+s.a[1]);TK.add(sg)}
   // flat billboard
   if(Math.random()<.55&&h>18){const col=NEON_COL[(ni2+2)%NEON_COL.length],txt=NEON_TXT[(ni2*5+3)%NEON_TXT.length];const bb=new T.Mesh(new T.PlaneGeometry(Math.min(w*.85,8),2.3),new T.MeshBasicMaterial({map:neonTex(txt,col,false),toneMapped:false,color:new T.Color(1.4,1.4,1.4)}));bb.position.set(fx+s.n[0]*.05,rs(9,h-3),fz+s.n[1]*.05);bb.lookAt(bb.position.x+s.n[0],bb.position.y,bb.position.z+s.n[1]);TK.add(bb)}
   // rooftop: water tank + aircon units
   if(Math.random()<.6)bakeGeo(TM,roofTk,new T.CylinderGeometry(1,1,1.8,12).toNonIndexed().translate(cx+rs(-1,1),h+.9,cz+rs(-1,1)));
   for(let k=0;k<2;k++)bakeGeo(TM,acM,new T.BoxGeometry(.9,.6,.6).toNonIndexed().translate(cx+rs(-w/3,w/3)*(s.a[0]||.3),h+.3,cz+rs(-w/3,w/3)*(s.a[1]||.3)));
   ni2++}});
 // vending machines
 for(let i=0;i<5;i++){const v=new T.Mesh(geo('vend',()=>new T.BoxGeometry(.95,1.85,.75)),[new T.MeshStandardMaterial({color:0xdddddd}),new T.MeshStandardMaterial({color:0xdddddd}),new T.MeshStandardMaterial({color:0xcccccc}),new T.MeshStandardMaterial({color:0xcccccc}),new T.MeshStandardMaterial({map:vendT,emissiveMap:vendT,emissive:0xffffff,emissiveIntensity:.9}),new T.MeshStandardMaterial({color:0xdddddd})]);v.position.set(-9+i*1.05,.93,-22.9);v.rotation.y=0;v.castShadow=true;TK.add(v)}
 for(let i=0;i<3;i++){const v=new T.Mesh(geo('vend'),[0,1,2,3,4,5].map(k=>k===4?new T.MeshStandardMaterial({map:vendT,emissiveMap:vendT,emissive:0xffffff,emissiveIntensity:.9}):new T.MeshStandardMaterial({color:k<2?0xc0262d:0xbbbbbb})));v.position.set(8+i*1.05,.93,22.9);v.rotation.y=PI;TK.add(v)}
 // coin parking sign
 addM(new T.CylinderGeometry(.06,.06,4,10),fM,-19.6,2,-21.2,TK);const ps=new T.Mesh(new T.BoxGeometry(1.6,1.6,.12),[0,1,2,3,4,5].map(k=>k>=4?new T.MeshStandardMaterial({map:pSignT,emissiveMap:pSignT,emissive:0xffffff,emissiveIntensity:.7}):fM));ps.position.set(-19.6,4.4,-21.2);TK.add(ps);
 // street lights + light pools
 const coolPool=new T.MeshBasicMaterial({map:poolT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.45,color:0xbfd8ff});
 [[-21.5,-12],[-21.5,8],[21.5,-8],[21.5,12],[-8,21.5],[12,21.5],[0,-21.5],[14,-21.5]].forEach(p=>{addM(geo('tpole',()=>new T.CylinderGeometry(.07,.11,7,10)),poleM,p[0],3.5,p[1],TK);const dx=-Math.sign(p[0])*(Math.abs(p[0])>20?1:0),dz=-Math.sign(p[1])*(Math.abs(p[1])>20?1:0);addM(new T.BoxGeometry(.6,.1,.3).rotateY(dx?PI/2:0),new T.MeshBasicMaterial({color:0xeaf3ff,toneMapped:false}),p[0]+dx*1.1,6.9,p[1]+dz*1.1,TK);const pl=addM(new T.PlaneGeometry(13,13),coolPool,p[0]+dx*3.5,.03,p[1]+dz*3.5,TK);pl.rotation.x=-PI/2});
 // utility poles + sagging wires
 const wireM=new T.LineBasicMaterial({color:0x0a0a0c});const poles=[[-23.8,-24],[-23.8,-8],[-23.8,8],[-23.8,24],[23.8,24],[23.8,8],[23.8,-8],[23.8,-24]];
 poles.forEach(p=>{addM(geo('upole',()=>new T.CylinderGeometry(.13,.16,10,10)),new T.MeshStandardMaterial({color:0x8d8a84,roughness:.9}),p[0],5,p[1],TK);addM(geo('xarm',()=>new T.BoxGeometry(.12,.12,1.6)),poleM,p[0],9.2,p[1],TK);addM(geo('trf',()=>new T.CylinderGeometry(.3,.3,.8,10)),new T.MeshStandardMaterial({color:0x8a9096}),p[0]+.4,8.2,p[1],TK)});
 for(let i=0;i<poles.length;i++){const a=poles[i],b=poles[(i+1)%poles.length];if(Math.abs(a[0]-b[0])>1&&Math.abs(a[1]-b[1])>1)continue;for(const o of[-.6,0,.6]){const pts=[];for(let k=0;k<=16;k++){const t=k/16;pts.push(new T.Vector3(a[0]+(b[0]-a[0])*t,9.2-Math.sin(t*PI)*1.1,a[1]+(b[1]-a[1])*t+o))}TK.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),wireM))}}
 // paper lanterns over the south sidewalk
 const lanM=new T.MeshBasicMaterial({color:new T.Color(1.6,.35,.2),toneMapped:false});{const lg=new T.SphereGeometry(.22,12,8);lg.scale(1,1.3,1);const im=new T.InstancedMesh(lg,lanM,14),o=new T.Object3D();for(let i=0;i<14;i++){o.position.set(-13+i*2,3.3+Math.sin(i)*.1,-21.6);o.updateMatrix();im.setMatrixAt(i,o.matrix)}TK.add(im)}
 const lw=[];for(let i=0;i<=30;i++){const t=i/30;lw.push(new T.Vector3(-14+t*28,3.6-Math.sin(t*PI*7)*.15,-21.6))}TK.add(new T.Line(new T.BufferGeometry().setFromPoints(lw),wireM));
 // cherry trees
 (()=>{const n=8,tr=new T.InstancedMesh(new T.CylinderGeometry(.14,.22,2.4,8),new T.MeshStandardMaterial({color:0x3a2a22}),n),cr=new T.InstancedMesh(new T.IcosahedronGeometry(1.3,2),new T.MeshStandardMaterial({color:0xffffff,roughness:.8,emissive:0x40101c,flatShading:true}),n*3),m=new T.Object3D(),col=new T.Color();let j=0;for(let i=0;i<n;i++){const x=-23.4,z=-14+i*4;m.position.set(x,1.2,z);m.scale.set(1,1,1);m.rotation.set(0,0,0);m.updateMatrix();tr.setMatrixAt(i,m.matrix);for(let k=0;k<3;k++){m.position.set(x+rs(-.8,.8),3+k*.5,z+rs(-.8,.8));m.scale.setScalar(1.1-k*.2);m.rotation.set(rs(0,3),rs(0,3),0);m.updateMatrix();cr.setMatrixAt(j,m.matrix);col.setHSL(.94+rs(-.02,.02),.6,.78+rs(-.05,.05));cr.setColorAt(j++,col)}}tr.castShadow=cr.castShadow=true;TK.add(tr,cr)})();
 // distant red lattice tower
 (()=>{const g=new T.Group(),pts=[],H2=120,lv2=24;const w2=y=>13*(1-y/H2)**1.6+1.2;for(let i=0;i<lv2;i++){const y0=i/lv2*H2,y1=(i+1)/lv2*H2,a=w2(y0),b=w2(y1);const c0=[[a,a],[-a,a],[-a,-a],[a,-a]],c1=[[b,b],[-b,b],[-b,-b],[b,-b]];for(let k=0;k<4;k++){const n2=(k+1)%4;pts.push(c0[k][0],y0,c0[k][1],c1[k][0],y1,c1[k][1],c0[k][0],y0,c0[k][1],c1[n2][0],y1,c1[n2][1],c0[n2][0],y0,c0[n2][1],c1[k][0],y1,c1[k][1],c1[k][0],y1,c1[k][1],c1[n2][0],y1,c1[n2][1])}}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:0xff5a1f})));
  [[40,7],[75,4]].forEach(d2=>{const m=new T.Mesh(new T.BoxGeometry(d2[1]*1.4,3,d2[1]*1.4),new T.MeshBasicMaterial({color:new T.Color(1.4,.9,.6),toneMapped:false}));m.position.y=d2[0];g.add(m)});
  const tip=new T.Mesh(new T.SphereGeometry(.8,10,8),new T.MeshBasicMaterial({color:new T.Color(2,.2,.2),toneMapped:false}));tip.position.y=H2+1;g.add(tip);g.position.set(60,0,-170);TK.add(g)})();
 // distant skyline
 for(let i=0;i<60;i++){const a=i/60*PI*2,d2=rs(95,150),h=rs(20,80),w=rs(8,18);bakeBox(TM,bMats[i%4],w,h,w,Math.cos(a)*d2,h/2,Math.sin(a)*d2)}
 flushMerged(TM,TK,false);freeze(TK);TK.visible=false}

/* rain */
const RAIN_N=1400,rainPos=new Float32Array(RAIN_N*6);for(let i=0;i<RAIN_N;i++){const x=(Math.random()-.5)*50,y=Math.random()*22,z=(Math.random()-.5)*50;rainPos.set([x,y,z,x+.03,y-.55,z],i*6)}
const rainG=new T.BufferGeometry();rainG.setAttribute('position',new T.BufferAttribute(rainPos,3));
const rain=new T.LineSegments(rainG,new T.LineBasicMaterial({color:0xaab8d8,transparent:true,opacity:.32,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
function stepRain(dt){if(!rain.visible)return;const a=rainG.attributes.position.array,cx=cam.position.x,cz=cam.position.z;for(let i=0;i<RAIN_N;i++){const o=i*6;let y=a[o+1]-dt*22;let x=a[o],z=a[o+2];if(y<0){y=18+Math.random()*4;x=cx+(Math.random()-.5)*50;z=cz+(Math.random()-.5)*50}a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=x+.03;a[o+4]=y-.55;a[o+5]=z}rainG.attributes.position.needsUpdate=true}

/* ---------- Static batching helpers (performance) ---------- */
geo('arrow',()=>{const s=new T.Shape();s.moveTo(-.18,-1);s.lineTo(.18,-1);s.lineTo(.18,.2);s.lineTo(.45,.2);s.lineTo(0,1);s.lineTo(-.45,.2);s.lineTo(-.18,.2);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-PI/2);return g});
function bakeBox(M,mat,w,h,d,x,y,z,ry=0){const g=new T.BoxGeometry(w,h,d).toNonIndexed();const uv=g.attributes.uv;const us=[d,d,w,w,w,w],vs=[h,h,d,d,h,h];for(let f=0;f<6;f++)for(let k=0;k<6;k++){const i=f*6+k;if(f===2||f===3)uv.setXY(i,.02,.98);else uv.setXY(i,uv.getX(i)*us[f]/24,uv.getY(i)*vs[f]/48)}g.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));if(!M.has(mat))M.set(mat,[]);M.get(mat).push(g)}
function bakeGeo(M,mat,g){g=g.index?g.toNonIndexed():g;if(!M.has(mat))M.set(mat,[]);M.get(mat).push(g)}
function flushMerged(M,par,shadow=true){for(const[m,list]of M){const keys=Object.keys(list[0].attributes);list.forEach(q=>Object.keys(q.attributes).forEach(k=>{if(!keys.includes(k))q.deleteAttribute(k)}));const g=BGU.mergeBufferGeometries(list.filter(q=>keys.every(k=>q.attributes[k])));if(!g)continue;const o=new T.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=true;par.add(o)}M.clear()}
function bakeCar(M,s,col,x,z,h){const c=buildCar(s,col);c.position.set(x,0,z);c.rotation.y=h;c.updateMatrixWorld(true);c.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);bakeGeo(M,o.material,g)})}
function freeze(gr){gr.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false});gr.updateMatrixWorld(true)}
for(const t of[facT,winT])t.wrapS=t.wrapT=T.RepeatWrapping;

/* ---------- Open-world city ---------- */
let CT=null;const ctObst=[],MIS=[];let misI=-1,traffic=[],ctMini=null,misG=null;
const CB=56,CR=16,CN=5,CP=CB+CR,CH=(CN*CP+CR)/2;
const ctr=i=>(i-(CN-1)/2)*CP;
const CTYPE=['bld','lot','bld','bld','lot','bld','bld','sakura','bld','bld','bld','sakura','plaza','bld','bld','lot','bld','bld','bld','sakura','bld','bld','lot','bld','bld'];
const FREE={n:'Tokyo Free Roam',d:'Neon streets, cherry blossom parks and a pagoda. Park in the glowing spots to earn coins.',map:'city',tod:'tokyo',free:true,dir:'any',st:[ctr(1)+CP/2+CR/4,-6,0],t:1e9};
let ctWin=[],petals=null,sakZones=[];const PN=900;
function makePetals(){const p=new Float32Array(PN*3);for(let i=0;i<PN;i++){const z=sakZones[i%Math.max(1,sakZones.length)]||[0,0];p[i*3]=z[0]+(Math.random()-.5)*56;p[i*3+1]=Math.random()*7;p[i*3+2]=z[1]+(Math.random()-.5)*56}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({map:petalSpr,size:.18,transparent:true,depthWrite:false,alphaTest:.1}));m.frustumCulled=false;return m}
function stepPetals(dt){if(!petals||!CT||!CT.visible)return;const a=petals.geometry.attributes.position.array,t=performance.now()/1000;for(let i=0;i<PN;i++){const o=i*3;a[o+1]-=dt*(.5+(i%7)*.06);a[o]+=Math.sin(t*1.3+i)*dt*.5+dt*.3;a[o+2]+=Math.cos(t*.9+i*1.7)*dt*.3;if(a[o+1]<.2){const z=sakZones[i%sakZones.length];a[o]=z[0]+(Math.random()-.5)*56;a[o+1]=5+Math.random()*3;a[o+2]=z[1]+(Math.random()-.5)*56}}petals.geometry.attributes.position.needsUpdate=true}
function neonAtlas(){const W2=1536,H2=1024,c=document.createElement('canvas');c.width=W2;c.height=H2;const g=c.getContext('2d');g.fillStyle='#08040e';g.fillRect(0,0,W2,H2);const cells=[];
 const neon=(x,y,w,h,txt,col,vert)=>{g.save();g.translate(x,y);g.fillStyle='#07030d';g.fillRect(0,0,w,h);g.strokeStyle=col;g.lineWidth=5;g.shadowColor=col;g.shadowBlur=16;g.strokeRect(7,7,w-14,h-14);g.textAlign='center';g.textBaseline='middle';const dr=(t,tx,ty)=>{g.shadowBlur=22;g.fillStyle=col;g.fillText(t,tx,ty);g.shadowBlur=0;g.globalAlpha=.75;g.fillStyle='#fff';g.fillText(t,tx,ty);g.globalAlpha=1};
  if(vert){const ch=[...txt],fs=Math.min(66,(h-34)/ch.length);g.font=`900 ${fs}px ${JPF}`;ch.forEach((q,i)=>dr(q,w/2,17+fs*(i+.5)))}else{g.font=`900 ${Math.min(62,(w-40)/Math.max(2,[...txt].length)*1.5)}px ${JPF}`;dr(txt,w/2,h/2+2)}g.restore()};
 const V=[],Hh=[];for(let r=0;r<2;r++)for(let k=0;k<16;k++){const n=r*16+k;neon(k*96,r*384,96,384,NEON_TXT[n%NEON_TXT.length],NEON_COL[(n*3)%NEON_COL.length],true);V.push([k*96/W2,1-(r+1)*384/H2,96/W2,384/H2])}
 for(let r=0;r<2;r++)for(let k=0;k<4;k++){const n=r*4+k;neon(k*384,768+r*128,384,120,NEON_TXT[(n*5+2)%NEON_TXT.length],NEON_COL[(n+1)%NEON_COL.length],false);Hh.push([k*384/W2,1-(768+r*128+120)/H2,384/W2,120/H2])}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return{t,V,H:Hh}}
function signGeo(w,h,cell){const g=new T.PlaneGeometry(w,h).toNonIndexed();const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,cell[0]+uv.getX(i)*cell[2],cell[1]+uv.getY(i)*cell[3]);return g}
function colorPlane(w,h,col){const g=new T.PlaneGeometry(w,h).toNonIndexed();g.deleteAttribute('uv');const c=new T.Color(col),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
function pagoda(M,x,z){const red=new T.MeshStandardMaterial({color:0xa8281f,roughness:.6}),rf=new T.MeshStandardMaterial({color:0x2a2d33,roughness:.5,metalness:.3}),gl=new T.MeshBasicMaterial({color:new T.Color(1.5,.95,.5),toneMapped:false});let y=.9;
 bakeBox(M,concM,11,1.4,11,x,.7,z);for(let i=0;i<5;i++){const s2=7-i*1.05,h=2.6;bakeBox(M,red,s2,h,s2,x,y+1.3,z);bakeGeo(M,gl,new T.BoxGeometry(s2*.92,.18,s2*.92).toNonIndexed().translate(x,y+h-.35,z));const r=new T.ConeGeometry(s2*.95,1.3,4,1);r.rotateY(PI/4);r.translate(x,y+h+.6,z);bakeGeo(M,rf,r);y+=h+.5}
 bakeGeo(M,rf,new T.CylinderGeometry(.12,.2,5,8).toNonIndexed().translate(x,y+2.4,z));for(let k=0;k<6;k++)bakeGeo(M,gl,new T.TorusGeometry(.4-k*.04,.05,6,14).toNonIndexed().rotateX(PI/2).translate(x,y+.6+k*.6,z));
 const ob={x,z,hw:5.5,hl:5.5,h:0};return ob}
function torii(M,x,z,ry){const red=new T.MeshStandardMaterial({color:0xd23a22,roughness:.45}),blk=new T.MeshStandardMaterial({color:0x151515,roughness:.5});const mt=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z);
 const add=(gm,m)=>bakeGeo(M,m,gm.toNonIndexed().applyMatrix4(mt));[-2.2,2.2].forEach(o=>{add(new T.CylinderGeometry(.22,.26,5,12).translate(o,2.5,0),red);add(new T.CylinderGeometry(.3,.3,.4,12).translate(o,.2,0),blk)});
 add(new T.BoxGeometry(6.6,.35,.5).translate(0,5.1,0),blk);add(new T.BoxGeometry(6.0,.3,.45).translate(0,4.8,0),red);add(new T.BoxGeometry(5.2,.25,.3).translate(0,4.0,0),red);add(new T.BoxGeometry(.3,.8,.25).translate(0,4.45,0),red)}
function buildCity(){CT=new T.Group();scene.add(CT);const rn=rng(4242),rs=(a,b)=>a+rn()*(b-a);const M=new Map();
 const aT=asphalt.clone();aT.needsUpdate=true;aT.repeat.set(60,60);
 const roadM=new T.MeshStandardMaterial({map:aT,normalMap:asphaltN,normalScale:new T.Vector2(.12,.12),roughnessMap:roughT,roughness:.42,metalness:.08,envMapIntensity:1.3,color:0x8c8c94});
 const gr=new T.Mesh(new T.PlaneGeometry(CH*2+30,CH*2+30),roadM);gr.rotation.x=-PI/2;gr.receiveShadow=true;CT.add(gr);
 const gT=grassT.clone();gT.needsUpdate=true;gT.repeat.set(120,120);const far=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.MeshStandardMaterial({map:gT,roughness:1}));far.rotation.x=-PI/2;far.position.y=-.03;CT.add(far);
 const swM=new T.MeshStandardMaterial({color:0x75716a,roughness:.92}),pkM=new T.MeshStandardMaterial({color:0x4f7a35,roughness:1}),pavM=new T.MeshStandardMaterial({color:0xcbbfa8,roughness:.8}),wallC=new T.MeshStandardMaterial({color:0x9a9690,roughness:.9});
 const E=CH+3;[[0,E,2*E+2,2],[0,-E,2*E+2,2],[E,0,2,2*E],[-E,0,2,2*E]].forEach(a=>{bakeBox(M,wallC,a[2],1.2,a[3],a[0],.6,a[1]);ctObst.push({x:a[0],z:a[1],hw:a[2]/2,hl:a[3]/2,h:0})});
 const lantern=[],petalM=new T.MeshStandardMaterial({map:petalT,roughness:.9}),stoneM=new T.MeshStandardMaterial({color:0x8f8a84,roughness:.85}),lanternM=new T.MeshBasicMaterial({color:new T.Color(1.7,.4,.25),toneMapped:false}),toroGlow=new T.MeshBasicMaterial({color:new T.Color(1.6,1.1,.6),toneMapped:false});
 const trees=[],pinks=[],lamps=[],slots=[],signs=[];for(const t of[tkFacT,tkWinT])t.wrapS=t.wrapT=T.RepeatWrapping;
 ctWin=[0x5a5e68,0x6e6a66,0x4a5060,0x7a7470].map(c=>new T.MeshStandardMaterial({color:c,map:tkFacT,emissiveMap:tkWinT,emissive:0xffe2b8,emissiveIntensity:1.3,roughness:.6,metalness:.1}));
 const AT=neonAtlas(),signM=new T.MeshBasicMaterial({map:AT.t,toneMapped:false,side:T.DoubleSide,color:new T.Color(1.45,1.45,1.45)}),shopM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),vendM=new T.MeshStandardMaterial({map:vendT,emissiveMap:vendT,emissive:0xffffff,emissiveIntensity:.9});let sn=0;
 for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const cx=ctr(i),cz=ctr(j),t=CTYPE[j*CN+i];
  if(t!=='lot'){bakeBox(M,swM,CB,.18,CB,cx,.09,cz);ctObst.push({x:cx,z:cz,hw:CB/2,hl:CB/2,h:0});
   const pk=t==='sakura'||rn()<.3;for(let k=-2;k<=2;k++)for(const s of[-1,1]){(pk?pinks:trees).push([cx+k*11,cz+s*(CB/2-1.6)]);(pk?pinks:trees).push([cx+s*(CB/2-1.6),cz+k*11])}}
  if(t==='bld'){const q=CB/2-4;for(const qx of[-1,1])for(const qz of[-1,1]){if(rn()<.12)continue;const w=rs(14,q*.95),d=rs(14,q*.95),h=rs(12,64);const bx=cx+qx*q/2,bz=cz+qz*q/2;bakeBox(M,ctWin[Math.floor(rn()*4)],w,h,d,bx,h/2+.18,bz);if(rn()<.5)bakeBox(M,roofM,w*.4,1.6,d*.4,bx,h+1,bz);
   for(const[nx,nz,fw]of[[qx,0,d],[0,qz,w]]){const fx=bx+nx*(w/2+.03),fz=bz+nz*(d/2+.03),ry=Math.atan2(nx,nz);
    const sg=colorPlane(fw*.85,2.5,NEON_COL[(sn+2)%NEON_COL.length]);sg.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(fx,1.55,fz));const cc=sg.attributes.color.array;for(let k=0;k<cc.length;k++)cc[k]=cc[k]*.35+.22;bakeGeo(M,shopM,sg);
    if(rn()<.8){const sh=rs(3.5,7),off=rs(-fw*.35,fw*.35),tx=nz?1:0,tz=nx?1:0;const g2=signGeo(.95,sh,AT.V[sn%AT.V.length]);g2.applyMatrix4(new T.Matrix4().makeRotationY(Math.atan2(tx,tz)).setPosition(fx+nx*.7+tx*off,rs(5,Math.max(6,Math.min(h-sh/2-1,15))),fz+nz*.7+tz*off));bakeGeo(M,signM,g2)}
    if(h>18&&rn()<.6){const g3=signGeo(Math.min(fw*.8,8),2.3,AT.H[sn%AT.H.length]);g3.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(fx+nx*.04,rs(9,h-3),fz+nz*.04));bakeGeo(M,signM,g3)}
    if(rn()<.25){const vm=new T.BoxGeometry(.95,1.85,.75).toNonIndexed();vm.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(cx+nx*(CB/2-.7)+(nz?rs(-15,15):0),1.1,cz+nz*(CB/2-.7)+(nx?rs(-15,15):0)));bakeGeo(M,vendM,vm)}
    sn++}}}
  if(t==='sakura'){bakeBox(M,petalM,CB-5,.06,CB-5,cx,.2,cz);bakeBox(M,stoneM,CB-5,.07,3.4,cx,.21,cz);bakeBox(M,stoneM,3.4,.07,CB-5,cx,.21,cz);
   for(let k=0;k<34;k++){const x=cx+rs(-23,23),z=cz+rs(-23,23);if(Math.abs(x-cx)>3.2&&Math.abs(z-cz)>3.2)pinks.push([x,z])}
   torii(M,cx,cz+CB/2-6,0);torii(M,cx,cz-CB/2+6,0);torii(M,cx+CB/2-6,cz,PI/2);
   for(let k=-5;k<=5;k++){if(Math.abs(k)<1)continue;lantern.push([cx+k*4.2,cz+2.2],[cx+k*4.2,cz-2.2],[cx+2.2,cz+k*4.2],[cx-2.2,cz+k*4.2])}
   for(const[a,b]of[[8,8],[-8,8],[8,-8],[-8,-8]]){bakeBox(M,stoneM,.8,.5,.8,cx+a,.45,cz+b);bakeBox(M,stoneM,.35,.8,.35,cx+a,1.1,cz+b);bakeGeo(M,toroGlow,new T.BoxGeometry(.5,.35,.5).toNonIndexed().translate(cx+a,1.65,cz+b));bakeBox(M,stoneM,.9,.15,.9,cx+a,1.9,cz+b)}
   sakZones.push([cx,cz])}
  if(t==='plaza'){bakeBox(M,stoneM,CB-5,.06,CB-5,cx,.2,cz);pagoda(M,cx,cz);for(let k=0;k<14;k++){const a=k/14*PI*2;pinks.push([cx+Math.cos(a)*18,cz+Math.sin(a)*18])}}
  if(false){
   const cf=canvasTex(256,256,(g)=>{g.fillStyle='#f3ecd8';g.beginPath();g.arc(128,128,120,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=8;g.stroke();for(let k=0;k<12;k++){const a=k/12*PI*2;g.lineWidth=k%3?4:9;g.beginPath();g.moveTo(128+Math.sin(a)*100,128-Math.cos(a)*100);g.lineTo(128+Math.sin(a)*84,128-Math.cos(a)*84);g.stroke()}g.lineWidth=9;g.beginPath();g.moveTo(128,128);g.lineTo(128+50,128-30);g.stroke();g.lineWidth=6;g.beginPath();g.moveTo(128,128);g.lineTo(128-10,128-86);g.stroke()});
   const cm=new T.MeshStandardMaterial({map:cf,emissiveMap:cf,emissive:0xfff0c0,emissiveIntensity:.3});[[0,2.52,0],[PI/2,0,2.52],[PI,-2.52,0],[-PI/2,0,-2.52]].forEach(a=>{const p=new T.Mesh(geo('clk',()=>new T.CircleGeometry(1.8,32)),cm);p.position.set(cx+a[1],21,cz+a[2]);p.rotation.y=a[0]+PI/2;CT.add(p)});
   const roofP=new T.Mesh(new T.ConeGeometry(4.3,6,4),roofM);roofP.position.set(cx,29.2,cz);roofP.rotation.y=PI/4;roofP.castShadow=true;CT.add(roofP)}
  if(t==='lot'){[[cz-10,0],[cz+10,PI]].forEach(([z,h],ri)=>{const n=9,sp=3;for(let k=0;k<n;k++){const x=cx+(k-(n-1)/2)*sp;slots.push({x,z,h,hw:sp/2-.08,hl:2.8,lot:i+'_'+j})}
    for(let k=0;k<=n;k++){const lg=new T.PlaneGeometry(.12,5.6);lg.rotateX(-PI/2);lg.translate(cx+(k-n/2)*sp,.013,z);bakeGeo(M,lineM,lg)}
    const eg=new T.PlaneGeometry(n*sp,.12);eg.rotateX(-PI/2);eg.translate(cx,.013,z+(ri?2.8:-2.8));bakeGeo(M,lineM,eg)});
   for(const s of[-1,1])for(let k=-2;k<=2;k++)lamps.push([cx+k*12,cz+s*(CB/2-.5)])}}
 // road centre lines, crossings, street lamps
 const dashG=new T.PlaneGeometry(.16,3);dashG.rotateX(-PI/2);const dashes=[];
 for(let r=0;r<=CN;r++){const c=ctr(r)-CP/2;for(let s=-CH+4;s<CH-4;s+=7){const inX=((s+CH)%CP)<CR+2;if(inX)continue;dashes.push([c,s,0],[s,c,PI/2])}}
 const dm=new T.InstancedMesh(dashG,yLineM,dashes.length),o3=new T.Object3D();dashes.forEach((d,k)=>{o3.position.set(d[0],.014,d[1]);o3.rotation.set(0,d[2],0);o3.updateMatrix();dm.setMatrixAt(k,o3.matrix)});dm.receiveShadow=true;CT.add(dm);
 const zg=new T.PlaneGeometry(.55,4);zg.rotateX(-PI/2);const zs=[];for(let a=0;a<=CN;a++)for(let b=0;b<=CN;b++){const x=ctr(a)-CP/2,z=ctr(b)-CP/2;for(let k=0;k<9;k++){const o=(k-4)*1.1;zs.push([x+o,z+CR/2+2.2,0],[x+o,z-CR/2-2.2,0],[x+CR/2+2.2,z+o,PI/2],[x-CR/2-2.2,z+o,PI/2])}}
 const zm=new T.InstancedMesh(zg,lineM,zs.length);zs.forEach((d,k)=>{o3.position.set(d[0],.014,d[1]);o3.rotation.set(0,d[2],0);o3.updateMatrix();zm.setMatrixAt(k,o3.matrix)});CT.add(zm);
 for(let r=0;r<=CN;r++){const c=ctr(r)-CP/2;for(let s=-CH+12;s<CH-8;s+=24){if(((s+CH)%CP)<CR+4)continue;lamps.push([c+CR/2+.6,s],[s,c-CR/2-.6])}}
 {const lg=new T.SphereGeometry(.26,12,8);lg.scale(1,1.3,1);const lm=new T.InstancedMesh(lg,lanternM,lantern.length);lantern.forEach((p,k)=>{o3.position.set(p[0],2.9,p[1]);o3.rotation.set(0,0,0);o3.updateMatrix();lm.setMatrixAt(k,o3.matrix)});CT.add(lm);const lp=new T.InstancedMesh(new T.CylinderGeometry(.04,.04,2.6,6),poleM,lantern.length);lantern.forEach((p,k)=>{o3.position.set(p[0],1.45,p[1]);o3.updateMatrix();lp.setMatrixAt(k,o3.matrix)});CT.add(lp)}
 const pole=new T.InstancedMesh(new T.CylinderGeometry(.08,.12,7.5,8),poleM,lamps.length),head=new T.InstancedMesh(new T.BoxGeometry(.6,.14,.35),lampHeadM,lamps.length),pool=new T.InstancedMesh(geo('pool',()=>{const q=new T.PlaneGeometry(14,14);q.rotateX(-PI/2);return q}),poolM,lamps.length);
 lamps.forEach((p,k)=>{o3.rotation.set(0,0,0);o3.position.set(p[0],3.75,p[1]);o3.updateMatrix();pole.setMatrixAt(k,o3.matrix);o3.position.set(p[0],7.5,p[1]);o3.updateMatrix();head.setMatrixAt(k,o3.matrix);o3.position.set(p[0],.035,p[1]);o3.updateMatrix();pool.setMatrixAt(k,o3.matrix)});pole.castShadow=true;CT.add(pole,head,pool);
 // traffic lights at inner junctions
 const tl=[];for(let a=1;a<CN;a++)for(let b=1;b<CN;b++){const x=ctr(a)-CP/2,z=ctr(b)-CP/2;tl.push([x+CR/2+.8,z+CR/2+.8,0],[x-CR/2-.8,z-CR/2-.8,1],[x+CR/2+.8,z-CR/2-.8,2],[x-CR/2-.8,z+CR/2+.8,3])}
 const tp=new T.InstancedMesh(new T.CylinderGeometry(.09,.09,4.4,8),poleM,tl.length),tb=new T.InstancedMesh(new T.BoxGeometry(.4,1.1,.4),blackM,tl.length);
 tlNS=new T.MeshBasicMaterial({color:0x22ff66,toneMapped:false});tlEW=new T.MeshBasicMaterial({color:0xff2a1a,toneMapped:false});
 const bulb=new T.SphereGeometry(.14,10,8),bNS=new T.InstancedMesh(bulb,tlNS,tl.length*2),bEW=new T.InstancedMesh(bulb,tlEW,tl.length*2);let nN=0,nE=0;
 tl.forEach((p,k)=>{o3.rotation.set(0,0,0);o3.position.set(p[0],2.2,p[1]);o3.updateMatrix();tp.setMatrixAt(k,o3.matrix);o3.position.set(p[0],4.2,p[1]);o3.updateMatrix();tb.setMatrixAt(k,o3.matrix);
  o3.position.set(p[0],4.2,p[1]+.21);o3.updateMatrix();bNS.setMatrixAt(nN++,o3.matrix);o3.position.set(p[0],4.2,p[1]-.21);o3.updateMatrix();bNS.setMatrixAt(nN++,o3.matrix);o3.position.set(p[0]+.21,4.2,p[1]);o3.updateMatrix();bEW.setMatrixAt(nE++,o3.matrix);o3.position.set(p[0]-.21,4.2,p[1]);o3.updateMatrix();bEW.setMatrixAt(nE++,o3.matrix)});
 CT.add(tp,tb,bNS,bEW);
 // trees (instanced)
 const tr=new T.InstancedMesh(new T.CylinderGeometry(.14,.22,2.2,7),new T.MeshStandardMaterial({color:0x4d3626,roughness:1}),trees.length),cr=new T.InstancedMesh(new T.IcosahedronGeometry(1.3,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true}),trees.length*2),col=new T.Color();
 trees.forEach((p,k)=>{const s=.8+rn()*.5;o3.position.set(p[0],1.1*s+.18,p[1]);o3.scale.set(s,s,s);o3.rotation.set(0,0,0);o3.updateMatrix();tr.setMatrixAt(k,o3.matrix);for(let q=0;q<2;q++){o3.position.set(p[0]+(rn()-.5),(2.8+q*.9)*s,p[1]+(rn()-.5));o3.scale.setScalar(s*(1.2-q*.3));o3.rotation.set(rn()*3,rn()*3,0);o3.updateMatrix();cr.setMatrixAt(k*2+q,o3.matrix);col.setHSL(.24+rn()*.06,.45+rn()*.2,.2+rn()*.12);cr.setColorAt(k*2+q,col)}});o3.scale.set(1,1,1);
 tr.castShadow=cr.castShadow=true;CT.add(tr,cr);
 {const n=pinks.length,t2=new T.InstancedMesh(new T.CylinderGeometry(.13,.24,2.4,7),new T.MeshStandardMaterial({color:0x3a2a22,roughness:1}),n),c2=new T.InstancedMesh(new T.IcosahedronGeometry(1.35,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.8,emissive:0x24080f,flatShading:true}),n*3);
  pinks.forEach((p,k)=>{const s=.85+rn()*.5;o3.position.set(p[0],1.2*s+.2,p[1]);o3.scale.set(s,s,s);o3.rotation.set(0,0,rn()*.2);o3.updateMatrix();t2.setMatrixAt(k,o3.matrix);for(let q=0;q<3;q++){o3.position.set(p[0]+(rn()-.5)*1.8*s,(2.9+q*.55)*s,p[1]+(rn()-.5)*1.8*s);o3.scale.setScalar(s*(1.15-q*.2));o3.rotation.set(rn()*3,rn()*3,0);o3.updateMatrix();c2.setMatrixAt(k*3+q,o3.matrix);col.setHSL(.93+rn()*.04,.55+rn()*.25,.74+rn()*.1);c2.setColorAt(k*3+q,col)}});o3.scale.set(1,1,1);t2.castShadow=c2.castShadow=true;CT.add(t2,c2)}
 petals=makePetals();CT.add(petals);
 // parked cars (baked into a few draw calls) + mission spots
 const byLot={};slots.forEach(s=>{(byLot[s.lot]=byLot[s.lot]||[]).push(s)});
 Object.values(byLot).forEach(L=>{const pick=[];while(pick.length<3){const k=Math.floor(rn()*L.length);if(!pick.includes(k))pick.push(k)}
  L.forEach((s,k)=>{if(pick.includes(k)){MIS.push(s);return}if(rn()<.35)return;const sp=CARS[Math.floor(rn()*CARS.length)];const fl=rn()<.3?PI:0;bakeCar(M,sp,COLS[Math.floor(rn()*COLS.length)],s.x,s.z,s.h+fl);ctObst.push({x:s.x,z:s.z,hw:sp.w/2,hl:sp.l/2,h:s.h+fl})})});
 flushMerged(M,CT);freeze(CT);
 // minimap image
 const mc=document.createElement('canvas');mc.width=mc.height=512;const g=mc.getContext('2d'),s=512/(2*CH+30),X=x=>(x+CH+15)*s,Z=z=>(-z+CH+15)*s;g.fillStyle='#2c3238';g.fillRect(0,0,512,512);
 for(let j=0;j<CN;j++)for(let i=0;i<CN;i++){const t=CTYPE[j*CN+i];g.fillStyle={bld:'#59606a',lot:'#3a4048',sakura:'#c56a92',plaza:'#9b7a5a'}[t];g.fillRect(X(ctr(i)-CB/2),Z(ctr(j)+CB/2),CB*s,CB*s)}
 ctMini={c:mc,s,X,Z};CT.visible=false}
let tlNS=null,tlEW=null,tlT=0;
function stepLights(dt){if(!tlNS)return;tlT+=dt;const ph=tlT%16;const ns=ph<7?'g':ph<8?'y':'r',ew=ph<8?'r':ph<15?'g':'y';const C={g:0x22ff66,y:0xffc21a,r:0xff2a1a};tlNS.color.setHex(C[ns]);tlEW.color.setHex(C[ew])}

/* traffic */
function buildTraffic(){traffic.forEach(t=>scene.remove(t.m));traffic=[];const rn=rng(77+Math.floor(Math.random()*999));const cand=[];for(let j=0;j<CN;j++)for(let i=0;i<CN;i++)cand.push([i,j]);
 for(let k=0;k<11;k++){const[i,j]=cand[(k*7+3)%cand.length],cx=ctr(i),cz=ctr(j),a=CB/2+CR/4,rr=7,pts=[];
  const b=a-rr,seg=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);for(let s=0;s<L;s+=.5)pts.push([cx+x0+(x1-x0)*s/L,cz+z0+(z1-z0)*s/L])},arc=(ox,oz,t0)=>{const st=Math.ceil(PI/2*rr/.5);for(let s=0;s<st;s++){const t=t0+PI/2*s/st;pts.push([cx+ox+Math.cos(t)*rr,cz+oz+Math.sin(t)*rr])}};
  seg(a,-b,a,b);arc(b,b,0);seg(b,a,-b,a);arc(-b,b,PI/2);seg(-a,b,-a,-b);arc(-b,-b,PI);seg(-b,-a,b,-a);arc(b,-b,PI*1.5);
  // keep the block on the driver's left (left-hand traffic)
  const p0=pts[0],p1=pts[4],h0=Math.atan2(p1[0]-p0[0],p1[1]-p0[1]);if((cx-p0[0])*Math.cos(h0)+(cz-p0[1])*-Math.sin(h0)<0)pts.reverse();
  const hs=pts.map((p,n)=>{const q=pts[(n+2)%pts.length];return Math.atan2(q[0]-p[0],q[1]-p[1])});
  const spc=CARS[Math.floor(rn()*CARS.length)],m=buildCar(spc,COLS[Math.floor(rn()*COLS.length)]);scene.add(m);const rect={x:0,z:0,h:0,hw:spc.w/2,hl:spc.l/2};
  traffic.push({m,pts,hs,s:rn()*pts.length*.5,v:8,want:11,spc,rect,stuck:0})}}
function trafficPos(t,s){const n=t.pts.length,f=((s/.5)%n+n)%n,i=Math.floor(f);return t.pts[i]}
function stepTraffic(dt){for(const t of traffic){const n=t.pts.length;const ah=trafficPos(t,t.s+7);let want=11;
  if(Math.hypot(ah[0]-P.x,ah[1]-P.z)<4.5)want=0;else for(const o of traffic){if(o===t)continue;if(Math.hypot(ah[0]-o.rect.x,ah[1]-o.rect.z)<4)want=0}
  if(t.v<.5&&want===0)t.stuck+=dt;else if(t.v>2)t.stuck=0;if(t.stuck>4)want=11;
  t.v+=Math.max(-9*dt,Math.min(3*dt,want-t.v));t.s+=t.v*dt;const f=((t.s/.5)%n+n)%n,i=Math.floor(f),fr=f-i,p=t.pts[i],q=t.pts[(i+1)%n];
  const x=p[0]+(q[0]-p[0])*fr,z=p[1]+(q[1]-p[1])*fr;let h=t.hs[i];t.m.position.set(x,0,z);t.m.rotation.y=h;Object.assign(t.rect,{x,z,h});
  t.m.visible=Math.abs(x-cam.position.x)<150&&Math.abs(z-cam.position.z)<150}}

/* missions */
function makeSpotVisual(par,sp,dir){const sv=new T.Group();sv.position.set(sp.x,0,sp.z);sv.rotation.y=sp.h;par.add(sv);
 const fillM=new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.16,depthWrite:false});const edgeM=new T.MeshBasicMaterial({color:0xffd23f});
 const fg=new T.PlaneGeometry(sp.hw*2,sp.hl*2);fg.rotateX(-PI/2);const f=new T.Mesh(fg,fillM);f.position.y=.02;sv.add(f);
 [[sp.hw,0,.14,sp.hl*2],[-sp.hw,0,.14,sp.hl*2],[0,sp.hl,sp.hw*2,.14],[0,-sp.hl,sp.hw*2,.14]].forEach(a=>{const q=new T.PlaneGeometry(a[2],a[3]);q.rotateX(-PI/2);const m=new T.Mesh(q,edgeM);m.position.set(a[0],.025,a[1]);sv.add(m)});
 if(dir==='exact'){const m=new T.Mesh(geo('arrow'),fillM);m.position.set(0,.03,sp.hl-1.3);m.scale.set(1.2,1,.8);sv.add(m)}
 const arr=new T.Mesh(new T.ConeGeometry(.45,.9,20),new T.MeshStandardMaterial({color:0xffd23f,emissive:0xffb000,emissiveIntensity:1.2}));arr.rotation.x=PI;sv.add(arr);
 return{fillM,edgeM,arr,g:sv}}
const beamM=new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
function setMission(){let k;do{k=Math.floor(Math.random()*MIS.length)}while(MIS.length>1&&(k===misI||Math.hypot(MIS[k].x-P.x,MIS[k].z-P.z)<40));misI=k;spot=MIS[k];
 if(misG)lvG.remove(misG.g);misG=makeSpotVisual(lvG,spot,'any');spotV=misG;const b=new T.Mesh(geo('beam',()=>new T.CylinderGeometry(1.6,1.6,70,20,1,true)),beamM);b.position.y=35;misG.g.add(b)}
function missionDone(){save.coins=(save.coins||0)+100;persist();P.hold=0;$('#bar').classList.add('hide');[523,659,784,1046].forEach((f,i)=>setTimeout(()=>blip(f,.25,'triangle',.2),i*100));showMsg('Parked! +100 coins',2.2,'A new spot is marked on your map');setMission()}

/* minimap */
const miniC=document.createElement('canvas');miniC.width=miniC.height=180;miniC.id='mini';const miniX=miniC.getContext('2d');
function drawMini(){if(!ctMini)return;const c=miniX,S=180,s=ctMini.s,k=.5/s;c.clearRect(0,0,S,S);c.save();c.beginPath();c.arc(S/2,S/2,S/2-2,0,7);c.clip();c.fillStyle='#14181d';c.fillRect(0,0,S,S);
 c.translate(S/2,S/2);const al=Math.atan2(-Math.cos(P.h),Math.sin(P.h));c.rotate(-PI/2-al);c.scale(k*s,k*s);c.translate(-P.x,P.z);
 c.save();c.scale(1/s,1/s);c.drawImage(ctMini.c,-CH*s-15*s,-CH*s-15*s);c.restore();
 c.fillStyle='#ffd23f';c.beginPath();c.arc(spot.x,-spot.z,9,0,7);c.fill();
 c.fillStyle='#e8eef5';traffic.forEach(t=>{c.fillRect(t.rect.x-1.6,-t.rect.z-1.6,3.2,3.2)});c.restore();
 const dx=spot.x-P.x,dz=spot.z-P.z,dist=Math.hypot(dx,dz);if(dist>170){const ang=Math.atan2(-dz,dx)+(-PI/2-al);c.fillStyle='#ffd23f';c.save();c.translate(S/2+Math.cos(ang)*(S/2-12),S/2+Math.sin(ang)*(S/2-12));c.rotate(ang+PI/2);c.beginPath();c.moveTo(0,-9);c.lineTo(7,6);c.lineTo(-7,6);c.closePath();c.fill();c.restore()}
 c.fillStyle='#2b9bff';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(S/2,S/2-9);c.lineTo(S/2+7,S/2+7);c.lineTo(S/2,S/2+3);c.lineTo(S/2-7,S/2+7);c.closePath();c.fill();c.stroke();
 c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=3;c.beginPath();c.arc(S/2,S/2,S/2-2,0,7);c.stroke()}

/* ---------- Level building ---------- */
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let lvG=null,obst=[],spot=null,lv=null,curLv=0,spotV=null;
function line(par,x,z,w,l,h,m=lineM){const gm=new T.PlaneGeometry(w,l);gm.rotateX(-PI/2);const o=new T.Mesh(gm,m);o.position.set(x,.012,z);o.rotation.y=h;o.receiveShadow=true;par.add(o)}
const coneG=new T.CylinderGeometry(.035,.19,.62,18),coneM=new T.MeshStandardMaterial({color:0xff5a00,roughness:.45}),coneW=new T.CylinderGeometry(.11,.14,.1,18),coneWM=new T.MeshStandardMaterial({color:0xf2f2f2,roughness:.3,emissive:0x444444}),coneB=new T.BoxGeometry(.44,.05,.44);
const stopG=new T.BoxGeometry(1.6,.12,.18),stopM=new T.MeshStandardMaterial({color:0xd8d2c4,roughness:.9});
function buildLevel(i){
 if(lvG){scene.remove(lvG)}lvG=new T.Group();scene.add(lvG);lv=i==='free'?FREE:LV[i];curLv=i;const tk=lv.map==='tokyo',ct=lv.map==='city';if(tk&&!TK)buildTokyo();if(ct&&!CT)buildCity();W0.visible=!tk&&!ct;if(TK)TK.visible=tk;if(CT)CT.visible=ct;isTk=tk||(ct&&freeTod!=='day');rain.visible=(tk||(ct&&freeTod==='tokyo'))&&save.q!=='low';applyBloom();obst=(tk?tkObst:ct?ctObst:wallObst).slice();setTod(lv.free?freeTod:lv.tod);if(ct){scene.fog.near=freeTod==='tokyo'?60:120;scene.fog.far=freeTod==='tokyo'?380:520}plateI=(i==='free'?0:i)*3;
 traffic.forEach(t=>scene.remove(t.m));traffic=[];misG=null;
 if(lv.free){buildTraffic();traffic.forEach(t=>obst.push(t.rect));P.x=lv.st[0];P.z=lv.st[1];setMission();return}
 const rn=rng(i*977+13);const slots=[];
 (lv.rows||[]).forEach(r=>{const c=Math.cos(r.h),s=Math.sin(r.h),ax=[c,-s],fz=[s,c];
  for(let k=0;k<r.n;k++){const o=(k-(r.n-1)/2)*r.sp;slots.push({x:r.x+ax[0]*o,z:r.z+ax[1]*o,h:r.h,hw:r.sp/2-.08,hl:2.8,tg:k===r.tg,em:(r.em||[]).includes(k),ax})}
  for(let k=0;k<=r.n;k++){const o=(k-r.n/2)*r.sp;line(lvG,r.x+ax[0]*o,r.z+ax[1]*o,.12,5.6,r.h)}
  const e1=[r.x+fz[0]*2.8,r.z+fz[1]*2.8],e2=[r.x-fz[0]*2.8,r.z-fz[1]*2.8];const far=Math.hypot(...e1)>Math.hypot(...e2);const e=far?e1:e2;line(lvG,e[0],e[1],r.n*r.sp,.12,r.h);
  const sg=far?1:-1;for(let k=0;k<r.n;k++){const o=(k-(r.n-1)/2)*r.sp;const m=addM(stopG,stopM,r.x+ax[0]*o+fz[0]*2.45*sg,.06,r.z+ax[1]*o+fz[1]*2.45*sg,lvG);m.rotation.y=r.h;m.receiveShadow=true}});
 if(lv.par){const p=lv.par;for(let k=0;k<p.n;k++)slots.push({x:p.x+(k-(p.n-1)/2)*p.sp,z:p.z,h:PI/2,hw:1.32,hl:p.sp/2-.12,tg:k===p.tg,ax:[0,-1]});
  for(let k=0;k<=p.n;k++)line(lvG,p.x+(k-p.n/2)*p.sp,p.z,2.6,.12,0);line(lvG,p.x,p.z-1.35,p.n*p.sp,.12,0);
  const cz=p.z+1.45+1.3;const cb=addM(new T.BoxGeometry(lv.map==='tokyo'?40.4:64,.2,2.6),concM,0,.1,cz,lvG);cb.receiveShadow=true;obst.push({x:0,z:cz,hw:32,hl:1.3,h:0});
  const kb=addM(new T.BoxGeometry(lv.map==='tokyo'?40.4:64,.22,.18),yLineM,0,.11,p.z+1.45,lvG);kb.receiveShadow=true}
 slots.forEach(s=>{if(s.tg){spot=s;return}if(s.em)return;const ci=Math.floor(rn()*CARS.length),sp=CARS[ci];if(sp.l>s.hl*2+.2||sp.w>s.hw*2)return;const col=COLS[Math.floor(rn()*COLS.length)];const fl=rn()<.3?PI:0;const j=(rn()-.5)*.22;const car=buildCar(sp,col);const x=s.x+s.ax[0]*j,z=s.z+s.ax[1]*j;car.position.set(x,0,z);car.rotation.y=s.h+fl;lvG.add(car);obst.push({x,z,hw:sp.w/2,hl:sp.l/2,h:s.h+fl})});
 (lv.cones||[]).forEach(c=>{const m=addM(coneG,coneM,c[0],.36,c[1],lvG);m.castShadow=true;addM(coneW,coneWM,c[0],.42,c[1],lvG);addM(coneB,coneM,c[0],.025,c[1],lvG);obst.push({x:c[0],z:c[1],hw:.21,hl:.21,h:0})});
 (lv.pillars||[]).forEach(c=>{const m=addM(new T.BoxGeometry(.6,5,.6),wallM,c[0],2.5,c[1],lvG);m.castShadow=m.receiveShadow=true;obst.push({x:c[0],z:c[1],hw:.3,hl:.3,h:0})});
 if(lv.pillars){const ceil=addM(new T.BoxGeometry(30,.3,22),concM,0,5.15,-1,lvG);ceil.castShadow=true}
 // painted arrows in aisle
 const arG=geo('arrow',()=>{const s=new T.Shape();s.moveTo(-.18,-1);s.lineTo(.18,-1);s.lineTo(.18,.2);s.lineTo(.45,.2);s.lineTo(0,1);s.lineTo(-.45,.2);s.lineTo(-.18,.2);s.closePath();const g=new T.ShapeGeometry(s);g.rotateX(-PI/2);return g});
 [[-10,-9,PI/2],[10,-9,PI/2]].forEach(a=>{if(lv.par)return;const m=new T.Mesh(arG,lineM);m.position.set(a[0],.013,a[1]+(lv.rows[0].z+lv.rows[1].z)/2+9);m.rotation.y=a[2];lvG.add(m)});
 spotV=makeSpotVisual(lvG,spot,lv.dir);
}

/* ---------- Player ---------- */
let pCar=null,pSpec=null;const tailP=new T.MeshStandardMaterial({color:0x5a0000,emissive:0xff1a10,emissiveIntensity:.35,roughness:.15}),revP=new T.MeshStandardMaterial({color:0xdddddd,emissive:0xffffff,emissiveIntensity:0,roughness:.15});
function colOf(i){return save.cols[i]!=null?save.cols[i]:CARS[i].col}
function makePlayer(){if(pCar)scene.remove(pCar);pSpec=CARS[save.car];pCar=buildCar(pSpec,colOf(save.car),{tail:tailP,rev:revP});scene.add(pCar)}
const P={vs:0,yaw:0,drift:false,x:0,z:0,h:0,v:0,sa:0,gear:1,hits:0,t:0,hold:0,cool:0};

/* ---------- Collision ---------- */
const axesOf=r=>{const c=Math.cos(r.h),s=Math.sin(r.h);return[[c,-s],[s,c]]};
function corn(r){const[a,b]=axesOf(r),o=[];for(const i of[-1,1])for(const j of[-1,1])o.push([r.x+a[0]*r.hw*i+b[0]*r.hl*j,r.z+a[1]*r.hw*i+b[1]*r.hl*j]);return o}
function sat(a,b){if(Math.abs(a.x-b.x)>a.hw+a.hl+b.hw+b.hl||Math.abs(a.z-b.z)>a.hw+a.hl+b.hw+b.hl)return false;const ca=corn(a),cb=corn(b);for(const ax of[...axesOf(a),...axesOf(b)]){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of ca){const d=p[0]*ax[0]+p[1]*ax[1];if(d<a0)a0=d;if(d>a1)a1=d}for(const p of cb){const d=p[0]*ax[0]+p[1]*ax[1];if(d<b0)b0=d;if(d>b1)b1=d}if(a1<b0||b1<a0)return false}return true}
const hits=r=>obst.some(o=>sat(r,o));

/* ---------- Input ---------- */
const K={};let tHb=0,tGas=0,tBrake=0,wAng=0,wDrag=null,ks=0,keyUsed=false;
addEventListener('pointerdown',()=>{if(introT>0&&state==='play'){introT=0;$('#lb').classList.remove('on')}});
addEventListener('keydown',e=>{audioInit();if(introT>0&&state==='play'){introT=0;$('#lb').classList.remove('on')}if(/Arrow|Space/.test(e.code))e.preventDefault();K[e.code]=1;keyUsed=true;
 if(state==='play'){if(e.code==='KeyC')cycleCam();if(e.code==='KeyM')setMan(!save.man);if(e.code==='KeyE'||e.code==='ShiftLeft')shiftUp();if(e.code==='KeyQ'||e.code==='ControlLeft')shiftDn();if(e.code==='KeyP'||e.code==='Escape')pause(true)}else if(state==='pause'&&(e.code==='KeyP'||e.code==='Escape'))pause(false);else if(state==='result'&&e.code==='Enter')$(lastWin?'#rNext':'#rRetry').click()});
addEventListener('keyup',e=>{K[e.code]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0;tGas=tBrake=tHb=0});
const wEl=$('#wheel');
wEl.addEventListener('pointerdown',e=>{audioInit();wEl.setPointerCapture(e.pointerId);const r=wEl.getBoundingClientRect();wDrag={cx:r.left+r.width/2,cy:r.top+r.height/2};wDrag.a=Math.atan2(e.clientY-wDrag.cy,e.clientX-wDrag.cx)});
wEl.addEventListener('pointermove',e=>{if(!wDrag)return;const a=Math.atan2(e.clientY-wDrag.cy,e.clientX-wDrag.cx);let d=a-wDrag.a;if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;wAng=Math.max(-4.2,Math.min(4.2,wAng+d));wDrag.a=a});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>wEl.addEventListener(ev,()=>{wDrag=null}));
function pedal(id,set){const b=$(id);b.addEventListener('pointerdown',e=>{audioInit();b.setPointerCapture(e.pointerId);set(1);b.classList.add('on')});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>{set(0);b.classList.remove('on')}))}
pedal('#tGas',v=>tGas=v);pedal('#tBrake',v=>tBrake=v);pedal('#tHb',v=>tHb=v);
$('#tGear').addEventListener('click',()=>{P.gear=-P.gear;blip(P.gear>0?700:500,.08,'square',.08);gearUI()});
function gearUI(){const r=P.gear<0,l=gearLabel();$('#hGear').textContent=l;$('#hGear').classList.toggle('r',r);$('#tGear').textContent=r?'R':'D';$('#tGear').classList.toggle('r',r)}

/* ---------- Audio ---------- */
let AC=null,eng,engF,engG,master,beepT=0;
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=save.snd?.5:0;master.connect(AC.destination);eng=AC.createOscillator();eng.type='sawtooth';const e2=AC.createOscillator();e2.type='square';engF=AC.createBiquadFilter();engF.type='lowpass';engF.frequency.value=320;engG=AC.createGain();engG.gain.value=0;eng.connect(engF);e2.connect(engF);e2.frequency.value=31;engF.connect(engG);engG.connect(master);eng.start();e2.start();eng._b=e2}catch(e){AC=null}}
function blip(f,d,type='sine',v=.3){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function sndUI(){const t=save.snd?'Sound: On':'Sound: Off';$('#bSnd').textContent=t;$('#pSnd').textContent=t;if(master)master.gain.value=save.snd?.5:0}
function toggleSnd(){save.snd=save.snd?0:1;persist();audioInit();sndUI()}

/* ---------- Camera ---------- */
const CAMS=['chase','cockpit','top'],CAMN={chase:'Chase',cockpit:'Driver view',top:'Top view'};let camMode='chase';
function cycleCam(){camMode=CAMS[(CAMS.indexOf(camMode)+1)%3];$('#hCam').textContent='Camera: '+CAMN[camMode];showMsg(CAMN[camMode],1)}
const v3=new T.Vector3(),v4=new T.Vector3();let shake=0,camH=0;
function updateCam(dt){
 if(state!=='play'&&state!=='pause'&&state!=='result'){const tt=performance.now()/1000;const d=pSpec.l*.95+2.4;cam.fov=40;cam.updateProjectionMatrix();const a=tt*.22+1.9;cam.position.set(pCar.position.x+Math.sin(a)*d,1.5+pSpec.h*.5,pCar.position.z+Math.cos(a)*d);v3.set(pCar.position.x,pSpec.h*.45,pCar.position.z);cam.lookAt(v3);if(W>H&&state!=='levels')cam.translateX(state==='menu'?-1.3:0);return}
 const fx=Math.sin(P.h),fz=Math.cos(P.h);const k=1-Math.exp(-dt*5);
 if(introT>0&&state==='play'){introT-=dt;const q=Math.max(0,introT/3.2),e=q*q*(3-2*q);const a=P.h+PI+e*2.6,dd=pSpec.l*.8+4.6+e*6;cam.position.set(P.x+Math.sin(a)*dd,2.5+pSpec.h*.55+e*5,P.z+Math.cos(a)*dd);v4.set(P.x,.6,P.z);cam.lookAt(v4);if(cam.fov!==55){cam.fov=55;cam.updateProjectionMatrix()}if(introT<=0)$('#lb').classList.remove('on');return}
  if(camMode==='cockpit'){pCar.updateMatrixWorld();cam.position.copy(pCar.localToWorld(v3.copy(pCar.userData.seat)));cam.lookAt(pCar.localToWorld(v4.copy(pCar.userData.seatLook)));if(cam.fov!==76){cam.fov=76;cam.updateProjectionMatrix()}}
 else{const fv=55+Math.min(16,Math.abs(P.v)*.3);if(Math.abs(cam.fov-fv)>.05){cam.fov=fv;cam.updateProjectionMatrix()}
  if(camMode==='chase'){const d=pSpec.l*.8+4.6+Math.min(3,Math.abs(P.v)*.06);let ch=P.h;if(Math.abs(P.v)>3)ch-=Math.atan2(P.vs,Math.abs(P.v))*.55*Math.sign(P.v);let dd=ch-camH;while(dd>PI)dd-=2*PI;while(dd<-PI)dd+=2*PI;camH+=dd*Math.min(1,dt*4);const cx2=Math.sin(camH),cz2=Math.cos(camH);v3.set(P.x-cx2*d,2.5+pSpec.h*.55,P.z-cz2*d)}else v3.set(P.x-fx*2.5,17,P.z-fz*2.5);
  cam.position.lerp(v3,k);v4.set(P.x+fx*(camMode==='top'?.5:2),camMode==='top'?0:.7,P.z+fz*(camMode==='top'?.5:2));cam.lookAt(v4)}
 if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.4;cam.position.y+=(Math.random()-.5)*shake*.4}
 pCar.updateMatrixWorld();rearCam.position.copy(pCar.localToWorld(v3.copy(pCar.userData.rear)));rearCam.lookAt(pCar.localToWorld(v4.copy(pCar.userData.rearLook)))}

/* ---------- UI helpers ---------- */
let msgT=0,introT=0;function showMsg(h,d=2.2,sub=''){$('#msg').innerHTML='';const b=document.createElement('div');b.textContent=h;if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s)}$('#msg').append(b);$('#msg').style.opacity=1;msgT=d}
let state='menu';const OV=['#menu','#garage','#levels','#hud','#touch','#result','#pause'];
function show(...ids){OV.forEach(i=>$(i).classList.toggle('hide',!ids.includes(i)))}
function menuCar(){const s=CARS[save.car];$('#mCar').innerHTML='';const b=document.createElement('b');b.textContent=s.name;const t=document.createElement('span');t.textContent=s.tag+' · '+s.kind;$('#mCar').append(b,t)}
function toMenu(){if(scrG&&AC)scrG.gain.value=0;traffic.forEach(t=>scene.remove(t.m));traffic=[];state='menu';show('#menu');buildLevel(0);makePlayer();pCar.position.set(0,0,-12);pCar.rotation.set(0,0,0);setHead();menuCar()}
function setHead(){const u=pCar.userData;u.head.intensity=curTod.head*(state==='play'?1:.6);u.head.castShadow=false;if(u.beams)u.beams.forEach(b=>b.visible=curTod.head>0)}

/* Garage */
function garageUI(){const s=CARS[save.car];$('#gName').textContent=s.name;$('#gTag').textContent=s.tag+' · '+s.kind+' · '+s.vmax+' km/h'+(s.ev?' · single-speed EV':' · 6-speed');
 const st=[['Size',s.l/5.3],['Power',s.acc/4],['Turning',s.steer/.7],['Top speed',s.vmax/200]];$('#gStats').innerHTML=st.map(a=>`<div class="st"><span>${a[0]}</span><i><b style="width:${Math.round(a[1]*100)}%"></b></i></div>`).join('');
 document.querySelectorAll('.cc').forEach((b,i)=>b.setAttribute('aria-pressed',i===save.car));
 document.querySelectorAll('#gCols button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===colOf(save.car)))}
$('#gList').innerHTML=CARS.map((c,i)=>`<button class="cc" data-i="${i}"><span>${c.name}</span><small>${c.tag}</small></button>`).join('');
$('#gCols').insertAdjacentHTML('beforeend',PAINTS.map(c=>`<button data-c="${c}" aria-label="Colour" style="background:#${c.toString(16).padStart(6,'0')}"></button>`).join(''));
function pickCar(i){save.car=(i+CARS.length)%CARS.length;persist();makePlayer();pCar.position.set(0,0,-12);setHead();garageUI();const b=document.querySelectorAll('.cc')[save.car];b&&b.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}
$('#gList').addEventListener('click',e=>{const b=e.target.closest('.cc');if(b)pickCar(+b.dataset.i)});
$('#gCols').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;save.cols[save.car]=+b.dataset.c;persist();pickCar(save.car)});
$('#gPrev').onclick=()=>pickCar(save.car-1);$('#gNext').onclick=()=>pickCar(save.car+1);
$('#bGarage').onclick=()=>{audioInit();state='garage';show('#garage');garageUI();menuCar()};
$('#gBack').onclick=()=>{state='menu';show('#menu');menuCar()};
$('#gPick').onclick=()=>{menuCar();openLevels()};

/* Levels */
const TODN={day:'Day',sunset:'Sunset',night:'Night',tokyo:'Tokyo · rainy night'};
function unlocked(i){return i===0||i===6||(save.stars[i-1]||0)>0}
function openLevels(){state='levels';show('#levels');$('#lGrid').innerHTML=LV.map((l,i)=>{const s=save.stars[i]||0;return`<button class="lc" data-i="${i}" ${unlocked(i)?'':'disabled'}><span class="big">${i+1}. ${l.n}</span><small>${l.d}</small><small>${l.map==='tokyo'?'':'Lahore lot · '}${TODN[l.tod]} · ${l.t} sec${l.dir==='exact'?' · Reverse':''}</small><span class="stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}${unlocked(i)?'':' · Locked'}</span></button>`}).join('')}
$('#lGrid').addEventListener('click',e=>{const b=e.target.closest('.lc');if(b&&!b.disabled)startLevel(+b.dataset.i)});
$('#lBack').onclick=()=>{state='menu';show('#menu')};
$('#bPlay').onclick=()=>{audioInit();openLevels()};

/* Start / end */
let lastWin=false;
function startLevel(i){clearSkids();if(scrG&&AC)scrG.gain.value=0;buildLevel(i);makePlayer();Object.assign(P,{x:lv.st[0],z:lv.st[1],h:lv.st[2],v:0,vs:0,yaw:0,drift:false,sa:0,gear:1,g:1,rpm:850,shift:0,trip:0,hits:0,t:lv.t,hold:0,cool:0});wAng=0;ks=0;gearUI();setMan(save.man);$('#miniW').classList.toggle('hide',!lv.free);$('#hTod').classList.toggle('hide',!lv.free);if(lv.free)$('#hTod').textContent={tokyo:'Night',day:'Day',sunset:'Sunset'}[freeTod];
 pCar.position.set(P.x,0,P.z);pCar.rotation.set(0,P.h,0);camH=P.h;state='play';$('#drift').classList.add('hide');introT=3.2;$('#lb').classList.add('on');show('#hud',...(touchDev?['#touch']:[]));setHead();
 $('#hLv').textContent=lv.free?'Tokyo Free Roam':`Level ${i+1}: ${lv.n}`;$('#hCam').textContent='Camera: '+CAMN[camMode];
 const fx=Math.sin(P.h),fz=Math.cos(P.h);cam.position.set(P.x-fx*9,6,P.z-fz*9);showMsg(lv.n,3.2,lv.d+(touchDev?'':' (C = change camera)'))}
function endLevel(win,why){if(scrG&&AC)scrG.gain.value=0;state='result';lastWin=win;show('#result','#hud');$('#touch').classList.add('hide');$('#bar').classList.add('hide');
 let st=0;if(win){st=P.hits===0&&P.t>lv.t*.35?3:P.hits<=1?2:1;save.stars[curLv]=Math.max(save.stars[curLv]||0,st);persist();[523,659,784,1046].forEach((f,i)=>setTimeout(()=>blip(f,.3,'triangle',.22),i*110))}else blip(150,.5,'sawtooth',.25);
 $('#rT').textContent=win?'Well parked!':'Oops!';$('#rS').innerHTML=[0,1,2].map(k=>`<span class="${k<st?'':'off'}">★</span>`).join('');
 $('#rD').textContent=win?`Perfect parking. Crashes: ${P.hits} · Time left: ${Math.ceil(P.t)} sec`:why;
 $('#rNext').classList.toggle('hide',!(win&&curLv<LV.length-1));$('#rRetry').classList.toggle('pri',!win)}
$('#rRetry').onclick=()=>startLevel(curLv);$('#rNext').onclick=()=>startLevel(curLv+1);$('#rMenu').onclick=toMenu;
function pause(on){if(on){if(scrG&&AC)scrG.gain.value=0;state='pause';$('#pause').classList.remove('hide')}else{state='play';$('#pause').classList.add('hide')}}
$('#hPause').onclick=()=>pause(true);$('#pRes').onclick=()=>pause(false);$('#pRetry').onclick=()=>{$('#pause').classList.add('hide');startLevel(curLv)};$('#pMenu').onclick=toMenu;
$('#hCam').onclick=cycleCam;$('#hMan').onclick=()=>setMan(!save.man);$('#tUp').onclick=shiftUp;$('#tDn').onclick=shiftDn;
$('#hTod').onclick=()=>{freeTod={tokyo:'day',day:'sunset',sunset:'tokyo'}[freeTod];setTod(freeTod);scene.fog.near=freeTod==='tokyo'?60:120;scene.fog.far=freeTod==='tokyo'?380:520;isTk=freeTod!=='day';rain.visible=freeTod==='tokyo'&&save.q!=='low';applyBloom();setHead();$('#hTod').textContent={tokyo:'Night',day:'Day',sunset:'Sunset'}[freeTod]};
$('#miniW').append(miniC);
$('#bFree').onclick=()=>{audioInit();startLevel('free')};
$('#bQ').onclick=cycleQ;$('#pQ').onclick=cycleQ;$('#bSnd').onclick=toggleSnd;$('#pSnd').onclick=toggleSnd;
$('#bFs').onclick=()=>{try{const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen).call(d).then?.(()=>{screen.orientation?.lock?.('landscape').catch(()=>{})}).catch(()=>{})}catch(e){}};

/* ---------- Simulation ---------- */
function step(dt){
 if(introT>0){pCar.position.set(P.x,0,P.z);pCar.rotation.y=P.h;return}
 const sp=pSpec,u=pCar.userData;
 const up=K.ArrowUp||K.KeyW,dn=K.ArrowDown||K.KeyS;let gas=0,brk=0;
 if(up){if(P.v<-.3)brk=1;else{gas=1;if(P.gear<0){P.gear=1;gearUI()}}}
 if(dn){if(P.v>.3)brk=1;else{gas=1;if(P.gear>0){P.gear=-1;gearUI()}}}
 if(tGas)gas=1;if(tBrake)brk=1;const hb=!!(K.Space||tHb);
 const kt=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0);ks+=(kt-ks)*Math.min(1,dt*(kt?3.2:5));
 if(!wDrag)wAng*=1-Math.min(1,dt*3.5);wEl.style.transform=`rotate(${wAng}rad)`;
 const s=Math.max(-1,Math.min(1,ks+wAng/4.2));P.sa+=(s-P.sa)*Math.min(1,dt*9);
 const vmax=lv.free?sp.vmax/3.6:sp.top,vrev=lv.free?7:4,GRs=sp.ev?[9.5]:GR,ng=GRs.length,rr=u.r;
 const rpmAt=g=>Math.abs(P.v)/(2*PI*rr)*60*GRs[g-1]*FD;
 if(P.gear<0||P.g>ng)P.g=Math.min(ng,P.gear<0?1:P.g);if(P.shift>0)P.shift-=dt;
 if(P.gear>0&&(!save.man||sp.ev)&&P.shift<=0&&ng>1){const r=rpmAt(P.g);if(r>6300&&P.g<ng){P.g++;P.shift=.3;shiftFx()}else if(P.g>1&&r<2300&&rpmAt(P.g-1)<5600){P.g--;P.shift=.15}}
 let tr=P.gear<0?Math.abs(P.v)/(2*PI*rr)*60*3.4*FD:rpmAt(P.g);if(gas&&P.g===1&&Math.abs(P.v)<5)tr=Math.max(tr,1500+1700*gas);
 tr=Math.max(820,Math.min(7100,tr));if(P.shift>0&&gas&&P.gear>0)tr*=.8;P.rpm+=(tr-P.rpm)*Math.min(1,dt*9);
 const curve=.72+.28*Math.sin(Math.min(1,P.rpm/7000)*PI*.95),gmul=g=>sp.ev?1.25:Math.pow(GRs[g-1]/GRs[0],.7)*1.35,kd=sp.acc*gmul(ng)*.9/(vmax*vmax);
 let a=0;if(gas){if(P.gear*P.v<-.2)a=-Math.sign(P.v)*9;else{let dr=P.gear<0?sp.acc*.9:sp.acc*gmul(P.g)*curve;if(P.shift>0&&P.gear>0)dr*=.15;if(P.rpm>=7000&&!sp.ev&&P.gear>0)dr=0;a=P.gear*dr}}
 if(brk){if(Math.abs(P.v)<.2&&!gas)P.v=0;else a=-Math.sign(P.v)*(lv.free?11:10)}
 a-=P.v*Math.abs(P.v)*kd+P.v*.04;if(!gas&&!brk&&P.v)a-=Math.sign(P.v)*.7;if(!gas&&!brk&&P.gear>0&&P.v>0&&!sp.ev)a-=P.rpm/7000*.8;
 const pv=P.v;P.v+=a*dt;if(!gas&&pv*P.v<0)P.v=0;if(!gas&&Math.abs(P.v)<.06)P.v=0;
 P.v=Math.max(-vrev,Math.min(vmax,P.v));P.trip=(P.trip||0)+Math.abs(P.v)*dt;
 const d=-P.sa*sp.steer/(1+Math.abs(P.v)*(P.drift?.02:.06)),wb=sp.l*.6;
 // ---- drift model ----
 if(hb){if(Math.abs(P.v)<.4&&!gas)P.v=0;else P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),4.5*dt)}
 if(!P.drift&&P.gear>0&&P.v>7&&Math.abs(P.sa)>.25&&(hb||(gas&&Math.abs(P.sa)>.85&&P.v>13&&P.rpm>4500))){P.drift=true;P.yaw+=-Math.sign(P.sa)*(hb?.9:.5);driftPts=0}
 let tgy=P.v/wb*Math.tan(d);if(P.drift){tgy*=1.3+(gas?.15:0);const da=Math.atan2(P.vs,Math.max(1,Math.abs(P.v)));tgy-=da*Math.min(3.2,Math.hypot(P.v,P.vs)*.2)*(Math.abs(da)>.75?1.8:1)}else{const lat=Math.abs(P.v*tgy);if(lat>8.5)tgy*=8.5/lat}
 P.yaw+=(tgy-P.yaw)*Math.min(1,dt*(P.drift?2.6:12));const yaw=P.yaw;
 const n=Math.max(1,Math.ceil(Math.hypot(P.v,P.vs)*dt/.22));
 for(let i=0;i<n;i++){const ddt=dt/n,h=P.h+yaw*ddt,Vx=Math.sin(P.h)*P.v-Math.cos(P.h)*P.vs,Vz=Math.cos(P.h)*P.v+Math.sin(P.h)*P.vs,x=P.x+Vx*ddt,z=P.z+Vz*ddt;
  if(hits({x,z,h,hw:sp.w/2,hl:sp.l/2})){if(Math.abs(P.v)>.5&&P.cool<=0){P.hits++;P.cool=.7;shake=.35;blip(60,.35,'square',.5);blip(120,.2,'sawtooth',.25);if(navigator.vibrate)try{navigator.vibrate(80)}catch(e){};if(!lv.free&&P.hits>=3){endLevel(false,'3 crashes. Go slower and more carefully!');return}showMsg(lv.free?'Bump!':'Crash! '+P.hits+'/3',1.2)}P.v=-P.v*.25;P.vs=0;P.yaw*=.3;if(P.drift){P.drift=false;driftPts=0;$('#drift').classList.add('hide')}break}
  P.x=x;P.z=z;P.h=h;P.v=Vx*Math.sin(h)+Vz*Math.cos(h);P.vs=-Vx*Math.cos(h)+Vz*Math.sin(h)}
 P.vs*=Math.exp(-(P.drift?(gas?1.05:1.6):16)*dt);if(P.drift&&gas&&P.gear>0)P.v+=Math.abs(P.vs)*.35*dt;
 const dAng=Math.atan2(P.vs,Math.max(.1,Math.abs(P.v)));
 if(P.drift){if(Math.abs(P.vs)<.7&&!hb){P.drift=false;endDrift()}else{driftPts+=Math.abs(dAng)*57*Math.hypot(P.v,P.vs)*dt*.6;$('#drift').classList.remove('hide');$('#driftV').textContent=Math.round(driftPts);$('#driftA').textContent=Math.round(Math.abs(dAng)*57)+'°'}}
 const slip=Math.min(1,Math.abs(P.vs)/4+(hb&&Math.abs(P.v)>3?.5:0));skid(slip,dt);
 P.cool-=dt;if(!lv.free){P.t-=dt;if(P.t<=0){P.t=0;endLevel(false,'Time is up. Try again!');return}}
 // visuals
 pCar.position.set(P.x,0,P.z);pCar.rotation.y=P.h;pCar.rotation.x+=(-a*.006-pCar.rotation.x)*Math.min(1,dt*6);pCar.rotation.z+=(P.sa*P.v*.004+P.vs*.012-pCar.rotation.z)*Math.min(1,dt*6);
 u.wheels.forEach(w=>{w.wm.rotation.x+=P.v/u.r*dt;if(w.front)w.pv.rotation.y=d});
 if(u.sw)u.sw.rotation.z=P.sa*2.6;
 lastGas=gas;distSpot=Math.hypot(P.x-spot.x,P.z-spot.z);sensorD=sensor(sp);
 if(u.lever){const L=u.lever,tg=P.gear<0?[.035,.045]:save.man&&!sp.ev?[[-.035,-.035,0,0,.035,.035][P.g-1],P.g%2?-.045:.045]:[0,-.05];L.position.x+=(L.userData.x+tg[0]-L.position.x)*Math.min(1,dt*14);L.position.z+=(L.userData.z+tg[1]-L.position.z)*Math.min(1,dt*14)}
 if(u.charm){const cv2=u.charmV;cv2[1]+=(-40*cv2[0]-2.2*cv2[1]-a*.9)*dt;cv2[0]+=cv2[1]*dt;cv2[3]+=(-40*cv2[2]-2.2*cv2[3]+P.v*yaw*.9)*dt;cv2[2]+=cv2[3]*dt;u.charm.rotation.x=cv2[0];u.charm.rotation.z=cv2[2]}
 dashT-=dt;if(dashT<=0&&u.cluster&&camMode==='cockpit'){dashT=.1;drawDash(u)}
 tailP.emissiveIntensity=brk?3.2:(curTod.head?1.4:.35);revP.emissiveIntensity=P.gear<0?2.5:0;if(u.needle)u.needle.rotation.z=-(PI*.75+Math.min(120,Math.abs(P.v)*3.6)/120*PI*1.5)-PI/2;
 // park check
 const cs=corn({x:P.x,z:P.z,h:P.h,hw:sp.w/2,hl:sp.l/2}),c=Math.cos(spot.h),sn=Math.sin(spot.h);
 const inside=cs.every(p=>{const dx=p[0]-spot.x,dz=p[1]-spot.z;return Math.abs(dx*c-dz*sn)<=spot.hw&&Math.abs(dx*sn+dz*c)<=spot.hl});
 let dh=(P.h-spot.h)%(2*PI);if(dh>PI)dh-=2*PI;if(dh<-PI)dh+=2*PI;
 const okA=Math.abs(dh)<.18||(lv.dir==='any'&&Math.abs(Math.abs(dh)-PI)<.18);
 const good=inside&&okA;spotV.fillM.color.setHex(good?0x19c37d:inside?0xff9a1f:0xffd23f);spotV.edgeM.color.copy(spotV.fillM.color);
 if(good&&Math.abs(P.v)<.15){P.hold+=dt;$('#bar').classList.remove('hide');$('#barI').style.width=Math.min(100,P.hold*100)+'%';if(P.hold>=1){if(lv.free)missionDone();else{endLevel(true);return}}}
 else{P.hold=0;$('#bar').classList.add('hide');if(inside&&!okA&&msgT<=0)showMsg(lv.dir==='exact'&&Math.abs(Math.abs(dh)-PI)<.3?'Park in reverse!':'Straighten the car',1.2);else if(good&&msgT<=0)showMsg('Now stop!',.8)}
 spotV.arr.position.y=2.4+Math.sin(performance.now()/300)*.3;spotV.arr.rotation.y+=dt*2;spotV.arr.visible=!inside;
 // audio
 if(AC){const t=AC.currentTime;if(sp.ev){eng.frequency.setTargetAtTime(20+Math.abs(P.v)*16,t,.08);eng._b.frequency.setTargetAtTime(10+Math.abs(P.v)*8,t,.08);engF.frequency.setTargetAtTime(500+Math.abs(P.v)*40,t,.1);engG.gain.setTargetAtTime(.02+gas*.04,t,.12)}else{const f=P.rpm/30;eng.frequency.setTargetAtTime(f,t,.04);eng._b.frequency.setTargetAtTime(f/2,t,.04);engF.frequency.setTargetAtTime(260+P.rpm*.13+gas*280,t,.08);engG.gain.setTargetAtTime(.055+gas*.075,t,.1)}
  if((P.gear<0&&Math.abs(P.v)>.05)||sensorD<1.2){beepT-=dt;if(beepT<=0){blip(sensorD<.35?1500:1250,.08,'square',.07);beepT=sensorD<.35?.07:Math.max(.1,Math.min(.55,sensorD*.38))}}}
 // HUD
 hudT-=dt;if(hudT<=0){hudT=.1;if(lv.free){$('#hTime').textContent='Next spot: '+Math.round(distSpot)+' m';$('#hHits').textContent='Coins: '+(save.coins||0);$('#hHits').classList.remove('bad');drawMini()}else{$('#hTime').textContent='Time: '+Math.ceil(P.t)+' sec';$('#hHits').textContent='Crashes: '+P.hits+'/3';$('#hHits').classList.toggle('bad',P.hits>0)}$('#hSpd').textContent=Math.round(Math.abs(P.v)*3.6);gearUI();$('#rpmF').style.width=Math.min(100,P.rpm/70)+'%';$('#spd').classList.toggle('shift',P.rpm>6300&&!sp.ev&&P.gear>0)}
}
const GR=[3.5,2.2,1.55,1.18,.95,.79],FD=3.9;let freeTod='tokyo';
function shiftFx(){blip(115,.11,'sawtooth',.1);blip(70,.08,'square',.06)}
function gearLabel(){return P.gear<0?'R':pSpec&&pSpec.ev?'D':(save.man?'M':'D')+(P.g||1)}
function setMan(m){save.man=m?1:0;persist();$('#hMan').textContent=m?'Manual':'Auto';$('#tShift').classList.toggle('hide',!m);gearUI()}
function shiftUp(){if(!save.man||P.gear<0||pSpec.ev||state!=='play')return;if(P.g<6){P.g++;P.shift=.22;shiftFx();gearUI()}}
function shiftDn(){if(!save.man||P.gear<0||pSpec.ev||state!=='play')return;if(P.g>1){const r=Math.abs(P.v)/(2*PI*pCar.userData.r)*60*GR[P.g-2]*FD;if(r<7200){P.g--;P.shift=.16;blip(140,.08,'sawtooth',.08);gearUI()}else blip(220,.1,'square',.05)}}
let driftPts=0;
function endDrift(){$('#drift').classList.add('hide');const p=Math.round(driftPts);if(p>150){const c=Math.round(p/20);if(lv&&lv.free){save.coins=(save.coins||0)+c;persist();showMsg('Drift '+p+'  +'+c+' coins',1.6)}else showMsg('Drift '+p,1.2)}driftPts=0}
// tyre smoke (one draw call)
const SMN=260,smP=new Float32Array(SMN*3),smL=new Float32Array(SMN),smS=new Float32Array(SMN);let smI=0;
const smG=new T.BufferGeometry();smG.setAttribute('position',new T.BufferAttribute(smP,3));smG.setAttribute('life',new T.BufferAttribute(smL,1));smG.setAttribute('sz',new T.BufferAttribute(smS,1));
const smM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{col:{value:new T.Color(.85,.85,.9)}},vertexShader:'attribute float life;attribute float sz;varying float vL;void main(){vL=life;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*(1.+(1.-life)*3.)*(260./-mv.z);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 col;varying float vL;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.1,length(d))*vL*.32;if(a<.01)discard;gl_FragColor=vec4(col,a);}'});
const smoke=new T.Points(smG,smM);smoke.frustumCulled=false;scene.add(smoke);
// skid marks (ring buffer of quads)
const SKN=1800,skP=new Float32Array(SKN*18);const skG=new T.BufferGeometry();skG.setAttribute('position',new T.BufferAttribute(skP,3));const skids=new T.Mesh(skG,new T.MeshBasicMaterial({color:0x0b0b0c,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));skids.frustumCulled=false;scene.add(skids);let skI=0,skLast=[null,null],scr=null,scrG=null;
function skid(k,dt){const fresh=k>.25&&Math.hypot(P.v,P.vs)>2;const u=pCar.userData,c=Math.cos(P.h),s2=Math.sin(P.h);
 [-1,1].forEach((sd,w)=>{const lx=sd*(u.w/2-.18),lz=-u.l*.3;const x=P.x+c*lx+s2*lz,z=P.z-s2*lx+c*lz;
  if(fresh&&skLast[w]){const p=skLast[w],dx=x-p[0],dz=z-p[1],L=Math.hypot(dx,dz);if(L>.25){const nx=-dz/L*.11,nz=dx/L*.11,o=skI*18,y=.018;skP.set([p[0]-nx,y,p[1]-nz,p[0]+nx,y,p[1]+nz,x+nx,y,z+nz,p[0]-nx,y,p[1]-nz,x+nx,y,z+nz,x-nx,y,z-nz],o);skI=(skI+1)%SKN;skG.attributes.position.needsUpdate=true;skLast[w]=[x,z]}}else skLast[w]=fresh?[x,z]:null;
  if(fresh&&Math.random()<k*1.4){const i=smI;smI=(smI+1)%SMN;smP[i*3]=x+(Math.random()-.5)*.3;smP[i*3+1]=.25;smP[i*3+2]=z+(Math.random()-.5)*.3;smL[i]=1;smS[i]=1.2+Math.random()*1.4}});
 for(let i=0;i<SMN;i++){if(smL[i]>0){smL[i]-=dt*.55;smP[i*3+1]+=dt*.7}}smG.attributes.position.needsUpdate=true;smG.attributes.life.needsUpdate=true;smG.attributes.sz.needsUpdate=true;
 if(AC){if(!scr){const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;scr=AC.createBufferSource();scr.buffer=b;scr.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1700;f.Q.value=6;scrG=AC.createGain();scrG.gain.value=0;scr.connect(f);f.connect(scrG);scrG.connect(master);scr.start()}scrG.gain.setTargetAtTime(fresh?Math.min(.35,k*.4):0,AC.currentTime,.06)}}
function clearSkids(){skP.fill(0);skG.attributes.position.needsUpdate=true;smL.fill(0);skLast=[null,null]}
let hudT=0,dashT=0,lastGas=0,distSpot=0,sensorD=9;
function rectDist(p,r){const c=Math.cos(r.h),s=Math.sin(r.h),dx=p[0]-r.x,dz=p[1]-r.z;const lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.hypot(Math.max(0,Math.abs(lx)-r.hw),Math.max(0,Math.abs(lz)-r.hl))}
function sensor(sp){const cr={x:P.x,z:P.z,h:P.h,hw:sp.w/2,hl:sp.l/2},cc=corn(cr);let m=9;for(const o of obst){if(Math.abs(o.x-P.x)>8+o.hw+o.hl||Math.abs(o.z-P.z)>8+o.hw+o.hl)continue;for(const p of cc)m=Math.min(m,rectDist(p,o));if(o.hw<6&&o.hl<6)for(const p of corn(o))m=Math.min(m,rectDist(p,cr))}return m}
function drawDash(u){const c=u.cluster.c,kmh=Math.abs(P.v)*3.6,rpm=P.rpm/1000;const gr=c.createLinearGradient(0,0,0,200);gr.addColorStop(0,'#0c1018');gr.addColorStop(1,'#020305');c.fillStyle=gr;c.fillRect(0,0,512,200);
 const dial=(cx,max,step,big,val,lab,red)=>{const r=84;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<=max+1e-6;i+=step){const a=PI*.75+i/max*PI*1.5,B=Math.abs(i/big-Math.round(i/big))<1e-6;c.strokeStyle=red&&i>=red?'#ff4040':'#9fb3c8';c.lineWidth=B?3:2;c.beginPath();c.moveTo(cx+Math.cos(a)*r,100+Math.sin(a)*r);c.lineTo(cx+Math.cos(a)*(r-(B?14:7)),100+Math.sin(a)*(r-(B?14:7)));c.stroke();if(B){c.fillStyle='#dfe8f2';c.font='600 15px sans-serif';c.fillText(String(Math.round(i)),cx+Math.cos(a)*(r-29),100+Math.sin(a)*(r-29))}}
  c.strokeStyle='rgba(80,160,255,.35)';c.lineWidth=6;c.beginPath();c.arc(cx,100,r+6,PI*.75,PI*.75+Math.min(1,val/max)*PI*1.5);c.stroke();
  const a=PI*.75+Math.min(1,val/max)*PI*1.5;c.strokeStyle='#ff3b2f';c.lineWidth=4;c.shadowColor='#ff3b2f';c.shadowBlur=10;c.beginPath();c.moveTo(cx,100);c.lineTo(cx+Math.cos(a)*(r-8),100+Math.sin(a)*(r-8));c.stroke();c.shadowBlur=0;c.fillStyle='#2a2d33';c.beginPath();c.arc(cx,100,10,0,7);c.fill();c.fillStyle='#8aa0b8';c.font='600 12px sans-serif';c.fillText(lab,cx,158)};
 dial(98,lv.free?220:120,lv.free?20:10,lv.free?40:20,kmh,'km/h');dial(414,8,.5,1,rpm,'x1000 rpm',6);
 c.textAlign='center';c.fillStyle=P.gear<0?'#ff5a4a':'#5ee08a';c.font='800 46px sans-serif';c.fillText(gearLabel(),256,64);if(rpm>6.3&&P.gear>0&&!pSpec.ev){c.fillStyle='#ff3b30';c.beginPath();c.arc(222,24,7,0,7);c.arc(290,24,7,0,7);c.fill()}c.fillStyle='#8aa0b8';c.font='600 12px sans-serif';c.fillText('TRIP '+((P.trip||0)/1000).toFixed(2)+' km',98,190);c.fillText('31°C',414,190);c.fillStyle='#fff';c.font='700 30px sans-serif';c.fillText(String(Math.round(kmh)),256,112);c.fillStyle='#8aa0b8';c.font='600 12px sans-serif';c.fillText('km/h',256,134);
 c.fillStyle='#ffd23f';c.font='700 14px sans-serif';c.fillText('Spot '+distSpot.toFixed(1)+' m',256,160);c.fillStyle='#3a4250';c.fillRect(196,174,120,8);c.fillStyle='#5ee08a';c.fillRect(196,174,96,8);c.fillStyle='#8aa0b8';c.font='600 11px sans-serif';c.fillText('FUEL',256,193);
 if(curTod.head){c.fillStyle='#3fa0ff';c.font='700 13px sans-serif';c.fillText('LIGHTS ON',256,18)}
 u.cluster.t.needsUpdate=true;
 const s=u.screen.c;s.fillStyle='#0a0e14';s.fillRect(0,0,320,200);s.fillStyle='#152030';s.fillRect(0,0,320,26);s.font='700 14px sans-serif';s.textBaseline='middle';s.textAlign='left';s.fillStyle='#cfe3ff';s.fillText('Park Assist',10,13);s.textAlign='right';s.fillStyle=sensorD<.5?'#ff5a4a':sensorD<1.2?'#ffb020':'#7bdc5a';s.fillText(sensorD<5?('Sensor '+sensorD.toFixed(1)+' m'):'All clear',310,13);
 s.save();s.beginPath();s.rect(0,26,320,174);s.clip();s.translate(160,118);const sc=11,fx=Math.sin(P.h),fz=Math.cos(P.h),rx=-Math.cos(P.h),rz=Math.sin(P.h);
 const tr=(x,z)=>{const dx=x-P.x,dz=z-P.z;return[(dx*rx+dz*rz)*sc,-(dx*fx+dz*fz)*sc]};
 const poly=(r,fill,stroke)=>{const q=corn(r).map(p=>tr(p[0],p[1]));s.beginPath();s.moveTo(q[0][0],q[0][1]);s.lineTo(q[1][0],q[1][1]);s.lineTo(q[3][0],q[3][1]);s.lineTo(q[2][0],q[2][1]);s.closePath();if(fill){s.fillStyle=fill;s.fill()}if(stroke){s.strokeStyle=stroke;s.lineWidth=2;s.stroke()}};
 s.strokeStyle='#1b2533';s.lineWidth=1;for(let k=-160;k<=160;k+=22){s.beginPath();s.moveTo(k,-120);s.lineTo(k,120);s.stroke()}
 obst.forEach(o=>{if(Math.abs(o.x-P.x)>18+o.hw+o.hl||Math.abs(o.z-P.z)>18+o.hw+o.hl)return;poly(o,'#334055','#6c7a90')});
 poly({x:spot.x,z:spot.z,h:spot.h,hw:spot.hw,hl:spot.hl},'rgba(61,220,132,.18)','#3ddc84');
 const w2=pSpec.w*sc,l2=pSpec.l*sc;s.fillStyle='#2b7cff';s.fillRect(-w2/2,-l2/2,w2,l2);s.fillStyle='#bfe0ff';s.fillRect(-w2/2+2,-l2/2+2,w2-4,5);
 if(sensorD<1.5){s.strokeStyle=sensorD<.5?'#ff3b30':sensorD<1?'#ffb020':'#7bdc5a';s.lineWidth=3;s.beginPath();s.ellipse(0,0,w2/2+14,l2/2+14,0,0,7);s.stroke()}
 s.restore();u.screen.t.needsUpdate=true}

/* ---------- Render loop ---------- */
let last=performance.now();
function frame(now){if(disposed)return;rafId=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(state==='play')step(dt);else if(AC&&engG)engG.gain.setTargetAtTime(0,AC.currentTime,.2);
 if(msgT>0){msgT-=dt;if(msgT<=0)$('#msg').style.opacity=0}
 updateCam(dt);stepRain(dt);
 const fx=pCar.position.x,fz=pCar.position.z,o=sun.userData.off||[20,35,12];sun.position.set(fx+o[0],o[1],fz+o[2]);sun.target.position.set(fx,0,fz);
 skySim.position.copy(cam.position);skyNight.position.copy(cam.position);stars.position.copy(cam.position);
 if(pCar&&pCar.userData.cubeOn&&(cubeN++%30===0)){pCar.visible=false;cubeCam.position.set(pCar.position.x,1.1,pCar.position.z);cubeCam.update(R,scene);pCar.visible=true}
 frameN++;if(frameN%2===0||state!=='play')R.shadowMap.needsUpdate=true;adapt(dt);stepLights(dt);stepPetals(dt);if(lv&&lv.free&&state==='play')stepTraffic(dt);
 R.setScissorTest(false);R.setViewport(0,0,W,H);if(composer)composer.render(dt);else R.render(scene,cam);
 const mir=$('#mirror');const showMir=state==='play'&&camMode==='cockpit';mir.classList.toggle('hide',!showMir);
 if(showMir){const mw=Math.min(W*.36,380),mh=mw*.3,x=(W-mw)/2,y=H-mh-14;mir.style.width=mw+'px';mir.style.height=mh+'px';rearCam.aspect=mw/mh;rearCam.updateProjectionMatrix();R.setScissorTest(true);R.setScissor(x,y,mw,mh);R.setViewport(x,y,mw,mh);R.render(scene,rearCam);R.setScissorTest(false)}
}
function boot(){applyQ();sndUI();toMenu();rafId=requestAnimationFrame(frame)}
boot();
window.__pu={step:(dt)=>step(dt),startLevel,P,K,get state(){return state},cycleCam,setCam:m=>{camMode=m}};
return ()=>{
  disposed=true;
  if(rafId)cancelAnimationFrame(rafId);
  removeEventListener('resize',resize);
  try{R.dispose()}catch(e){}
  try{if(AC)AC.close()}catch(e){}
};
}
