import * as T from '../vendor/three.module.js';

// Visual reconstruction of the six-engine Starship upper stage, not official CAD.
export function createStarship(){
  const ship=new T.Group();ship.name='SpaceX Starship upper-stage reconstruction';
  const steel=new T.MeshStandardMaterial({color:0xaeb4ba,metalness:.98,roughness:.29});
  const tileMaterial=new T.MeshStandardMaterial({color:0x101215,metalness:.08,roughness:.92});
  const seams=new T.MeshStandardMaterial({color:0x4a5057,metalness:.9,roughness:.38});
  const bright=new T.MeshStandardMaterial({color:0xd0d4d7,metalness:.98,roughness:.22});
  const add=(geometry,material,x=0,y=0,z=0,parent=ship)=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
  const profile=[[-3,.64],[-2.9,.66],[1.55,.66],[1.9,.65],[2.25,.6],[2.6,.51],[2.95,.39],[3.25,.25],[3.5,.1],[3.65,0]];
  const hull=add(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),96),steel);hull.name='Stainless steel hull';
  const radius=y=>{for(let i=0;i<profile.length-1;i++){const [a,ra]=profile[i],[b,rb]=profile[i+1];if(y>=a&&y<=b)return T.MathUtils.lerp(ra,rb,(y-a)/(b-a));}return .01;};
  // An instanced hexagonal windward heat shield: one draw call for all tiles.
  const tiles=[];const step=.105;
  for(let row=0,y=-2.85;y<3.42;y+=.092,row++){
    const r=radius(y)+.008,n=Math.max(2,Math.round(Math.PI*r/step));
    for(let col=0;col<n;col++){const angle=-Math.PI*.49+(col+.5+(row%2)*.18)/n*Math.PI*.98;tiles.push({y,r,angle});}
  }
  const tileGeo=new T.CylinderGeometry(.058,.058,.013,6);tileGeo.rotateX(Math.PI/2);
  const shield=new T.InstancedMesh(tileGeo,tileMaterial,tiles.length);shield.name='Hexagonal windward heat shield';const dummy=new T.Object3D();
  tiles.forEach(({y,r,angle},i)=>{dummy.position.set(Math.sin(angle)*r,y,Math.cos(angle)*r);dummy.rotation.set(0,angle,0);dummy.updateMatrix();shield.setMatrixAt(i,dummy.matrix);});ship.add(shield);
  for(let y=-2.85;y<1.7;y+=.32){const ring=add(new T.TorusGeometry(.663,.005,4,96,Math.PI),seams,0,y);ring.rotation.x=Math.PI/2;}
  // Four actuated flaps, rather than aircraft wings or a cockpit canopy.
  const flaps=[];
  function flap(side,forward){const hinge=new T.Group();hinge.position.set(side*(forward?.55:.64),forward?2.05:-1.8,0);ship.add(hinge);
    const points=forward?[[0,.38],[.52,.02],[.63,-.65],[0,-.53]]:[[0,.55],[.8,.13],[.92,-1.05],[0,-.9]];
    const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(side*x,y):shape.moveTo(side*x,y));shape.closePath();
    add(new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:2}),steel,0,0,-.025,hinge);
    add(new T.ShapeGeometry(shape),tileMaterial,0,0,.041,hinge);
    add(new T.CylinderGeometry(.04,.04,forward?.9:1.4,12),seams,0,forward?-.08:-.16,0,hinge);
    hinge.userData.side=side;hinge.userData.forward=forward;hinge.rotation.y=side*.12;flaps.push(hinge);
  }
  for(const side of [-1,1]){flap(side,true);flap(side,false);}
  add(new T.CylinderGeometry(.63,.63,.09,64),seams,0,-2.97);
  const enginePositions=[];
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3;enginePositions.push({x:Math.cos(a)*.39,z:Math.sin(a)*.39,r:.205,vacuum:true});const b=a+Math.PI/3;enginePositions.push({x:Math.cos(b)*.18,z:Math.sin(b)*.18,r:.105,vacuum:false});}
  const exhaust=new T.Group();exhaust.position.y=-3.4;ship.add(exhaust);
  const plumeMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{time:{value:0},power:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:`varying vec2 vUv;uniform float time;uniform float power;void main(){float edge=pow(sin(vUv.x*3.14159),2.);float fade=pow(vUv.y,1.6);float ripples=.85+.15*sin(vUv.y*35.-time*15.);vec3 c=mix(vec3(.25,.45,1.),vec3(.85,.92,1.),fade);gl_FragColor=vec4(c,edge*fade*ripples*power*.55);}`});
  enginePositions.forEach(({x,z,r,vacuum},i)=>{const profile=[new T.Vector2(r*.4,.12),new T.Vector2(r*.32,.02),new T.Vector2(r*.5,-.1),new T.Vector2(r,-.36)];const engine=add(new T.LatheGeometry(profile,32),seams,x,-3,z);engine.name=vacuum?'Vacuum engine bell':'Sea-level engine bell';
    const ring=add(new T.TorusGeometry(r,.011,8,32),bright,x,-3.36,z);ring.rotation.x=Math.PI/2;
    // Broadening plume in vacuum, attached at the nozzle exit.
    const plume=add(new T.CylinderGeometry(r,r*3.2,2.8,24,12,true),plumeMaterial,x,-1.4,z,exhaust);plume.geometry.rotateY(Math.PI/2);plume.name='Vacuum exhaust plume';
  });
  const light=new T.PointLight(0x8abfff,0,5,2);light.position.y=-3.5;ship.add(light);
  return {ship,flaps,exhaust,plumeMaterial,light,enginePositions};
}

