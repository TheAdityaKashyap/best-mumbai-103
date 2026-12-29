import * as THREE from 'three';
import { project } from '../utils/MapProjection.js';
import { canvasTexture } from '../utils/CanvasTextures.js';

export class World {
  constructor(scene, route, quality = 'Medium') {
    this.scene = scene;
    this.route = route;
    this.quality = quality;
    this.textures = this.createTextures();
    this.createSky();
    this.createRoad();
    this.createCity();
    this.createLandmarks();
  }

  createTextures() {
    const asphalt = canvasTexture(256,256,(ctx,w,h)=>{
      ctx.fillStyle='#30343a';ctx.fillRect(0,0,w,h);
      for(let i=0;i<300;i++){ctx.fillStyle=`rgba(255,255,255,${Math.random()*0.025})`;ctx.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1);}
    });
    const facade = canvasTexture(256,256,(ctx,w,h)=>{
      ctx.fillStyle='#b09d82';ctx.fillRect(0,0,w,h);
      for(let y=18;y<h;y+=42)for(let x=18;x<w;x+=46){
        ctx.fillStyle='#3b4d58';ctx.fillRect(x,y,25,30);
        ctx.fillStyle='#7b9ba4';ctx.fillRect(x+3,y+3,19,11);
        ctx.fillStyle='#5d5146';ctx.fillRect(x-3,y+34,31,4);
      }
    });
    const livery = canvasTexture(512,128,(ctx,w,h)=>{
      ctx.fillStyle='#d9d7ce';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#d51d20';ctx.fillRect(0,48,w,32);
      ctx.fillStyle='#171b1d';ctx.fillRect(0,80,w,12);
      ctx.font='bold 28px Arial';ctx.fillStyle='#d51d20';ctx.fillText('BEST',24,38);
    });
    return { asphalt, facade, livery };
  }

  createSky() {
    this.scene.add(new THREE.HemisphereLight(0xbad8ef,0x594333,1.9));
    this.sun = new THREE.DirectionalLight(0xfff0d1,3.2);
    this.sun.position.set(-90,140,30);
    this.sun.castShadow = this.quality !== 'Low';
    const shadowSize = this.quality === 'Ultra' ? 4096 : this.quality === 'High' ? 2048 : 1024;
    this.sun.shadow.mapSize.set(shadowSize,shadowSize);
    this.sun.shadow.camera.left=-45;this.sun.shadow.camera.right=45;this.sun.shadow.camera.top=45;this.sun.shadow.camera.bottom=-45;
    this.sun.target.position.set(0,0,-20);
    this.scene.add(this.sun,this.sun.target);
    this.scene.fog = new THREE.FogExp2(0x91aab7,0.0018);
  }

  ribbonGeometry(width, elevationOffset=0) {
    const segments=250;
    const positions=[],uvs=[],indices=[];
    for(let i=0;i<=segments;i++){
      const t=i/segments,p=this.route.spline.getPointAt(t),tan=this.route.spline.getTangentAt(t).normalize();
      const side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
      const left=p.clone().addScaledVector(side,width/2);left.y+=elevationOffset;
      const right=p.clone().addScaledVector(side,-width/2);right.y+=elevationOffset;
      positions.push(left.x,left.y,left.z,right.x,right.y,right.z);uvs.push(0,t,1,t);
      if(i<segments){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();return geo;
  }

  createRoad() {
    const roadMat=new THREE.MeshPhysicalMaterial({map:this.textures.asphalt,roughness:0.82,metalness:0.05,color:0xdddddd});
    const road=new THREE.Mesh(this.ribbonGeometry(11),roadMat);road.receiveShadow=true;road.name='Route 103 Road';this.scene.add(road);
    const curbMat=new THREE.MeshStandardMaterial({color:0xb6b1a5,roughness:.95});
    const leftCurb=new THREE.Mesh(this.ribbonGeometry(.32,.08),curbMat);leftCurb.position.add(new THREE.Vector3(0,0,0));this.scene.add(leftCurb);
    // The curb ribbon follows the same center and is only decorative; sidewalks are placed as wider bands.
    const footMat=new THREE.MeshStandardMaterial({color:0x99958c,roughness:1});
    const leftFoot=new THREE.Mesh(this.ribbonGeometry(3.2,.10),footMat);leftFoot.position.set(7.2,0.12,0);this.scene.add(leftFoot);
    const rightFoot=leftFoot.clone();rightFoot.position.set(-7.2,.12,0);this.scene.add(rightFoot);
    this.createLaneMarkings();
  }

  createLaneMarkings() {
    const dashGeo=new THREE.BoxGeometry(.12,.018,2.8);
    const dashMat=new THREE.MeshBasicMaterial({color:0xf1c84b});
    const instanced=new THREE.InstancedMesh(dashGeo,dashMat,245);
    const matrix=new THREE.Matrix4();
    let count=0;
    for(let i=5;i<245;i+=5){
      const t=i/245,p=this.route.spline.getPointAt(t),tan=this.route.spline.getTangentAt(t).normalize();
      matrix.makeRotationY(Math.atan2(tan.x,tan.z));matrix.setPosition(p.x,.025,p.z);instanced.setMatrixAt(count++,matrix);
    }
    instanced.count=count;instanced.receiveShadow=true;this.scene.add(instanced);
  }

  seededRandom(seed){let s=seed;return()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296}}

  createCity() {
    const rnd=this.seededRandom(103);
    const buildingMat=new THREE.MeshStandardMaterial({map:this.textures.facade,roughness:.85,metalness:.03});
    const roofMat=new THREE.MeshStandardMaterial({color:0x5a5a55,roughness:.9});
    const tankMat=new THREE.MeshStandardMaterial({color:0x77766f,roughness:.8});
    const buildingGeo=new THREE.BoxGeometry(1,1,1);
    const buildings=new THREE.InstancedMesh(buildingGeo,buildingMat,180);
    const matrix=new THREE.Matrix4();let count=0;
    for(let i=8;i<242;i+=7){
      for(const side of [-1,1]){
        const t=i/250,p=this.route.spline.getPointAt(t),tan=this.route.spline.getTangentAt(t).normalize();
        const sideVec=new THREE.Vector3(-tan.z,0,tan.x).multiplyScalar(side);
        const dist=18+rnd()*12;
        const pos=p.clone().addScaledVector(sideVec,dist);
        pos.y=0;
        const w=8+rnd()*7,d=8+rnd()*6,h=8+rnd()*28;
        matrix.compose(pos,new THREE.Quaternion(),new THREE.Vector3(w,h,d));buildings.setMatrixAt(count++,matrix);
      }
    }
    buildings.count=count;buildings.castShadow=true;buildings.receiveShadow=true;this.scene.add(buildings);

    for(let i=0;i<70;i++){
      const t=i/70,p=this.route.spline.getPointAt(t),tan=this.route.spline.getTangentAt(t).normalize();
      const side=new THREE.Vector3(-tan.z,0,tan.x);
      const pos=p.clone().addScaledVector(side,(i%2?1:-1)*13);
      if(i%3===0){
        const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2.4,7),new THREE.MeshStandardMaterial({color:0x5b3d25}));
        trunk.position.copy(pos).setY(1.2);trunk.castShadow=true;this.scene.add(trunk);
        const leaves=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),new THREE.MeshStandardMaterial({color:0x2f6b3a,roughness:.9}));
        leaves.position.copy(pos).setY(3.5);leaves.castShadow=true;this.scene.add(leaves);
      }
      if(i%5===0){
        const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.11,6.5,8),new THREE.MeshStandardMaterial({color:0x3d4549,metalness:.7}));
        pole.position.copy(pos).setY(3.25);pole.castShadow=true;this.scene.add(pole);
        const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshStandardMaterial({color:0xffdf89,emissive:0xffd26a,emissiveIntensity:.8}));
        lamp.position.copy(pos).setY(6.5);this.scene.add(lamp);
      }
    }
  }

  createLandmarks() {
    // Arabian Sea and Marine Drive seawall
    const seaPos=project(18.944,72.819, -0.5);
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(130,700),new THREE.MeshPhysicalMaterial({color:0x287b8c,roughness:.18,metalness:.15,transparent:true,opacity:.92}));
    sea.rotation.x=-Math.PI/2;sea.position.set(seaPos.x-38,-.5,seaPos.z);sea.receiveShadow=true;this.scene.add(sea);
    const seawall=new THREE.Mesh(this.ribbonGeometry(.7,.15),new THREE.MeshStandardMaterial({color:0xaaa69b,roughness:.9}));
    seawall.position.set(-16,.25,0);this.scene.add(seawall);
    const beach=new THREE.Mesh(new THREE.PlaneGeometry(34,170),new THREE.MeshStandardMaterial({color:0xc5a76c,roughness:1}));
    beach.position.set(-28,.02,-50);beach.rotation.x=-Math.PI/2;this.scene.add(beach);
    // Bus shelters and route signs
    for(let i=1;i<this.route.stops.length-1;i+=2){
      const stop=this.route.stops[i],p=stop.position.clone();
      const shelter=new THREE.Group();
      const roof=new THREE.Mesh(new THREE.BoxGeometry(5,.12,1.5),new THREE.MeshStandardMaterial({color:0x3a9c73,roughness:.35,metalness:.2}));
      roof.position.y=2.5;shelter.add(roof);
      for(const x of [-2,2]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.5,8),new THREE.MeshStandardMaterial({color:0xd7e0df,metalness:.7}));post.position.set(x,1.25,-.5);shelter.add(post)}
      const sign=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,.08),new THREE.MeshStandardMaterial({color:0xc81d24,emissive:0x220000}));
      sign.position.set(-2.2,2.1,.1);shelter.add(sign);
      shelter.position.copy(p).add(new THREE.Vector3(7,0,0));this.scene.add(shelter);
    }
  }

  setQuality(quality) {
    this.quality=quality;
  }

  setTimeOfDay(time) {
    const values={Morning:.6,Afternoon:1,Evening:.5,Night:.15};
    this.sun.intensity=values[time] ?? 1;
  }

  setWeather(weather) {
    if(!this.scene.fog) return;
    this.scene.fog.density={Clear:.0018,Cloudy:.0022,'Light Rain':.003,'Heavy Rain':.006,Fog:.012}[weather] ?? .0018;
  }
}
