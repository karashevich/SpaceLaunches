const $=s=>document.querySelector(s),T=THREE,renderer=new T.WebGLRenderer({alpha:true,antialias:true}),world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000)
camera.position.z=50000;camera.far=100000;camera.updateProjectionMatrix()
$('#scene').append(renderer.domElement)
const loader=new T.TextureLoader()
const solarDirection={value:new T.Vector3(-.72,.74,.32).normalize()}
const globe=new T.Mesh(new T.SphereGeometry(1,256,160),new T.ShaderMaterial({
uniforms:{solarDirection,staging:{value:0},earth:{value:loader.load(renderer.capabilities.maxTextureSize>=8192?'assets/8k_earth_daymap.jpg':'assets/earth.jpg')},cloud:{value:loader.load('assets/clouds.png')}},
vertexShader:`varying vec2 v; varying vec3 n;
void main(){v=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform vec3 solarDirection;uniform float staging;uniform sampler2D earth,cloud; varying vec2 v;varying vec3 n;
void main(){
vec3 N=normalize(n); vec3 e=texture2D(earth,v).rgb;vec4 c=texture2D(cloud,v);
float land=smoothstep(-.06,.02,e.g-e.b);
float b=mix(.055+e.b*.23,.21+e.g*.75,land);
b=mix(b,1.,c.a*.86);
float d=dot(N,solarDirection);
float rim=pow(1.-max(N.z,0.),4.);

float f=b*(.18+.98*smoothstep(-.08,.88,d))+rim*(.12+.78*max(d,0.));
gl_FragColor=vec4(vec3(.94,.97,1.)*mix(f,min(.58,f*.51),staging),1.);}`}))
world.add(globe)
const glow=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.ShaderMaterial({uniforms:{solarDirection},transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=(uv-.5)*2.6;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 solarDirection;varying vec2 v;void main(){float d=max(length(v)-1.,0.);gl_FragColor=vec4(.76,.85,1.,(.36*exp(-d*96.)+.105*exp(-d*14.))*max(0.,dot(v,solarDirection.xy)+.12));}'}))
world.add(glow)
const ship=new T.Group(),lineMat=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.8}),bodyMat=new T.MeshPhongMaterial({color:0x343b45,specular:0x707781,shininess:30})
world.add(ship)
function buildRocket(type){
 if(ship.userData.launcher===launchers.current()?.id&&ship.userData.launcher){ship.children.forEach(restoreSection);return}
 launchers.clear()
 // The lightweight geometry remains visible during the first fetch or offline failure.
 launchers.load()
 function tube(profile,x=0,z=0,n=12,start=0,arc=2*Math.PI){
 let points=profile.map(([y,r])=>new T.Vector2(r,y))
 const body=new T.Mesh(new T.LatheGeometry(points,n,start,arc),bodyMat)
 body.position.set(x,0,z);ship.add(body)
 let paths=[]
 for(let i=0;i<n;i++){
 let at=(k,j)=>new T.Vector3(profile[j][1]*Math.sin(start+k*arc/n),profile[j][0],profile[j][1]*Math.cos(start+k*arc/n))
 profile.forEach((p,j)=>{paths.push(at(i,j),at(i+1,j));if(j)paths.push(at(i,j-1),at(i,j))})
 }
 let lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(paths),lineMat)
 lines.scale.set(1.012,1,1.012);body.add(lines)
 return body
 }
 // Separate the load-bearing adapter from the expendable shells. Each
 // sector has its own hinge at the base, in carrier coordinates.
 const sat=type==='saturn',shuttle=type==='shuttle'
 const mount=sat?82:type==='r7'?80:76
 const radius=sat?3.4:type==='falcon'?3:type==='r7'?5:5.8
 ship.userData={mount,radius,shuttle}
 function nose(){
 if(shuttle)return
 const sections=sat?4:2
 const profile=sat?[[82,3.4],[83,3.4],[86,2.1]]:[[mount,radius],[mount+1,radius],[91,radius],[95,radius*.84],[98,radius*.46],[100,0]]
 for(let j=0;j<sections;j++){
 const arc=TAU/sections,a=arc*j+(sat?Math.PI/4:0)
 const part=tube(profile,0,0,8,a,arc)
 part.userData.shell=a+arc/2
 }
 if(sat){
 const crown=tube([[86,2.1],[91,2.1],[94,.52],[97,.5],[99,.24],[100,0]])
 crown.userData.crown=true
 }
 }
 // Axial stages are individual meshes so that only the discarded section
 // leaves the stack. Preserve the same lathe profile before separation.
 function stack(profile,cuts){
 let section=[]
 for(const point of profile){
 section.push(point)
 if(cuts.includes(point[0])){
 tube(section)
 ship.children.at(-1).userData.drop=cuts.indexOf(point[0])+1
 section=[point]
 }
 }
 tube(section)
 }
 function boosters(count,rad,h,r,tip=10){
 for(let i=0;i<count;i++){
 let a=i*2*Math.PI/count+.22,x=rad*Math.cos(a),z=rad*Math.sin(a)
 tube([[0,r*.78],[3,r*.5],[4,r],[7,r],[9,r],[h*.46,r*.92],[h*.7,r*.87],[h-tip,r*.85],[h-3,r*.48],[h,0]].sort((a,b)=>a[0]-b[0]),x,z,8)
 }}
 if(type==='r7'){
 if(index<2)tube([[0,4],[4,3],[5,6],[9,6],[14,6],[20,5],[34,5],[50,5],[62,5],[73,5],[80,5]])
 else
 stack([[0,4],[4,3],[5,6],[9,6],[12,6],[20,5],[31,5],[42,5],[48,5],[52,5],[57,4],[60,4],[62,4],[63,3.8],[66,4],[72,4],[75,4],[77,5],[79,5],[80,5]],[ -1,62 ])
 for(let i=0;i<4;i++){let a=i*Math.PI/2+.24
 let k=ship.children.length
 tube([[0,3.7],[3,2],[4,4],[7,4.6],[10,4.6],[15,4.9],[21,4.7],[26,4.5],[32,4],[36,3.8],[42,3],[48,2],[53,1],[56,0]],10*Math.cos(a),10*Math.sin(a),10)
 ship.children[k].rotateOnWorldAxis(new T.Vector3(-Math.sin(a),0,Math.cos(a)),.105)
 }
 }else if(type==='saturn'){
 tube([[0,5],[4,4],[6,5],[12,5],[23,5],[30,5],[37,5],[40,5]])
 tube([[40,5],[43,5],[52,5],[63,5],[66,5],[70,3.4]])
 tube([[70,3.4],[75,3.4],[82,3.4]])
 }else{
 const r=type==='falcon'?3:type==='red'?4:5
 stack([[0,r],[4,r*.7],[5,r],[9,r],[20,r],[30,r],[40,r],[50,r],[60,r],[64,r],[69,r],[73,r],...(shuttle?[[81,r],[91,r],[96,r*.86],[100,0]]:[[75,radius],[76,radius]])],type==='shuttle'||suborbital()?[]:type==='proton'||type==='solid'?[40,69]:type==='falcon'?[64]:[-1,64])
 const config={proton:[6,6,40,2.7],titan:[2,8,59,3.6],china:[4,7,48,2.5],ariane:[2,8,64,3.5],delta:[9,6,35,1.5],atlas:[4,7,36,2.4],single:[1,7,36,2.4],shuttle:[2,9,92,3.5]}
 if(config[type])boosters(...config[type])
 if(type==='shuttle'){
 tube([[1,5],[12,4],[42,4],[55,3],[63,0]],0,8)
 for(let s of [-1,1]){const shape=new T.Shape();shape.moveTo(0,7);shape.lineTo(22*s,6);shape.lineTo(4*s,40);shape.closePath()
 let wing=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({wireframe:true,side:T.DoubleSide}));wing.position.z=9;ship.add(wing)}
 }
 }
 nose()
 ship.rotation.y=.18
 ship.children.forEach((o,i)=>{
 const info=o.userData
 info.base=o.position.clone()
 info.rest=o.quaternion.clone()
 if(type==='saturn'&&i<2)info.drop=i+1
 if(info.base.x){
 info.drop=1
 info.side=true
 }
 if(type==='shuttle'&&i===0)info.drop=2
 o.geometry.computeBoundingBox()
 info.mid=o.geometry.boundingBox.getCenter(new T.Vector3())
 })
}
const launchPoint=new T.Vector3(),rad=Math.PI/180
let w,h,R,cx,cy,mobile,zoom=1,lon=0,lat=0,targetLon=0,targetLat=0,drift=0,drag,auto=true,start=0,flight=0,last=0
function resize(){
 let main=$('main');w=main.clientWidth;h=main.clientHeight;mobile=w<=740
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h)
 camera.left=0;camera.right=w;camera.top=h;camera.bottom=0;camera.updateProjectionMatrix()
 cx=w*(mobile?.51:.725);cy=h*(mobile?.36:.63)
 const canvas=$('#stars');canvas.width=w*2;canvas.height=h*2;canvas.style.width=w+'px';canvas.style.height=h+'px'
 const ctx=canvas.getContext('2d');ctx.scale(2,2)
 for(let i=0;i<w*h/450;i++){
 let x=Math.random()*w,y=Math.random()*h,r=Math.random()**5
 ctx.fillStyle='rgba(225,234,255,'+(.16+Math.random()*.68)+')';ctx.beginPath();ctx.arc(x,y,.23+r*.8,0,7);ctx.fill()
 if(r>.96){ctx.fillStyle='#cee1ff45';ctx.fillRect(x-3,y-.3,6,.6);ctx.fillRect(x-.3,y-3,.6,6)}
 }
}
resize();window.addEventListener('resize',resize)
let globeTurn=null
function orient(instant=false){
 globeTurn=null
 const [,a,b]=missionSite(index)
 launchPoint.set(Math.cos(a*rad)*Math.cos(b*rad),Math.sin(a*rad),-Math.cos(a*rad)*Math.sin(b*rad))
 targetLon=(-90-b)*rad;targetLat=a*rad
 targetLon+=Math.round((lon-targetLon)/(2*Math.PI))*Math.PI*2
 if(instant){lon=targetLon;lat=targetLat}
 auto=true;drift=0;zoom=1
}
const view=$('#scene')
let downAt
view.onpointerdown=e=>{globeTurn=null;downAt=[e.clientX,e.clientY];drag=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId);auto=false}
view.onpointermove=e=>{if(drag&&start){turnFlight((e.clientX-drag[0])*.009,(e.clientY-drag[1])*.009);drag=[e.clientX,e.clientY];return}if(drag){targetLon+=(e.clientX-drag[0])/R;targetLat=Math.max(-1.6,Math.min(1.6,targetLat+(e.clientY-drag[1])/R));drag=[e.clientX,e.clientY]}}
view.onpointerup=e=>{
 if(landings.active||!start||!downAt||Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>7)return
 const target=lander.visible?lander:craft.visible?craft:null
 if(target&&Math.hypot(e.clientX-target.position.x,h-e.clientY-target.position.y)<32)$('#focus').click()
}
view.onlostpointercapture=()=>drag=null
function scaleBy(v){if(start)return zoomFlight(v);zoom=Math.min(1.45,Math.max(.66,zoom*v))}
view.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.001))}
$('#plus').onclick=()=>scaleBy(1.15);$('#minus').onclick=()=>scaleBy(1/1.15);$('#reset').onclick=()=>start?resetView():orient()
const plume=new T.Mesh(new T.ConeGeometry(.035,.31,16),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(1.,.32+.6*(1.-y),.13+.55*(1.-y),1.-y);}'}))
world.add(plume)


// Draw the flight hardware against a fresh depth buffer. The rocket,
// engines, exhaust and discarded stages still occlude one another normally.
function renderFlight(){
 camera.layers.set(1)
 renderer.render(world,camera)
 camera.layers.set(0)
 renderer.autoClear=false
 renderer.clearDepth()
 renderer.render(world,camera)
 renderer.autoClear=true
}

function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.1,(now-last)/1000);last=now
 if(exploration.active)return
 if(start){
  fly(dt)
  if(voyagerActive()||landings.active)return
  // Once the local sky covers the canvas there is no need to draw the globe.
  if(!usePad()||approach<.93)renderFlight()
  else renderer.clear()
  drawPad()
  return
 }
 globe.material.uniforms.staging.value=0
 if(globeTurn)globeTurn.elapsed+=dt
 else if(auto)drift+=dt*.18
 lon+=(targetLon+Math.sin(drift)*.115-lon)*(1-Math.exp(-7*dt));lat+=(targetLat-lat)*(1-Math.exp(-7*dt))
 preview()
 renderFlight()
 if(globeTurn&&globeTurn.elapsed>=globeTurn.duration){
  const resume=globeTurn.resume
  globeTurn=null
  if(resume)begin(false)
 }
}