function cubic(a,b,c,d,t){const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;}
function cubicTangent(a,b,c,d,t){const u=1-t;return 3*u*u*(b-a)+6*u*t*(c-b)+3*t*t*(d-c);}

// Upward zigzag matching the supplied sketch:
// lower right -> rounded left waypoint -> upper right.
// Starship's local +Y axis is aligned with the analytical path tangent.
export function flightPose(progress,aspect=1.8){
  const journey=T.MathUtils.clamp(progress,0,1)*6;
  const leg=Math.min(5,Math.floor(journey)),t=journey-leg;
  const ease=t*t*(3-2*t),width=aspect<1?1.5:3.7;
  const start=leg%2===0?width:-width;
  // A close-follow camera illusion: pull in during the first launch leg,
  // then retain the large vehicle framing throughout the journey.
  const launch=T.MathUtils.smoothstep(journey,0,.85);
  const closeScale=aspect<1?.72:1.05;
  const scale=T.MathUtils.lerp(.18,closeScale,launch);
  // Roll around the longitudinal axis to reveal the bare steel hemisphere.
  // The heat shield occupies only the +Z-facing half of the hull.
  const rotation=.42+launch*Math.PI+Math.max(0,journey-.85)*.35;
  return {x:T.MathUtils.lerp(start,-start,ease),y:journey*12,z:0,rx:.06,ry:rotation,rz:0,scale};
}

function previousFlightPose(progress,aspect=1.8){
  const p=T.MathUtils.clamp(progress,0,1),narrow=aspect<1;
  const horizontal=narrow?2.25:Math.min(4.35,Math.max(3.2,aspect*2.5));
  const vertical=narrow?2.25:2.9;
  let t,x,y,dx,dy;
  if(p<=.5){
    t=p*2;
    x=cubic(horizontal,-horizontal*.60,-horizontal,-horizontal,t);
    y=cubic(-vertical,-vertical*.76,-vertical*.28,0,t);
    dx=cubicTangent(horizontal,-horizontal*.60,-horizontal,-horizontal,t);
    dy=cubicTangent(-vertical,-vertical*.76,-vertical*.28,0,t);
  }else{
    t=(p-.5)*2;
    x=cubic(-horizontal,-horizontal,-horizontal*.60,horizontal*.92,t);
    y=cubic(0,vertical*.28,vertical*.72,vertical,t);
    dx=cubicTangent(-horizontal,-horizontal,-horizontal*.60,horizontal*.92,t);
    dy=cubicTangent(0,vertical*.28,vertical*.72,vertical,t);
  }
  const heading=Math.atan2(dy,dx);
  const turnBank=Math.sin((p-.5)*Math.PI*2)*.11;
  return {x,y,z:-1.1-Math.sin(p*Math.PI)*1.65,rz:heading-Math.PI/2,ry:.42+turnBank,rx:.10+Math.cos(p*Math.PI*2)*.06,scale:narrow?.40:.70};
}

