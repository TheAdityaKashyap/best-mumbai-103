import * as THREE from 'three';
import { Engine } from './core/Engine.js';
import { AudioSystem } from './core/Audio.js';
import { Route103 } from './route/Route103.js';
import { World } from './world/World.js';
import { Bus } from './vehicle/Bus.js';
import { Traffic } from './traffic/Traffic.js';
import { Pedestrians } from './traffic/Pedestrians.js';
import { UI } from './ui/UI.js';

const engine=new Engine(document.body);
const route=new Route103();
const world=new World(engine.scene,route,'Medium');
const bus=new Bus(engine.scene);
const traffic=new Traffic(engine.scene,route,'Medium');
const pedestrians=new Pedestrians(engine.scene,route,'Medium');
const ui=new UI();
const audio=new AudioSystem(true);

bus.group.position.copy(route.stops[0].position);
bus.group.position.y=.18;
bus.group.rotation.y=Math.atan2(route.tangentAt(0).x,route.tangentAt(0).z)+Math.PI;

let started=false,paused=false,freeOrbit=0;
let cameraMode=0;
let currentStop=0;
let waiting=route.stops.map((_,i)=>i===0?18:5+(i*7)%14);
let boardingTimer=0;
let startTime=0;
let weather='Clear';
let rainParticles=null;
let wiperAngle=0;
let headlightSpot=null;

const keys={};
addEventListener('keydown',(event)=>{
  const key=event.key.toLowerCase();
  keys[key]=true;
  if(!started||paused)return;
  if(key==='r')bus.setGear('R');
  if(key==='n')bus.setGear('N');
  if(key==='g')bus.setGear('D');
  if(key==='o'){bus.doorsOpen=true;audio.chime()}
  if(key==='p')bus.doorsOpen=false;
  if(key===' '){bus.parkingBrake=!bus.parkingBrake;keys[' ']=false}
  if(key==='q'){bus.leftIndicator=!bus.leftIndicator;bus.rightIndicator=false;bus.hazards=false}
  if(key==='e'){bus.rightIndicator=!bus.rightIndicator;bus.leftIndicator=false;bus.hazards=false}
  if(key==='z'){bus.hazards=!bus.hazards}
  if(key==='l'){bus.headlights=!bus.headlights}
  if(key==='v'){bus.wipers=!bus.wipers}
  if(key==='h')audio.horn();
  if(key==='c'){cameraMode=(cameraMode+1)%8;ui.message(['Cockpit','Passenger Cabin','Front Chase','Rear Chase','Left Camera','Right Camera','Cinematic Orbit','Free Camera'][cameraMode],1)}
  if(key==='m'){ui.message('Route 103 minimap active',1)}
  if(key==='escape'){paused=!paused;if(paused){ui.showPause();engine.running=false}else{ui.pause.style.display='none';engine.running=true}}
});
addEventListener('keyup',(event)=>keys[event.key.toLowerCase()]=false);

document.querySelectorAll('[data-key]').forEach(button=>{
  button.addEventListener('pointerdown',()=>keys[button.dataset.key]=true);
  button.addEventListener('pointerup',()=>keys[button.dataset.key]=false);
});

ui.bind(()=>{
  started=true;startTime=performance.now();engine.running=true;engine.start();audio.init();
  ui.message('Start Duty — release parking brake and open doors',4);
  bus.setGear('D');
},()=>{
  paused=false;engine.running=true;
});

document.querySelector('#quality').onchange=(event)=>{
  const value=event.target.value;
  engine.setQuality(value);world.setQuality(value);
  traffic.vehicles.forEach((vehicle)=>vehicle.visible=!['Low'].includes(value)||traffic.vehicles.indexOf(vehicle)%2===0);
};
document.querySelector('#audioSetting').onchange=(event)=>audio.setEnabled(event.target.value==='On');
document.querySelector('#timeSetting').onchange=(event)=>world.setTimeOfDay(event.target.value);
document.querySelector('#weatherSetting').onchange=(event)=>setWeather(event.target.value);

function setWeather(value) {
  weather=value;world.setWeather(value);
  if(rainParticles)rainParticles.visible=['Light Rain','Heavy Rain'].includes(value);
  document.querySelector('#hud').style.filter=value==='Fog'?'blur(.2px)':'none';
}

function createRain() {
  const count=1600,positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){positions[i*3]=(Math.random()-0.5)*120;positions[i*3+1]=Math.random()*38;positions[i*3+2]=(Math.random()-0.5)*120}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xbfd9e6,size:.055,transparent:true,opacity:.55}));
  rainParticles=points;engine.scene.add(points);
}
createRain();rainParticles.visible=false;

function createSignals() {
  for(const i of [3,6,9]){
    const p=route.stops[i].position.clone();
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,5,8),new THREE.MeshStandardMaterial({color:0x30383a,metalness:.65}));
    pole.position.copy(p).setY(2.5);pole.position.x+=8;engine.scene.add(pole);
    for(let n=0;n<3;n++){
      const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:n===0?0xff4b36:n===1?0xffcb38:0x42c56a,emissive:n===0?0x991400:n===1?0x7a4300:0x007a28,emissiveIntensity:n===0?1.8:.14}));
      lamp.position.set(pole.position.x,pole.position.y+1-n*.55,pole.position.z);engine.scene.add(lamp);
    }
  }
}
createSignals();

