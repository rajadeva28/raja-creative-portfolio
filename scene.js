import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = window.matchMedia('(pointer: coarse)').matches;

function makeScene(canvas, mode='hero') {
  if (!canvas) return;
  let renderer, scene, camera, group, points, rings=[], clock = new THREE.Clock();
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:!coarse, powerPreference:'low-power'});
  } catch (error) {
    canvas.classList.add('webgl-unavailable');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.35 : 1.8));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, canvas.clientWidth/canvas.clientHeight, .1, 100);
  camera.position.z = mode==='hero' ? 10 : 11;
  group = new THREE.Group(); scene.add(group);

  const gold = new THREE.MeshStandardMaterial({color:0xc9a45f, metalness:.86, roughness:.22, emissive:0x4a2c08, emissiveIntensity:.3});
  const darkGold = new THREE.MeshStandardMaterial({color:0x72501f, metalness:.9, roughness:.3, wireframe:true});
  const coreGeo = mode==='hero' ? new THREE.IcosahedronGeometry(1.55,2) : new THREE.TorusKnotGeometry(1.25,.018,180,8,2,5);
  const core = new THREE.Mesh(coreGeo, mode==='hero' ? darkGold : gold);
  group.add(core);
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.72,1), new THREE.MeshBasicMaterial({color:0xd3b16f,wireframe:true,transparent:true,opacity:.18}));
  group.add(wire);

  for(let i=0;i<3;i++){
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1+i*.45,.008+(i%2)*.004,8,180),new THREE.MeshBasicMaterial({color:i===1?0x8c642d:0xd3b16f,transparent:true,opacity:.38-i*.07}));
    ring.rotation.x = Math.PI*(.25+i*.19); ring.rotation.y = Math.PI*(.13+i*.31);
    group.add(ring); rings.push(ring);
  }

  const count = coarse ? 650 : 1400;
  const positions = new Float32Array(count*3), sizes = new Float32Array(count);
  for(let i=0;i<count;i++){
    const radius=2.8+Math.random()*5.5, theta=Math.random()*Math.PI*2, phi=Math.acos(2*Math.random()-1);
    positions[i*3]=radius*Math.sin(phi)*Math.cos(theta);
    positions[i*3+1]=radius*Math.sin(phi)*Math.sin(theta);
    positions[i*3+2]=radius*Math.cos(phi);
    sizes[i]=Math.random();
  }
  const pGeo=new THREE.BufferGeometry(); pGeo.setAttribute('position',new THREE.BufferAttribute(positions,3)); pGeo.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
  points=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xd5b878,size:coarse?.018:.024,transparent:true,opacity:.7,sizeAttenuation:true}));
  scene.add(points);

  scene.add(new THREE.AmbientLight(0xffffff,.55));
  const key=new THREE.PointLight(0xd5ae68,45,22); key.position.set(3,3,5); scene.add(key);
  const rim=new THREE.PointLight(0x75502a,28,18); rim.position.set(-4,-2,1); scene.add(rim);

  let targetX=0,targetY=0;
  const onPointer=e=>{targetX=(e.clientX/window.innerWidth-.5)*.6;targetY=(e.clientY/window.innerHeight-.5)*.4};
  window.addEventListener('pointermove',onPointer,{passive:true});
  const resize=()=>{
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  };
  const observer=new ResizeObserver(resize); observer.observe(canvas);
  let raf=0, visible=true;
  const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!reduceMotion)animate()});
  visibility.observe(canvas);
  function animate(){
    if(!visible||reduceMotion||raf)return;
    const tick=()=>{
      raf=0;if(!visible)return;
      const t=clock.getElapsedTime();
      group.rotation.y += (targetX-group.rotation.y)*.012 + .0015;
      group.rotation.x += (targetY-group.rotation.x)*.012 + .0007;
      core.rotation.x=t*.07; core.rotation.y=-t*.1;
      wire.rotation.y=-t*.045; wire.rotation.z=t*.025;
      rings.forEach((r,i)=>{r.rotation.z=(i%2?1:-1)*t*(.035+i*.012)});
      points.rotation.y=-t*.012; points.rotation.x=Math.sin(t*.08)*.04;
      renderer.render(scene,camera);
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
  }
  if(reduceMotion){renderer.render(scene,camera)}else animate();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else animate()});
}

makeScene(document.querySelector('#hero-canvas'),'hero');
makeScene(document.querySelector('#universe-canvas'),'universe');
makeScene(document.querySelector('#final-canvas'),'finale');

// Scroll choreography: pin the two cinematic chapters briefly, with a graceful fallback.
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';
gsap.registerPlugin(ScrollTrigger);
if(!reduceMotion && !coarse){
  gsap.utils.toArray('.manifesto-content > *').forEach((el,i)=>{
    gsap.fromTo(el,{y:55,opacity:0,filter:'blur(7px)'},{y:0,opacity:1,filter:'blur(0px)',duration:1,ease:'power3.out',scrollTrigger:{trigger:'#universe',start:'top 70%',end:'center 45%',scrub:1}});
  });
  gsap.fromTo('.time-machine',{scale:.72,rotate:-8,opacity:.3},{scale:1,rotate:0,opacity:1,ease:'none',scrollTrigger:{trigger:'#timeline',start:'top bottom',end:'center center',scrub:1}});
  gsap.fromTo('.final-inner',{y:100,opacity:0},{y:0,opacity:1,ease:'power2.out',scrollTrigger:{trigger:'#contact',start:'top 75%',end:'center center',scrub:1}});
}
