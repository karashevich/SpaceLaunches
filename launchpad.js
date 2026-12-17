// The pad uses metres and a perspective camera to avoid globe-sized depth errors.
const siteScene=new T.Scene(),lens=new T.PerspectiveCamera(36,1,.1,140000)
const deck=new T.Group(),vehicle=new T.Group(),exhaust=plume.clone()
siteScene.add(deck,vehicle,exhaust,new T.HemisphereLight(0xe4edff,0x939090,1.35))
const keyLight=new T.DirectionalLight(0xfff9ec,2.7);keyLight.position.set(-80,35,30);siteScene.add(keyLight)
const gantry=padModel.clone();gantry.visible=true;deck.add(gantry)
const slab=new T.MeshStandardMaterial({color:0x55585a,roughness:.82})
const black=new T.MeshStandardMaterial({color:0x151619})
const lamp=new T.MeshBasicMaterial({color:0xffd0a2})
function block(x,y,z,a,b,c,m=slab){
 const o=new T.Mesh(new T.BoxGeometry(a,b,c),m);o.position.set(x,y,z);deck.add(o);return o
}
const ground=new T.Mesh(new T.PlaneGeometry(150000,150000),new T.ShaderMaterial({
 vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;
 float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(23.432,78.239)))*3234.487);}
 float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 v=p.xz;float d=length(cameraPosition-p);
 float n=.46*noise(v*.008)+.26*noise(v*.12)+.18*noise(v*.54)+.1*noise(v*4.);
 vec3 col=vec3(.29,.295,.30)*(.4+n);
 if(abs(v.x)<17.&&abs(v.y)<23.)col=vec3(.165+.04*n);
 if(abs(v.x-21.)<3.||abs(v.y+42.)<2.)col*=.44;
 if(length(v)<6.8)col=vec3(.055);
 gl_FragColor=vec4(mix(col,vec3(.4,.42,.46),1.-exp(-.00065*d)),1.);}`
}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.12;siteScene.add(ground)
for(const s of [-1,1]){
 block(0,.3,4.7*s,13,.64,.65)
 for(let j=0;j<2;j++){
 const x=s*(10+j*5),z=j?-21:-6
 block(x,15,z,.26,30,.26,steel);block(x,32,z,.08,4,.08,steel)
 block(x,34,z,.21,.21,.21,lamp)
 for(let a of [-1,1]){
 const cable=block(x+a*2,12,z,.045,24.3,.045,steel);cable.rotation.z=a*.164
 }
 }
 for(let j=0;j<10;j++){
 block(s*(55+j*16),3,-60-j%3*20,13,6,14)
 block(s*(55+j*16),6,-60-j%3*20,14,.32,15,steel)
 }
 for(let i=0;i<5;i++){
 const arm=block(s*(5-i*.45),1.35+i*1.1,-.8,.34,4,.34,steel)
 arm.rotation.z=s*.64
 }
 for(let i=0;i<7;i++)block(s*(8+i*.27),.35,-18,.16,.15,36,steel)
}
for(let i=0;i<110;i++)block(0,.03,8+i*.51,3.8,.08,.23,black)
for(let s of [-1,1])block(s*1.2,.1,35,.12,.17,56,steel)
const particles=[]
const spriteMap=document.createElement('canvas');spriteMap.width=spriteMap.height=96
const painter=spriteMap.getContext('2d'),grad=painter.createRadialGradient(48,48,1,48,48,48)
grad.addColorStop(0,'#fff');grad.addColorStop(.48,'#ccc9');grad.addColorStop(1,'#aaa0')
painter.fillStyle=grad;painter.fillRect(0,0,96,96)
const mist=new T.CanvasTexture(spriteMap)
for(let i=0;i<86;i++){
 const puff=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,color:i%3===0?0x929498:0xe5e3dd}))
 particles.push(puff);siteScene.add(puff)
}
// Distant sky prevents the full-size globe from showing through the local horizon.
const sky=new T.Mesh(new T.SphereGeometry(90000,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{stars:{value:loader.load('assets/2k_stars_milky_way.jpg')}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D stars;varying vec3 v;void main(){
 vec3 n=normalize(v);vec2 uv=vec2(atan(n.z,n.x)*.51,asin(n.y)*.65)+vec2(.87,.41);
 vec3 c=texture2D(stars,fract(uv)).rgb;
 gl_FragColor=vec4(c*c*.7+vec3(.11,.125,.15)*exp(-max(0.,n.y)*13.)+vec3(.0009,.001,.003),1.);}`
}))
sky.renderOrder=-5;siteScene.add(sky)
const flare=new T.Sprite(new T.SpriteMaterial({map:mist,color:0xff7c28,transparent:true,opacity:.77,blending:T.AdditiveBlending,depthWrite:false}))
siteScene.add(flare)
const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:true})
const overlay=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,.1,3)
screenCam.position.z=1
const blend=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{picture:{value:rt.texture},fade:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 v;uniform sampler2D picture;uniform float fade;
void main(){vec4 c=texture2D(picture,v);gl_FragColor=vec4(pow(c.rgb,vec3(.58)),c.a*fade);}`})
overlay.add(new T.Mesh(new T.PlaneGeometry(2,2),blend))
function setupPad(){
 vehicle.clear()
 for(const o of ship.children)vehicle.add(o.clone())
}
function usePad(){return (!isMoon()||lunarMode===0)&&approach>.71&&cursor<.81&&!closeup}
function drawPad(){
 if(!usePad())return
 const t=missionSeconds(cursor)
 const altitude=itinerary.motion(t,cursor).height*1000
 const L=rockets[missions[index][3]][1],k=L/29.17
 const tilt=1.02*smooth((cursor-.4)/.48)
 deck.scale.setScalar(k);gantry.scale.setScalar(29.17)
 vehicle.scale.setScalar(L/100);vehicle.position.set(0,.62*k+altitude,0);vehicle.rotation.set(0,.32,-tilt)
 exhaust.visible=t>.01;exhaust.position.set(-Math.sin(tilt)*L*.16,vehicle.position.y-L*.16*Math.cos(tilt),0)
 exhaust.rotation.z=Math.PI-tilt;exhaust.scale.setScalar(L*(.98+.07*Math.sin(t*20)))
 flare.visible=exhaust.visible;flare.position.copy(vehicle.position);flare.position.z+=L*.12;flare.scale.setScalar(L*.54)
 for(let i=0;i<particles.length;i++){
 const p=particles[i],age=t-(i%21)*.14
 p.visible=age>0&&age<14
 if(!p.visible)continue
 p.position.set(k*(i%2?1:-1)*age*(1.9+i%8),k*age*(.35+i%7*.25),k*((i%13-6)*age*.55))
 p.scale.setScalar(k*(2+age*(2+i%4)))
 p.material.opacity=.85*smooth(age*3)*(1-smooth(age/14))
 }
 const dist=k*(mobile?159:94)*(1+.76*smooth((cursor-.53)/.28))/viewZoom
 const rise=altitude
 lens.aspect=w/h
 lens.position.set(dist*.22,4*k+rise,dist)
 lens.lookAt(0,altitude+.49*L,0)
 const shift=(mobile?h-368:h-178)*.115*smooth((cursor-.54)/.38)
 lens.setViewOffset(w,h,w*(mobile?.01:-.195),(mobile?h*.5-(64+(h-368)*.5):0)+shift,w,h)
 lens.updateProjectionMatrix()
 const scale=Math.min(1.6,renderer.getPixelRatio())
 rt.setSize(Math.round(w*scale),Math.round(h*scale))
 renderer.setRenderTarget(rt);renderer.render(siteScene,lens);renderer.setRenderTarget(null)
 blend.uniforms.fade.value=smooth((approach-.71)/.22)
 renderer.autoClear=false;renderer.render(overlay,screenCam);renderer.autoClear=true
}
