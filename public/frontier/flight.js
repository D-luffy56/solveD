import * as T from '../vendor/three.module.js';
import {createStarship,createSolarSystem,flightPose} from './scene-models.js';

export function ascentPosition(scroll, anchors) {
  for(let i=0;i<anchors.length-1;i++) {
    if(scroll>=anchors[i+1]) return i+Math.max(0,Math.min(1,(anchors[i]-scroll)/Math.max(1,anchors[i]-anchors[i+1])));
  }
  return anchors.length-1;
}

// SpaceX Starship visual reconstruction with a cinematic solar-system flight.
export function mountFlight(root) {
  if (!root || root.dataset.mounted) return () => {};
  root.dataset.mounted = 'true';
  const $ = (s) => root.querySelector(s);
  const host = $('#flight-scene'), status = $('#scene-status');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { paused:media.matches, pilot:false, engines:true, thrust:.55, yaw:0, pitch:0, roll:0, camera:0, pointerX:0, pointerY:0 };
  const removers=[];
  function on(target,event,fn,options){target.addEventListener(event,fn,options);removers.push(()=>target.removeEventListener(event,fn,options));}
  const sections=[...root.querySelectorAll('[data-destination]')];
  const nav=[...root.querySelectorAll('.mission-nav a')];
  let section=0, scrollProgress=0, bounds=[];
  const measure=()=>{const max=document.documentElement.scrollHeight-innerHeight;bounds=sections.map(el=>Math.min(max,el.getBoundingClientRect().top+scrollY));};
  function updateScroll(){
    scrollProgress=1-Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
    const index=Math.min(6,Math.round(ascentPosition(scrollY,bounds)));
    section=index;$('#current-destination').textContent=sections[index].dataset.destination;
    $('#flight-progress').style.width=`${scrollProgress*100}%`;
    nav.forEach((a,i)=>{a.classList.toggle('active',i===index);if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  }
  const motionButton=$('#motion-toggle');
  function updateMotion(){motionButton.textContent=state.paused?'Resume motion':'Pause motion';motionButton.setAttribute('aria-pressed',String(state.paused));}
  on(motionButton,'click',()=>{state.paused=!state.paused;updateMotion();});
  on(media,'change',e=>{state.paused=e.matches;updateMotion();});updateMotion();
  const pilotPanel=$('#pilot-panel'), pilotButton=$('#pilot-toggle');
  function setPilot(value){state.pilot=value;root.classList.toggle('piloting',value);pilotPanel.hidden=!value;pilotButton.setAttribute('aria-pressed',String(value));pilotButton.innerHTML=value?'Exit pilot mode ×':'Pilot mode ↗';if(value)$('#pilot-close').focus();else pilotButton.focus();}
  on(pilotButton,'click',()=>setPilot(!state.pilot));on($('#pilot-close'),'click',()=>setPilot(false));
  on($('#engine-toggle'),'click',()=>{state.engines=!state.engines;$('#engine-toggle').textContent=state.engines?'Engines on':'Engines off';$('#engine-toggle').setAttribute('aria-pressed',String(state.engines));});
  on($('#thrust'),'input',e=>{state.thrust=Number(e.target.value)/100;});
  on($('#reset-flight'),'click',()=>{state.yaw=state.pitch=state.roll=0;state.camera=0;$('#camera-toggle').textContent='View: exterior';});
  on($('#camera-toggle'),'click',()=>{state.camera=(state.camera+1)%3;$('#camera-toggle').textContent=`View: ${['exterior','engine','nose'][state.camera]}`;});
  function control(key){if(key==='ArrowLeft'||key==='a')state.yaw-=.12;if(key==='ArrowRight'||key==='d')state.yaw+=.12;if(key==='ArrowUp'||key==='w')state.pitch-=.12;if(key==='ArrowDown'||key==='s')state.pitch+=.12;if(key==='q')state.roll-=.12;if(key==='e')state.roll+=.12;}
  on(window,'keydown',e=>{if(e.key==='Escape'&&state.pilot){setPilot(false);return;}if(!state.pilot||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','d','w','s','q','e'].includes(e.key)){e.preventDefault();control(e.key);}});
  root.querySelectorAll('[data-control]').forEach(button=>on(button,'click',()=>control({left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'}[button.dataset.control])));
  on($('#menu-toggle'),'click',()=>{const open=$('#mission-nav').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));});
  root.querySelectorAll('a[href^="#"]').forEach(a=>on(a,'click',e=>{const dest=$(a.getAttribute('href'));if(!dest)return;e.preventDefault();dest.scrollIntoView({behavior:state.paused?'instant':'smooth'});history.replaceState(null,'',a.getAttribute('href'));$('#mission-nav').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');}));
  on(window,'scroll',updateScroll,{passive:true});measure();
  const previousRestoration=history.scrollRestoration;history.scrollRestoration='manual';
  const destination=sections.find(el=>'#'+el.id===location.hash);
  window.scrollTo({top:destination?Math.min(document.documentElement.scrollHeight-innerHeight,destination.getBoundingClientRect().top+scrollY):document.documentElement.scrollHeight,behavior:'instant'});
  updateScroll();removers.push(()=>{history.scrollRestoration=previousRestoration;});
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(error){status.textContent='3D unavailable · All engineering content remains accessible';pilotButton.disabled=true;return ()=>{removers.forEach(f=>f());delete root.dataset.mounted;};}
  renderer.setClearColor(0x000000);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  host.appendChild(renderer.domElement);host.classList.add('ready');
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.1,180);camera.position.set(0,0,18);
  scene.add(new T.HemisphereLight(0xc9dcf4,0x111318,1.25));
  const key=new T.DirectionalLight(0xf2f4ff,4.2);key.position.set(-4,6,8);scene.add(key);
  const rim=new T.DirectionalLight(0x8eb5e2,4);rim.position.set(5,1,-4);scene.add(rim);
  const fill=new T.DirectionalLight(0xffffff,1.5);fill.position.set(5,-4,5);scene.add(fill);
  // Procedural studio environment provides reflections without external HDR downloads.
  const envScene=new T.Scene();envScene.background=new T.Color(0x090b10);
  function panel(x,y,z,w,h,color){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);envScene.add(m);}
  panel(-6,4,5,3,12,0xffffff);panel(7,1,1,2,14,0x687d9c);panel(1,7,-3,9,2,0xffffff);panel(0,-5,5,7,1,0x657287);
  const pmrem=new T.PMREMGenerator(renderer);const envMap=pmrem.fromScene(envScene,.08);scene.environment=envMap.texture;
  const vehicle=createStarship();const starship=vehicle.ship;scene.add(starship);
  const solar=createSolarSystem();scene.add(solar.group);
  // Each stop is a world along the ascent, rather than a miniature orrery.
  solar.group.position.set(0,0,0);solar.group.rotation.set(0,0,0);
  solar.group.children.forEach(child=>{child.visible=false;});
  const stops=[2,3,1,4,5,6,7].map(index=>solar.planets[index].mesh);
  stops.forEach(mesh=>{mesh.visible=true;mesh.material.uniforms.sunPosition.value=new T.Vector3(-20,40,30);});
  // Sparse stars leave the field genuinely black; no full-screen nebula image.
  let seed=73;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
  const starPositions=[];for(let i=0;i<280;i++)starPositions.push((rnd()-.5)*100,(rnd()-.5)*75,-15-rnd()*65);
  const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(starPositions,3));const stars=new T.Points(starGeo,new T.PointsMaterial({color:0x8392aa,size:.035,transparent:true,opacity:.42,sizeAttenuation:true}));scene.add(stars);
  let drag=false,px=0,py=0;
  on(renderer.domElement,'pointerdown',e=>{if(!state.pilot)return;drag=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
  on(renderer.domElement,'pointermove',e=>{if(drag){state.yaw+=(e.clientX-px)*.008;state.pitch+=(e.clientY-py)*.008;px=e.clientX;py=e.clientY;}});
  on(renderer.domElement,'pointerup',()=>{drag=false;});on(renderer.domElement,'pointercancel',()=>{drag=false;});
  on(window,'pointermove',e=>{state.pointerX=e.clientX/innerWidth-.5;state.pointerY=e.clientY/innerHeight-.5;},{passive:true});
  let mobile=innerWidth<600;
  function resize(){mobile=innerWidth<600;renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();measure();updateScroll();}
  on(window,'resize',resize);resize();
  const observer=new ResizeObserver(()=>{measure();updateScroll();});observer.observe(root);
  let frame=0,last=0,time=0,disposed=false,frames=0,total=0,quality=1.6,lastScroll=scrollY,flightSpeed=0;

  const targetPosition=new T.Vector3(),targetQuaternion=new T.Quaternion(),euler=new T.Euler(),targetScale=new T.Vector3();
  function draw(now){if(disposed)return;frame=requestAnimationFrame(draw);if(document.hidden){last=now;return;}const dt=Math.min((now-last)/1000||.016,.05);last=now;if(!state.paused)time+=dt;
    const journey=ascentPosition(scrollY,bounds);
    const pose=flightPose(journey/6,camera.aspect);
    camera.position.y=pose.y;
    const stopWidth=camera.aspect<1?1.5:3.7;
    stops.forEach((mesh,i)=>{
      mesh.position.set(i%2===0?stopWidth:-stopWidth,i*12-6,-5);
      mesh.scale.setScalar(4.2/mesh.geometry.parameters.radius);
      mesh.rotation.y=time*.035;
    });
    const velocity=(lastScroll-scrollY)/Math.max(dt,.001);lastScroll=scrollY;
    flightSpeed=T.MathUtils.lerp(flightSpeed,state.paused?0:Math.max(-1,Math.min(1,velocity/1800)),1-Math.exp(-dt*5));
    let {x,y,z,rx,ry,rz,scale}=pose;
    if(state.pilot){x=mobile?0:-1.5;y=.1;z=0;scale=mobile?.5:.85;rx=.12+state.pitch;ry=.48+state.yaw;rz=-Math.PI/2+state.roll;if(state.camera===1){rx+=1.7;scale*=.82;}if(state.camera===2){rx-=1.2;scale*=.88;}}
    else if(!state.paused){ry+=state.pointerX*.04;rx+=flightSpeed*.04;}
    targetPosition.set(x,y,z);starship.position.lerp(targetPosition,state.paused?1:1-Math.exp(-dt*4));euler.set(rx,ry,rz);targetQuaternion.setFromEuler(euler);starship.quaternion.slerp(targetQuaternion,state.paused?1:1-Math.exp(-dt*4));targetScale.setScalar(scale);starship.scale.lerp(targetScale,state.paused?1:1-Math.exp(-dt*4));
    const burn=state.engines?(state.pilot?state.thrust:Math.min(1,Math.abs(flightSpeed)*1.8)):0;
    vehicle.plumeMaterial.uniforms.time.value=time;
    vehicle.plumeMaterial.uniforms.power.value=burn;
    vehicle.exhaust.visible=burn>.025;
    vehicle.exhaust.scale.y=.55+burn*.65;
    vehicle.light.intensity=burn*5;
    if(!state.paused){stars.rotation.y=time*.0005;stars.position.x=-journey*.8;}
    renderer.render(scene,camera);frames++;total+=dt;if(frames===180&&total/frames>.029&&quality>1){quality=1;renderer.setPixelRatio(1);resize();}if(frames===180){frames=0;total=0;}
  }
  status.textContent='';frame=requestAnimationFrame(draw);
  on(renderer.domElement,'webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);status.textContent='3D paused · Reload to restore the flight view';host.classList.remove('ready');pilotButton.disabled=true;if(state.pilot)setPilot(false);});
  return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();removers.forEach(f=>f());scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});envScene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});envMap.dispose();pmrem.dispose();renderer.dispose();renderer.domElement.remove();host.classList.remove('ready');delete root.dataset.mounted;};
}
