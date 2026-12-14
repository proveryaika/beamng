(() => {
"use strict";
const canvas=document.getElementById("view");
let gl=null;
try{gl=canvas.getContext("webgl2",{antialias:true,alpha:false})||canvas.getContext("webgl",{antialias:true,alpha:false})||canvas.getContext("experimental-webgl",{antialias:true,alpha:false});}catch(e){}
const speedEl=document.getElementById("speed"),damageEl=document.getElementById("damage"),messageEl=document.getElementById("toast");
const speedBar=document.getElementById("speedbar"),conditionBar=document.getElementById("condition"),gearEl=document.getElementById("gear"),rpmEl=document.getElementById("rpm"),toastEl=document.getElementById("toast"),pauseScreen=document.getElementById("pause-screen");
if(!gl){
 const ctx=canvas.getContext("2d");
 if(!ctx){messageEl.textContent="Neither WebGL nor 2D canvas is available";messageEl.classList.add("show");return;}
 let speed=0,steer=0,heading=0,last=0,run=true;
 const pressed={gas:false,brake:false,left:false,right:false,handbrake:false};
 const status=document.createElement("div");status.textContent="2D COMPATIBILITY MODE · WebGL unavailable";status.style.cssText="position:absolute;z-index:4;top:76px;right:12px;padding:7px 9px;border:1px solid #ffb16d88;border-radius:6px;background:#18232ddd;color:#ffd2a8;font:700 9px system-ui;letter-spacing:.08em";document.getElementById("game").appendChild(status);
 function control(b){const k=b.dataset.control;const down=e=>{e.preventDefault();pressed[k]=true;b.classList.add("active");};const up=e=>{e.preventDefault();pressed[k]=false;b.classList.remove("active");};b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);}
 document.querySelectorAll("[data-control]").forEach(control);
 window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(k==="w"||k==="arrowup")pressed.gas=true;if(k==="s"||k==="arrowdown")pressed.brake=true;if(k==="a"||k==="arrowleft")pressed.left=true;if(k==="d"||k==="arrowright")pressed.right=true;});
 window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(k==="w"||k==="arrowup")pressed.gas=false;if(k==="s"||k==="arrowdown")pressed.brake=false;if(k==="a"||k==="arrowleft")pressed.left=false;if(k==="d"||k==="arrowright")pressed.right=false;});
 document.getElementById("reset").addEventListener("click",()=>{speed=0;heading=0;});
 document.getElementById("pause").addEventListener("click",()=>{run=!run;document.getElementById("pause").textContent=run?"Ⅱ":"▶";});
 document.getElementById("camera").addEventListener("click",()=>{status.textContent=status.textContent.includes("CHASE")?"2D COMPATIBILITY MODE · WebGL unavailable":"2D COMPATIBILITY MODE · CHASE VIEW";});
 document.getElementById("garage-open").addEventListener("click",()=>{document.getElementById("garage-screen").hidden=false;});
 document.getElementById("garage-close").addEventListener("click",()=>document.getElementById("garage-screen").hidden=true);
 document.getElementById("garage-drive").addEventListener("click",()=>document.getElementById("garage-screen").hidden=true);
 document.getElementById("map-select").addEventListener("change",()=>{});
 document.getElementById("weather-select").addEventListener("change",()=>{});
 function frame(t){
  const dt=Math.min(.04,(t-last)/1000||.016);last=t;
  if(run){if(pressed.gas)speed=Math.min(48,speed+18*dt);if(pressed.brake)speed=Math.max(-8,speed-32*dt);speed*=Math.pow(pressed.handbrake?.975:.992,dt*60);steer=(pressed.left?1:0)-(pressed.right?1:0);heading+=steer*dt*Math.min(2,Math.abs(speed)*.07)*Math.sign(speed||1);}
  const w=canvas.width= Math.max(1,Math.floor(canvas.clientWidth*Math.min(devicePixelRatio||1,1.25)));
  const h=canvas.height=Math.max(1,Math.floor(canvas.clientHeight*Math.min(devicePixelRatio||1,1.25)));
  ctx.setTransform(w,0,0,h,0,0);
  const grad=ctx.createLinearGradient(0,0,0,1);grad.addColorStop(0,"#718b91");grad.addColorStop(1,"#344b51");ctx.fillStyle=grad;ctx.fillRect(0,0,1,1);
  ctx.fillStyle="#64716a";ctx.fillRect(0,.43,1,.57);
  const curve=Math.sin(heading)*.20;
  ctx.fillStyle="#252d30";ctx.beginPath();ctx.moveTo(.5+curve-.055,.43);ctx.lineTo(.5+curve+.055,.43);ctx.lineTo(1.05,.99);ctx.lineTo(-.05,.99);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#d8d1ad";ctx.lineWidth=.004;ctx.setLineDash([.025,.025]);ctx.beginPath();ctx.moveTo(.5+curve,.44);ctx.lineTo(.5,.99);ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<8;i++){const y=.48+i*.065,scale=(y-.40)*1.6,x=.5+curve+(i%2?-.31:.31)*(y-.4);ctx.fillStyle="#4a3326";ctx.fillRect(x-.008,y,.016,scale*.45);ctx.fillStyle="#315b3d";ctx.beginPath();ctx.arc(x,y-.012,scale*.09,0,Math.PI*2);ctx.fill();}
  const carX=.5+Math.sin(heading)*.10;
  ctx.fillStyle="#11191e";ctx.fillRect(carX-.075,.79,.15,.13);
  ctx.fillStyle="#2677b7";ctx.beginPath();ctx.moveTo(carX-.07,.86);ctx.lineTo(carX-.06,.80);ctx.lineTo(carX-.035,.77);ctx.lineTo(carX+.035,.77);ctx.lineTo(carX+.06,.80);ctx.lineTo(carX+.07,.86);ctx.closePath();ctx.fill();
  ctx.fillStyle="#9fc6d7";ctx.fillRect(carX-.035,.785,.07,.025);
  ctx.fillStyle="#f1f0df";ctx.fillRect(carX-.062,.84,.018,.009);ctx.fillRect(carX+.044,.84,.018,.009);
  const kmh=Math.round(Math.abs(speed)*3.6);speedEl.textContent=String(kmh).padStart(3,"0");rpmEl.textContent=String(Math.round(850+Math.abs(speed)*120));gearEl.textContent=speed>1?"1":speed< -1?"R":"N";speedBar.style.width=Math.min(100,kmh/180*100)+"%";
  if(run)requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 return;
}
const vertex=`attribute vec3 aPosition; attribute vec3 aNormal; uniform mat4 uMVP; uniform mat4 uModel; varying vec3 vNormal; varying vec3 vWorld; void main(){vec4 w=uModel*vec4(aPosition,1.0);vWorld=w.xyz;vNormal=mat3(uModel)*aNormal;gl_Position=uMVP*vec4(aPosition,1.0);}`;
const fragment=`precision mediump float; varying vec3 vNormal; varying vec3 vWorld; uniform vec3 uColor; uniform vec3 uLight; void main(){float l=max(dot(normalize(vNormal),normalize(uLight)),0.0);float shade=0.48+0.52*l;float fog=clamp((length(vWorld.xz)-260.0)/900.0,0.0,0.42);vec3 col=uColor*shade;col=mix(col,vec3(0.62,0.72,0.73),fog);gl_FragColor=vec4(col,1.0);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const loc={pos:gl.getAttribLocation(program,"aPosition"),normal:gl.getAttribLocation(program,"aNormal"),mvp:gl.getUniformLocation(program,"uMVP"),model:gl.getUniformLocation(program,"uModel"),color:gl.getUniformLocation(program,"uColor"),light:gl.getUniformLocation(program,"uLight")};
gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(.55,.70,.78,1);gl.uniform3f(loc.light,-.4,1,.35);
function mesh(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {buffer:b,count:data.length/6};}
function face(out,n,a,b,c,d){for(const p of [a,b,c,a,c,d])out.push(...p,...n);}
function cube(){let o=[];face(o,[0,0,1],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]);face(o,[0,0,-1],[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]);face(o,[1,0,0],[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]);face(o,[-1,0,0],[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]);face(o,[0,1,0],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]);face(o,[0,-1,0],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]);return mesh(o);}
function cylinder(segments=16){let o=[];for(let i=0;i<segments;i++){let a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2,p=[Math.cos(a),Math.sin(a)],q=[Math.cos(b),Math.sin(b)];let v0=[p[0],p[1],-.5],v1=[q[0],q[1],-.5],v2=[q[0],q[1],.5],v3=[p[0],p[1],.5];let n=[(p[0]+q[0])/2,(p[1]+q[1])/2,0];face(o,n,v0,v1,v2,v3);o.push(0,0,-.5,0,0,-1,p[0],p[1],-.5,0,0,-1,q[0],q[1],-.5,0,0,-1);o.push(0,0,.5,0,0,1,q[0],q[1],.5,0,0,1,p[0],p[1],.5,0,0,1);}return mesh(o);}
const box=cube(),wheelMesh=cylinder(20),rimMesh=cylinder(20);
const vehicles={
 coupe:{name:"R-90 COUPE",mass:1,accel:21,max:48,steer:1.55,width:1.85,height:.62,length:4,color:[.12,.42,.78]},
 rally:{name:"RALLY X",mass:.88,accel:25,max:53,steer:1.82,width:1.92,height:.68,length:4.15,color:[.86,.34,.12]},
 pickup:{name:"TRAIL PICKUP",mass:1.22,accel:17,max:40,steer:1.35,width:2.02,height:.76,length:4.8,color:[.20,.58,.38]},
 van:{name:"CARGO VAN",mass:1.3,accel:15,max:36,steer:1.25,width:2.0,height:.88,length:4.7,color:[.72,.72,.68]}
};
let vehicle=vehicles.coupe,weather="clear",mapType="industrial";
function identity(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}
function mul(a,b){let o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function model(x,y,z,sx,sy,sz,yaw=0){let c=Math.cos(yaw),s=Math.sin(yaw);return [c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1];}
function perspective(fovy,aspect,near,far){let f=1/Math.tan(fovy/2),nf=1/(near-far);return [f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0];}
function lookAt(eye,center,up){let z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];}
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>scale(a,1/(Math.hypot(...a)||1));
function customMesh(vertices,faces,flip=false){const out=[];for(const f of faces){const ids=flip?[f[0],f[2],f[1]]:f,a=vertices[ids[0]],b=vertices[ids[1]],c=vertices[ids[2]],n=norm(cross(sub(b,a),sub(c,a)));for(const i of ids)out.push(...vertices[i],...n);}return mesh(out);}
const carShell=customMesh([[-.5,-.34,-.5],[.5,-.34,-.5],[.5,-.34,.5],[-.5,-.34,.5],[-.46,.08,-.5],[.46,.08,-.5],[.49,.12,.34],[-.49,.12,.34],[-.39,.24,-.20],[.39,.24,-.20],[.39,.24,.22],[-.39,.24,.22]],[[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7],[4,5,9],[4,9,8],[5,6,10],[5,10,9],[6,7,11],[6,11,10],[7,4,8],[7,8,11],[8,9,10],[8,10,11],[0,3,2],[0,2,1]],true);
const cabinMesh=customMesh([[-.36,0,-.20],[.36,0,-.20],[.34,0,.24],[-.34,0,.24],[-.27,.34,-.12],[.27,.34,-.12],[.27,.34,.15],[-.27,.34,.15]],[[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7],[4,5,6],[4,6,7]],true);
function sphereMesh(rows=8,cols=12){const v=[],f=[];for(let y=0;y<=rows;y++){const p=y/rows*Math.PI;for(let x=0;x<=cols;x++){const t=x/cols*Math.PI*2;v.push([-.5*Math.sin(p)*Math.cos(t),.5*Math.cos(p),.5*Math.sin(p)*Math.sin(t)]);}}for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=y*(cols+1)+x,b=a+cols+1;f.push([a,b,a+1],[a+1,b,b+1]);}return customMesh(v,f);}
const canopyMesh=sphereMesh(7,10);
// Connect the authored body and cabin geometry to the renderer.
const bodyMesh=carShell,glassMesh=cabinMesh;

function rotateX(a){let c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];}
function rotateZ(a){let c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];}
function draw(m,modelM,color,viewProj){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.enableVertexAttribArray(loc.pos);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(loc.model,false,new Float32Array(modelM));gl.uniformMatrix4fv(loc.mvp,false,new Float32Array(mul(viewProj,modelM)));gl.uniform3fv(loc.color,color);gl.drawArrays(gl.TRIANGLES,0,m.count);}
const car={x:0,z:0,yaw:0,vx:0,vz:0,vy:0,spin:0,damage:0,heave:0,pitch:0,roll:0,suspension:Array.from({length:4},()=>({y:0,v:0}))};
let paused=false,cameraMode=0,impactCooldown=0,toastTimer=0;
const weatherSelect=document.getElementById("weather-select"),mapSelect=document.getElementById("map-select");
const garage=document.getElementById("garage-screen"),garageDescriptions={coupe:"A balanced rear-drive coupe for everyday testing.",rally:"Lightweight rally setup with sharper steering and stronger acceleration.",pickup:"A heavy utility truck with a long wheelbase and slower response.",van:"A tall commercial van built for steady, predictable driving."};
function chooseVehicle(id){vehicle=vehicles[id]||vehicles.coupe;document.querySelectorAll(".vehicle-card").forEach(card=>card.classList.toggle("selected",card.dataset.vehicle===id));document.getElementById("garage-description").textContent=garageDescriptions[id];}
document.getElementById("garage-open").addEventListener("click",()=>{setPaused(true);garage.hidden=false;});
document.getElementById("garage-close").addEventListener("click",()=>{garage.hidden=true;setPaused(false);});
document.getElementById("garage-drive").addEventListener("click",()=>{garage.hidden=true;reset();setPaused(false);showToast(vehicle.name+" READY");});
document.querySelectorAll(".vehicle-card").forEach(card=>card.addEventListener("click",()=>chooseVehicle(card.dataset.vehicle)));
mapSelect.addEventListener("change",()=>{mapType=mapSelect.value;reset();showToast(mapType.toUpperCase()+" MAP LOADED");});
// Vehicle changes are committed from the garage selection panel.
weatherSelect.addEventListener("change",()=>{weather=weatherSelect.value;showToast(weather.toUpperCase()+" WEATHER");});
function showToast(text){toastEl.textContent=text;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),1500);}
const obstacles=[{x:4,z:-17,s:[1.5,1.3,1.5]},{x:-4.5,z:-25,s:[2,.9,1]},{x:7,z:-36,s:[2,1.4,2]},{x:-8,z:-48,s:[3,.7,1.5]}];
const keys={gas:false,brake:false,left:false,right:false,handbrake:false};let last=0,cam=[0,5,9];
function reset(){Object.assign(car,{x:0,z:0,yaw:0,vx:0,vz:0,vy:0,spin:0,damage:0,heave:0,pitch:0,roll:0});car.suspension.forEach(w=>{w.y=0;w.v=0;});impactCooldown=0;showToast("VEHICLE RESET");}
document.getElementById("reset").addEventListener("click",reset);
document.getElementById("camera").addEventListener("click",()=>{cameraMode=(cameraMode+1)%3;showToast(["CHASE CAMERA","HOOD CAMERA","FAR CAMERA"][cameraMode]);});
function setPaused(value){paused=value;pauseScreen.hidden=!paused;document.getElementById("pause").textContent=paused?"▶":"Ⅱ";Object.keys(keys).forEach(k=>keys[k]=false);}
document.getElementById("pause").addEventListener("click",()=>setPaused(!paused));document.getElementById("resume").addEventListener("click",()=>setPaused(false));document.getElementById("restart").addEventListener("click",()=>{reset();setPaused(false);});
window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["w","arrowup"].includes(k))keys.gas=true;if(["s","arrowdown"].includes(k))keys.brake=true;if(["a","arrowleft"].includes(k))keys.left=true;if(["d","arrowright"].includes(k))keys.right=true;if(k==="r")reset();if(k===" "){keys.handbrake=true;e.preventDefault();}if(k==="escape")setPaused(!paused);});
window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(["w","arrowup"].includes(k))keys.gas=false;if(["s","arrowdown"].includes(k))keys.brake=false;if(["a","arrowleft"].includes(k))keys.left=false;if(["d","arrowright"].includes(k))keys.right=false;if(k===" ")keys.handbrake=false;});
document.querySelectorAll("[data-control]").forEach(b=>{const k=b.dataset.control;const down=e=>{e.preventDefault();if(b.setPointerCapture)b.setPointerCapture(e.pointerId);keys[k]=true;b.classList.add("active");};const up=e=>{e.preventDefault();keys[k]=false;b.classList.remove("active");};b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);});
window.addEventListener("blur",()=>Object.keys(keys).forEach(k=>keys[k]=false));document.addEventListener("visibilitychange",()=>{if(document.hidden)Object.keys(keys).forEach(k=>keys[k]=false);});
function update(dt){
 if(paused)return;
 impactCooldown=Math.max(0,impactCooldown-dt);
 let forward=[-Math.sin(car.yaw),-Math.cos(car.yaw)],right=[Math.cos(car.yaw),-Math.sin(car.yaw)];
 let speed=car.vx*forward[0]+car.vz*forward[1];
 if(keys.gas)speed+=vehicle.accel/vehicle.mass*dt;
 if(keys.brake)speed-=34*dt;
 speed*=Math.pow(keys.brake?0.976:(keys.handbrake?0.986:(weather==="rain"?0.991:0.994)),dt*60);
 speed=Math.max(-12,Math.min(vehicle.max,speed));
 let steer=(keys.left?1:0)-(keys.right?1:0);car.steer=steer;
 let authority=Math.min(1,Math.abs(speed)/2.2);
 car.yaw+=steer*(keys.handbrake?2.0:vehicle.steer)*dt*authority*Math.sign(speed||1);
 let side=car.vx*right[0]+car.vz*right[1];
 side*=Math.pow(keys.handbrake?0.94:(weather==="rain"?0.86:0.78),dt*60);
 car.vx=forward[0]*speed+right[0]*side;car.vz=forward[1]*speed+right[1]*side;
 car.x+=car.vx*dt;car.z+=car.vz*dt;
 if(mapType!=="airfield"&&mapType!=="openworld")for(const o of obstacles){
  let dx=car.x-o.x,dz=car.z-o.z;
  if(Math.abs(dx)<o.s[0]/2+1.05&&Math.abs(dz)<o.s[2]/2+2.0){
   let impact=Math.hypot(car.vx,car.vz);
   if(impact>3&&impactCooldown<=0){
    car.damage=Math.min(100,car.damage+Math.min(35,impact*.72));
    car.vx*=-.34;car.vz*=-.34;car.x+=Math.sign(dx||1)*.85;car.z+=Math.sign(dz||1)*.85;
    impactCooldown=.65;showToast("IMPACT DETECTED · BODY DAMAGE");
   }
  }
 }
 if(mapType==="openworld"&&impactCooldown<=0){const gx=Math.floor(car.x/48),gz=Math.floor(car.z/48);for(let ix=-1;ix<=1;ix++)for(let iz=-1;iz<=1;iz++)for(let j=0;j<2;j++){const bx=(gx+ix)*48,bz=(gz+iz)*48,side=j===0?-1:1,px=bx+side*13,pz=bz+((ix+iz+j+20)%2)*7,w=8+((ix+j+6)%3)*2,d=10+((iz+j+6)%3)*2;if(Math.abs(car.x-px)<w*.5+vehicle.width*.35&&Math.abs(car.z-pz)<d*.5+vehicle.length*.30){const hit=Math.hypot(car.vx,car.vz);if(hit>2){car.x-=car.vx*dt*1.6;car.z-=car.vz*dt*1.6;car.vx*=-.24;car.vz*=-.24;car.damage=Math.min(100,car.damage+Math.min(16,hit*.28));impactCooldown=.55;showToast("BUILDING IMPACT · BODY DAMAGE");}}}}
 if(mapType==="openworld"){const edge=5580;if(Math.abs(car.x)>edge){car.x=Math.sign(car.x)*edge;car.vx*=-.35;}if(Math.abs(car.z)>edge){car.z=Math.sign(car.z)*edge;car.vz*=-.35;}}else if(Math.abs(car.x)>32){car.x=Math.sign(car.x)*32;car.vx*=-.4;}
 const offsets=[[-1,-1],[1,-1],[-1,1],[1,1]];let avg=0,front=0,left=0;
 for(let i=0;i<4;i++){const sx=offsets[i][0],sz=offsets[i][1],wx=car.x+Math.cos(car.yaw)*sx*vehicle.width*.34-Math.sin(car.yaw)*sz*vehicle.length*.30,wz=car.z-Math.sin(car.yaw)*sx*vehicle.width*.34-Math.cos(car.yaw)*sz*vehicle.length*.30;let bump=mapType==='rally'?Math.max(0,Math.sin(wx*.72+wz*.31)*.075+Math.sin(wx*.24-wz*.63)*.045):mapType==='openworld'?Math.max(0,Math.sin(wx*.18)*Math.sin(wz*.16))*.025:0;const u=car.suspension[i];u.v+=((bump-u.y)*48-u.v*10)*dt;u.y+=u.v*dt;avg+=u.y*.25;if(sz<0)front+=u.y*.5;if(sx<0)left+=u.y*.5;}
 car.heave+=(avg-car.heave)*Math.min(1,dt*7);car.pitch+=(front-(car.suspension[2].y+car.suspension[3].y)*.5-car.pitch)*Math.min(1,dt*5);car.roll+=(left-(car.suspension[1].y+car.suspension[3].y)*.5-car.roll)*Math.min(1,dt*5);
 car.spin+=speed*dt/0.39;
 const kmh=Math.round(Math.abs(speed)*3.6),gear=speed>1?(kmh<28?1:kmh<58?2:kmh<105?3:kmh<155?4:5):(speed< -1?"R":"N");
 speedEl.textContent=String(kmh).padStart(3,"0");damageEl.textContent=Math.round(100-car.damage)+"%";
 speedBar.style.width=Math.min(100,kmh/180*100)+"%";conditionBar.style.width=(100-car.damage)+"%";
 conditionBar.style.background=car.damage>65?"#e36b5f":car.damage>30?"#f1bd62":"#83d6a0";
 gearEl.textContent=gear;rpmEl.textContent=String(Math.round(850+Math.min(6200,Math.abs(speed)*125+(keys.gas?800:0))));
}
function render(){const w=canvas.clientWidth,h=canvas.clientHeight;const dpr=Math.min(window.devicePixelRatio||1,window.innerWidth<700?1.25:1.65);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);gl.viewport(0,0,canvas.width,canvas.height);}gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const sky={clear:[.55,.70,.78],cloudy:[.39,.47,.52],rain:[.22,.30,.35],fog:[.62,.67,.67],night:[.025,.045,.085]}[weather];gl.clearColor(...sky,1);
 const mobileView=window.innerWidth<700;const f=[-Math.sin(car.yaw),0,-Math.cos(car.yaw)],target=[car.x+f[0]*(mobileView?3.2:1.4),0.55,car.z+f[2]*(mobileView?3.2:1.4)];let eye=cameraMode===1?[car.x+f[0]*.15,1.65,car.z+f[2]*.15]:cameraMode===2?[car.x-f[0]*(mobileView?23:18),mobileView?10:8.0,car.z-f[2]*(mobileView?23:18)]:[car.x-f[0]*(mobileView?15:10),mobileView?7.2:5.1,car.z-f[2]*(mobileView?15:10)];if(cameraMode===1)target[1]=1.45;cam=add(scale(cam,.84),scale(eye,.16));const vp=mul(perspective(1.02,canvas.width/canvas.height,.1,1800),lookAt(cam,target,[0,1,0]));
 const mapSettings={industrial:{width:10,ground:[.22,.31,.23],road:[.19,.21,.21]},rally:{width:14,ground:[.25,.29,.19],road:[.43,.34,.22]},airfield:{width:20,ground:[.35,.37,.36],road:[.28,.30,.31]},openworld:{width:13,ground:[.25,.34,.25],road:[.22,.24,.25]}}[mapType];
 if(mapType==="openworld"){draw(box,model(0,-.62,0,11160,1,11160),[.25,.34,.25],vp);const road=[.22,.24,.25],gx=Math.floor(car.x/48),gz=Math.floor(car.z/48);for(let n=-3;n<=3;n++){draw(box,model((gx+n)*48,-.075,car.z,13,.08,620),road,vp);draw(box,model(car.x,-.074,(gz+n)*48,620,.08,13),road,vp);for(let k=-5;k<=5;k++){draw(box,model((gx+n)*48,-.026,car.z+k*48, .20,.025,5),[.83,.80,.66],vp);draw(box,model(car.x+k*48,-.026,(gz+n)*48,5,.025,.20),[.83,.80,.66],vp);}}for(let ix=-1;ix<=1;ix++)for(let iz=-1;iz<=1;iz++){const bx=(gx+ix)*48,bz=(gz+iz)*48;for(let j=0;j<2;j++){const side=j===0?-1:1,px=bx+side*13,pz=bz+((ix+iz+j+20)%2)*7,h=5+(Math.abs(ix*7+iz*11+j*5)%5)*2.1,w=8+((ix+j+6)%3)*2,d=10+((iz+j+6)%3)*2;draw(box,model(px,h/2,pz,w,h,d),j===0?[.39,.43,.45]:[.47,.45,.39],vp);draw(box,model(px,h+.08,pz,w*.94,.16,d*.94),[.18,.22,.24],vp);for(let wx of [-.25,.25])for(let wy of [.22,.48])draw(box,model(px+wx*w,h*wy,pz-d*.505,w*.20,h*.14,.10,0),[.10,.19,.25],vp);}}draw(box,model(car.x+28,-.02,car.z-30,30,.08,34),[.18,.38,.20],vp);for(let a=0;a<8;a++){let ang=a/8*Math.PI*2,tx=car.x+28+Math.cos(ang)*11,tz=car.z-30+Math.sin(ang)*13;draw(wheelMesh,model(tx,1.1,tz,.34,2.2,.34),[.27,.19,.12],vp);draw(canopyMesh,model(tx,2.9,tz,3.0,3.8,3.0),[.13,.32,.17],vp);}for(let a=0;a<12;a++){let ang=a/12*Math.PI*2;draw(box,model(car.x+Math.cos(ang)*16,.3,car.z-42+Math.sin(ang)*16,.55,.6,.55),[.86,.42,.13],vp);}}else{draw(box,model(0,-.6,-55,120,1,180),mapSettings.ground,vp);}
 // road lane, long perspective strips
 if(mapType!=="openworld")draw(box,model(0,-.085,-45,mapSettings.width,.06,110),weather==="rain"?[.12,.15,.17]:mapSettings.road,vp);
 if(mapType==="airfield"){for(let z=-100;z<20;z+=18)draw(box,model(0,-.045,z,.22,.025,8),[.88,.88,.78],vp);}else if(mapType==="rally"){for(let z=-100;z<20;z+=12){draw(box,model(-5,-.045,z,.13,.025,2.4),[.83,.72,.48],vp);draw(box,model(5,-.045,z,.13,.025,2.4),[.83,.72,.48],vp);}}else{for(let z=-100;z<20;z+=8){draw(box,model(-3.2,-.045,z,.10,.025,3.8),[.88,.82,.62],vp);draw(box,model(3.2,-.045,z,.10,.025,3.8),[.88,.82,.62],vp);}}
 if(mapType==="industrial")for(let x=-28;x<=28;x+=4)draw(box,model(x,-.08,-45,.035,.02,110),[.35,.39,.31],vp);
 if(mapType!=="airfield"&&mapType!=="openworld")for(const o of obstacles)draw(box,model(o.x,o.s[1]/2,o.z,...o.s),[.72,.24,.12],vp);
 if(mapType==="airfield"){for(let x of [-10,10])draw(box,model(x,1,-42,.25,2,1.2),[.75,.78,.79],vp);} 
 if(mapType==="rally"){for(let z=-18;z>-95;z-=15)for(let side of [-1,1])draw(box,model(side*8,.42,z,.45,.84,.45),[.82,.25,.12],vp);}
 // Procedural rain streaks and fog layers; no downloaded textures or assets.
 if(weather==="rain"){for(let i=0;i<34;i++){let x=car.x+Math.sin(i*17.13+car.z*.03)*17,z=car.z-5-(i*7%58);draw(box,model(x,5+(i%5),z,.018,.55,.018),[.48,.61,.68],vp);}}
 if(weather==="fog"){for(let i=0;i<3;i++)draw(box,model(car.x,1+i*1.1,car.z-24-i*15,38,5,1),[.56,.63,.63],vp);}
 // distant simple trees / scenery
 if(mapType!=="openworld")for(let z=-20;z>-110;z-=18)for(let side of [-1,1]){let x=side*(13+(Math.abs(z)%4));draw(box,model(x,1.2,z,.7,2.4,.7),[.30,.22,.14],vp);draw(box,model(x,3.2,z,2.8,3.4,2.8),[.16,.35,.20],vp);}
 let damageScale=car.damage/100;let body=mul(model(car.x,vehicle.height+.10+car.heave*.32,car.z,vehicle.width*(1-damageScale*.12),vehicle.height*(1-damageScale*.08),vehicle.length*(1-damageScale*.1),car.yaw),mul(rotateZ(car.roll*.20),rotateX(car.pitch*.18)));draw(vehicle===vehicles.van?box:bodyMesh,body,vehicle.color.map((v,i)=>Math.max(0,Math.min(1,v+(i===0?damageScale*.25:-damageScale*.12)))),vp);
 if(vehicle===vehicles.van){draw(box,mul(body,model(0,.22,.02,.94,.72,.72)),[.66,.72,.73],vp);draw(box,mul(body,model(0,.28,-.43,.78,.42,.12)),[.055,.12,.16],vp);draw(box,mul(body,model(-.475,.19,.02,.035,.43,.58)),[.055,.12,.15],vp);draw(box,mul(body,model(.475,.19,.02,.035,.43,.58)),[.055,.12,.15],vp);}else if(vehicle===vehicles.pickup){draw(box,mul(body,model(0,-.08,.32,.78,.055,.34)),[.10,.13,.14],vp);draw(box,mul(body,model(-.40,.035,.32,.07,.22,.38)),[.13,.16,.17],vp);draw(box,mul(body,model(.40,.035,.32,.07,.22,.38)),[.13,.16,.17],vp);draw(box,mul(body,model(0,.035,.49,.78,.22,.055)),[.13,.16,.17],vp);draw(box,mul(body,model(0,-.02,.31,.48,.025,.26)),[.22,.25,.25],vp);}else{draw(glassMesh,mul(body,model(0,.56,-.02,.82,.72,.56)),[.055,.12,.16],vp);}
 if(vehicle===vehicles.rally)draw(box,mul(body,model(0,.50,.42,.98,.08,.12)),[.10,.11,.12],vp);draw(box,mul(body,model(0,.40,.48,.84,.10,.08)),[.18,.20,.21],vp);for(const side of [-1,1]){draw(box,mul(body,model(side*.47,-.02,-.30,.12,.34,.32)),vehicle.color,vp);draw(box,mul(body,model(side*.47,-.02,.30,.12,.34,.32)),vehicle.color,vp);draw(box,mul(body,model(side*.47,.10,0,.12,.08,.50)),vehicle.color,vp);}
 // Original front fascia, bumpers, lamps and rear light bar add readable vehicle detail.
 draw(box,mul(body,model(0,-.02,-.50,.96,.18,.10)),[.12,.14,.15],vp);
 draw(box,mul(body,model(0,-.02,.50,.96,.18,.10)),[.12,.14,.15],vp);
 draw(box,mul(body,model(0,.05,-.505,.72,.16,.035)),[.035,.045,.05],vp);
 for(const side of [-1,1]){draw(box,mul(body,model(side*.34,.02,-.505,.30,.12,.035)),[.88,.91,.78],vp);draw(box,mul(body,model(side*.34,.00,.505,.30,.12,.035)),[.78,.08,.045],vp);draw(box,mul(body,model(side*.49,.16,-.28,.018,.012,.48)),[.8,.88,.92],vp);draw(box,mul(body,model(side*.515,.02,0,.035,.09,.72)),[.075,.09,.10],vp);draw(box,mul(body,model(side*.54,.34,-.12,.10,.08,.12)),[.12,.15,.17],vp);draw(box,mul(body,model(side*.54,.40,-.12,.08,.05,.10)),[.055,.10,.13],vp);}
 // Hood creases and dark lower bumpers add readable vehicle proportions.
 draw(box,mul(body,model(0,.10,-.30,.58,.025,.23)),vehicle.color.map(v=>Math.min(1,v*1.16+.035)),vp);
 draw(box,mul(body,model(0,-.22,-.49,.66,.075,.045)),[.045,.055,.062],vp);
 draw(box,mul(body,model(0,-.22,.49,.68,.075,.045)),[.045,.055,.062],vp);
 // Vehicle-specific bodywork: distinct cabins, glazing, utility bed and rally aero.
 if(vehicle===vehicles.coupe){draw(box,mul(body,model(0,.27,-.06,.70,.055,.38)),vehicle.color.map(v=>Math.min(1,v*1.12+.05)),vp);draw(box,mul(body,model(0,.35,-.10,.66,.035,.28)),[.045,.075,.09],vp);}
 if(vehicle===vehicles.rally){draw(box,mul(body,model(0,.49,-.02,.16,.12,.20)),[.12,.14,.15],vp);draw(box,mul(body,model(0,.55,-.02,.12,.025,.14)),[.22,.24,.25],vp);for(const side of [-1,1]){draw(box,mul(body,model(side*.49,-.08,-.31,.10,.20,.25)),[.12,.13,.14],vp);draw(box,mul(body,model(side*.49,-.08,.31,.10,.20,.25)),[.12,.13,.14],vp);}}
 if(vehicle===vehicles.pickup){draw(glassMesh,mul(body,model(0,.43,-.17,.82,.62,.40)),[.055,.12,.16],vp);draw(box,mul(body,model(0,.12,-.49,.86,.08,.08)),[.12,.14,.15],vp);}
 if(vehicle===vehicles.van){for(const side of [-1,1]){draw(box,mul(body,model(side*.476,.22,-.02,.025,.27,.25)),[.055,.12,.15],vp);draw(box,mul(body,model(side*.476,.22,.29,.025,.27,.20)),[.055,.12,.15],vp);draw(box,mul(body,model(side*.48,-.10,.02,.025,.018,.48)),[.28,.31,.32],vp);}draw(box,mul(body,model(0,-.05,-.50,.72,.24,.025)),[.055,.12,.15],vp);}
 // Door handles, grille slats and exhaust outlets are separate meshes.
 for(const side of [-1,1]){draw(box,mul(body,model(side*.505,.02,.02,.018,.035,.11)),[.22,.25,.27],vp);}
 for(let grille=0;grille<3;grille++)draw(box,mul(body,model(0,-.02,-.512+grille*.012,.30,.018,.008)),[.30,.34,.36],vp);
 for(const side of [-1,1])draw(box,mul(body,model(side*.28,-.20,.505,.075,.045,.025)),[.42,.45,.47],vp);
 for(let i=0;i<4;i++){const sx=i%2===0?-1:1,front=i<2,z=front?-vehicle.length*.32:vehicle.length*.32,steerAngle=front?(car.steer||0)*.32:0,susp=car.suspension[i].y;let wm=mul(model(car.x,0,car.z,1,1,1,car.yaw),mul(model(sx*vehicle.width*.39,.38+susp,z,1,1,1,steerAngle),mul(rotateX(car.spin),model(0,0,0,.39,.39,.24,Math.PI/2))));draw(wheelMesh,wm,[.025,.03,.035],vp);let hub=mul(wm,model(0,0,0,.48,.48,1.08,0));draw(rimMesh,hub,[.42,.47,.50],vp);draw(rimMesh,mul(hub,model(0,0,.54,.42,.42,.18,0)),[.12,.15,.17],vp);for(let spoke=0;spoke<5;spoke++){const a=spoke*Math.PI*2/5;draw(box,mul(hub,mul(rotateZ(a),model(0,0,.62,.055,.34,.045))),[.68,.72,.74],vp);}}
}
function frame(t){let dt=Math.min(.033,(t-last)/1000||.016);last=t;update(dt);render();requestAnimationFrame(frame);}
window.addEventListener("resize",()=>{});
requestAnimationFrame(frame);
})();