const planetVertex=`varying vec3 p;varying vec3 normalWorld;varying vec3 positionWorld;void main(){p=position;normalWorld=normalize(mat3(modelMatrix)*normal);positionWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(positionWorld,1.);}`;
const planetFragment=`varying vec3 p;varying vec3 normalWorld;varying vec3 positionWorld;uniform vec3 base;uniform vec3 secondary;uniform vec3 sunPosition;uniform float kind;
float hash(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 q){float n=0.,a=.5;for(int i=0;i<5;i++){n+=a*noise(q);q=q*2.03+vec3(3.4);a*=.5;}return n;}
void main(){vec3 q=normalize(p);float n=fbm(q*7.);vec3 c=mix(base,secondary,n);if(kind==2.){float land=smoothstep(.49,.54,fbm(q*3.8));c=mix(vec3(.015,.07,.18),mix(vec3(.08,.18,.055),vec3(.3,.25,.13),n),land);float clouds=smoothstep(.61,.74,fbm(q*12.+vec3(5.)));c=mix(c,vec3(.83,.87,.89),clouds*.9);c=mix(c,vec3(.8,.86,.9),smoothstep(.88,.98,abs(q.y)));}if(kind==4.||kind==5.){float band=sin(q.y*75.+fbm(q*9.)*6.)*.5+.5;c=mix(base,secondary,band*.7+n*.3);}vec3 lightDirection=normalize(sunPosition-positionWorld);float day=max(dot(normalize(normalWorld),lightDirection),0.);vec3 viewDirection=normalize(cameraPosition-positionWorld);float rim=pow(1.-max(dot(normalize(normalWorld),viewDirection),0.),4.);c*=.025+day*.95;if(kind==2.||kind==6.||kind==7.)c+=rim*vec3(.08,.18,.3)*sqrt(day);gl_FragColor=vec4(c,1.);}`;

export function createSolarSystem(){
  const group=new T.Group();group.name='Stylized solar system';group.position.set(3.8,1.5,-18);group.rotation.x=.8;group.rotation.z=-.18;
  const solarOrigin=new T.Vector3();
  const sun=new T.Mesh(new T.SphereGeometry(1.1,48,32),new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform float time;void main(){float n=sin(v.x*32.+sin(v.z*17.+time*.3))*sin(v.y*27.-time*.2);gl_FragColor=vec4(mix(vec3(1.,.27,.035),vec3(1.,.69,.2),.6+n*.15),1.);}'}));sun.name='Sun';group.add(sun);
  const corona=new T.Mesh(new T.SphereGeometry(1.35,32,24),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec3 n;varying vec3 v;void main(){float a=pow(1.-abs(dot(n,v)),3.);gl_FragColor=vec4(1.,.36,.06,a*.4);}'}));group.add(corona);
  const definitions=[['Mercury',2.4,.14,0x867e72,0xb3a798,.32],['Venus',3.4,.29,0xc09c65,0xf2d5a0,.23],['Earth',4.6,.33,0x173c79,0x5b874b,.18],['Mars',5.9,.23,0x8a3d23,0xd58f63,.14],['Jupiter',8.1,.9,0xd2b78e,0x8c6150,.07],['Saturn',10.5,.76,0xd4bc87,0x9a805d,.055],['Uranus',13,.49,0x51969c,0x9bcace,.035],['Neptune',15.2,.47,0x1b3c83,0x4175c3,.025]];
  const planets=definitions.map(([name,radius,size,color,second,speed],i)=>{
    const mat=new T.ShaderMaterial({vertexShader:planetVertex,fragmentShader:planetFragment,uniforms:{base:{value:new T.Color(color)},secondary:{value:new T.Color(second)},sunPosition:{value:solarOrigin},kind:{value:i}}});
    const mesh=new T.Mesh(new T.SphereGeometry(size,48,32),mat);mesh.name=name;group.add(mesh);
    const pts=[];for(let j=0;j<=160;j++){const angle=j/160*Math.PI*2;pts.push(new T.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius,0));}
    const orbit=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x748291,transparent:true,opacity:.15}));group.add(orbit);
    if(name==='Saturn'){const ring=new T.Mesh(new T.RingGeometry(size*1.28,size*2.22,96),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;void main(){float r=length(p);float bands=.4+.3*sin(r*160.);float gap=1.-smoothstep(.015,.04,abs(r-1.35));gl_FragColor=vec4(.56,.49,.35,(.6+bands*.15)*(1.-gap*.9));}'}));ring.rotation.x=.5;mesh.add(ring);}
    return {mesh,radius,speed,phase:[.2,2.5,4.2,1.4,5.4,3.2,.7,4.6][i]};
  });
  const earth=planets[2].mesh;
  const moon=new T.Mesh(new T.SphereGeometry(.09,16,12),new T.MeshStandardMaterial({color:0x8b8b88,roughness:1}));earth.add(moon);
  function update(time,progress){group.position.x=3.8-progress*5;group.rotation.z=-.18+progress*.12;group.updateMatrixWorld(true);sun.getWorldPosition(solarOrigin);sun.material.uniforms.time.value=time;
    planets.forEach(({mesh,radius,speed,phase})=>{const a=phase+time*speed*.12;mesh.position.set(Math.cos(a)*radius,Math.sin(a)*radius,0);mesh.rotation.y=time*.07;});moon.position.set(Math.cos(time*.12)*.65,0,Math.sin(time*.12)*.65);}
  update(0,0);return {group,planets,sun,update};
}

