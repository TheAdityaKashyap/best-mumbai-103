import * as THREE from 'three';

export class Traffic {
  constructor(scene,route,density='Medium') {
    this.scene=scene;this.route=route;this.vehicles=[];
    const count={Low:12,Medium:24,High:38,Ultra:54}[density]||24;
    for(let i=0;i<count;i++)this.createVehicle(i);
  }

  createVehicle(i) {
    const type=i%7;
    const colors=[0xe4ad12,0xf1f0e8,0x27384d,0x2d2d2d,0xe9e7da,0x2366a5,0xb71e24];
    let geo,color;
    if(type===3){geo=new THREE.BoxGeometry(.55,1.15,.9);color=0x1d1d1d}
    else if(type===4||type===6){geo=new THREE.BoxGeometry(1.8,.75,3.7);color=colors[type]}
    else if(type===5){geo=new THREE.BoxGeometry(1.55,.95,2.3);color=colors[type]}
    else{geo=new THREE.BoxGeometry(1.65,.95,3);color=colors[type]}
    const mat=new THREE.MeshPhysicalMaterial({color,roughness:.38,metalness:.15,clearcoat:.4});
    const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;
    const progress=(i/countVehiclesDensity(this.vehicles.length?this.vehicles.length:i))/1;
    const t=(i*.137+0.08)%1;
    const p=this.route.spline.getPointAt(t),tan=this.route.spline.getTangentAt(t).normalize();
    const lane=i%2===0?-2.2:2.2;
    mesh.position.copy(p).add(new THREE.Vector3(-tan.z, .7,tan.x).multiplyScalar(lane));
    mesh.rotation.y=Math.atan2(tan.x,tan.z);
    mesh.userData={t,speed:.09+rnd(i)*.045,lane,direction:i%2===0?1:-1};
    this.vehicles.push(mesh);this.scene.add(mesh);
  }

  update(dt,bus) {
    for(const vehicle of this.vehicles){
      const data=vehicle.userData;
      let speedLimit=data.speed;
      const busDistance=vehicle.position.distanceTo(bus.group.position);
      if(busDistance<7&&Math.abs(bus.group.position.x-vehicle.position.x)<4)speedLimit=Math.min(speedLimit,bus.speed*.01);
      data.t=(data.t+speedLimit*dt*data.direction+.025)%1;
      if(data.t<0)data.t+=1;
      const p=this.route.spline.getPointAt(data.t),tan=this.route.spline.getTangentAt(data.t).normalize();
      const target=p.clone().add(new THREE.Vector3(-tan.z,0,tan.x).multiplyScalar(data.lane)).setY(.7);
      vehicle.position.lerp(target,Math.min(1,dt*3));
      vehicle.rotation.y=Math.atan2(tan.x,tan.z);
    }
  }
}

function rnd(seed){const x=Math.sin(seed*12.9898)*43758.5453;return x-Math.floor(x)}
function countVehiclesDensity(value){return Math.max(12,value+12)}
