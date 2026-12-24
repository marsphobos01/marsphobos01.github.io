/* Portfolio orbit: no WebGL or third-party requests; pause outside the viewport and honour reduced motion. */
(() => {
if(!document.querySelector(".mars-system"))return;
let onScreen=true,frameId=0;
const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
let moons=[],planetState=null,texture=null,textureLoading=false;
function preparePlanet(){
 const canvas=document.querySelector("#mars-canvas");
 if(!canvas){planetState=null;return;}
 if(planetState?.canvas===canvas)return;
 const ctx=canvas.getContext("2d",{alpha:true});
 if(!ctx)return;
 const n=canvas.width,area=n*n,lat=new Float32Array(area),lon=new Float32Array(area),shade=new Float32Array(area),rim=new Float32Array(area),alpha=new Uint8Array(area);
 const tilt=-.20,ct=Math.cos(tilt),st=Math.sin(tilt);
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
  const x=(i+.5-n/2)/(n/2),y=(n/2-j-.5)/(n/2),rr=x*x+y*y;
  if(rr>=1)continue;
  const z=Math.sqrt(1-rr),u=x*ct-y*st,v=x*st+y*ct;
  lon[k]=.5+Math.atan2(u,z)/(Math.PI*2);lat[k]=.5-Math.asin(v)/Math.PI;
  const light=Math.max(0,-.55*x+.45*y+.705*z);
  shade[k]=.57+.64*Math.pow(light,.67);
  rim[k]=Math.pow(1-z,3.5)*Math.max(0,.62+.38*x)*18;
  alpha[k]=Math.min(255,Math.max(0,Math.round((1-Math.sqrt(rr))*n*.5*255)));
 }
 planetState={canvas,ctx,n,lat,lon,shade,rim,alpha,frame:ctx.createImageData(n,n),last:0,lit:false};
 if(!texture&&!textureLoading){
  textureLoading=true;const img=new Image();
  img.onload=()=>{try{let scratch=document.createElement("canvas");scratch.width=img.naturalWidth;scratch.height=img.naturalHeight;let t=scratch.getContext("2d",{willReadFrequently:true});t.drawImage(img,0,0);texture={pixels:t.getImageData(0,0,scratch.width,scratch.height).data,w:scratch.width,h:scratch.height}}catch{}};
  img.onerror=()=>{textureLoading=false};img.src="/assets/atlas/mars-texture.webp";
 }
}
function renderPlanet(now){
 const p=planetState;
 if(!p||!texture||!p.canvas.isConnected)return;
 const system=p.canvas.closest(".mars-system");
 if(motionPreference.matches||document.hidden){system?.classList.remove("planet-live");p.lit=false;return;}
 if(now-p.last<1000/24)return;
 p.last=now;const {pixels,w,h}=texture,d=p.frame.data,offset=(now/1000/48+.17)%1;
 for(let k=0;k<p.alpha.length;k++){
   const at=k*4,a=p.alpha[k];if(!a){d[at+3]=0;continue;}
   const tx=((p.lon[k]+offset)%1+1)%1*(w-1),ty=Math.min(h-1,Math.max(0,p.lat[k]*(h-1))),x=Math.floor(tx),y=Math.floor(ty);
   const i0=(y*w+x)*4,i1=(y*w+(x+1)%w)*4,m=tx-x,l=p.shade[k],rim=p.rim[k];
   const r=pixels[i0]+(pixels[i1]-pixels[i0])*m,g=pixels[i0+1]+(pixels[i1+1]-pixels[i0+1])*m,b=pixels[i0+2]+(pixels[i1+2]-pixels[i0+2])*m;
   d[at]=r*l*1.075+rim;d[at+1]=g*l*.91+rim*.5;d[at+2]=b*l*.82+rim*.26;d[at+3]=a;
 }
 p.ctx.putImageData(p.frame,0,0);
 if(!p.lit){system?.classList.add("planet-live");p.lit=true}
}

function prepareMoons(){
 moons=[...document.querySelectorAll("[data-moon]")].map(el=>({el,far:el.dataset.moon==="Deimos",front:el.dataset.layer==="front"}));
}
function animateMoons(now){
 const t=motionPreference.matches?0:now/1000,angle=-23*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
 for(const m of moons){
  let a=t*(Math.PI*2)/(m.far?39:22)+(m.far?2.46:.52),x=(m.far?246:172)*Math.cos(a),y=(m.far?94:68)*Math.sin(a);
  m.el.setAttribute("transform","translate("+(356+x*cos-y*sin).toFixed(2)+" "+(180+x*sin+y*cos).toFixed(2)+")");
  m.el.setAttribute("visibility",(y>=0)===m.front?"visible":"hidden");
 }
 renderPlanet(now);if(onScreen&&!document.hidden&&!motionPreference.matches)frameId=requestAnimationFrame(animateMoons);else frameId=0;
}

prepareMoons();preparePlanet();
function resume(){if(frameId)cancelAnimationFrame(frameId);frameId=0;animateMoons(performance.now());}
if("IntersectionObserver" in window)new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;if(onScreen)resume()},{threshold:0}).observe(document.querySelector(".mars-system"));
document.addEventListener("visibilitychange",resume);motionPreference.addEventListener("change",resume);resume();
})();
