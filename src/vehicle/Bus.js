import * as THREE from 'three';
import { canvasTexture } from '../utils/CanvasTextures.js';

export class Bus {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'BEST AC Electric Bus';
    this.speed = 0;
    this.steer = 0;
    this.gear = 'P';
    this.parkingBrake = true;
    this.throttle = 0;
    this.brake = 0;
    this.battery = 100;
    this.doorsOpen = false;
    this.leftIndicator = false;
    this.rightIndicator = false;
    this.hazards = false;
    this.headlights = false;
    this.wipers = false;
    this.passengers = 0;
    this.capacity = 70;
    this.fare = 0;
    this.stopsServed = 0;
    this.distanceTravelled = 0;
    this.indicatorPhase = 0;
    this.buildBus();
    scene.add(this.group);
  }

  createBox(size, position, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);mesh.castShadow=true;mesh.receiveShadow=true;this.group.add(mesh);return mesh;
  }

  buildBus() {
    const red=new THREE.MeshPhysicalMaterial({color:0xb9151c,roughness:.28,metalness:.12,clearcoat:.7});
    const white=new THREE.MeshPhysicalMaterial({color:0xf1eee6,roughness:.35,metalness:.08,clearcoat:.5});
    const black=new THREE.MeshStandardMaterial({color:0x111418,roughness:.38,metalness:.55});
    const glass=new THREE.MeshPhysicalMaterial({color:0x18313d,roughness:.08,metalness:.12,transparent:true,opacity:.78,clearcoat:1});
    const rim=new THREE.MeshStandardMaterial({color:0xbac1c3,roughness:.25,metalness:.9});
    this.createBox([2.55,1.05,11.9],[0,1.02,0],red);
    const shell=(height,y,material,closedFront)=>{
      for(const x of [-1.26,1.26])this.createBox([.06,height,11.95],[x,y,0],material);
      this.createBox([2.58,height,.06],[0,y,5.95],material);
      if(closedFront)this.createBox([2.58,height,.06],[0,y,-5.95],material);
    };
    shell(.42,1.72,white,true);
    shell(.48,2.15,red,false);
    shell(.45,2.65,white,false);
    this.createBox([2.58,.2,.06],[0,2.86,-5.95],black);
    this.createBox([2.58,.18,12],[0,3.02,0],red);
    this.createBox([2.5,.25,2.2],[0,3.18,-3.2],white);
    this.createBox([2.28,.35,2.5],[0,3.15,-1.6],black);

    for(const z of [-4.2,-1.4,1.4,4.2]){
      const windowMat=glass;
      this.createBox([.035,.72,1.85],[1.29,2.28,z],windowMat);
      this.createBox([.035,.72,1.85],[-1.29,2.28,z],windowMat);
    }
    this.createBox([2.5,.95,.04],[0,2.4,-5.96],new THREE.MeshPhysicalMaterial({color:0x9fc4d2,roughness:.05,transparent:true,opacity:.18}));
    this.createBox([2.3,.58,.05],[0,1.88,5.98],glass);
    this.createBox([2.6,.28,12],[0,.65,0],black);

    const dest=canvasTexture(512,64,(ctx,w,h)=>{
      ctx.fillStyle='#111';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#f9cb34';ctx.font='bold 38px monospace';ctx.fillText('103 KAMLA NEHRU PARK',18,46);
    });
    const destMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.22),new THREE.MeshBasicMaterial({map:dest}));
    destMesh.position.set(0,2.86,-5.99);destMesh.rotation.y=Math.PI;this.group.add(destMesh);

    this.wheels=[];
    for(const z of [-3.55,3.55]){
      for(const x of [-1.32,1.32]){
        const wheel=new THREE.Group();
        const tyre=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.38,18),new THREE.MeshStandardMaterial({color:0x171717,roughness:.82}));
        tyre.rotation.z=Math.PI/2;wheel.add(tyre);
        const rimMesh=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.395,12),rim);rimMesh.rotation.z=Math.PI/2;wheel.add(rimMesh);
        wheel.position.set(x,.62,z);this.group.add(wheel);this.wheels.push(wheel);
      }
    }
    this.frontWheels=this.wheels.filter(w=>w.position.z<0);
    this.backWheels=this.wheels.filter(w=>w.position.z>0);

    this.frontDoors=[];
    for(const z of [3.15,4.05]){
      const door=this.createBox([.06,1.58,.82],[1.33,1.48,z],glass);
      door.userData.closedZ=z;this.frontDoors.push(door);
    }
    this.leftIndicatorLights=[];this.rightIndicatorLights=[];
    for(const x of [-1.31,1.31]){
      for(const z of [-5.85,5.85]){
        const mat=new THREE.MeshStandardMaterial({color:0xff9818,emissive:0xff9818,emissiveIntensity:.15});
        const lamp=new THREE.Mesh(new THREE.BoxGeometry(.12,.18,.12),mat);lamp.position.set(x,.92,z);this.group.add(lamp);
        if(x<0)this.leftIndicatorLights.push(lamp);else this.rightIndicatorLights.push(lamp);
      }
    }
    this.headlightMat=new THREE.MeshStandardMaterial({color:0xffffc7,emissive:0xffffbd,emissiveIntensity:.2});
    for(const x of [-.75,.75]){
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.06,12),this.headlightMat);lamp.rotation.x=Math.PI/2;lamp.position.set(x,1.25,-6.02);this.group.add(lamp);
    }
    this.createInterior();
  }

  createInterior() {
    const seatMat=new THREE.MeshStandardMaterial({color:0x4b4b8c,roughness:.7});
    for(let row=-3.8;row<=3.8;row+=1.25){
      for(const x of [-.78,.78]){
        const seat=new THREE.Mesh(new THREE.BoxGeometry(.62,.12,1),seatMat);seat.position.set(x,1.62,row);this.group.add(seat);
        const back=new THREE.Mesh(new THREE.BoxGeometry(.62,.65,.12),seatMat);back.position.set(x,1.96,row+.42);this.group.add(back);
      }
    }
    const railMat=new THREE.MeshStandardMaterial({color:0x9aa2a3,metalness:.8,roughness:.3});
    for(const z of [-4.5,-1.5,1.5,4.5]){
      const rail=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,2.5,8),railMat);rail.rotation.z=Math.PI/2;rail.position.set(0,2.05,z);this.group.add(rail);
    }
    this.createDashboard();
  }

  createDashboard() {
    const dashMat=new THREE.MeshStandardMaterial({color:0x20272b,roughness:.6,metalness:.3});
    const dash=this.createBox([2.05,.38,.42],[0,2.15,-5.45],dashMat);
    const screenTex=canvasTexture(512,256,(ctx,w,h)=>{
      ctx.fillStyle='#06131a';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#4de3ff';ctx.font='bold 54px monospace';ctx.fillText('0 km/h',28,72);
      ctx.fillStyle='#83efad';ctx.font='24px monospace';ctx.fillText('SOC 100%  GEAR D',28,130);
      ctx.fillStyle='#e9e4c8';ctx.fillText('103  •  PARK  •  NO STOP',28,188);
    });
    this.dashboardScreen=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.6),new THREE.MeshBasicMaterial({map:screenTex}));
    this.dashboardScreen.position.set(0,2.18,-5.23);this.dashboardScreen.rotation.x=-.12;this.group.add(this.dashboardScreen);
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,10,24),new THREE.MeshStandardMaterial({color:0x17191b,roughness:.7}));
    wheel.position.set(.48,2.05,-5.05);wheel.rotation.x=.9;wheel.rotation.z=.25;this.group.add(wheel);
    this.steeringWheel=wheel;
    for(const x of [-.28,.28]){
      const pedal=new THREE.Mesh(new THREE.BoxGeometry(.18,.04,.42),new THREE.MeshStandardMaterial({color:0x777777,metalness:.5}));
      pedal.position.set(x,1.14,-4.82);this.group.add(pedal);
    }
  }

  setGear(gear) { if(['P','R','N','D'].includes(gear)) this.gear=gear; }
  setThrottle(value) { this.throttle=THREE.MathUtils.clamp(value,0,1); }
  setBrake(value) { this.brake=THREE.MathUtils.clamp(value,0,1); }

  update(dt,physicsInput={}) {
    const maxSpeed=this.gear==='R'?8:22;
    const canDrive=!this.parkingBrake&&this.battery>0;
    let drive=0;
    if(canDrive&&this.gear==='D') drive=this.throttle*3.4;
    if(canDrive&&this.gear==='R') drive=-this.throttle*2.2;
    const rolling=this.speed*.08;
    const holding=(this.parkingBrake||this.gear==='P')?6:0;
    const braking=this.brake*5.5+holding;
    const regen=this.brake>.05&&Math.abs(this.speed)>.1;
    if(regen)this.battery=Math.min(100,this.battery+dt*this.brake*Math.abs(this.speed)*.002);
    else this.battery=Math.max(0,this.battery-dt*(.0012+this.throttle*.0018*Math.abs(this.speed)));
    this.speed+=(drive-rolling)*dt;
    const decel=braking*dt;
    if(Math.abs(this.speed)<=decel)this.speed=drive===0?0:this.speed;
    else this.speed-=Math.sign(this.speed)*decel;
    this.speed=THREE.MathUtils.clamp(this.speed,this.gear==='R'?-maxSpeed:0,this.gear==='R'?0:maxSpeed);
    this.steer=THREE.MathUtils.damp(this.steer,physicsInput.steer||0,5,dt);
    if(this.steeringWheel)this.steeringWheel.rotation.z=.25-this.steer*.9;
    const heading=this.group.rotation.y;
    this.group.rotation.y-=this.steer*dt*this.speed*.045/(1+Math.abs(this.speed)*.04);
    const move=new THREE.Vector3(Math.sin(this.group.rotation.y),0,Math.cos(this.group.rotation.y)).multiplyScalar(-this.speed*dt);
    this.group.position.add(move);
    this.distanceTravelled+=Math.abs(this.speed)*dt;
    for(const wheel of this.wheels){wheel.rotation.x-=this.speed*dt/.58;}
    for(const wheel of this.frontWheels){wheel.rotation.y=this.steer*.38;}
    this.indicatorPhase+=dt;
    const blink=this.indicatorPhase%1<.5;
    const on=(this.hazards||this.leftIndicator||this.rightIndicator)&&blink;
    for(const lamp of this.leftIndicatorLights)lamp.material.emissiveIntensity=(on&&(this.hazards||this.leftIndicator))?4:.12;
    for(const lamp of this.rightIndicatorLights)lamp.material.emissiveIntensity=(on&&(this.hazards||this.rightIndicator))?4:.12;
    this.headlightMat.emissiveIntensity=this.headlights?4:.2;

    if(this.doorsOpen){
      for(let i=0;i<this.frontDoors.length;i++){
        const door=this.frontDoors[i];door.position.z=THREE.MathUtils.damp(door.position.z,door.userData.closedZ+(i?-.7:.7),6,dt);
      }
    }else{
      for(const door of this.frontDoors)door.position.z=THREE.MathUtils.damp(door.position.z,door.userData.closedZ,8,dt);
    }
  }
}
