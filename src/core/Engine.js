import * as THREE from 'three';

export class Engine {
  constructor(container) {
    this.container=container;
    this.scene=new THREE.Scene();
    this.scene.background=new THREE.Color(0x89aec2);
    this.camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,1800);
    this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    this.renderer.setSize(innerWidth,innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.05;
    this.renderer.shadowMap.enabled=true;
    this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);
    this.clock=new THREE.Clock();
    this.running=false;
    addEventListener('resize',()=>this.resize());
  }

  setQuality(quality) {
    const presets={Low:[.75,false,420],Medium:[1,true,900],High:[1.5,true,1300],Ultra:[2,true,1800]};
    const [ratio,shadows,far]=presets[quality]||presets.Medium;
    this.renderer.setPixelRatio(Math.min(ratio,devicePixelRatio));
    this.renderer.shadowMap.enabled=shadows;
    this.camera.far=far;this.camera.updateProjectionMatrix();
  }

  resize() {
    this.camera.aspect=innerWidth/innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth,innerHeight);
  }

  start() {this.running=true}
  render() {this.renderer.render(this.scene,this.camera)}
}
