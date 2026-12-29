export class UI {
  constructor() {
    this.menu=document.querySelector('#menu');
    this.pause=document.querySelector('#pauseOverlay');
    this.report=document.querySelector('#report');
    this.elements={
      speed:document.querySelector('#speed'),battery:document.querySelector('#battery'),gear:document.querySelector('#gear'),
      doors:document.querySelector('#doors'),passengers:document.querySelector('#passengers'),fare:document.querySelector('#fare'),
      indicators:document.querySelector('#indicators'),parking:document.querySelector('#parking'),nextStop:document.querySelector('#nextStop'),
      stopDistance:document.querySelector('#stopDistance'),remaining:document.querySelector('#remaining'),roadName:document.querySelector('#roadName'),
      centerMessage:document.querySelector('#centerMessage'),map:document.querySelector('#mapCanvas')
    };
  }

  bind(onStart,onResume) {
    document.querySelector('#startBtn').onclick=()=>{
      this.menu.style.display='none';onStart();
    };
    document.querySelector('#resumeBtn').onclick=()=>{this.pause.style.display='none';onResume()};
    document.querySelector('#controlsBtn').onclick=()=>{document.querySelector('#controlsOverlay').style.display='block'};
    document.querySelector('#backBtn').onclick=()=>{document.querySelector('#controlsOverlay').style.display='none'};
  }

  update(bus,route,currentStop,progress,paused=false) {
    this.elements.speed.textContent=Math.round(Math.abs(bus.speed)*3.6);
    this.elements.battery.textContent=`${bus.battery.toFixed(1)}%`;
    this.elements.gear.textContent=bus.gear;
    this.elements.doors.textContent=bus.doorsOpen?'DOORS OPEN':'DOORS CLOSED';
    this.elements.passengers.textContent=`${bus.passengers}/${bus.capacity} passengers`;
    this.elements.fare.textContent=`₹${bus.fare}`;
    this.elements.indicators.textContent=bus.hazards?'HAZARDS':bus.leftIndicator?'LEFT INDICATOR':bus.rightIndicator?'RIGHT INDICATOR':'No indicators';
    this.elements.parking.textContent=bus.parkingBrake?'PARK BRAKE':'PARK BRAKE OFF';
    const stop=route.stops[currentStop]||route.stops.at(-1);
    this.elements.nextStop.textContent=stop.name;
    const stopDistance=Math.max(0,(route.stopProgress(currentStop)-progress)*route.length);
    this.elements.stopDistance.textContent=`${Math.round(stopDistance)} m`;
    this.elements.remaining.textContent=`${((1-progress)*route.length/1000).toFixed(1)} km remaining`;
    const roadNames=['R.C. Church Junction','Colaba Causeway','Electric House','Hutatma Chowk','Kala Ghoda','CSMT / Fort','Churchgate','Marine Drive','Marine Drive Crescent','Girgaon Chowpatty','Walkeshwar Road','Malabar Hill','Boot House','Kamla Nehru Park'];
    this.elements.roadName.textContent=roadNames[Math.min(roadNames.length-1,Math.floor(progress*roadNames.length))];
  }

  message(text,duration=2) {
    this.elements.centerMessage.textContent=text;
    clearTimeout(this.messageTimer);
    if(duration)this.messageTimer=setTimeout(()=>this.elements.centerMessage.textContent='',duration*1000);
  }

  drawMap(bus,route) {
    const canvas=this.elements.map,ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.fillStyle='#15252c';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#c8d1c7';ctx.lineWidth=2;ctx.beginPath();
    for(let i=0;i<=80;i++){
      const p=route.pointAt(i/80),x=105+p.x*.9,y=105+p.z*.9;
      i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.stroke();
    ctx.fillStyle='#f1c84b';
    for(let i=0;i<route.stops.length;i++){
      const p=route.stops[i].position,x=105+p.x*.9,y=105+p.z*.9;
      ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#d51d20';ctx.beginPath();ctx.arc(105+bus.group.position.x*.9,105+bus.group.position.z*.9,5,0,Math.PI*2);ctx.fill();
  }

  showPause(){this.pause.style.display='grid'}
  showReport(report) {
    this.report.style.display='grid';
    document.querySelector('#reportCard').innerHTML=`<h2>Duty Report</h2><p><b>Route 103 Complete</b></p><p>${report.distance.toFixed(1)} km · ${report.time} min · ${report.passengers} passengers · ${report.fare} fare</p><p>${report.stops} stops · ${report.rating}% rating · Battery ${report.battery}%</p><button id="againBtn">Return to menu</button>`;
    document.querySelector('#againBtn').onclick=()=>location.reload();
  }
}