function setCamera(dt) {
  const busPos=bus.group.position.clone();
  const forward=new THREE.Vector3(-Math.sin(bus.group.rotation.y),0,-Math.cos(bus.group.rotation.y)).normalize();
  const right=new THREE.Vector3(-forward.z,0,forward.x).normalize();
  let target,position;
  if(cameraMode===0){
    position=busPos.clone().add(right.clone().multiplyScalar(.48)).add(new THREE.Vector3(0,2.5,0)).add(forward.clone().multiplyScalar(4.9));
    target=position.clone().add(forward.clone().multiplyScalar(20)).add(new THREE.Vector3(0,-1.4,0));
  }else if(cameraMode===1){
    position=busPos.clone().add(new THREE.Vector3(0,2.7,0)).add(forward.clone().multiplyScalar(-4.5));
    target=position.clone().add(forward.clone().multiplyScalar(18)).add(new THREE.Vector3(0,-.6,0));
  }else if(cameraMode===2){
    position=busPos.clone().add(forward.clone().multiplyScalar(14)).add(new THREE.Vector3(0,4.2,0));
    target=busPos.clone().add(new THREE.Vector3(0,1.2,0));
  }else if(cameraMode===3){
    position=busPos.clone().add(forward.clone().multiplyScalar(-16)).add(new THREE.Vector3(0,5.5,0));
    target=busPos.clone().add(new THREE.Vector3(0,1.5,0));
  }else if(cameraMode===4){
    position=busPos.clone().add(right.clone().multiplyScalar(-9)).add(new THREE.Vector3(0,3,0));
    target=busPos.clone();
  }else if(cameraMode===5){
    position=busPos.clone().add(right.clone().multiplyScalar(9)).add(new THREE.Vector3(0,3,0));
    target=busPos.clone();
  }else if(cameraMode===6){
    freeOrbit+=dt*.12;
    position=busPos.clone().add(new THREE.Vector3(Math.cos(freeOrbit)*12,6,Math.sin(freeOrbit)*12));
    target=busPos.clone();
  }else{
    position=busPos.clone().add(forward.clone().multiplyScalar(-6)).add(new THREE.Vector3(0,4,0));
    freeOrbit+=dt*(keys.arrowleft?-1:keys.arrowright?1:0);
    position.applyAxisAngle(new THREE.Vector3(0,1,0),freeOrbit*.2);
    target=busPos.clone();
  }
  engine.camera.position.lerp(position,1-Math.pow(.001,dt));
  engine.camera.lookAt(target);
}

function addPassengerAtStop(stopIndex) {
  if(bus.passengers>=bus.capacity)return false;
  if(waiting[stopIndex]<=0)return false;
  waiting[stopIndex]--;bus.passengers++;bus.fare+=10;
  return true;
}

function alightPassengers(stopIndex) {
  if(bus.passengers<=0)return;
  const count=Math.max(1,Math.min(bus.passengers,2+(stopIndex%3)));
  bus.passengers-=count;
}

function updateDuty(dt) {
  const progress=route.nearestProgress(bus.group.position);
  if(currentStop<route.stops.length){
    const stopProgress=route.stopProgress(currentStop);
    if(progress>stopProgress+.014){
      ui.message(`Missed stop: ${route.stops[currentStop].name}`,3);
      currentStop++;
    }else if(progress>=stopProgress-.012&&progress<=stopProgress+.014&&Math.abs(bus.speed)<.45){
      if(bus.doorsOpen){
        boardingTimer-=dt;
        if(boardingTimer<=0){
          if(waiting[currentStop]>0||bus.passengers>0){
            if(waiting[currentStop]>0)addPassengerAtStop(currentStop);
            else alightPassengers(currentStop);
            boardingTimer=.48;
            audio.chime();
          }else{
            currentStop++;
            if(currentStop===1)ui.message('Departed R.C. Church — next: Colaba Causeway',3);
            else ui.message(`Stop ${currentStop+1}: ${route.stops[currentStop]?.name||'Kamla Nehru Park'}`,3);
          }
        }
      }
    }
  }
  if(progress>.995&&bus.passengers>=0){
    engine.running=false;
    bus.stopsServed=route.stops.length;
    const elapsed=(performance.now()-startTime)/60000;
    ui.showReport({
      distance:(bus.distanceTravelled/1000).toFixed(1),
      time:elapsed.toFixed(1),
      passengers:Math.round(bus.fare/10),
      fare:`₹${bus.fare}`,
      stops:route.stops.length,
      rating:Math.round(THREE.MathUtils.clamp(100-bus.distanceTravelled/100-elapsed,55,100)),
      battery:bus.battery.toFixed(1)
    });
  }
}

function animate() {
  requestAnimationFrame(animate);
  if(!engine.running){engine.render();return}
  const dt=Math.min(engine.clock.getDelta(),.05);
  if(started&&!paused){
    let steer=0;
    if(keys.a||keys.arrowleft)steer+=1;
    if(keys.d||keys.arrowright)steer-=1;
    let throttle=keys.w||keys.arrowup?1:0;
    let brake=keys.s||keys.arrowdown?1:0;
    bus.setThrottle(throttle);
    bus.setBrake(brake);
    bus.update(dt,{steer});
    traffic.update(dt,bus);
    pedestrians.update(dt);
    updateDuty(dt);
    audio.update(bus,weather);
  }
  setCamera(dt);
  if(rainParticles&&rainParticles.visible){
    rainParticles.position.copy(bus.group.position);
    rainParticles.position.y=0;
    const a=rainParticles.geometry.attributes.position.array;
    for(let i=1;i<a.length;i+=3){a[i]-=dt*(weather==='Heavy Rain'?28:16);if(a[i]<0)a[i]=38}
    rainParticles.geometry.attributes.position.needsUpdate=true;
  }
  wiperAngle+=dt*(bus.wipers?12:0);
  const progress=route.nearestProgress(bus.group.position);
  ui.update(bus,route,currentStop,progress,paused);
  ui.drawMap(bus,route);
  engine.render();
}
engine.resize();
animate();
