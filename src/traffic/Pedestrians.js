import * as THREE from 'three';

export class Pedestrians {
  constructor(scene,route,density='Medium') {
    this.scene=scene;this.route=route;this.people=[];
    const count={Low:18,Medium:36,High:55,Ultra:75}[density]||36;
    for(let i=0;i<count;i++)this.createPerson(i);
  }

  createPerson(i) {
    const colors=[0xf2c14e,0x4c86b1,0xc94c4c,0x5e8c61,0xececec,0x292929];
    const person=new THREE.Group();
    const body=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.65,4,8),new THREE.MeshStandardMaterial({color:colors[i%colors.length],roughness:.8}));
    body.position.y=.78;person.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshStandardMaterial({color:0x8d5a3c,roughness:.9}));
    head.position.y=1.46;person.add(head);
    const t=(i*.071+0.03)%1,p=this.route.spline.getPointAt(t),tan=this.route.spline.getTangentAt(t).normalize();
    const side=new THREE.Vector3(-tan.z,0,tan.x).multiplyScalar(i%2?8:-8);
    person.position.copy(p).add(side).setY(.02);
    person.userData={t,side:i%2?1:-1,speed:.018+rnd(i)*.012};
    this.people.push(person);this.scene.add(person);
  }

  update(dt) {
    for(const person of this.people){
      const d=person.userData;d.t=(d.t+d.speed*dt*d.side+.25)%1;if(d.t<0)d.t+=1;
      const p=this.route.spline.getPointAt(d.t),tan=this.route.spline.getTangentAt(d.t).normalize();
      person.position.lerp(p.clone().add(new THREE.Vector3(-tan.z,0,tan.x).multiplyScalar(d.side*8)).setY(.02),Math.min(1,dt*2));
      person.rotation.y=Math.atan2(tan.x,tan.z);
    }
  }
}
function rnd(seed){const x=Math.sin(seed*78.233)*43758.5453;return x-Math.floor(x)}
