(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=40075016.686,t=e=>(e+180)/360,n=e=>{let t=Math.sin(e*Math.PI/180);return .5-Math.log((1+t)/(1-t))/(4*Math.PI)},r=e=>e*360-180,i=e=>Math.atan(Math.sinh(Math.PI*(1-2*e)))*180/Math.PI,a=t=>e*Math.cos(i(t)*Math.PI/180),o=()=>new Float32Array(16);function s(e,t){let n=o();for(let r=0;r<4;r++)for(let i=0;i<4;i++)n[r*4+i]=e[i]*t[r*4]+e[4+i]*t[r*4+1]+e[8+i]*t[r*4+2]+e[12+i]*t[r*4+3];return n}function c(e,t,n,r,i){let a=o(),s=1/Math.tan(e/2);return a[0]=s/t,a[5]=s,a[11]=-1,i?(a[10]=r/(n-r),a[14]=n*r/(n-r)):(a[10]=(r+n)/(n-r),a[14]=2*r*n/(n-r)),a}function l(e,t,n,r){let i=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];return new Float32Array([e[0],t[0],n[0],0,e[1],t[1],n[1],0,e[2],t[2],n[2],0,-i(e,r),-i(t,r),-i(n,r),1])}var u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],d=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},f=(e,t,n)=>Math.max(t,Math.min(n,e)),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>{let r=f((n-e)/(t-e),0,1);return r*r*(3-2*r)},h=24*Math.PI/180,g=Math.PI/180,_=class e{x=.5;y=.5;zoom=12;bearing=0;tilt=0;width=1;height=1;minZoom=10.8;maxZoom=19;bounds={x0:0,y0:0,x1:1,y1:1};towers=()=>0;elevation;get gain(){return this.elevation?this.worldSize/a(this.y)*p(2.65,1.12,m(13,17,this.zoom)):0}get relief(){return this.elevation?this.height*.145:0}heightAt(e,t){if(!this.elevation)return 0;let n=this.worldSize,r=this.elevation.at(this.x+e/n,this.y-t/n)-this.elevation.at(this.x,this.y);return this.relief*Math.tanh(r*this.gain/this.relief)}get worldSize(){return 512*2**this.zoom}get pitch(){if(this.elevation)return f(p(p(34,46,m(11,15.5,this.zoom)),13,m(.08,.72,this.towers(this.x,this.y))*m(14,17.35,this.zoom))+this.tilt,0,58)*g;let e=m(14.6,16.4,this.zoom);return f(p(24,40,m(11,15.5,this.zoom))-(e&&19*e*this.towers(this.x,this.y))+this.tilt,0,58)*g}get distance(){return this.height/2/Math.tan(h/2)}get depths(){return[this.distance*.25,this.distance*3]}basis(){let e=this.bearing*g,t=this.pitch,n=[Math.cos(e),-Math.sin(e),0],r=[Math.sin(e),Math.cos(e),0],i=[-r[0]*Math.sin(t),-r[1]*Math.sin(t),Math.cos(t)];return{right:n,up:u(i,n),back:i,fwd2:r}}eye(){let{back:e}=this.basis(),t=this.distance;return[e[0]*t,e[1]*t,e[2]*t]}viewProj(e){let{right:t,up:n,back:r}=this.basis();return s(c(h,this.width/this.height,...this.depths,e),l(t,n,r,this.eye()))}ray(e,t){let{right:n,up:r,back:i}=this.basis(),a=Math.tan(h/2),o=(e/this.width*2-1)*a*(this.width/this.height),s=(1-t/this.height*2)*a;return{from:this.eye(),dir:[n[0]*o+r[0]*s-i[0],n[1]*o+r[1]*s-i[1],n[2]*o+r[2]*s-i[2]]}}plane(e,t){let{from:n,dir:r}=this.ray(e,t),i=-n[2]/Math.min(r[2],-.05);return[n[0]+r[0]*i,n[1]+r[1]*i]}ground(e,t){if(!this.elevation)return this.plane(e,t);let{from:n,dir:r}=this.ray(e,t),i=this.relief,a=e=>(e-n[2])/r[2],o=e=>n[2]+e*r[2]-this.heightAt(n[0]+e*r[0],n[1]+e*r[1]),s=a(i),c=a(-i),l=(c-s)/24;for(let e=1;e<=24;e++){if(o(s+l)<=0){c=s+l;break}s+=l}for(let e=0;e<14;e++){let e=(s+c)/2;o(e)>0?s=e:c=e}return[n[0]+r[0]*c,n[1]+r[1]*c]}toMercator(e,t){let[n,r]=this.ground(e,t),i=this.worldSize;return[this.x+n/i,this.y-r/i]}anchor(e,t,n){let r=this.worldSize;for(let i=0;i<(this.elevation?48:1);i++){let[a,o]=this.toWorld(...e),{from:s,dir:c}=this.ray(t,n),l=(this.heightAt(a,o)-s[2])/c[2],u=a-s[0]-c[0]*l,d=o-s[1]-c[1]*l,f=i===0?1:.72;if(this.x+=f*u/r,this.y-=f*d/r,this.clampCenter(),Math.abs(u)+Math.abs(d)<.02)break}}centerFor(t,n,r,i){let a=Object.assign(new e,this,{zoom:n,x:t[0],y:t[1]});for(let e=0;e<3;e++)a.anchor(t,r,i);return[a.x,a.y]}zoomAt(e,t,n){let r=this.toMercator(t,n);this.zoom=f(e,this.minZoom,this.maxZoom),this.anchor(r,t,n)}clampCenter(){this.x=f(this.x,this.bounds.x0,this.bounds.x1),this.y=f(this.y,this.bounds.y0,this.bounds.y1)}toWorld(e,t){let n=this.worldSize;return[(e-this.x)*n,(this.y-t)*n]}};function v(e,t,n,r,i,a){let o=e[3]*t+e[7]*n+e[11]*r+e[15];return[((e[0]*t+e[4]*n+e[8]*r+e[12])/o*.5+.5)*i,(.5-(e[1]*t+e[5]*n+e[9]*r+e[13])/o*.5)*a,o]}function y(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var b=(e,t)=>512*2**e/t,x=[[11,4.4],[11.5,6.2],[12,8.8],[12.4,11.6],[12.8,15.3],[13.2,20.1],[13.6,26.4],[14,27.5],[14.5,26.5],[15,24],[15.4,21.5],[15.7,19.5],[16,19],[16.5,22.5],[17,28],[17.5,35],[18,47],[19,90]],S=[[11,18],[13,24],[14,28],[15,28],[15.7,24],[16,23.5],[17,28],[17.5,35],[18,47],[19,90]],C=[[11,.42],[14,.5],[15,.58],[16,.74],[17,.92],[18,1]],w=[[11,1.35],[15,1.3],[17,1.15],[19,1]];function T(e,t){let n=b(e,t);return{unit:Math.max(y(x,e)/10,n),prop:Math.max(y(S,e)/10,n),pow:y(C,e),heightBoost:y(w,e)}}var E=e=>{let t=Math.max(0,Math.min(1,(e-15.9)/1.4));return 24*2**(5*(1-t*t*(3-2*t)))},ee=(e,t,n=!1)=>{let r=Math.max(0,Math.min(1,n?(t-14)/1.6:t-17));return e+(1-e)*r*r*(3-2*r)},D=(e,t)=>10*(e/10)**t,te=[[11,2.6],[12,3.6],[13,4.8],[14,6.2],[15,7.8],[16,10.5],[17,15],[18,24],[19,44]],O=(e,t,n,r)=>Math.max(y(te,e)*n,b(e,r)*t),k=[[11,2.8],[13,3.5],[14.5,4.4],[16,5.2],[17,5.9],[18,7],[19,9]],A=e=>y(k,e),ne=[[11,2.8],[12,3.4],[12.8,6],[13,6.4],[14,7.4],[14.5,7],[15.5,5.5],[16,5.2],[17,5.9],[18,7],[19,9]],re=e=>y(ne,e),ie=[[11,.95],[13,1.35],[14.5,1.9],[16,2.5],[17,3.2],[18,4.6],[19,8]],ae=[[11,1.5],[12,2.1],[13,3.1],[14,3.7],[15,4.1],[16,4.6],[17,5.4],[18,6.6],[19,9]],oe=e=>y(ae,e),j=(e,t,n)=>Math.max(y(ie,e),b(e,n)*t),M=.74,N=(e,t,n,r,i=0,a)=>({name:e,color:t,casing:n,width:r,profile:i,paved:a}),se=e=>{let t=Math.max(0,Math.min(1,(e-15.3)/.8));return t*t*(3-2*t)},ce=e=>({...e,name:`${e.name}Shops`,color:`#ffd9a0`,casing:`#d98f4c`,paved:`#9b8a80`,pavement:`#f0cda0`,width:e.width.map(([e,t],n)=>[n===0?e-.7:e,t*(e<15?1.35:e<16?1.22:1.1)])}),le=e=>[e,ce(e)],P=[N(`path`,`#f3e2bd`,`#b59a6c`,[[14,0],[14.6,1],[16,2.6],[18,7],[19,12]]),N(`service`,`#fdf3df`,`#c7ab85`,[[14.8,0],[15.4,1.3],[16,2.6],[17,6.4],[18,13],[19,25]],4,`#a8a29b`),...le(N(`minor`,`#fff8ea`,`#cdb08a`,[[13.3,0],[14,2],[14.5,3.6],[15,5.4],[15.5,8],[16,11.5],[16.5,18],[17,26],[18,47],[19,86]],4,`#8d898a`)),...le(N(`tertiary`,`#fffaf0`,`#cbaa82`,[[11.9,0],[12.8,1.6],[13.4,2.6],[14,4],[15,7.2],[16,14],[16.5,21],[17,30],[18,54],[19,98]],5,`#858183`)),...le(N(`secondary`,`#fff3d2`,`#cfa56c`,[[10.6,0],[11.4,1.2],[12,2.2],[13,3.5],[14,5.4],[15,9],[16,16.5],[16.5,24],[17,34],[18,61],[19,112]],5,`#828082`)),...le(N(`primary`,`#ffe6ac`,`#d29a56`,[[9.5,0],[11,2],[12,3],[13,4.4],[14,6.6],[15,10.4],[16,18],[16.5,26],[17,36],[18,65],[19,120]],5,`#807e81`)),N(`link`,`#ffd27f`,`#cf8a45`,[[11.8,0],[13,2],[14,3.4],[15,5.4],[16,10],[17,18],[18,32],[19,58]],4,`#8a8689`),N(`motorway`,`#ffc45f`,`#cc7c34`,[[9,1],[11,3.4],[12,4.4],[13,6],[14,8],[15,11.5],[16,19],[17,33],[18,60],[19,110]],6,`#7d7b7f`),{name:`rail`,color:`#8f7a68`,casing:`#6d5a4c`,width:[[11,0],[12.5,1.4],[14,2.6],[16,5],[18,13],[19,24]],profile:2},{name:`ferry`,color:`#f4fbf6`,casing:`#3e93a6`,width:[[10,.9],[13,1.4],[16,2.6],[19,5]],profile:3},{name:`runway`,color:`#cfc6bd`,casing:`#a79c92`,width:[[10,1.5],[12,4],[14,11],[16,40],[18,150]],profile:0},{name:`crossing`,color:`#f1ece2`,casing:`#f1ece2`,width:[[10,1]],profile:7}];Object.fromEntries(P.map((e,t)=>[e.name,t]));var ue=[`#2f6fd0`,`#f5822c`,`#6cbe45`,`#a7713c`,`#9a9ea3`,`#fbc531`,`#e8463c`,`#1f9d5b`,`#b04bb5`],de=[[10.5,1.4],[12,2.2],[14,3.4],[16,5.4],[18,9],[19,14]],fe=P.length;for(let e of ue)P.push({name:`transit${e}`,color:e,casing:`#5b4636`,width:de,profile:1});var pe=(e,t)=>y(P[e].width,t),me=[{name:`water`,color:`#56b8c8`,bevel:0,pattern:1},{name:`land`,color:`#f3dfbd`,bevel:4.5,pattern:0},{name:`residential`,color:`#f4dcb6`,bevel:0,pattern:0},{name:`industrial`,color:`#e3cdbb`,bevel:0,pattern:0},{name:`commercial`,color:`#f6d3ac`,bevel:0,pattern:0},{name:`park`,color:`#a6ce72`,bevel:3.4,pattern:2},{name:`grass`,color:`#bcdb82`,bevel:1.6,pattern:2},{name:`wood`,color:`#83b860`,bevel:1.6,pattern:2},{name:`cemetery`,color:`#a8c88b`,bevel:3,pattern:2},{name:`pitch`,color:`#8fd08a`,bevel:1.2,pattern:3},{name:`sand`,color:`#fbe3a0`,bevel:2,pattern:4},{name:`wetland`,color:`#9cc29a`,bevel:.8,pattern:2},{name:`plaza`,color:`#f2d8bb`,bevel:0,pattern:0},{name:`campus`,color:`#f5d7a6`,bevel:0,pattern:0},{name:`hospital`,color:`#f6cfc0`,bevel:0,pattern:0},{name:`railyard`,color:`#d8c6b4`,bevel:0,pattern:0},{name:`airport`,color:`#dccfbd`,bevel:2,pattern:0},{name:`pier`,color:`#e0bd8c`,bevel:1.5,pattern:5},{name:`rock`,color:`#cdbba8`,bevel:1.5,pattern:0}];Object.fromEntries(me.map((e,t)=>[e.name,t]));var he=e=>Math.min(16.6,e+3.2),ge=.3;function _e(e){let t=parseInt(e.slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}var ve=()=>({time:0,sun:.8,cloud:0,rain:0,snow:0,ground:0,fog:0,wet:0,wind:.4,focus:0}),F=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],ye=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},be=e=>e[0]*.3+e[1]*.59+e[2]*.11,xe={key:[1.38,1.2,.98],sky:[.58,.64,.76],bounce:[.56,.47,.4]},Se={key:[1.42,.92,.52],sky:[.5,.48,.62],bounce:[.52,.38,.34]},Ce={key:[.24,.29,.46],sky:[.17,.22,.38],bounce:[.22,.17,.18]},we={key:[.56,.57,.6],sky:[.66,.7,.77],bounce:[.42,.4,.4]};function Te(e){return 1-ye(-.14,.06,e.sun)}function Ee(e){let t=Te(e),n=ye(.42,.08,e.sun)*(1-t),r=Math.min(1,e.cloud*.75+e.fog*.6)*(1-t),i=e=>F(F(F(xe[e],Se[e],n),we[e],r),Ce[e],t);return{key:i(`key`),sky:i(`sky`),bounce:i(`bounce`),night:t,gold:n}}function De(e,t,n){let r=_e(e),{night:i,gold:a}=Ee(t);if(n===`transit`)return F(r,[r[0]*.95,r[1]*.95,r[2]*1.02],i);n!==`water`&&t.ground>0&&(r=F(r,n===`road`||n===`paving`?[.82,.83,.86]:n===`casing`?[.62,.62,.66]:[.93,.95,.98],t.ground*(n===`paving`?.42:n===`road`?.55:.86))),n===`water`&&t.ground>0&&(r=F(r,[.45,.62,.72],t.ground*.5)),a>0&&(r=F(r,[r[0]*1.03,r[1]*.93,r[2]*.82],a*.8));let o=Math.min(1,t.cloud*.5+t.fog*.5);if(o>0){let e=be(r);r=F(r,[e*.93,e*.95,e*.98],o*.32)}if(i>0){let e=be(r),t=n===`water`?[.06,.135,.235]:n===`road`?[r[0]*.47,r[1]*.385,r[2]*.33]:n===`paving`?[r[0]*.33,r[1]*.33,r[2]*.4]:n===`casing`?[.15,.14,.19]:[(r[0]*.8+e*.2)*.285,(r[1]*.8+e*.2)*.3,(r[2]*.6+e*.4)*.45];n===`paving`&&r[0]>r[2]*1.14&&(t[0]*=1.22,t[1]*=1.08,t[2]*=.9),n===`land`&&r[1]>r[0]*1.06&&(t[1]*=1.32,t[2]*=.8),r=F(r,t,i)}return r}var Oe=[653,654,655,656],ke=[1582,1583,1584],I=Oe.length*256,L=ke.length*256,Ae=Oe[0]/4096,je=ke[0]/4096,Me=1048576,Ne=class{pixels=new Uint8Array(I*L*4);constructor(e){let t=new Float32Array(e.length);for(let n=0;n<4;n++){for(let n=1;n<e.length-1;n++)t[n]=(e[n-1]+2*e[n]+e[n+1])/4;for(let n=I;n<e.length-I;n++)e[n]=(t[n-I]+2*t[n]+t[n+I])/4}for(let t=0;t<e.length;t++){let n=t%I,r=Math.floor(t/I),i=Math.min(1,n/40,r/40,(I-1-n)/40,(L-1-r)/40),a=Math.round(4*e[t]*i);this.pixels[t*4]=a>>8,this.pixels[t*4+1]=a&255,this.pixels[t*4+3]=255}}at(e,t){let n=(e-Ae)*Me-.5,r=(t-je)*Me-.5;if(n<0||r<0||n>=I-1||r>=L-1)return 0;let i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=e=>this.pixels[4*e]*64+this.pixels[4*e+1]*.25,l=a*I+i;return(1-s)*((1-o)*c(l)+o*c(l+1))+s*((1-o)*c(l+I)+o*c(l+I+1))}},R=2048,Pe=4096,Fe=256,Ie=128,Le=class{device;raster;scale;tex;vb;ib;glyphs=new Map;shelf={x:0,y:0,h:0};shown=new Set;quads=0;ground=0;budget=0;starved=!1;theme=`day`;boxes=[];verts=new Float32Array(Fe*16);groundVerts=new Float32Array(2048);groundBuf;constructor(e,t,n){this.device=e,this.raster=t,this.scale=n,this.tex=e.createTexture(R,Pe,`rgba8`,`linear-clamp`),this.vb=e.createBuffer(`vertex`,this.verts.byteLength),this.groundBuf=e.createBuffer(`vertex`,this.groundVerts.byteLength);let r=new Uint16Array(Fe*6);for(let e=0;e<Fe;e++)r.set([0,1,2,2,1,3].map(t=>t+e*4),e*6);this.ib=e.createBuffer(`index`,r)}glyph(e){let t=this.glyphs.get(e);if(t)return t;if(e.kind===`street`&&this.budget--<=0)return this.starved=!0,null;let n=this.raster(e,this.scale,this.theme),r=this.shelf;return r.x+n.width>R&&(r.x=0,r.y+=r.h+2,r.h=0),r.y+n.height>Pe?(this.clear(),null):(this.device.writeTexture(this.tex,r.x,r.y,n.width,n.height,n.data),t={u:r.x,v:r.y,w:n.width,h:n.height},r.x+=n.width+2,r.h=Math.max(r.h,n.height),this.glyphs.set(e,t),t)}clear(){this.glyphs.clear(),this.shelf={x:0,y:0,h:0}}pick(e,t){return this.boxes.find(n=>e>=n.x0&&e<=n.x1&&t>=n.y0&&t<=n.y1)?.label??null}layoutGround(e){this.ground=0,this.budget=6,this.starved=!1;for(let t of e){if(this.ground>=Ie)break;let e=this.glyph(t.label);if(!e)continue;let n=t.place(e.w/this.scale,e.h/this.scale);if(!n)continue;let r=e.u/R,i=e.v/Pe,a=(e.u+e.w)/R,o=(e.v+e.h)/Pe;this.groundVerts.set([n[0],n[1],r,i,n[2],n[3],a,i,n[4],n[5],r,o,n[6],n[7],a,o],this.ground++*16)}this.ground&&this.device.writeBuffer(this.groundBuf,0,this.groundVerts.subarray(0,this.ground*16))}drawGround(e){this.ground&&(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.groundBuf),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed(this.ground*6))}setTheme(e){e!==this.theme&&(this.theme=e,this.clear())}layout(e,t,n,r=[],i=!1){e.sort((e,t)=>Re(e)-Re(t)-(this.shown.has(e.label)?.3:0)+(this.shown.has(t.label)?.3:0));let a=[],o=new Set,s=0;this.boxes=[];for(let c of e){if(s>=Fe)break;let e=this.glyph(c.label);if(!e)continue;let l=e.w/this.scale,u=e.h/this.scale,d=c.label.kind===`train`,f=e=>i||d?e:Math.round(e*this.scale)/this.scale,p=f(c.x-l/2),m=f(c.y-u/2);if(p>t||m>n||p+l<0||m+u<0)continue;let h=this.shown.has(c.label),g=(c.label.kind===`hood`?9:c.label.kind===`bullets`?2:5)-(h?8:0),_=h?14:6;if(!d&&a.some(e=>p-g<e[2]&&p+l+g>e[0]&&m-g*.5<e[3]&&m+u+g*.5>e[1])||c.label.kind===`hood`&&r.some(e=>p+_<e[2]&&p+l-_>e[0]&&m+_<e[3]&&m+u-_>e[1]))continue;d||a.push([p,m,p+l,m+u]),o.add(c.label),d||this.boxes.push({label:c.label,x0:p,y0:m,x1:p+l,y1:m+u});let v=e.u/R,y=e.v/Pe,b=(e.u+e.w)/R,x=(e.v+e.h)/Pe;this.verts.set([p,m,v,y,p+l,m,b,y,p,m+u,v,x,p+l,m+u,b,x],s*16),s++}this.shown=o,this.quads=s,s&&this.device.writeBuffer(this.vb,0,this.verts.subarray(0,s*16))}draw(e){this.quads&&(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.vb),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed(this.quads*6))}},Re=e=>e.rank+{city:0,hood:-.5,park:.6,landmark:-.1,sign:.5,bullets:.7,venue:.9,pin:0,street:0,train:-9}[e.label.kind],ze=class{samples=new Float32Array(16);low=1/0;high=-1/0;elapsed=0;cursor=0;advance(e,t){let n=Math.fround(e);for(this.low===1/0&&this.samples.fill(n),this.elapsed+=t;this.elapsed>=18;)this.samples[this.cursor]=n,this.cursor=(this.cursor+1)%this.samples.length,this.elapsed-=18;return this.low=Math.min(n,...this.samples),this.high=Math.max(n,...this.samples),this.low!==this.high}factor(e){if(e<this.low)return 1;if(e>=this.high)return 0;let t=0;for(let n of this.samples)n>e&&t++;return m(0,1,t/this.samples.length)}},Be=class{net;known=new Map;constructor(e){this.net=e}step(e,t){let n=this.net.progress(e,t);if(n===null)return this.known.delete(e.id),null;let r=this.known.get(e.id);if(r&&r.stops!==e.stops){let t=Math.max(0,Math.min(r.stops.length-1,Math.floor(r.at)+1)),n=e.stops.findIndex(e=>e.id===r.stops[t].id);n<0?r=void 0:(r.at+=n-t,r.stops=e.stops)}if(!r||t-r.now>5||n-r.at>3)return r={stops:e.stops,at:n,v:this.speed(e,n,t),now:t},this.known.set(e.id,r),n;let i=Math.max(0,t-r.now);return r.now=t,r.v+=(this.speed(e,r.at,t)-r.v)*(1-Math.exp(-i/1.5)),r.at=Math.min(e.stops.length-1,r.at+r.v*i),r.at}speed(e,t,n){let r=e.stops.length,i=Math.max(0,Math.min(r-1,Math.floor(t)+1)),a=1/this.net.ride(e,i),o=r=>(r-t)/Math.max(1,e.stops[r].arr-n);return Math.min(a*2.5,Math.max(o(i),i+1<r?o(i+1)*.5:0))}forget(e){for(let t of this.known.keys())e.has(t)||this.known.delete(t)}},z=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Ve=class{eased=new Map;sides=new Map;scratch=[];between(e,t,n,r){for(let i of r){if(i===e||i===t)continue;let r=this.sideOf(e,i,n),a=this.sideOf(i,t,0);if(r!==void 0&&a!==void 0&&r===a*(e.tx[n]*i.tx[0]+e.ty[n]*i.ty[0]<0?-1:1))return r}}sideOf(e,t,n){if(e.id<t.id)return this.sides.get(`${e.id}|${t.id}`);let r=this.sides.get(`${t.id}|${e.id}`);return r===void 0?void 0:r*(e.tx[n]*t.tx[0]+e.ty[n]*t.ty[0]<0?1:-1)}step(e,t,n,r){let i=[],a=new Set;for(let t=0;t<e.length;t++)for(let r=t+1;r<e.length;r++){let a=e[t].id>e[r].id,o=e[a?r:t],s=e[a?t:r],c=n*(o.n+s.n+2);Math.abs(o.x[0]-s.x[0])<c&&Math.abs(o.y[0]-s.y[0])<c&&i.push([o,s])}for(let r=0;r<12;r++)for(let[o,s]of i){let i=`${o.id}|${s.id}`;for(let c=0;c<o.n;c++)for(let l=0;l<s.n;l++){let u=o.tx[c],d=o.ty[c],f=s.tx[l],p=s.ty[l],m=u*f+d*p,h=Math.abs(m),g=Math.abs(u*p-d*f),_=d,v=-u,y=p,b=-f,x=o.x[c]-s.x[l],S=o.y[c]-s.y[l];if(Math.abs(x)>n*2.4||Math.abs(S)>n*2.4)continue;if(h<.55){if(r)continue;let e=o.id>s.id?o:s,i=e===o?c:l;e.up[i]=Math.max(e.up[i],t*1.4*(1-z(n*.75,n*1.9,Math.hypot(x,S))));continue}let C=x+_*o.off[c]-y*s.off[l],w=S+v*o.off[c]-b*s.off[l],T=Math.abs(C*u+w*d),E=n*(.5+.5*h)+t*.5*g,ee=1-z(E*.98,E+n*.95,T);if(ee<=0)continue;a.add(i);let D=C*_+w*v,te=t*(.5+.5*h)+n*.5*g*Math.min(1,ee*1.2)*.35+t*.12,O=this.sides.get(i);if(O===void 0){let n=x*_+S*v;O=Math.abs(n)>t*(m<0?.6:.12)?Math.sign(n):m<0||o.id>s.id?1:-1,O=this.between(o,s,c,e)??O,this.sides.set(i,O)}let k=(te-D*O)*ee*.5;k<=0||(o.off[c]+=O*k,s.off[l]-=O*k*(_*y+v*b))}}for(let e of this.sides.keys())a.has(e)||this.sides.delete(e);let o=new Set,s=1-Math.exp(-r/260);for(let n of e){o.add(n.id);let e=this.scratch;for(let t=0;t<n.n;t++)e[t]=(n.off[Math.max(0,t-1)]+n.off[t]*2+n.off[Math.min(n.n-1,t+1)])/4;let r=this.eased.get(n.id),i=!r||r.length!==n.n*2;i&&this.eased.set(n.id,r=new Float64Array(n.n*2));for(let a=0;a<n.n;a++){let o=Math.max(-3,Math.min(3,e[a]/t)),c=n.up[a]/t;i?(r[a]=o,r[n.n+a]=c):(r[a]+=(o-r[a])*s,r[n.n+a]+=(c-r[n.n+a])*s),n.off[a]=r[a]*t,n.up[a]=r[n.n+a]*t}}for(let e of this.eased.keys())o.has(e)||this.eased.delete(e)}},He=class{known=new Map;sunk(e){return!this.known.get(e)?.on}step(e,t,n,r,i,a){let o=e=>e.id===i?0:this.known.get(e.id)?.on?1:2,s=[...e].sort((e,t)=>o(e)-o(t)||(e.id<t.id?-1:1)),c=[],l=new Map;for(let e of s){let o=this.known.get(e.id),s=o&&!o.on?1.45:1.15,u=null,d=!0;for(let r of c){let i=this.meet(e,r.t,t*s,n*s);if(i){if(!a||i===`cross`||u||r.pals){d=!1;break}u=r}}let f=d||e.id===i;f&&(c.push({t:e,pals:+!!u}),u&&u.pals++);let p=o?Math.max(0,Math.min(1,o.size+(f?1:-1)*r/260)):+!!f;this.known.set(e.id,{on:f,size:p}),l.set(e.id,p*p*(3-2*p))}for(let e of this.known.keys())l.has(e)||this.known.delete(e);return l}meet(e,t,n,r){let i=r*(e.n+t.n);if(Math.abs(e.x[0]-t.x[0])>i||Math.abs(e.y[0]-t.y[0])>i)return null;let a=null;for(let i=0;i<e.n;i++)for(let o=0;o<t.n;o++){let s=e.x[i]-t.x[o],c=e.y[i]-t.y[o],l=Math.abs(e.tx[i]*t.tx[o]+e.ty[i]*t.ty[o]),u=Math.sqrt(Math.max(0,1-l*l)),d=Math.abs(s*e.tx[i]+c*e.ty[i]),f=Math.abs(s*e.ty[i]-c*e.tx[i]);if(!(d>r*(.5+.5*l)+n*.5*u||f>n*(.5+.5*l)+r*.5*u)){if(l<.8)return`cross`;a=`pass`}}return a}};function Ue(e,t){let n=e.course,r=e.t1-e.t0,i=t-e.t0;if(i>=r)return{x:e.x+n.vx1*(i-r),y:e.y+n.vy1*(i-r),vx:n.vx1,vy:n.vy1,up:e.up};let a=Math.max(0,i/r),o=a*a,s=o*a,c=2*s-3*o+1,l=s-2*o+a,u=s-o,d=(6*o-6*a)/r,f=3*o-4*a+1,p=3*o-2*a;return{x:c*e.fx+l*r*n.vx0+(1-c)*e.x+u*r*n.vx1,y:c*e.fy+l*r*n.vy0+(1-c)*e.y+u*r*n.vy1,vx:d*(e.fx-e.x)+f*n.vx0+p*n.vx1,vy:d*(e.fy-e.y)+f*n.vy0+p*n.vy1,up:n.up0+(e.up-n.up0)*a}}var We=[[.84,.28,.24],[.18,.44,.62],[.96,.92,.82],[.25,.62,.58]],Ge=e=>e-Math.floor(e),B=e=>Ge(Math.sin(e*127.1+3.7)*43758.547),Ke=class{m;net;mpw;ids;flocks=[0,1,2].map(e=>({x:0,y:0,a:0,n:5+e*2,seed:e*31+1,on:!1}));spots=[];pacer;passing=new Ve;crowd=new He;known=[];runs=new WeakMap;strips=[];live={trips:[],vehicles:new Map,planes:0,now:()=>Date.now()/1e3};drawn=[];berths=[];show={vehicles:!0,wildlife:!0,clouds:!0};selected=null;constructor(e,r,i,a){this.m=e,this.net=r,this.mpw=i,this.pacer=new Be(r),this.ids=Object.fromEntries(e.models.map((e,t)=>[e.name,t]));let o=new Map;for(let t of e.runways){let e=o.get(t.airport);(!e||Math.hypot(t.x1-t.x0,t.y1-t.y0)>Math.hypot(e.x1-e.x0,e.y1-e.y0))&&o.set(t.airport,t)}this.strips=[...o.values(),{x0:t(a[0][0]),y0:n(a[0][1]),x1:t(a[1][0]),y1:n(a[1][1])}]}step(e,t,n,r,i,a){let o=t.time,s=e.zoom,c=e.worldSize,l=this.mpw,u=Te(t);this.drawn=[],this.berths=[];let d=(t,n)=>e.toWorld(t,n),f=(e,t)=>Math.atan2(-t,e),p=(e,t,n,i)=>e===this.selected?(r(this.ids.halo,t,n,0,i/5,{anim:4,tint:[1,.95,.8],lift:.5}),{mark:.2,front:255}):{mark:0},m=this.live.now();if(this.live.trips!==this.known&&(this.known=this.live.trips,this.pacer.forget(new Set(this.known.map(e=>e.id)))),s>12&&this.show.vehicles){let e=Math.min(1,(s-12)/.4),t=oe(s)*e,a=s<13.6?2:s<15.6?3:4,o=y(de,s)*1.02,l=V*t/c,u=[];for(let e of this.live.trips){let n=this.pacer.step(e,m);if(n===null||!this.net.locate(e,n,a,l,this.spots))continue;let[r,s]=d(this.spots[0].x,this.spots[0].y);if(!i(r,s,V*t*a))continue;let c=Xe(this.net.routes.get(this.net.canon(e.route))?.color??`#9a9ea3`),f={x:[],y:[],width:Math.max(o*1.35,1.45*t),tint:c,hidden:0},p={trip:e,berth:f,id:e.id,n:a,x:new Float64Array(a),y:new Float64Array(a),tx:new Float64Array(a),ty:new Float64Array(a),off:new Float64Array(a),up:new Float64Array(a)};this.spots.forEach((e,t)=>{let[n,r]=d(e.x,e.y);p.x[t]=n+e.ox*o,p.y[t]=r-e.oy*o,p.tx[t]=e.hx,p.ty[t]=-e.hy});let h=a*3;this.net.locate(e,n,h,l*a/h,this.spots);for(let e of this.spots){let[t,n]=d(e.x,e.y);f.x.push(t+e.ox*o),f.y.push(n-e.oy*o)}this.berths.push(f),u.push(p)}let f=this.crowd.step(u,2.5*t,V*t,n,this.selected,s>15.4),h=u.filter(e=>f.get(e.id)>0);this.passing.step(h,2.5*t,V*t,n);for(let e of u){let n=t*f.get(e.id);e.berth.hidden=1-f.get(e.id);let i=this.net.routes.get(this.net.canon(e.trip.route)),o=e.berth.tint,c=this.crowd.sunk(e.id),l=[];for(let t=0;t<a;t++)l.push(e.x[t]+e.ty[t]*e.off[t],e.y[t]-e.tx[t]*e.off[t]);let u=p(e.id,l[0],l[1],V*t*.8);for(let i=0;i<a;i++){let c=i===a-1,d=Math.atan2(e.off[Math.max(0,i-1)]-e.off[Math.min(a-1,i+1)],V*t*(i===0||c?1:2));r(this.ids[s<13.4?`train-far`:i===0||c?`train-cab`:`train-car`],l[i*2],l[i*2+1],Math.atan2(e.ty[i],e.tx[i])-d+(c?Math.PI:0),n,{tint:o,lift:.8+e.up[i],front:253,...u})}this.drawn.push({id:e.id,kind:`train`,label:`${i?.name??e.trip.route} train`,route:i?.id??``,x:l[0],y:l[1],top:3.6*n+e.up[0],reach:V*t*(c?.4:.6),cars:l,sunk:c})}}if(s>16.9&&this.show.vehicles&&this.traffic(s,o,a,d,r,i),this.show.vehicles)for(let e of this.live.vehicles.values()){if(e.kind===`plane`)continue;let t=e.kind===`bus`;if(s<(t?14.2:10.8))continue;let n=Math.max(0,Math.min(1.15,(m-e.t0)/(e.t1-e.t0))),[a,o]=d(e.fx+(e.x-e.fx)*n,e.fy+(e.y-e.fy)*n);if(!i(a,o,60))continue;let c=t?j(s,1.7,l)*.8*Math.min(1,(s-14.2)/.4):j(s,2.2,l)*1.15;r(this.ids[t?`bus`:`ferry-nyc`],a,o,f(e.hx,e.hy),c,{anim:t?0:2+B(e.id.length)*.9,...p(e.id,a,o,5*c)}),this.drawn.push({id:e.id,kind:e.kind,label:e.label,route:e.route,x:a,y:o,top:3*c,reach:4*c,cars:[a,o]})}let h=m/60%30;if(this.show.vehicles)for(let[e,t]of[[`fWhitehall`,`fStGeorge`],[`fStGeorge`,`fWhitehall`]]){let n=Math.min(1,h/25),a=n*n*(3-2*n)*.3+n*.7,o=this.net.along(e,t,a);if(!o)continue;let c=3e-6,[u,m]=d(o.x-o.hy*c*Math.sin(n*Math.PI),o.y+o.hx*c*Math.sin(n*Math.PI));if(!i(u,m,80))continue;let g=j(s,4.5,l)*1.15;r(this.ids[`ferry-si`],u,m,f(o.hx,o.hy),g,{anim:2.3,...p(`si:${t}`,u,m,9*g)}),this.drawn.push({id:`si:${t}`,kind:`ferry`,label:`Staten Island Ferry`,route:`si-ferry`,x:u,y:m,top:5*g,reach:7*g,cars:[u,m]})}if(this.show.wildlife&&u<.9&&t.rain<.6&&this.m.moorings.forEach(([e,t,n,a],l)=>{if(s<a)return;let[u,p]=d(e,t);if(!i(u,p,n*1.2*c))return;let m=.035+B(l)*.03,h=B(l+7)*6.283,g=e=>Math.sin(e*m+h)+.4*Math.sin(e*m*2.3+h*2),_=e=>Math.cos(e*m*.83+h*1.7)+.35*Math.sin(e*m*1.9+h),v=e+g(o)*n*.7,y=t+_(o)*n*.7,[b,x]=d(v,y);if(!i(b,x,40))return;let S=g(o+.5)-g(o),C=_(o+.5)-_(o),w=Math.min(1,(s-a)/.3)*(1.5+B(l+3)*.5)*Math.min(1.9,Math.max(1,2**((s-a)*.5)));r(this.ids.sailboat,b,x,f(S,C),w,{anim:2+B(l+11)*.99,tint:We[l%4]})}),this.show.wildlife&&s>12.2&&u<.5&&t.rain<.5&&t.snow<.5)for(let t of this.flocks){let i=Math.hypot(e.width,e.height)*.62,[a,s]=d(t.x,t.y);if(!t.on||Math.hypot(a,s)>i*1.25){let n=B(o*.37+t.seed)*6.283,r=(B(o*.11+t.seed*3)-.5)*i;if(t.a=n,a=-Math.cos(n)*i-Math.sin(n)*r,s=-Math.sin(n)*i+Math.cos(n)*r,!t.on){let e=B(t.seed)*i*1.6;a+=Math.cos(n)*e,s+=Math.sin(n)*e,t.on=!0}t.x=e.x+a/c,t.y=e.y-s/c}t.a+=Math.sin(o*.23+t.seed)*.0035*n*.06;let l=30*n/1e3;t.x+=Math.cos(t.a)*l/c,t.y-=Math.sin(t.a)*l/c;for(let e=0;e<t.n;e++){let n=e+1>>1,i=e&1?1:-1,c=-n*17+Math.sin(o*.8+e*2+t.seed)*6,l=i*n*13+Math.cos(o*.6+e*1.3)*5,u=Math.cos(t.a),d=Math.sin(t.a);r(this.ids.bird,a+c*u-l*d,s+c*d+l*u,t.a+Math.sin(o+e)*.12,2.5+B(e+t.seed)*.7,{lift:64+Math.sin(o*.7+e)*5,anim:3+B(e*3+t.seed)*.99,airborne:!0})}}let g=m-this.live.planes<90;if(g&&this.show.vehicles&&s>10.9)for(let e of this.live.vehicles.values()){if(e.kind!==`plane`)continue;let t=Ue(e,m),[n,a]=d(t.x,t.y),o=1+150*(1-Math.exp(-t.up/7e3)),c=Math.hypot(t.vx,t.vy)*l<12;if(!i(n,a,180))continue;let u=Math.max(1.5,b(s,l)*4.5);r(this.ids.plane,n,a,c?f(e.hx,e.hy):f(t.vx,t.vy),u,{lift:o,airborne:t.up>0,mark:e.id===this.selected?.2:0}),this.drawn.push({id:e.id,kind:`plane`,label:e.label,route:``,x:n,y:a,up:o,top:0,reach:3.5*u,cars:[n,a]})}!g&&this.show.wildlife&&s>10.9&&this.strips.forEach((e,t)=>{let n=Math.hypot(e.x1-e.x0,e.y1-e.y0),a=(e.x1-e.x0)/n,c=(e.y1-e.y0)/n;for(let u of[0,.5]){let p=Ge(o/46+t*.31+u),m=u===0,h=m?p:1-p,g=h<.2?(h/.2)**2*n*.75:n*.75+(h-.2)*n*5.5,_=m?1:-1,v=m?e.x0:e.x1,y=m?e.y0:e.y1,x=Math.max(0,h-.2),[S,C]=d(v+a*_*g,y+c*_*g);if(!i(S,C,150))continue;let w=Math.min(1,(1-h)*6,.25+h*20);r(this.ids.plane,S,C,f(a,c),Math.max(1.5,b(s,l)*4.5)*w,{lift:1+Math.min(150,x*260),airborne:x>.02})}});let _=Math.min(1,t.cloud*1.1),v=Math.max(0,Math.min(1,(14.3-s)/.9));if(this.show.clouds&&_>.15&&v>0){let n=22e-5,a=o*26e-7*(.5+t.wind),l=e.width*.85/c,u=e.height*1.1/c;for(let t=Math.floor((e.y-u)/n);t<=(e.y+u)/n;t++)for(let o=Math.floor((e.x-l-a)/n);o<=(e.x+l-a)/n;o++){let e=o*71+t*913,c=Math.min(1,(s-10.2-B(e+2)*2.1)/.4)*v*Math.min(1,(_*.85-B(e))*8);if(c<=0)continue;let[l,u]=d((o+.15+B(e+1)*.7)*n+a,(t+.15+B(e+3)*.7)*n),f=.75+B(e+4)*.6;i(l,u,220)&&r(this.ids[B(e+5)<.5?`cloud-a`:`cloud-b`],l,u,B(e+6)*.9-.45,5.4*f*2**((s-12.4)*.4)*Math.min(1,c),{lift:130+f*30,airborne:!0,shadow:!1})}}}traffic(e,t,n,r,i,a){let o=b(e,this.mpw),s=Math.max(o*1.12,2.7);for(let o of n)o.head.drives.forEach(([n,c,l],u)=>{let d=1/2**o.z,f=o.x*13+o.y*57+u*7,p=this.runs.get(l);if(!p){p=new Float64Array(l.length/2);for(let e=1;e<p.length;e++)p[e]=p[e-1]+Math.hypot(l[e*2]-l[e*2-2],l[e*2+1]-l[e*2-1])*d*this.mpw;this.runs.set(l,p)}let m=p[p.length-1],h=Math.max(1,Math.floor(m/qe)),g=6+B(f)*4,_=pe(n,e),v=e=>{let t=Math.max(0,Math.min(m,e)),n=1;for(;n<p.length-1&&p[n]<t;)n++;let i=(t-p[n-1])/(p[n]-p[n-1]||1);return r((o.x+l[n*2-2]+(l[n*2]-l[n*2-2])*i)*d,(o.y+l[n*2-1]+(l[n*2+1]-l[n*2-1])*i)*d)};for(let n=0;n<h;n++){let r=B(f+n*3.7+1),o=Math.min(1,(e-16.9-1.5*r**.6)/.15);if(o<=0)continue;let l=Ge(t*g/m+(n+r*.4)/h)*m,[u,d]=v(l+1.4),[p,y]=v(l-1.4),b=(u+p)/2,x=(d+y)/2;if(!a(b,x,20))continue;let S=Math.hypot(u-p,d-y)||1,C=(u-p)/S,w=(d-y)/S,T=_*(c?B(f+2)<.5?-.1:.1:.14),E=Je[Math.floor(B(f+n*5.1+3)*Je.length)];i(this.ids.car,b+w*T,x-C*T,Math.atan2(w,C),s*o*Math.min(1,l/9,(m-l)/9),{tint:E})}})}},qe=85,Je=[[.93,.92,.89],[.2,.21,.24],[.55,.58,.62],[.72,.2,.18],[.2,.36,.58],[.98,.76,.16],[.98,.76,.16],[.35,.5,.42],[.85,.83,.78]],V=5.9,Ye=new Map;function Xe(e){let t=Ye.get(e);if(!t){let n=parseInt(e.slice(1),16);Ye.set(e,t=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255])}return t}var Ze=class{data;labels=[];marked=!1;selected=!1;matched=!1;hovered=!1;show=0;pop=0;lift=0;sx=0;sy=0;top=0;half=0;seen=!1;temporary=!1;local=!1;constructor(e){this.data=e}},Qe=(e,t,n)=>{let r=e+(t-e)*n;return Math.abs(r-t)<.004?t:r},$e=class{manifest;rise;nodes;byId=new Map;labels;searching=!1;dropped;constructor(e,t){this.manifest=e,this.rise=t,this.dropped=this.modelIndex(`pin-drop`),this.nodes=e.nodes.map(e=>new Ze(e));for(let e of this.nodes)this.byId.set(e.data.id,e);this.labels=[];for(let t of e.labels)t.node===void 0?this.labels.push(t):this.nodes[t.node].labels.push(t)}modelIndex(e){return this.manifest.models.findIndex(t=>t.name===e)}add(e,t,n,r,i,a={}){let o=this.byId.get(e);if(o)return o;let s=this.modelIndex(n),c=this.manifest.models[s],l=new Ze({id:e,kind:`venue`,name:t,model:s,x:r,y:i,rot:0,birth:99,rank:2,height:c.height,radius:c.radius,scale:1,unitMeters:0,span:0,...a});return l.temporary=!0,l.labels=[{text:t,x:r,y:i,kind:n===`pin-drop`?`pin`:`venue`,min:0,max:24,rank:0}],this.nodes.push(l),this.byId.set(e,l),l}adopted=new Map;shops(e,t){let n=new Set(t>16.1?e.filter(e=>e.head?.pois.length).map(e=>e.key):[]);for(let[e,t]of this.adopted)if(!n.has(e)){for(let e of t)e.local=!1,e.temporary=!0,this.forced(e)||this.remove(e);this.adopted.delete(e)}for(let t of e){if(!n.has(t.key)||this.adopted.has(t.key))continue;let e=1/2**t.z;this.adopted.set(t.key,t.head.pois.map(([n,r,i,a,o,s,c,l,u,d,f])=>{let p=parseInt(l.slice(1),16),m=this.manifest.bases[c],h=this.add(n,r,`pin-${i}`,(t.x+a)*e,(t.y+o)*e);return h.temporary=!1,h.local=!0,Object.assign(h.data,{venue:i,x:(t.x+a)*e,y:(t.y+o)*e,rot:s,base:c,tint:[p>>16&255,p>>8&255,p&255],birth:u,rank:4,scale:M,height:m.top+3.5,website:d,address:f}),h.labels=[{text:r,x:h.data.x,y:h.data.y,kind:`venue`,min:u+.35,max:24,rank:4}],h}))}}remove(e){let t=this.nodes.indexOf(e);t>=0&&this.nodes.splice(t,1),this.byId.delete(e.data.id)}unit(e,t,n){let r=e.data;return this.ease(r,t)*(r.kind===`landmark`?O(t,r.unitMeters,r.scale,n):Math.max((r.base===void 0?A:re)(t)*r.scale,r.base===void 0?0:b(t,n)*(r.scale<1?1.1:1.45)))*(1+e.pop*.42)}ease(e,t){return e.full===void 0||t>=e.full?1:.66+.34*Math.max(0,(t-e.birth)/(e.full-e.birth))**2}due(e,t){if(this.rise)return+(t>e.birth&&(!e.away||t<e.away[0]||t>e.away[1]));let n=e=>Math.max(0,Math.min(1,(t-e)/ge));return e.away?Math.max(n(e.birth)*(1-n(e.away[0]-ge)),n(e.away[1])):n(e.birth)}forced(e){return e.marked||e.selected||e.matched}step(e,t){let n=!1,r=1-Math.exp(-e/70);for(let i=this.nodes.length-1;i>=0;i--){let a=this.nodes[i],o=a.data,s=this.forced(a)?1:this.due(o,t);this.searching&&o.kind===`venue`&&!this.forced(a)&&(s=0);let c=o.model===this.dropped,l=c?0:a.selected?1:a.matched?.5:a.hovered?.35:0,u=c?0:(a.selected?10:0)+(a.marked?11:0)+(a.matched?4:0);this.rise?(a.show+=Math.sign(s-a.show)*Math.min(Math.abs(s-a.show),e/280),n||=a.show!==s):Math.abs(s-a.show)>.02&&a.show!==s?(a.show=Qe(a.show,s,r),n||=a.show!==s):a.show=s,a.pop=Qe(a.pop,l,r),a.lift=Qe(a.lift,u,r),(a.pop!==l||a.lift!==u)&&(n=!0),a.temporary&&s===0&&a.show===0&&this.remove(a)}return n}pick(e,t){let n=null,r=1e9;for(let i of this.nodes){if(!i.seen||i.show<.3||e<i.sx-i.half-5||e>i.sx+i.half+5||t<i.top-5||t>i.sy+i.half*.6+5)continue;let a=Math.hypot(e-i.sx,t-(i.sy+i.top)/2)/(i.half+10)+(i.data.span?1.5:0);a<r&&(r=a,n=i)}return n}},et=4.5,tt={subway:3,ferry:14},nt=e=>e.replace(/[NS]$/,``),rt=(e,t)=>e<t?`${e}|${t}`:`${t}|${e}`,it=class{m;stations;routes=new Map;stationOf=new Map;seg=new Map;len=new Map;edges;before;constructor(e){this.m=e;let t=e.transit;this.stations=t.stations,this.before=t.before;for(let e of t.routes)this.routes.set(e.id,e);t.stations.forEach((e,t)=>e.stops.forEach(e=>this.stationOf.set(e,t))),this.edges=t.stations.map(()=>[]);for(let e of t.segments){this.seg.set(rt(e.a,e.b),e);let t=this.stationOf.get(e.a),n=this.stationOf.get(e.b);if(t!==void 0&&n!==void 0)for(let r of e.routes)this.edges[t].push({to:n,route:r,t:e.t,seg:e}),this.edges[n].push({to:t,route:r,t:e.t,seg:e})}}lengths(e){let t=this.len.get(e);if(t)return t;let n=e.pts.length/4;t=new Float64Array(n);for(let r=1;r<n;r++)t[r]=t[r-1]+Math.hypot(e.pts[r*4]-e.pts[r*4-4],e.pts[r*4+1]-e.pts[r*4-3]);return this.len.set(e,t),t}at(e,t,n){let r=this.lengths(e),i=r.length,a=r[i-1],o=Math.max(0,Math.min(a,t?n:a-n)),s=1;for(;s<i-1&&r[s]<o;)s++;let c=(o-r[s-1])/(r[s]-r[s-1]||1),l=e.pts,u=(s-1)*4,d=s*4,f=t?1:-1,p=(l[d]-l[u])*f,m=(l[d+1]-l[u+1])*f,h=Math.hypot(p,m)||1;return{x:l[u]+(l[d]-l[u])*c,y:l[u+1]+(l[d+1]-l[u+1])*c,ox:l[u+2]+(l[d+2]-l[u+2])*c,oy:l[u+3]+(l[d+3]-l[u+3])*c,hx:p/h,hy:m/h}}canon(e){return e===`FX`?`F`:e.replace(`X`,``)}stationAt(e){return this.stationOf.get(nt(e))}progress(e,t){let n=e.stops.findIndex(e=>Math.max(e.arr,e.dep)>t);if(n<0)return null;let r=e.stops[n],i=n>0?e.stops[n-1].dep:r.arr-(this.leg(e,0)?.seg.t??90);return n-1+Math.max(0,Math.min(1,(t-i)/Math.max(20,r.arr-i)))}ride(e,t){return Math.max(20,this.leg(e,t)?.seg.t??90)}leg(e,t){let n=e.stops[t],r=t>0?e.stops[t-1].id:this.before[`${this.canon(e.route)}|${n.id}`];if(!r)return null;let i=nt(r),a=this.seg.get(rt(i,nt(n.id)));return a?{seg:a,from:i}:null}locate(e,t,n,r,i){i.length=0;let a=Math.max(0,Math.min(e.stops.length-1,Math.floor(t)+1)),o=this.leg(e,a);if(!o)return!1;let{seg:s,from:c}=o,l=this.lengths(s),u=l[l.length-1],d=Math.max(0,Math.min(1,t-(a-1)));d=d*d*(3-2*d)*.55+d*.45;let f=d*u,p=(a>1?e.stops[a-2].id:a===1?this.before[`${this.canon(e.route)}|${e.stops[0].id}`]:void 0)??(a===0?this.before[`${this.canon(e.route)}|${this.before[`${this.canon(e.route)}|${e.stops[0].id}`]}`]:void 0),m=p?this.seg.get(rt(nt(p),c)):void 0,h=e=>{if(e>=0||!m)return this.at(s,s.a===c,e);let t=this.lengths(m);return this.at(m,m.b===c,t[t.length-1]+e)};for(let e=0;e<n;e++){let t=f-r*(e+.5),n=h(t+r*.34),a=h(t-r*.34),o=n.x-a.x,s=n.y-a.y,c=Math.hypot(o,s);i.push({x:(n.x+a.x)/2,y:(n.y+a.y)/2,ox:(n.ox+a.ox)/2,oy:(n.oy+a.oy)/2,hx:c>1e-12?o/c:n.hx,hy:c>1e-12?s/c:n.hy})}return!0}along(e,t,n){let r=this.seg.get(rt(e,t));if(!r)return null;let i=this.lengths(r);return this.at(r,r.a===e,n*i[i.length-1])}reach(e){let t=new Map,n=new Map,r=[],i=e=>{let n=`${e.s}|${e.r}`;if((t.get(n)??1e9)<=e.cost)return;t.set(n,e.cost);let i=r.push(e)-1;for(;i>0;){let e=i-1>>1;if(r[e].cost<=r[i].cost)break;[r[e],r[i]]=[r[i],r[e]],i=e}},a=()=>{let e=r[0],t=r.pop();if(r.length){r[0]=t;let e=0;for(;;){let t=e*2+1;if(t>=r.length||(t+1<r.length&&r[t+1].cost<r[t].cost&&t++,r[e].cost<=r[t].cost))break;[r[e],r[t]]=[r[t],r[e]],e=t}}return e};for(i({cost:0,stops:0,legs:[],s:e,r:``});r.length;){let e=a();if(!(e.cost>(t.get(`${e.s}|${e.r}`)??1e9))){n.has(e.s)||n.set(e.s,{minutes:e.cost,stops:e.stops,legs:e.legs,transfers:Math.max(0,e.legs.length-1)});for(let t of this.edges[e.s]){let n=t.route!==e.r,r=n?tt[this.routes.get(t.route).mode]+(e.r?et:0):0,a=n?[...e.legs,{route:t.route,to:t.to}]:[...e.legs.slice(0,-1),{route:t.route,to:t.to}];i({cost:e.cost+t.t/60+r,stops:e.stops+1,legs:a,s:t.to,r:t.route})}}}return n}highlight(e,t){let n=new Set(this.stations[e].routes),r=new Map,i=new Map,a=new Set([e]),o=new Set,s=(e,t,n,r,i)=>{let a=new Map([[t,i]]),o=[t];for(;o.length;){let t=o.shift();for(let i of this.edges[t])if(i.route===e){let s=this.lengths(i.seg),c=a.get(t),l=this.stationOf.get(i.seg.a)===t;n.has(i.seg)||n.set(i.seg,{route:e,d:l?c:-(c+s[s.length-1])}),a.has(i.to)||(a.set(i.to,c+s[s.length-1]),r.add(i.to),o.push(i.to))}}};for(let t of n)s(t,e,r,a,0);for(let e of a)for(let t of this.stations[e].routes)n.has(t)||s(t,e,i,o,1e-5);let c=[],l=[],u=[],d=(e,n,r,i)=>{let a=e.pts,o=a.length/4,s=this.lengths(e),d=_e(this.routes.get(n).color);for(let e=0;e<o;e++){let n=Math.max(0,e-1)*4,f=Math.min(o-1,e+1)*4,p=-(a[f+1]-a[n+1]),m=a[f]-a[n],h=Math.hypot(p,m)||1;p/=h,m/=h;let g=r>=0?r+s[e]:-r-s[e];for(let n of[1,-1])c.push(a[e*4]-t[0],a[e*4+1]-t[1],a[e*4+2],a[e*4+3],p*n,m*n,n,g,i,0),u.push(d[0],d[1],d[2]);if(e){let e=c.length/10-4;l.push(e,e+1,e+2,e+1,e+3,e+2)}}};for(let[e,t]of i)r.has(e)||d(e,t.route,t.d,.3);for(let[e,t]of r)d(e,t.route,t.d,1);let f=new ArrayBuffer(c.length/10*40),p=new Float32Array(f),m=new Uint8Array(f);for(let e=0;e<c.length/10;e++){for(let t=0;t<9;t++)p[e*10+t]=c[e*10+t];for(let t=0;t<3;t++)m[e*40+36+t]=Math.round(u[e*3+t]*255);m[e*40+39]=255}return{vertices:new Uint8Array(f),indices:Uint32Array.from(l),directStops:a,secondStops:o}}},at=(e,t,n)=>t*e.n>=e.x&&t*e.n<e.x+1&&n*e.n>=e.y&&n*e.n<e.y+1,ot=150,st=10,ct=1.75,lt=5,ut=200;async function dt(e,t){let n=await fetch(e);if(!n.ok||!n.body)throw Error(`${e}: ${n.status}`);let r=Number(n.headers.get(`Content-Length`)),i=0,a=n.body;return t&&r&&(a=a.pipeThrough(new TransformStream({transform(e,n){i+=e.byteLength,t(Math.min(1,i/r)),n.enqueue(e)}}))),new Response(a.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}var ft=class{device;base;manifest;all=new Map;roots=[];visible=[];parts=[];missing=0;frame=0;loading=0;ready=new Set;wanted=[];inView=()=>!0;onLoad=()=>{};constructor(e,t,n){this.device=e,this.base=t,this.manifest=n;for(let e of n.tiles){let[t,n,r]=e.split(`/`).map(Number);this.all.set(e,{key:e,z:t,x:n,y:r,state:`idle`,children:[],parent:null,lastUsed:0,lastDrawn:0,priority:0})}for(let e of this.all.values()){let t=this.all.get(`${e.z-1}/${e.x>>1}/${e.y>>1}`);t?(e.parent=t,t.children.push(e)):this.roots.push(e)}}update(e,t,n){this.frame++,this.visible=[],this.parts=[],this.wanted=[],this.missing=0;let r=e.worldSize,i=e.distance,a=e.eye(),o=(n,i=0,a=0,o=1,s=1.12)=>{let c=1/2**n.z,[l,u]=e.toWorld((n.x+i)*c,(n.y+a)*c),d=c*r*o,f=!0,p=!0,m=!0,h=!0;for(let e=0;e<8;e++){let n=l+(e&1?d:0),r=u-(e&2?d:0),i=e&4?130:0,a=t[0]*n+t[4]*r+t[8]*i+t[12],o=t[1]*n+t[5]*r+t[9]*i+t[13],c=t[3]*n+t[7]*r+t[11]*i+t[15],g=Math.abs(c)*s;a>-g&&(f=!1),a<g&&(p=!1),o>-g&&(m=!1),o<g&&(h=!1)}return!(f||p||m||h)};this.inView=o;let s=t=>{if(t.children.length<4)return 0;let s=1/2**t.z,[c,l]=e.toWorld((t.x+.5)*s,(t.y+.5)*s),u=s*r/2,d=Math.max(Math.abs(a[0]-c)-u,0),f=Math.max(Math.abs(a[1]-l)-u,0),p=Math.max(0,Math.log2(Math.hypot(d,f,a[2])/i)-.12);return t.z<Math.floor(e.zoom-p+1e-6)?2:t.z<Math.floor(n-p+1e-6)&&t.children.every(e=>e.state===`ready`||!o(e))?1:0},c=(e,t)=>{e.state===`idle`&&e.lastUsed!==this.frame&&(e.priority=t,this.wanted.push(e)),e.lastUsed=this.frame},l=(e,t=1,n=0,r=0)=>{e.lastDrawn!==this.frame&&this.visible.push(e),e.lastUsed=e.lastDrawn=this.frame,this.parts.push({t:e,n:t,x:n,y:r})},u=(e,t)=>o(e)&&(s(e)?e.children.some(e=>u(e,t)):e.state===`ready`||t>0&&e.children.some(e=>u(e,t-1))),d=(e,t,n)=>{if(!o(e))return;let r=s(e);if(!r&&e.state===`ready`)l(e);else if((r||n>0)&&u(e,n)){let i=e.state===`ready`?e:t;for(let t of e.children)d(t,i,r?n:n-1)}else if(e.state===`ready`)l(e);else if(t){let n=2**(e.z-t.z);l(t,n,e.x-t.x*n,e.y-t.y*n)}},f=(e,t,n)=>{if(!o(e,0,0,1,t))return;let r=s(e);if(c(e,r===2?n+100-e.z:n),r!==2&&!n&&e.state!==`ready`&&e.state!==`failed`&&this.missing++,r)for(let r of e.children)f(r,t,n)};for(let e of this.roots)d(e,null,2),f(e,1.12,0);for(let e of this.roots)f(e,ct,ut);this.pump(),this.evict()}pump(){for(this.wanted.sort((e,t)=>e.priority-t.priority);this.loading<st&&this.wanted.length;){let e=this.wanted.shift();if(e.state===`idle`){if(e.priority>=ut&&this.loading>=lt)break;e.state=`loading`,this.loading++,dt(`${this.base}/${e.key}.clay?v=${this.manifest.version}`).then(t=>this.upload(e,t)).catch(t=>{console.warn(t),e.state=`failed`}).finally(()=>{this.loading--,this.onLoad()})}}}upload(e,t){let n=new DataView(t);if(n.getUint32(0,!0)!==0x59414c43)throw Error(`${e.key}: not a clay tile`);let r=n.getUint32(8,!0),i=12+r,a=JSON.parse(new TextDecoder().decode(new Uint8Array(t,12,r))),o=e=>new Uint8Array(t,i+a.sections[e][0],a.sections[e][1]),s=this.device;e.head=a,a.fillCount&&(e.fillV=s.createBuffer(`vertex`,o(`fillV`)),e.fillI=s.createBuffer(`index`,o(`fillI`))),a.edgeCount&&(e.edgeV=s.createBuffer(`vertex`,o(`edgeV`)),e.edgeI=s.createBuffer(`index`,o(`edgeI`))),a.sections.lineI[1]&&(e.lineV=s.createBuffer(`vertex`,o(`lineV`)),e.lineI=s.createBuffer(`index`,o(`lineI`)));let c=o(`inst`);if(c.byteLength){e.inst=s.createBuffer(`vertex`,c);let t=e.things=new Float32Array(c.slice().buffer);e.runs=a.runs.map(e=>({proto:e.proto,cell:e.cell,offset:e.start*48,births:Float32Array.from({length:e.count},(n,r)=>t[(e.start+r)*48/4+3])}))}else e.runs=[];e.state=`ready`,this.ready.add(e)}evict(){if(this.ready.size<=ot)return;let e=[...this.ready];e.sort((e,t)=>e.lastUsed-t.lastUsed);for(let t of e.slice(0,e.length-ot)){if(t.lastUsed>=this.frame-1)break;for(let e of[`fillV`,`fillI`,`edgeV`,`edgeI`,`lineV`,`lineI`,`inst`])t[e]?.destroy(),t[e]=void 0;t.things=void 0,t.state=`idle`,this.ready.delete(t)}}},pt=150,mt=140,ht=396,gt=652,_t=668,vt=672,yt=6144,bt=256,xt=384,St=.0125,Ct=.24,wt=1.25,Tt=14.6,Et=14,Dt=150,Ot=.6,kt=[{stride:24,step:`vertex`,attributes:[{location:0,format:`snorm8x4`,offset:0},{location:1,format:`sint16x4`,offset:4},{location:2,format:`snorm8x4`,offset:12},{location:3,format:`unorm8x4`,offset:16},{location:4,format:`sint16x2`,offset:20}]},{stride:48,step:`instance`,attributes:[{location:5,format:`float32x4`,offset:0},{location:6,format:`float32x4`,offset:16},{location:7,format:`unorm8x4`,offset:32},{location:8,format:`uint8x4`,offset:36},{location:9,format:`float32x2`,offset:40}]}],At=[{stride:8,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`uint8x4`,offset:4}]}],jt=[{stride:12,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`snorm8x4`,offset:4},{location:2,format:`uint8x4`,offset:8}]}],Mt=[{stride:16,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`snorm8x4`,offset:4},{location:2,format:`uint8x4`,offset:8},{location:3,format:`uint16x2`,offset:12}]}],Nt=[{stride:40,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32x2`,offset:16},{location:3,format:`float32x3`,offset:24},{location:4,format:`unorm8x4`,offset:36}]}],Pt=[{stride:28,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32x2`,offset:16},{location:3,format:`unorm8x4`,offset:24}]}],Ft=[{stride:16,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8}]}],It={msaa:!0,shadow:2048,shadowSoft:2,occlusion:!0,shadeEvery:2,hold:0,mesh:1,trees:!0,grain:!0,weather:!0,streets:!0,vehicles:!0,wildlife:!0,clouds:!0},Lt=384,Rt={constant:8,slope:4},zt=4,Bt=2,Vt=24,Ht=40,Ut=1.25,Wt=1.5,Gt=5,Kt=[1,1,1],qt=[1,.7,.16],Jt=class e{device;manifest;q;city;tiles;labels;pipes;elevationTex;hills=null;surface;painting=!1;frameBuf;drawBuf;frame=new Float32Array(vt);draws=new Float32Array(xt*bt/4);drawCount=0;shadowTex;occlTex;occlTmp;occlDepth;grainTex;modelV;modelI;dynBuf;dynData=new ArrayBuffer(yt*48);dyn=[];berthV=null;berthI=null;berthRoom=0;berthCount=0;routeV=null;routeI=null;routeCount=0;scene;net;life;env=ve();miniature=!1;photo=null;halo;entrance;mpw;batches=[];foliage=new Set;props=new Set;trains=new Set;shadeKey=``;shadeAge=0;shadeReach=0;shade={x:0,y:0,ws:1,light:o(),occl:o()};sheetKey=``;sheetAge=0;sheet={x:0,y:0,ws:1,vp:o()};last={x:0,y:0,ws:1};words=new Map;signs=new Map;tints=new Map;growth=new ze;grown=NaN;sized=0;stood=``;static async create(t,n,r,i,a,o,s){let c=await(await fetch(`${n}/map.json`)).json();s(.35);let l=await dt(`${n}/models.bin?v=${c.version}`,e=>s(.35+.65*e));return new e(t,n,c,l,r,i,a,o)}constructor(e,t,n,r,i,o,s,c){this.device=e,this.manifest=n,this.q=s,this.city=c,this.mpw=a(n.center[1]),n.models.forEach((e,t)=>{/^(tree|conifer|bush|graves|umbrella|headstone|obelisk)/.test(e.name)&&this.foliage.add(t),(this.foliage.has(t)||/^(mausoleum|sailboat)$/.test(e.name))&&this.props.add(t),e.name.startsWith(`train`)&&this.trains.add(t)}),this.tiles=new ft(e,t,n),this.scene=new $e(n,c.rise),this.net=new it(n),this.life=new Ke(n,this.net,this.mpw,c.runway),this.halo=this.scene.modelIndex(`halo`),this.entrance=this.scene.modelIndex(`entrance`),this.labels=new Le(e,i,o);let l=(t,n,r,i,a,o,s)=>e.createPipeline({label:t,shader:n,buffers:r,blend:i,depth:a,cull:o,depthBias:s});this.pipes={terrain:l(`terrain`,`terrain`,[{stride:8,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0}]}],`none`,`test-write`,`none`),fill:l(`fill`,`fill`,At,`none`,`test`,`none`,Rt),edge:l(`edge`,`edge`,jt,`alpha`,`test`,`none`,Rt),line:l(`line`,`line`,Mt,`alpha`,`test`,`none`,Rt),ground:l(`ground`,`ground`,[],`multiply`,`test`,`none`,Rt),model:l(`model`,`model`,kt,`none`,`test-write`,`back`),rising:l(`rising`,`model`,kt,`alpha`,`test-write`,`back`),shadow:l(`shadow`,`model_shadow`,kt,`none`,`test-write`,`back`,{constant:3,slope:2}),occl:l(`occlusion`,`model_occl`,kt,`none`,`test-write`,`back`),blur:l(`blur`,`blur`,[],`none`,`off`,`none`),route:l(`route`,`route`,Nt,`alpha`,`test`,`none`,Rt),berth:l(`berth`,`berth`,Pt,`alpha`,`test`,`none`,Rt),weather:l(`weather`,`weather`,[],`alpha`,`off`,`none`),label:l(`label`,`label`,Ft,`alpha`,`off`,`none`),lensIn:l(`lens in`,`lens_in`,[],`none`,`off`,`none`),lensBlur:l(`lens blur`,`lens_blur`,[],`none`,`off`,`none`),lensOut:l(`lens out`,`lens_out`,[],`none`,`off`,`none`),lettering:l(`lettering`,`label`,Ft,`alpha`,`test`,`none`,Rt)},this.elevationTex=e.createTexture(1,1,`rgba8`,`linear-clamp`),this.frameBuf=e.createBuffer(`uniform`,vt*4),this.drawBuf=e.createBuffer(`uniform`,xt*bt),this.shadowTex=this.makeShadow(),this.occlTex=e.createTexture(Lt,Lt,`rgba8`,`linear-clamp`),this.occlTmp=e.createTexture(Lt,Lt,`rgba8`,`linear-clamp`),this.occlDepth=e.createTexture(Lt,Lt,`depth24`,`linear-clamp`),this.grainTex=e.createTexture(256,256,`rgba8`,`linear-repeat`,{mipmaps:!0}),e.writeTexture(this.grainTex,0,0,256,256,$t(256)),e.generateMipmaps(this.grainTex),this.modelV=e.createBuffer(`vertex`,new Uint8Array(r,0,n.vertexBytes)),this.modelI=e.createBuffer(`index`,new Uint16Array(r,n.vertexBytes)),this.dynBuf=e.createBuffer(`vertex`,this.dynData.byteLength),me.forEach((e,t)=>{this.frame.set([e.pattern,0,0,0],mt+t*4+128)})}setElevation(e){this.elevationTex.destroy(),this.elevationTex=this.device.createTexture(I,L,`rgba8`,`linear-clamp`),this.device.writeTexture(this.elevationTex,0,0,I,L,e.pixels),this.hills={count:0,frame:this.device.createBuffer(`uniform`,vt*4),size:``}}mesh(e){let t=this.hills,n=`${e.width}x${e.height}`,r=this.device;if(t.size===n)return t;let i=e.width*Ut,a=e.height*Wt,o=Math.max(Gt,Math.sqrt(i*a/6e4)),s=Math.ceil(i/o),c=Math.ceil(a/o),l=[],u=[];for(let e=0;e<=c;e++)for(let t=0;t<=s;t++){l.push((t*2/s-1)*Ut/Wt,e*2/c-1);let n=e*(s+1)+t;t&&e&&u.push(n-s-2,n-s-1,n-1,n-1,n-s-1,n)}return t.v?.destroy(),t.i?.destroy(),t.v=r.createBuffer(`vertex`,new Float32Array(l)),t.i=r.createBuffer(`index`,new Uint16Array(u)),t.count=u.length,t.size=n,t}film(e,t){let n=Math.round(e.width*t),r=Math.round(e.height*t),i=this.photo;if(i&&i.sharp.width===n&&i.sharp.height===r)return i;this.develop();let a=Math.min(1,wt/t),o=(e,t)=>this.device.createTexture(Math.round(n*e),Math.round(r*e),t,`linear-clamp`);return this.photo={sharp:o(1,`rgba8`),depth:o(1,`depth24`),small:o(a,`rgba8`),blurred:o(a,`rgba8`)}}develop(){if(this.photo)for(let e of Object.values(this.photo))e.destroy();this.photo=null}towers=(e,t)=>{let n=this.manifest.tall,r=(e-n.x)/n.cell-.5,i=(t-n.y)/n.cell-.5,a=Math.floor(r),o=Math.floor(i),s=(e,t)=>e<0||t<0||e>=n.cols||t>=n.rows?0:(n.digits.charCodeAt(t*n.cols+e)-48)/9;return p(p(s(a,o),s(a+1,o),r-a),p(s(a,o+1),s(a+1,o+1),r-a),i-o)};makeShadow(){let e=this.q.shadow||64;return this.device.createTexture(e,e,`depth24`,`compare`)}setQuality(e){let t=(e.shadow||64)!==this.shadowTex.width;this.q={...e},this.life.show={vehicles:e.vehicles,wildlife:e.wildlife,clouds:e.clouds},t&&(this.shadowTex.destroy(),this.shadowTex=this.makeShadow()),this.shadeKey=this.sheetKey=``}focusStation(e){if(this.routeV?.destroy(),this.routeI?.destroy(),this.routeV=this.routeI=null,this.routeCount=0,e===null)return null;let t=this.net.highlight(e,this.manifest.center);return t.indices.length&&(this.routeV=this.device.createBuffer(`vertex`,t.vertices),this.routeI=this.device.createBuffer(`index`,t.indices),this.routeCount=t.indices.length),t}relabel(){this.labels.clear()}pickLabel(e,t){return this.labels.pick(e,t)}nodeOf(e){return this.scene.nodes.find(t=>t.labels.includes(e))??null}pushDraw(e){return this.drawCount>=xt?383:(this.draws.set(e,this.drawCount*bt/4),this.drawCount++)}ease(e,t){let n=e-this.grown;if(!(Math.abs(n)<2))this.grown=e;else{let r=f(n*Math.exp(-t/Dt),-.6,Ot);this.grown=Math.abs(r)<.002?e:e-r}this.sized=e-(e-this.grown)*(1-m(16.2,17.4,e))}get held(){return this.city.rise?this.growth.high:this.grown-this.q.hold}scaleOf(e){let t=e.children.length||e.z>=this.manifest.maxLevel?this.sized:Math.min(this.sized,he(e.z)),n=T(t,this.mpw),r=2**(this.sized-t);return{unit:n.unit*r,prop:n.prop*r,pow:n.pow,heightBoost:n.heightBoost}}pickThing(e,t,n){let{from:a,dir:o}=e.ray(t,n),s=e.worldSize,c=this.cut(e.zoom)||1/0,l=this.held,u=e=>(e-a[2])/Math.min(o[2],-.05),d=u(700+e.relief),p=a[0]+o[0]*d,m=a[1]+o[1]*d,h=o[0]*(u(-e.relief)-d),g=o[1]*(u(-e.relief)-d),_=h*h+g*g||1,v=null,y=1/0;for(let t of this.tiles.parts){let{t:n}=t;if(!n.things)continue;let u=n.things,d=1/2**n.z,[b,x]=e.toWorld(n.x*d,n.y*d),S=this.scaleOf(n);for(let C of n.runs){if(!this.q.trees&&this.foliage.has(C.proto))continue;let w=this.manifest.models[C.proto],T=Qt(C.births,l);for(let E=0;E<T;E++){let T=(C.offset+E*48)/4,te=b+u[T]*d*s,O=x-u[T+1]*d*s,k=u[T+4],A=u[T+5],ne=k>0,re=f(((te-p)*h+(O-m)*g)/_,0,1),ie=ne?Math.max(10,k,A)*S.unit*1.5:w.radius*u[T+7]*S.prop*1.5;if(Math.hypot(te-p-h*re,O-m-g*re)>ie||!at(t,u[T],u[T+1]))continue;let ae=Math.floor(u[T+11]),oe=ae===5||ae===6?ee(u[T+11]-ae,e.zoom,ae===6):1,j=this.city.rise?this.growth.factor(u[T+3]):Math.min(1,(l-u[T+3])/ge),M=this.city.rise?.76+.24*j:j;if(j<.1)continue;let N=e=>D(e,S.pow)*S.unit*oe*M,se=ne?N(k)/2:w.radius*u[T+7]*S.prop*M,ce=[-se,ne?0:-se,0],le=[se,ne?N(A):se,ne?Math.min(c,N(u[T+6])*S.heightBoost*j/M):w.height*u[T+7]*S.prop*j],P=Math.cos(u[T+2]),ue=Math.sin(u[T+2]),de=a[0]-te,fe=a[1]-O,pe=[de*P+fe*ue,-de*ue+fe*P,a[2]-e.heightAt(te,O)],me=[o[0]*P+o[1]*ue,-o[0]*ue+o[1]*P,o[2]],he=0,_e=y;for(let e=0;e<3;e++){let t=1/(me[e]||1e-9),n=(ce[e]-pe[e])*t,r=(le[e]-pe[e])*t;he=Math.max(he,Math.min(n,r)),_e=Math.min(_e,Math.max(n,r))}he<_e&&(y=he,v={name:w.name,lat:i((n.y+u[T+1])*d),lon:r((n.x+u[T])*d)})}}}return v}cut(e){let t=E(e),n=T(this.sized,this.mpw);return t<700?D(t,n.pow)*n.unit*n.heightBoost:0}render(e,t,n){let r=this.env,i=Ee(r),a=this.device,c=a.clipZ===`zero-to-one`,l=e.viewProj(c),u=e.worldSize;this.ease(e.zoom,n);let f=e.elevation&&this.hills?this.mesh(e):null,m=f?Ut:1,h=f?Wt:1,g=l.slice();for(let e=0;e<16;e+=4)g[e]/=m,g[e+1]/=h;this.tiles.update(e,g,this.grown),this.scene.shops(this.tiles.visible,e.zoom);let _=this.grown-this.q.hold,v=this.city.rise&&this.growth.advance(_,n),x=this.scene.step(n,this.grown)||this.grown!==e.zoom||v;this.frame.set(this.growth.samples,gt),this.frame[_t]=+!!this.city.rise,this.drawCount=0,this.batches=[];let S=this.held,C=this.city.rise?[this.growth.low,S]:[S,ge],w=1/this.q.mesh,T=[];for(let{t,n,x:r,y:i}of this.tiles.parts){let a=1/2**t.z,[o,s]=e.toWorld(t.x*a,t.y*a),c=n>1?n+128*(r+128*i):0,{unit:l,prop:d,pow:f,heightBoost:p}=this.scaleOf(t),m=(e,t=l)=>[o,s,a*u,0,t,t,f,p,...C,e,c],h=this.pushDraw(m(0)),g=this.pushDraw(m(1)),_=d===l?h:this.pushDraw(m(0,d));T.push({t,d:h,casing:g,props:_});let v=t.head.cells,y=Array.from({length:v*v},(e,a)=>{let o=a%v,s=Math.floor(a/v);return o*n<(r+1)*v&&(o+1)*n>r*v&&s*n<(i+1)*v&&(s+1)*n>i*v&&this.tiles.inView(t,o/v,s/v,1/v)});if(t.inst)for(let e of t.runs){if(!y[e.cell]||!this.q.trees&&this.foliage.has(e.proto))continue;let n=this.props.has(e.proto),r=n?_:h,i=Qt(e.births,S);if(!i)continue;let a=this.batches[this.batches.length-1],o=i===e.births.length;a&&a.full&&a.draw===r&&a.model===e.proto&&a.offset+a.count*48===e.offset?(a.count+=i,a.full=o):this.batches.push({model:e.proto,airborne:!1,shadow:!0,coarse:(n?d:l)<(n?3:2.85)*w,buffer:t.inst,offset:e.offset,count:i,draw:r,full:o})}}let E=b(e.zoom,this.mpw);this.collect(e,l,E,r,n),this.batches.sort((e,t)=>e.model-t.model);let{right:ee,fwd2:D}=e.basis(),te=d([-.6*ee[0]-.16*D[0],-.6*ee[1]-.16*D[1],p(.86,.46,i.gold)]),O=e.width*(m-1)/2,k=e.height*(h-1)/2,A=[e.plane(-O,-k),e.plane(e.width+O,-k),e.plane(-O,e.height+k),e.plane(e.width+O,e.height+k)],ne=Math.min(...A.map(e=>e[0])),re=Math.max(...A.map(e=>e[0])),ie=Math.min(...A.map(e=>e[1])),ae=Math.max(...A.map(e=>e[1])),oe=`${e.zoom},${e.bearing},${e.tilt},${e.width},${e.height},${this.tiles.parts.map(e=>`${e.t.key}/${e.n}`)}`,j=`${oe},${te}`,M=t=>Math.hypot(e.x-t.x,e.y-t.y)*u,N=this.last.ws===u?M(this.last):0,ce=[(e.x-this.last.x)*u,-(e.y-this.last.y)*u],le=x||j!==this.shadeKey||++this.shadeAge>=(N?zt:this.q.shadeEvery)||M(this.shade)>this.shadeReach;this.last={x:e.x,y:e.y,ws:u};let ue=new Float32Array([.5,0,0,0,0,c?-.5:.5,0,0,0,0,c?1:.5,0,.5,.5,c?0:.5,1]);if(le){this.shadeKey=j,this.shadeAge=0,this.shadeReach=Vt;let t=A,[n,r,i,a]=[ne,re,ie,ae];if(N*3>Vt&&N<200){let[e,o]=ce.map(e=>e*3);t=[...A,...A.map(([t,n])=>[t+e,n+o])],n+=Math.min(0,e),r+=Math.max(0,e),i+=Math.min(0,o),a+=Math.max(0,o),this.shadeReach+=N*3}let s=r-n+140,l=a-i+140,u=o();u[0]=2/s,u[5]=2/l,u[10]=c?-.0025:-.005,u[12]=-(n+r)/2*u[0],u[13]=-(i+a)/2*u[5],u[14]=1,u[15]=1,this.shade={...this.last,light:this.lightMatrix(te,t,e),occl:u}}let{light:he,occl:_e}=this.shade,ve=Zt(this.shade,e),F=this.frame;F.set(l,0),F.set(he,16),F.set(s(ue,s(he,ve)),32),F.set(_e,48),F.set(s(ue,s(_e,ve)),64),F.set([...e.eye(),(e.x-Ae)*Me/I],80),F.set([...te,1/this.shadowTex.width],84),F.set([...i.key,(e.y-je)*Me/L],88),F.set([...i.sky,Me/I/u],92),F.set([...i.bounce,e.elevation?.at(e.x,e.y)??0],96);let ye=se(e.zoom);F.set([e.zoom,pt,t,ye],100);let be=Math.floor(e.zoom),xe=e.zoom-be,Se=t=>{let n=512*2**t/256;return[Xt(e.x*n),Xt(-e.y*n),2**(t-e.zoom)/256]},Ce=Se(be),we=Se(be+1);F.set([...Ce,xe],104),F.set([...we,e.gain],108),F.set([ne-4,ie-4,re+4,ae+4],112),F.set([e.width,e.height,this.cut(e.zoom),h],116);let Te=r.time%4e3;F.set([Te,i.night,r.wet,r.ground],120),F.set([r.cloud,r.fog,r.wind,r.focus],124),F.set([r.rain,r.snow,this.q.shadow?this.q.shadowSoft:0,+!!this.q.grain],128);let Oe=r.time*.0035*(.4+r.wind),ke=t=>{let n=512*2**t/1500;return[Xt(e.x*n-Oe),Xt(-e.y*n+Oe*.4),2**(t-e.zoom)/1500]};F.set([...ke(be),xe],132),F.set([...ke(be+1),0],136),me.forEach((e,t)=>F.set([...De(e.color,r,e.name===`water`?`water`:`land`),e.bevel],mt+t*4)),P.forEach((t,n)=>{let i=n>=fe,a=ht+n*4,o=De(t.color,r,i?`transit`:t.profile===7?`paving`:`road`),s=De(t.casing,r,`casing`);t.paved&&ye>0&&(o=Yt(o,De(t.paved,r,`paving`),ye),s=Yt(s,De(t.profile===6?t.casing:t.pavement??`#e3dacb`,r,`paving`),ye)),F.set([...o,pe(n,e.zoom)],a),F.set([...s,t.profile],a+128)});let Ne=1/Lt,R=+!!c,Pe=this.pushDraw([0,0,0,0,0,0,0,0,Ne,0,0,R]),Fe=this.pushDraw([0,0,0,0,0,0,0,0,0,Ne,0,R]),[Ie,Le]=e.toWorld(this.manifest.center[0],this.manifest.center[1]),Re=y(de,e.zoom)*1.15,ze=this.pushDraw([Ie,Le,u,0,Re,0,0,0,0,0,1,0]),Be=this.pushDraw([Ie,Le,u,0,Re,0,0,0,0,0,0,0]),z=this.miniature?this.film(e,t):null;z||this.develop();let Ve=t=>{let[n,r]=e.plane(e.width/2,t);return Math.abs(n*D[0]+r*D[1])},He=z?this.pushDraw([1/z.small.width,1/z.small.height,St*z.small.height,1,...e.depths,D[0],D[1],1/Ve(e.height),1/Ve(0),Ct,R]):0,Ue=!1,We=0;if(f){let n=`${oe},${t},${this.routeCount}`;Ue=x||n!==this.sheetKey||M(this.sheet)>Ht||!this.surface||++this.sheetAge>=Bt&&(!le||this.sheetAge>Bt),Ue&&(this.sheetKey=n,this.sheetAge=0,this.sheet={...this.last,vp:g});let r=s(this.sheet.vp,Zt(this.sheet,e));We=this.pushDraw([r[0],r[4],r[12],0,r[1],r[5],r[13],0,r[3],r[7],r[15],0])}this.layoutLabels(e,l,i.night>.5?`night`:`day`);let Ge=t=>{let[n,r]=e.plane(0,t);return(l[2]*n+l[6]*r+l[14])/(l[3]*n+l[7]*r+l[15])},B=Ge(e.height),Ke=Ge(0);if(F[670]=f?0:(B+Ke)/2,F[671]=f?0:(Ke-B)/2,a.beginFrame(),a.writeBuffer(this.frameBuf,0,F),f){F.set(g,0),F[119]=1/h,F[669]=h/m-1,a.writeBuffer(f.frame,0,F),F[669]=0;let n=Math.min(t,4096/Math.max(m*e.width,h*e.height)),r=Math.ceil(e.width*n*m),i=Math.ceil(e.height*n*h);this.surface&&this.surface.width===r&&this.surface.height===i||(this.surface?.destroy(),this.surface=a.createTexture(r,i,`rgba8`,`linear-clamp`))}if(a.writeBuffer(this.drawBuf,0,this.draws.subarray(0,this.drawCount*bt/4)),le){this.q.shadow&&a.pass({label:`shadow`,target:{depth:this.shadowTex},clearDepth:!0},e=>{e.setPipeline(this.pipes.shadow),this.drawModels(e,!0,!0,!0)}),a.pass({label:`occlusion`,target:{color:this.occlTex,depth:this.occlDepth},clearColor:[0,0,0,0],clearDepth:!0},e=>{this.q.occlusion&&(e.setPipeline(this.pipes.occl),this.drawModels(e,!0,!1))});for(let[e,t,n]of[[this.occlTex,this.occlTmp,Pe],[this.occlTmp,this.occlTex,Fe]])a.pass({label:`blur`,target:{color:t}},t=>{t.setPipeline(this.pipes.blur),this.bind(t,n),t.setTexture(0,e),t.draw(3)})}let qe=De(me[0].color,r,`water`),Je=e=>{e.setPipeline(this.pipes.label),this.bind(e,0),this.labels.draw(e)},V=e=>{e.setTexture(2,this.grainTex),e.setPipeline(this.pipes.fill);for(let{t,d:n}of T)t.fillV&&(this.bind(e,n),e.setVertexBuffer(0,t.fillV),e.setIndexBuffer(t.fillI,`uint32`),e.drawIndexed(t.head.fillCount));e.setPipeline(this.pipes.edge);for(let{t,d:n}of T)t.edgeV&&(this.bind(e,n),e.setVertexBuffer(0,t.edgeV),e.setIndexBuffer(t.edgeI,`uint32`),e.drawIndexed(t.head.edgeCount));e.setPipeline(this.pipes.line);for(let t of[`low`,`high`,`transit`])for(let n of[!0,!1])for(let r of T){let i=r.t.head.lines[t];r.t.lineV&&i[1]&&(this.bind(e,n?r.casing:r.d),e.setVertexBuffer(0,r.t.lineV),e.setIndexBuffer(r.t.lineI,`uint32`),e.drawIndexed(i[1],i[0]))}if(e.setTexture(0,this.shadowTex),e.setTexture(1,this.occlTex),e.setPipeline(this.pipes.ground),this.bind(e,0),e.draw(6),e.setPipeline(this.pipes.lettering),this.bind(e,0),this.labels.drawGround(e),this.routeV){e.setPipeline(this.pipes.route),e.setVertexBuffer(0,this.routeV),e.setIndexBuffer(this.routeI,`uint32`);for(let t of[ze,Be])this.bind(e,t),e.drawIndexed(this.routeCount)}this.berthCount&&(e.setPipeline(this.pipes.berth),this.bind(e,0),e.setVertexBuffer(0,this.berthV),e.setIndexBuffer(this.berthI,`uint32`),e.drawIndexed(this.berthCount))};if(Ue&&(this.painting=!0,a.pass({label:`surface`,target:{color:this.surface},clearColor:[...qe,1]},V),this.painting=!1),a.pass({label:`main`,target:z?{color:z.sharp,depth:z.depth,samples:this.q.msaa?t>2?2:4:1}:void 0,clearColor:[...qe,1],clearDepth:!0},e=>{e.setTexture(3,this.elevationTex),f&&(e.setPipeline(this.pipes.terrain),this.bind(e,We),e.setTexture(0,this.surface),e.setVertexBuffer(0,f.v),e.setIndexBuffer(f.i,`uint16`),e.drawIndexed(f.count)),e.setTexture(0,this.shadowTex),e.setTexture(1,this.occlTex),e.setTexture(2,this.grainTex),e.setPipeline(v||this.dyn.some(e=>(e.show??1)<1)?this.pipes.rising:this.pipes.model),this.drawModels(e,!1),f||V(e),this.q.weather&&r.rain+r.snow+r.fog>.02&&(e.setPipeline(this.pipes.weather),this.bind(e,0),e.draw(3)),z||Je(e)}),z){let e=(e,t,...n)=>{e.setPipeline(t),this.bind(e,He),n.forEach((t,n)=>e.setTexture(n,t)),e.draw(3)};a.pass({label:`lens in`,target:{color:z.small}},t=>e(t,this.pipes.lensIn,z.sharp,z.depth)),a.pass({label:`lens blur`,target:{color:z.blurred}},t=>e(t,this.pipes.lensBlur,z.small)),a.pass({label:`lens out`},t=>{e(t,this.pipes.lensOut,z.sharp,z.depth,z.blurred),Je(t)})}return a.endFrame(),x||this.labels.starved||M(this.shade)>0||!!f&&M(this.sheet)>0}bind(e,t){e.setUniforms(0,this.painting?this.hills.frame:this.frameBuf,0,vt*4),e.setUniforms(1,this.drawBuf,t*bt,48)}drawModels(e,t=!0,n=!0,r=!1){e.setIndexBuffer(this.modelI,`uint16`);for(let i of this.batches){if(i.airborne&&!n||r&&!i.shadow)continue;let a=this.manifest.models[i.model],o=t||i.coarse?a.lo:a.hi;this.bind(e,i.draw),e.setVertexBuffer(0,this.modelV,o.vertexOffset),e.setVertexBuffer(1,i.buffer,i.offset),e.drawIndexed(o.indexCount,o.indexOffset,i.count)}}near(e,t,n,r,i){let[a,o]=v(e,n,r,t.heightAt(n,r),t.width,t.height),s=i+60;return a>-s&&a<t.width+s&&o>-s&&o<t.height+s}lightMatrix(e,t,n){let r=[0,1,0],i=d([r[1]*e[2]-r[2]*e[1],r[2]*e[0]-r[0]*e[2],r[0]*e[1]-r[1]*e[0]]),a=[e[1]*i[2]-e[2]*i[1],e[2]*i[0]-e[0]*i[2],e[0]*i[1]-e[1]*i[0]],s=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],c=1e9,l=-1e9,u=1e9,f=-1e9,p=1e9,m=-1e9;for(let[n,r]of t)for(let t of[0,260]){let o=[n,r,t],d=s(o,i),h=s(o,a),g=s(o,e);t===0&&(c=Math.min(c,d),l=Math.max(l,d),u=Math.min(u,h),f=Math.max(f,h)),p=Math.min(p,g),m=Math.max(m,g)}c-=30,l+=60,u-=60,f+=60;let h=(l-c)/this.shadowTex.width,g=(f-u)/this.shadowTex.width,_=n.worldSize,v=n.x*_,y=-n.y*_,b=(e,t,n)=>Math.floor((e+t)/n)*n-t,x=l-c,S=f-u;c=b(c,(v*i[0]+y*i[1])%(h*65536),h),u=b(u,(v*a[0]+y*a[1])%(g*65536),g);let C=this.device.clipZ===`zero-to-one`,w=m-p+80,T=o(),E=2/x,ee=2/S,D=(C?-1:-2)/w;for(let t=0;t<3;t++)T[t*4]=i[t]*E,T[t*4+1]=a[t]*ee,T[t*4+2]=e[t]*D;return T[12]=-(c+x/2)*E,T[13]=-(u+S/2)*ee,T[14]=C?(m+40)/w:(m+40)/w*2-1,T[15]=1,T}collect(e,t,n,r,i){let a=this.dyn,o=e.zoom,s=-e.bearing*Math.PI/180;a.length=0;let c=(n,r,i)=>this.near(t,e,n,r,i),l=(e,t,n,r,i,o={})=>{a.length<yt&&i>0&&a.push({model:e,x:t,y:n,rot:r,unit:i,span:0,lift:o.lift??0,anim:o.anim??0,tint:o.tint??Kt,mark:o.mark??0,airborne:!!o.airborne,front:o.front??1,shadow:o.shadow??!0})};for(let r of this.scene.nodes){let i=r.data;if(r.seen=!1,r.show<=.01)continue;let[o,u]=e.toWorld(i.x,i.y),d=a.length,f=this.city.rise?m(0,1,r.show):1,p=this.city.rise?1:r.show,h=this.scene.unit(r,this.sized,this.mpw)*p,g=Math.max(i.span*n*.6,i.radius*h)+i.height*h;if(!c(o,u,g))continue;let _=i.model===this.scene.dropped,y=_?0:r.marked?.42:r.selected?.22:r.matched?.14:r.hovered?.1:0,b=this.scene.forced(r);if(i.venue&&i.base!==void 0){let e=this.manifest.bases[i.base],t=this.manifest.trades[i.venue],n=r.marked?qt:i.tint?[i.tint[0]/255,i.tint[1]/255,i.tint[2]/255]:Kt,a=b?255:254;l(e.model,o,u,i.rot,h,{tint:n,mark:y,lift:r.lift,front:a}),l(t.front,o,u,i.rot,h,{tint:this.tint(t.color),lift:r.lift,front:a}),o-=Math.sin(i.rot)*3.1*h,u+=Math.cos(i.rot)*3.1*h,l(i.model,o,u,s,h,{lift:r.lift+e.top*h*f,front:255,mark:y*.5,tint:qt})}else a.push({model:i.model,airborne:!1,x:o,y:u,rot:r.temporary?s:i.rot,span:i.span*p,unit:h,lift:r.lift,anim:0,tint:qt,mark:y,shadow:!0,front:i.kind!==`landmark`||!i.span&&b?255:1});(r.selected||r.marked)&&!i.span&&!_&&l(this.halo,o,u,0,Math.max(3.4,Math.min(i.radius,7))*h/4.4,{anim:r.selected?4:0,tint:r.marked?qt:[1,.95,.8],lift:.5});for(let e=d;e<a.length;e++)a[e].show=f;let[x,S]=v(t,o,u,e.heightAt(o,u),e.width,e.height),[,C]=v(t,o,u,e.heightAt(o,u)+i.height*h*f+r.lift,e.width,e.height);r.seen=!0,r.sx=x,r.sy=S,r.top=C,r.half=i.span?Math.max(24,i.span*n*.22):Math.max(10,Math.min(i.radius,9)*h*.85)}if(o>16.2)for(let[t,r,i]of this.manifest.entrances){let[a,s]=e.toWorld(t,r);c(a,s,30)&&l(this.entrance,a,s,i,Math.max(2.6,n*1.4)*Math.min(1,(o-16.2)/.4))}this.life.step(e,r,i,l,c,this.tiles.visible),this.layBerths(),a.sort((e,t)=>Number(e.airborne)-Number(t.airborne)||e.model-t.model||Number(e.shadow)-Number(t.shadow));let u=this.pushDraw([0,0,1,0,1,n,1,1,o,o,0,0]),d=new DataView(this.dynData);for(let e=0;e<a.length;e++){let t=a[e],n=e*48;d.setFloat32(n,t.x,!0),d.setFloat32(n+4,-t.y,!0),d.setFloat32(n+8,t.rot,!0),d.setFloat32(n+12,-(t.show??1),!0),d.setFloat32(n+16,t.span,!0),d.setFloat32(n+20,0,!0),d.setFloat32(n+24,0,!0),d.setFloat32(n+28,t.unit,!0);for(let e=0;e<3;e++)d.setUint8(n+32+e,t.tint[e]*255);d.setUint8(n+35,255*(1-t.mark)),d.setUint8(n+36,t.front),d.setUint8(n+37,1),d.setUint8(n+38,1),d.setUint8(n+39,t.model*37&255),d.setFloat32(n+40,t.lift,!0),d.setFloat32(n+44,t.anim,!0);let r=this.batches[this.batches.length-1];r&&r.buffer===this.dynBuf&&r.model===t.model&&r.airborne===t.airborne?r.count++:this.batches.push({model:t.model,coarse:t.unit<(this.trains.has(t.model)?3.3:1.4),airborne:t.airborne,shadow:t.shadow,buffer:this.dynBuf,offset:n,count:1,draw:u,full:!1})}a.length&&this.device.writeBuffer(this.dynBuf,0,new Uint8Array(this.dynData,0,a.length*48))}layBerths(){let e=this.life.berths,t=e.reduce((e,t)=>e+t.x.length+2,0);if(this.berthCount=0,!t)return;t>this.berthRoom&&(this.berthV?.destroy(),this.berthI?.destroy(),this.berthRoom=t*2,this.berthV=this.device.createBuffer(`vertex`,this.berthRoom*56),this.berthI=this.device.createBuffer(`index`,this.berthRoom*24));let n=new ArrayBuffer(t*56),r=new Float32Array(n),i=new Uint8Array(n),a=new Uint32Array(t*6),o=0;for(let{x:t,y:n,width:s,tint:c,hidden:l}of e){let e=t.length,u=s/2,d=Math.hypot(t[0]-t[1],n[0]-n[1])/2,f=0;for(let s=-1;s<=e;s++){let p=Math.max(0,Math.min(e-1,s)),m=Math.max(0,p-1),h=Math.min(e-1,p+1),g=t[h]-t[m],_=n[h]-n[m],v=Math.hypot(g,_)||1,y=s<0?-d/v:s===e?d/v:0;s>=0&&(f+=s===0||s===e?d:Math.hypot(t[s]-t[s-1],n[s]-n[s-1]));for(let e of[-1,1]){let a=o*7;r[a]=t[p]+g*y-_/v*u*e,r[a+1]=n[p]+_*y+g/v*u*e,r[a+2]=u*e,r[a+3]=f,r[a+5]=u;for(let e=0;e<3;e++)i[a*4+24+e]=c[e]*255;i[a*4+27]=l*255,o++}s>=0&&(a.set([o-4,o-3,o-2,o-3,o-1,o-2],this.berthCount),this.berthCount+=6)}for(let t=o-(e+2)*2;t<o;t++)r[t*7+4]=f}this.device.writeBuffer(this.berthV,0,i),this.device.writeBuffer(this.berthI,0,a)}tint(e){let t=this.tints.get(e);return t||this.tints.set(e,t=_e(e)),t}layoutStreets(e,t){let n=[],r=e.zoom,i=b(r,this.mpw),a=e.width,o=e.height,{right:s,fwd2:c}=e.basis(),[l,u]=[o,0].map(t=>{let[n,r]=e.plane(a/2,t);return n*c[0]+r*c[1]}),d=(e,t)=>{let n=e*c[0]+t*c[1];return n>l*.42&&n<u*.42};if(r>16&&this.q.streets)for(let c of this.tiles.visible){let l=1/2**c.z;for(let[u,f,p,m,h,g]of c.head.streets){let _=pe(g,r);if(_<12.5)continue;let[y,b]=e.toWorld((c.x+f)*l,(c.y+p)*l);if(!this.near(t,e,y,b,40)||this.miniature&&!d(y,b))continue;let x=this.words.get(u);x||this.words.set(u,x={text:u,x:0,y:0,kind:`street`,min:16,max:24,rank:9});let S=Math.cos(m),C=Math.sin(m);S*s[0]+C*s[1]<0&&(S=-S,C=-C),n.push({label:x,place:(e,n)=>{let r=Math.max(.72,Math.min(1.5,_*.62/n)),s=e*r/2,c=n*r/2;if(s*2>h*i*.96)return null;let l=(e,n)=>v(t,y+S*e-C*n,b+C*e+S*n,0,a,o);return[l(-s,c),l(s,c),l(-s,-c),l(s,-c)].flatMap(e=>[e[0],e[1]])}})}}this.labels.layoutGround(n)}layoutLabels(e,t,n){let r=e.zoom,i=e.width,a=e.height,o=[];if(this.labels.setTheme(n),this.layoutStreets(e,t),r>Tt){for(let n of this.life.drawn)if(n.kind===`train`&&!n.sunk&&this.net.routes.has(n.route)){let r=this.signs.get(n.route);r||this.signs.set(n.route,r={text:n.route,x:0,y:0,kind:`train`,min:0,max:24,rank:0,routes:[n.route]});let[s,c]=v(t,n.x,n.y,e.heightAt(n.x,n.y)+n.top,i,a);s>-20&&c>-20&&s<i+20&&c<a+20&&o.push({label:r,x:s,y:c-4,rank:0})}}for(let n of this.scene.labels){if(r<n.min||r>n.max)continue;let[s,c]=e.toWorld(n.x,n.y);if(Math.abs(s)>i*1.6||Math.abs(c)>a*2.2)continue;let[l,u]=v(t,s,c,e.heightAt(s,c),i,a);l<-120||u<-30||l>i+120||u>a+30||o.push({label:n,x:l,y:u,rank:n.rank})}let s=this.env.focus>.5;for(let t of this.scene.nodes){if(!t.seen||t.show<.5)continue;let n=this.scene.forced(t),i=t.data,a=this.scene.unit(t,this.sized,this.mpw),c=n?t.labels.find(e=>e.kind!==`bullets`):void 0;for(let l of c?[c]:t.labels){if(!c&&(r<l.min||r>l.max||l.kind===`bullets`&&r<Et))continue;let u=i.span?3*a:Math.min(i.radius,7)*.72*a;o.push({label:l,x:t.sx,y:t.sy+u*Math.cos(e.pitch)+(l.kind===`sign`||l.kind===`bullets`?10:11),rank:n?-2:s&&i.station===void 0?9:l.rank})}}let c=r<13.5?this.scene.nodes.filter(e=>e.seen&&e.data.kind===`landmark`&&!e.data.span&&e.show>.5).map(e=>[e.sx-e.half*.7,e.top,e.sx+e.half*.7,e.sy]):[],l=`${e.x},${e.y},${e.zoom},${e.bearing},${e.tilt}`;this.labels.layout(o,i,a,c,l!==this.stood),this.stood=l}},Yt=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Xt=e=>e-Math.floor(e);function Zt(e,t){let n=o();return n[0]=n[5]=n[10]=e.ws/t.worldSize,n[12]=(t.x-e.x)*e.ws,n[13]=-(t.y-e.y)*e.ws,n[15]=1,n}function Qt(e,t){let n=0,r=e.length;for(;n<r;){let i=n+r>>1;e[i]<t?n=i+1:r=i}return n}function $t(e){let t=(e,t,n)=>{let r=e*374761393+t*668265263+n*0x7fffffff|0;return r=Math.imul(r^r>>>13,0x4bf19f61),((r^r>>>16)>>>0)/4294967296},n=(n,r,i,a)=>{let o=n/e*i,s=r/e*i,c=Math.floor(o),l=Math.floor(s),u=e=>e*e*e*(e*(e*6-15)+10),d=u(o-c),f=u(s-l),p=(e,n)=>t((e%i+i)%i,(n%i+i)%i,a);return(p(c,l)*(1-d)+p(c+1,l)*d)*(1-f)+(p(c,l+1)*(1-d)+p(c+1,l+1)*d)*f},r=(e,t,r,i,a)=>{let o=0,s=.5,c=0;for(let l=0;l<i;l++)o+=n(e,t,r<<l,a+l)*s,c+=s,s*=.5;return o/c},i=new Float32Array(e*e);for(let t=0;t<e;t++)for(let a=0;a<e;a++)i[t*e+a]=r(a,t,8,3,11)*.75+n(a,t,40,71)*.25;let a=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let o=0;o<e;o++){let s=(t,n)=>i[(n+e)%e*e+(t+e)%e],c=(t*e+o)*4;a[c]=r(o,t,4,4,3)*255,a[c+1]=(n(o,t,64,31)*.55+n(o,t,24,47)*.45)*255,a[c+2]=127.5+Math.max(-1,Math.min(1,(s(o-1,t)-s(o+1,t))*7))*127,a[c+3]=127.5+Math.max(-1,Math.min(1,(s(o,t-1)-s(o,t+1))*7))*127}return a}var en={berth:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 at;
    vec2 size;
    vec4 color;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
layout(location = 2) in vec2 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
smooth out vec2 _vs2fs_location0;
flat out vec2 _vs2fs_location1;
flat out vec4 _vs2fs_location2;

void main() {
    vec2 pos = _p2vs_location0;
    vec2 at = _p2vs_location1;
    vec2 size = _p2vs_location2;
    vec4 color = _p2vs_location3;
    VOut o = VOut(vec4(0.0), vec2(0.0), vec2(0.0), vec4(0.0));
    mat4x4 _e8 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e8 * vec4(pos, 0.0, 1.0));
    o.at = at;
    o.size = size;
    o.color = color;
    VOut _e16 = o;
    gl_Position = _e16.pos;
    _vs2fs_location0 = _e16.at;
    _vs2fs_location1 = _e16.size;
    _vs2fs_location2 = _e16.color;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 at;
    vec2 size;
    vec4 color;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

smooth in vec2 _vs2fs_location0;
flat in vec2 _vs2fs_location1;
flat in vec4 _vs2fs_location2;
layout(location = 0) out vec4 _fs2p_location0;

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2);
    float r = i.size.y;
    float d = (length(vec2(i.at.x, (i.at.y - clamp(i.at.y, r, max(r, (i.size.x - r)))))) - r);
    float _e18 = fwidth(d);
    float aa = max(_e18, 0.001);
    float rim = (0.5 + (0.16 * r));
    float cover = (1.0 - smoothstep(-(aa), 0.0, d));
    float core = (1.0 - smoothstep(-(aa), 0.0, (d + rim)));
    float night = _group_0_binding_0_fs.env.y;
    vec3 edge = mix(vec3(1.0, 0.97, 0.9), ((i.color.xyz * 0.6) + vec3(0.35)), night);
    vec3 dark = mix(vec3(0.13, 0.09, 0.08), (i.color.xyz * 0.16), 0.45);
    vec3 c = mix(edge, dark, core);
    float a = mix((core * 0.8), cover, i.color.w);
    _fs2p_location0 = vec4((c * a), a);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[]},blur:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
};
layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

smooth out vec2 _vs2fs_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    uint id = uint(gl_VertexID);
    VOut o = VOut(vec4(0.0), vec2(0.0));
    vec2 c = vec2(float(((id << 1u) & 2u)), float((id & 2u)));
    o.pos = vec4(((c * 2.0) - vec2(1.0)), 0.0, 1.0);
    float _e29 = _group_0_binding_1_vs.misc.w;
    o.uv = vec2(c.x, mix(c.y, (1.0 - c.y), _e29));
    VOut _e32 = o;
    gl_Position = _e32.pos;
    _vs2fs_location0 = _e32.uv;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
};
layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0);
    vec4 s = vec4(0.0);
    vec4 _e3 = _group_0_binding_1_fs.misc;
    vec2 d = _e3.xy;
    vec4 _e9 = textureLod(_group_1_binding_0_fs, vec2(i.uv), 0.0);
    s = (_e9 * 0.1964825);
    vec4 _e13 = s;
    vec4 _e21 = textureLod(_group_1_binding_0_fs, vec2((i.uv + (d * 1.411765))), 0.0);
    vec4 _e29 = textureLod(_group_1_binding_0_fs, vec2((i.uv - (d * 1.411765))), 0.0);
    s = (_e13 + ((_e21 + _e29) * 0.2969069));
    vec4 _e34 = s;
    vec4 _e42 = textureLod(_group_1_binding_0_fs, vec2((i.uv + (d * 3.294118))), 0.0);
    vec4 _e50 = textureLod(_group_1_binding_0_fs, vec2((i.uv - (d * 3.294118))), 0.0);
    s = (_e34 + ((_e42 + _e50) * 0.0944703));
    vec4 _e55 = s;
    vec4 _e63 = textureLod(_group_1_binding_0_fs, vec2((i.uv + (d * 5.176471))), 0.0);
    vec4 _e71 = textureLod(_group_1_binding_0_fs, vec2((i.uv - (d * 5.176471))), 0.0);
    s = (_e55 + ((_e63 + _e71) * 0.0103814));
    vec4 _e76 = s;
    _fs2p_location0 = _e76;
    return;
}

`},uniforms:[{name:`UB1_vs`,slot:1},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_0_fs`,slot:0}]},edge:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    float t;
    vec2 normal;
    uint mode;
    vec2 world;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in ivec2 _p2vs_location0;
layout(location = 1) in vec4 _p2vs_location1;
layout(location = 2) in uvec4 _p2vs_location2;
smooth out float _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out uint _vs2fs_location2;
smooth out vec2 _vs2fs_location3;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    ivec2 pos = _p2vs_location0;
    vec4 norm = _p2vs_location1;
    uvec4 kind = _p2vs_location2;
    VOut o = VOut(vec4(0.0), 0.0, vec2(0.0), 0u, vec2(0.0));
    vec2 w = vec2(0.0);
    vec2 _e8 = tile_to_world((vec2(pos) / vec2(8192.0)));
    w = _e8;
    vec2 n = (vec2(norm.x, -(norm.y)) * 2.0);
    float _e19 = _group_0_binding_0_vs.params.x;
    float z = smoothstep(11.0, 16.0, _e19);
    float _e28 = _group_0_binding_0_vs.fill_color[kind.x].w;
    float bevel = (_e28 * mix(0.55, 1.5, z));
    float width = ((kind.y == 1u) ? mix(6.0, 26.0, z) : bevel);
    vec2 _e40 = w;
    w = (_e40 + (((n * norm.z) * width) * norm.w));
    mat4x4 _e50 = _group_0_binding_0_vs.view_proj;
    vec2 _e51 = w;
    o.pos = (_e50 * vec4(_e51, 0.0, 1.0));
    o.t = norm.z;
    vec2 _e59 = w;
    o.world = _e59;
    o.normal = normalize((n + vec2(1e-5)));
    o.mode = kind.y;
    VOut _e67 = o;
    gl_Position = _e67.pos;
    _vs2fs_location0 = _e67.t;
    _vs2fs_location1 = _e67.normal;
    _vs2fs_location2 = _e67.mode;
    _vs2fs_location3 = _e67.world;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    float t;
    vec2 normal;
    uint mode;
    vec2 world;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in float _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
flat in uint _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    vec3 c = vec3(0.0);
    float a = 0.0;
    bool _e2 = world_in_part(i.world);
    if (!(_e2)) {
        discard;
    }
    if ((i.mode == 1u)) {
        float shallow = (((1.0 - i.t) * (1.0 - i.t)) * 0.55);
        float ph = ((i.world.x * 0.021) - (i.world.y * 0.017));
        float _e28 = _group_0_binding_0_fs.env.x;
        float _e40 = _group_0_binding_0_fs.env.x;
        float at = ((0.46 + (0.16 * sin(((_e28 * 0.9) + ph)))) + (0.05 * sin(((_e40 * 1.7) - (ph * 2.3)))));
        float _e63 = _group_0_binding_0_fs.env.x;
        float foam = ((smoothstep(0.05, 0.0, (abs((i.t - at)) - 0.02)) * 0.4) * (0.6 + (0.4 * cos(((_e63 * 0.9) + ph)))));
        float shade = (smoothstep(0.22, 0.0, i.t) * 0.38);
        c = (vec3(0.66, 0.92, 0.9) * shallow);
        a = shallow;
        vec3 _e86 = c;
        c = ((_e86 * (1.0 - foam)) + (vec3(0.97, 1.0, 0.98) * foam));
        float _e96 = a;
        float _e97 = a;
        a = (_e96 + (foam * (1.0 - _e97)));
        vec3 _e102 = c;
        c = ((_e102 * (1.0 - shade)) + (vec3(0.1, 0.28, 0.36) * shade));
        float _e112 = a;
        float _e113 = a;
        a = (_e112 + (shade * (1.0 - _e113)));
        vec3 _e118 = c;
        float _e122 = _group_0_binding_0_fs.env.y;
        float _e127 = a;
        _fs2p_location0 = vec4((_e118 * mix(1.0, 0.42, _e122)), _e127);
        return;
    }
    float roll = (1.0 - i.t);
    vec4 _e136 = _group_0_binding_0_fs.sun_dir;
    float lit = dot(-(i.normal), normalize(_e136.xy));
    float hi = ((max(lit, 0.0) * roll) * 0.55);
    float lo = ((max(-(lit), 0.0) * roll) * 0.34);
    float rim = (smoothstep(0.3, 0.0, i.t) * 0.12);
    float a_1 = ((hi + lo) + rim);
    vec3 c_1 = ((vec3(1.0, 0.98, 0.88) * hi) + (vec3(0.3, 0.22, 0.2) * (lo + rim)));
    float _e174 = _group_0_binding_0_fs.env.y;
    _fs2p_location0 = vec4((c_1 * mix(1.0, 0.45, _e174)), a_1);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[]},fill:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec3 color;
    vec2 world;
    uint pattern;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in ivec2 _p2vs_location0;
layout(location = 1) in uvec4 _p2vs_location1;
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out uint _vs2fs_location2;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    ivec2 pos = _p2vs_location0;
    uvec4 kind = _p2vs_location1;
    VOut o = VOut(vec4(0.0), vec3(0.0), vec2(0.0), 0u);
    vec2 _e7 = tile_to_world((vec2(pos) / vec2(8192.0)));
    mat4x4 _e11 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e11 * vec4(_e7, 0.0, 1.0));
    vec4 _e21 = _group_0_binding_0_vs.fill_color[kind.x];
    o.color = _e21.xyz;
    float _e29 = _group_0_binding_0_vs.fill_style[kind.x].x;
    o.pattern = uint(_e29);
    o.world = _e7;
    VOut _e32 = o;
    gl_Position = _e32.pos;
    _vs2fs_location0 = _e32.color;
    _vs2fs_location1 = _e32.world;
    _vs2fs_location2 = _e32.pattern;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec3 color;
    vec2 world;
    uint pattern;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

uniform highp sampler2D _group_1_binding_4_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
flat in uint _vs2fs_location2;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

vec4 grain4_(vec2 xy, float k) {
    float _e5 = _group_0_binding_0_fs.fall.w;
    if ((_e5 < 0.5)) {
        return vec4(0.5);
    }
    float _e15 = _group_0_binding_0_fs.grain_a.z;
    vec4 _e19 = _group_0_binding_0_fs.grain_a;
    vec4 a = texture(_group_1_binding_4_fs, vec2((((xy * _e15) + _e19.xy) * k)));
    float _e29 = _group_0_binding_0_fs.grain_b.z;
    vec4 _e33 = _group_0_binding_0_fs.grain_b;
    vec4 b = texture(_group_1_binding_4_fs, vec2((((xy * _e29) + _e33.xy) * k)));
    float _e41 = _group_0_binding_0_fs.grain_a.w;
    return mix(a, b, _e41);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2);
    vec3 c = vec3(0.0);
    bool _e2 = world_in_part(i.world);
    if (!(_e2)) {
        discard;
    }
    vec4 _e6 = grain4_(i.world, 1.0);
    vec4 _e9 = grain4_(i.world, 4.0);
    c = i.color;
    if ((i.pattern == 1u)) {
        float t = _group_0_binding_0_fs.env.x;
        vec4 _e27 = grain4_((i.world + vec2((t * 5.0), (t * 2.2))), 1.0);
        vec4 _e36 = grain4_((i.world - vec2((t * 3.1), (t * 4.6))), 4.0);
        vec2 n = (((_e27.zw - vec2(0.5)) * 1.6) + ((_e36.zw - vec2(0.5)) * 0.7));
        vec4 _e52 = _group_0_binding_0_fs.sun_dir;
        float lit = dot(n, _e52.xy);
        vec3 _e55 = c;
        vec3 _e56 = c;
        c = mix(_e55, (_e56 * vec3(0.8, 0.92, 0.98)), smoothstep(0.35, 0.75, _e6.x));
        vec3 _e67 = c;
        float _e76 = _group_0_binding_0_fs.env.y;
        c = (_e67 + ((vec3(0.9, 1.0, 1.0) * lit) * mix(0.14, 0.06, _e76)));
        vec3 _e82 = c;
        float _e96 = _group_0_binding_0_fs.env.y;
        c = (_e82 + ((vec3(0.12) * smoothstep(0.62, 0.8, (lit + (_e27.x * 0.45)))) * (1.0 - (_e96 * 0.5))));
    } else {
        if ((i.pattern == 2u)) {
            vec3 _e106 = c;
            c = (_e106 * ((1.0 + ((_e6.x - 0.5) * 0.22)) + ((_e9.y - 0.5) * 0.14)));
            vec3 _e121 = c;
            vec3 _e122 = c;
            c = mix(_e121, (_e122 * vec3(1.07, 1.03, 0.82)), (smoothstep(0.45, 0.7, _e6.y) * 0.7));
        } else {
            if ((i.pattern == 3u)) {
                vec3 _e138 = c;
                c = (_e138 * (1.0 + ((_e9.x - 0.5) * 0.1)));
            } else {
                if ((i.pattern == 4u)) {
                    vec3 _e150 = c;
                    c = (_e150 * ((1.0 + ((_e9.y - 0.5) * 0.16)) + ((_e6.x - 0.5) * 0.1)));
                } else {
                    vec3 _e165 = c;
                    c = (_e165 * ((1.0 + ((_e6.x - 0.5) * 0.07)) + ((_e9.y - 0.5) * 0.06)));
                }
            }
        }
    }
    float _e183 = _group_0_binding_0_fs.sky.w;
    if ((_e183 > 0.0)) {
        vec3 _e186 = c;
        vec3 _e187 = c;
        float _e202 = _group_0_binding_0_fs.sky.w;
        c = mix(_e186, (vec3(dot(_e187, vec3(0.3, 0.59, 0.11))) * vec3(0.94, 0.95, 1.0)), (_e202 * 0.55));
    }
    vec3 _e206 = c;
    _fs2p_location0 = vec4(_e206, 1.0);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_4_fs`,slot:2}]},ground:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 world;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

smooth out vec2 _vs2fs_location0;

void main() {
    uint id = uint(gl_VertexID);
    VOut o = VOut(vec4(0.0), vec2(0.0));
    vec2 c = vec2(float(((44u >> id) & 1u)), float(((50u >> id) & 1u)));
    vec4 _e15 = _group_0_binding_0_vs.ground_rect;
    vec4 _e19 = _group_0_binding_0_vs.ground_rect;
    vec2 w_1 = mix(_e15.xy, _e19.zw, c);
    mat4x4 _e25 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e25 * vec4(w_1, 0.0, 1.0));
    o.world = w_1;
    VOut _e31 = o;
    gl_Position = _e31.pos;
    _vs2fs_location0 = _e31.world;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 world;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

uniform highp sampler2DShadow _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_2_fs;

uniform highp sampler2D _group_1_binding_4_fs;

smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;

float shadow_tap(vec3 p_2, vec2 o_1) {
    float _e8 = _group_0_binding_0_fs.sun_dir.w;
    float _e12 = textureLod(_group_1_binding_0_fs, vec3((p_2.xy + (o_1 * _e8)), p_2.z), 0.0);
    return _e12;
}

float shadow_narrow(vec3 world) {
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    mat4x4 _e10 = _group_0_binding_0_fs.light_uv;
    vec3 p_3 = (_e10 * vec4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_3, vec2(-1.4, -0.5));
    float _e22 = shadow_tap(p_3, vec2(0.5, -1.4));
    float _e27 = shadow_tap(p_3, vec2(1.4, 0.5));
    float _e32 = shadow_tap(p_3, vec2(-0.5, 1.4));
    return ((((_e18 + _e22) + _e27) + _e32) * 0.25);
}

float shadow_wide(vec3 world_1) {
    float s = 0.0;
    float y = -1.0;
    float x = 0.0;
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    float _e11 = _group_0_binding_0_fs.fall.z;
    if ((_e11 < 1.5)) {
        float _e14 = shadow_narrow(world_1);
        return _e14;
    }
    mat4x4 _e17 = _group_0_binding_0_fs.light_uv;
    vec3 p_4 = (_e17 * vec4(world_1, 1.0)).xyz;
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            float _e53 = y;
            y = (_e53 + 1.0);
        }
        loop_init = false;
        float _e26 = y;
        if ((_e26 <= 1.1)) {
        } else {
            break;
        }
        {
            x = -1.0;
            bool loop_init_1 = true;
            while(true) {
                if (!loop_init_1) {
                    float _e50 = x;
                    x = (_e50 + 1.0);
                }
                loop_init_1 = false;
                float _e31 = x;
                if ((_e31 <= 1.1)) {
                } else {
                    break;
                }
                {
                    float _e34 = s;
                    float _e35 = x;
                    float _e36 = y;
                    float _e40 = y;
                    float _e41 = x;
                    float _e48 = shadow_tap(p_4, (vec2((_e35 + (_e36 * 0.35)), (_e40 - (_e41 * 0.35))) * 3.6));
                    s = (_e34 + _e48);
                }
            }
        }
    }
    float _e56 = s;
    return (_e56 / 9.0);
}

vec4 occlusion(vec2 xy) {
    mat4x4 _e3 = _group_0_binding_0_fs.occl_uv;
    vec2 uv = (_e3 * vec4(xy, 0.0, 1.0)).xy;
    vec4 s_1 = textureLod(_group_1_binding_2_fs, vec2(uv), 0.0);
    float _e18 = _group_0_binding_0_fs.params.y;
    return vec4(s_1.xyz, (s_1.w * _e18));
}

float cloud_shade(vec2 xy_1) {
    float _e4 = _group_0_binding_0_fs.sky.x;
    float _e8 = _group_0_binding_0_fs.env.y;
    if (((_e4 * (1.0 - _e8)) < 0.12)) {
        return 1.0;
    }
    float _e20 = _group_0_binding_0_fs.cloud_a.z;
    vec4 _e24 = _group_0_binding_0_fs.cloud_a;
    vec4 _e28 = textureLod(_group_1_binding_4_fs, vec2(((xy_1 * _e20) + _e24.xy)), 1.0);
    float a = _e28.x;
    float _e35 = _group_0_binding_0_fs.cloud_b.z;
    vec4 _e39 = _group_0_binding_0_fs.cloud_b;
    vec4 _e43 = textureLod(_group_1_binding_4_fs, vec2(((xy_1 * _e35) + _e39.xy)), 1.0);
    float b = _e43.x;
    float _e48 = _group_0_binding_0_fs.cloud_a.w;
    float n = mix(a, b, _e48);
    float _e56 = _group_0_binding_0_fs.sky.x;
    float _e63 = _group_0_binding_0_fs.env.y;
    return (1.0 - (((smoothstep(0.46, 0.72, n) * _e56) * 0.13) * (1.0 - _e63)));
}

vec4 grain(vec2 xy_2) {
    float _e4 = _group_0_binding_0_fs.fall.w;
    if ((_e4 < 0.5)) {
        return vec4(0.5);
    }
    float _e14 = _group_0_binding_0_fs.grain_a.z;
    vec4 _e18 = _group_0_binding_0_fs.grain_a;
    vec4 a_1 = texture(_group_1_binding_4_fs, vec2(((xy_2 * _e14) + _e18.xy)));
    float _e27 = _group_0_binding_0_fs.grain_b.z;
    vec4 _e31 = _group_0_binding_0_fs.grain_b;
    vec4 b_1 = texture(_group_1_binding_4_fs, vec2(((xy_2 * _e27) + _e31.xy)));
    float _e38 = _group_0_binding_0_fs.grain_a.w;
    return mix(a_1, b_1, _e38);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0);
    vec3 m = vec3(0.0);
    float _e4 = shadow_wide(vec3(i.world, 0.0));
    float _e6 = cloud_shade(i.world);
    float s_2 = (_e4 * _e6);
    vec4 _e9 = occlusion(i.world);
    float ao = (1.0 - (0.5 * smoothstep(0.5, 26.0, _e9.w)));
    float _e23 = _group_0_binding_0_fs.params.y;
    vec3 tint = (_e9.xyz / vec3(max((((_e9.w / _e23) * 3.0) + 0.12), 0.12)));
    m = mix(vec3(0.74, 0.7, 0.8), vec3(1.0), s_2);
    vec3 _e41 = m;
    m = (_e41 * mix(vec3(0.62, 0.5, 0.5), vec3(1.0), ao));
    vec3 _e50 = m;
    m = (_e50 * mix(vec3(1.0), (vec3(0.82) + (tint * 0.36)), (smoothstep(0.0, 14.0, _e9.w) * 0.5)));
    float spill = smoothstep(0.3, 9.0, _e9.w);
    vec3 _e70 = m;
    float _e88 = _group_0_binding_0_fs.env.y;
    m = mix(_e70, (mix(vec3(0.8, 0.84, 0.96), vec3(1.0, 0.95, 0.84), spill) * (0.86 + (0.14 * s_2))), _e88);
    vec3 _e90 = m;
    float _e94 = _group_0_binding_0_fs.env.z;
    m = (_e90 * (1.0 - (_e94 * 0.14)));
    vec4 _e103 = grain((i.world * 2.0));
    vec3 _e104 = m;
    vec4 _e116 = _group_0_binding_0_fs.sun_dir;
    m = (_e104 * ((0.985 + (_e103.y * 0.03)) + (dot((_e103.zw - vec2(0.5)), _e116.xy) * 0.1)));
    vec3 _e123 = m;
    _fs2p_location0 = vec4(_e123, 1.0);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1},{name:`_group_1_binding_4_fs`,slot:2}]},label:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
smooth out vec2 _vs2fs_location0;

void main() {
    vec2 pos = _p2vs_location0;
    vec2 uv = _p2vs_location1;
    VOut o = VOut(vec4(0.0), vec2(0.0));
    float _e8 = _group_0_binding_0_vs.viewport.x;
    float _e18 = _group_0_binding_0_vs.viewport.y;
    o.pos = vec4((((pos.x / _e8) * 2.0) - 1.0), (1.0 - ((pos.y / _e18) * 2.0)), 0.0, 1.0);
    vec4 _e29 = o.pos;
    float _e34 = _group_0_binding_0_vs.viewport.w;
    float _e41 = _group_0_binding_0_vs.rise.y;
    float _e50 = _group_0_binding_0_vs.rise.z;
    float _e53 = o.pos.y;
    float _e57 = _group_0_binding_0_vs.rise.w;
    o.pos = vec4(((_e29.xy * min(1.0, _e34)) * vec2((1.0 + _e41), 1.0)), (_e50 + (_e53 * _e57)), 1.0);
    o.uv = uv;
    VOut _e63 = o;
    gl_Position = _e63.pos;
    _vs2fs_location0 = _e63.uv;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
};
uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0);
    vec4 _e4 = texture(_group_1_binding_0_fs, vec2(i.uv));
    _fs2p_location0 = _e4;
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0}],textures:[{name:`_group_1_binding_0_fs`,slot:0}]},lens_blur:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    vec3 ray;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

smooth out vec2 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float defocus(vec3 ray, float depth) {
    float _e5 = _group_0_binding_1_vs.size.x;
    float _e9 = _group_0_binding_1_vs.size.y;
    float _e14 = _group_0_binding_1_vs.size.y;
    float _e18 = _group_0_binding_1_vs.size.y;
    float _e22 = _group_0_binding_1_vs.size.x;
    float _e30 = _group_0_binding_0_vs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e30) / min(ray.z, -0.05)) : ((_e5 * _e9) / (_e14 - (depth * (_e18 - _e22)))));
    vec4 _e41 = _group_0_binding_0_vs.eye;
    vec4 _e48 = _group_0_binding_1_vs.size;
    float along = dot((_e41.xy + (ray.xy * away)), _e48.zw);
    float _e55 = _group_0_binding_1_vs.misc.x;
    float _e59 = _group_0_binding_1_vs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e59 : _e55));
    float _e68 = _group_0_binding_1_vs.misc.z;
    float _e75 = _group_0_binding_1_vs.origin.w;
    return ((sign(along) * smoothstep(_e68, 1.0, t)) * _e75);
}

float bright(vec3 c) {
    float l = max(c.x, max(c.y, c.z));
    return (1.0 + ((((5.0 * l) * l) * l) * l));
}

void main() {
    uint id = uint(gl_VertexID);
    VOut o = VOut(vec4(0.0), vec2(0.0), vec3(0.0));
    vec2 c_1 = vec2(float(((id << 1u) & 2u)), float((id & 2u)));
    vec2 q_1 = ((c_1 * 2.0) - vec2(1.0));
    o.pos = vec4(q_1, 0.0, 1.0);
    float _e29 = _group_0_binding_1_vs.misc.w;
    o.uv = vec2(c_1.x, mix(c_1.y, (1.0 - c_1.y), _e29));
    mat4x4 _e34 = _group_0_binding_0_vs.view_proj;
    mat4x4 rows = transpose(_e34);
    o.ray = ((rows[3].xyz + ((q_1.x * rows[0].xyz) / vec3(dot(rows[0].xyz, rows[0].xyz)))) + ((q_1.y * rows[1].xyz) / vec3(dot(rows[1].xyz, rows[1].xyz))));
    VOut _e63 = o;
    gl_Position = _e63.pos;
    _vs2fs_location0 = _e63.uv;
    _vs2fs_location1 = _e63.ray;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    vec3 ray;
};
layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec2 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float bright(vec3 c) {
    float l = max(c.x, max(c.y, c.z));
    return (1.0 + ((((5.0 * l) * l) * l) * l));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1);
    vec3 sum = vec3(0.0);
    float total = 0.0;
    float over = 0.0;
    vec2 turn = vec2(1.0, 0.0);
    int k = 1;
    vec4 here = textureLod(_group_1_binding_0_fs, vec2(i.uv), 0.0);
    float mine = ((here.w * 2.0) - 1.0);
    float widest = _group_0_binding_1_fs.origin.z;
    float _e17 = bright(here.xyz);
    sum = (here.xyz * _e17);
    float _e21 = bright(here.xyz);
    total = _e21;
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e105 = k;
            k = (_e105 + 1);
        }
        loop_init = false;
        int _e31 = k;
        if ((_e31 <= 56)) {
        } else {
            break;
        }
        {
            float _e35 = turn.x;
            float _e39 = turn.y;
            float _e44 = turn.x;
            float _e48 = turn.y;
            turn = vec2(((_e35 * -0.737369) - (_e39 * 0.67549)), ((_e44 * 0.67549) + (_e48 * -0.737369)));
            int _e53 = k;
            float r = (widest * sqrt((float(_e53) / 56.0)));
            vec2 _e62 = turn;
            vec4 _e66 = _group_0_binding_1_fs.origin;
            vec4 s = textureLod(_group_1_binding_0_fs, vec2((i.uv + ((_e62 * r) * _e66.xy))), 0.0);
            float its = ((s.w * 2.0) - 1.0);
            bool nearer = (its < (mine - 0.02));
            float reach = ((nearer ? abs(its) : min(abs(its), abs(mine))) * widest);
            float w_1 = smoothstep((r - 1.0), (r + 1.0), reach);
            float _e92 = bright(s.xyz);
            float b = (w_1 * _e92);
            vec3 _e94 = sum;
            sum = (_e94 + (s.xyz * b));
            float _e98 = total;
            total = (_e98 + b);
            float _e100 = over;
            over = (_e100 + (nearer ? w_1 : 0.0));
        }
    }
    vec3 _e107 = sum;
    float _e108 = total;
    float _e111 = over;
    _fs2p_location0 = vec4((_e107 / vec3(_e108)), clamp(((_e111 / 56.0) * 2.0), 0.0, 1.0));
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_0_fs`,slot:0}]},lens_in:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    vec3 ray;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

smooth out vec2 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float defocus(vec3 ray, float depth) {
    float _e5 = _group_0_binding_1_vs.size.x;
    float _e9 = _group_0_binding_1_vs.size.y;
    float _e14 = _group_0_binding_1_vs.size.y;
    float _e18 = _group_0_binding_1_vs.size.y;
    float _e22 = _group_0_binding_1_vs.size.x;
    float _e30 = _group_0_binding_0_vs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e30) / min(ray.z, -0.05)) : ((_e5 * _e9) / (_e14 - (depth * (_e18 - _e22)))));
    vec4 _e41 = _group_0_binding_0_vs.eye;
    vec4 _e48 = _group_0_binding_1_vs.size;
    float along = dot((_e41.xy + (ray.xy * away)), _e48.zw);
    float _e55 = _group_0_binding_1_vs.misc.x;
    float _e59 = _group_0_binding_1_vs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e59 : _e55));
    float _e68 = _group_0_binding_1_vs.misc.z;
    float _e75 = _group_0_binding_1_vs.origin.w;
    return ((sign(along) * smoothstep(_e68, 1.0, t)) * _e75);
}

void main() {
    uint id = uint(gl_VertexID);
    VOut o = VOut(vec4(0.0), vec2(0.0), vec3(0.0));
    vec2 c = vec2(float(((id << 1u) & 2u)), float((id & 2u)));
    vec2 q_1 = ((c * 2.0) - vec2(1.0));
    o.pos = vec4(q_1, 0.0, 1.0);
    float _e29 = _group_0_binding_1_vs.misc.w;
    o.uv = vec2(c.x, mix(c.y, (1.0 - c.y), _e29));
    mat4x4 _e34 = _group_0_binding_0_vs.view_proj;
    mat4x4 rows = transpose(_e34);
    o.ray = ((rows[3].xyz + ((q_1.x * rows[0].xyz) / vec3(dot(rows[0].xyz, rows[0].xyz)))) + ((q_1.y * rows[1].xyz) / vec3(dot(rows[1].xyz, rows[1].xyz))));
    VOut _e63 = o;
    gl_Position = _e63.pos;
    _vs2fs_location0 = _e63.uv;
    _vs2fs_location1 = _e63.ray;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    vec3 ray;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_2_fs;

smooth in vec2 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float defocus(vec3 ray, float depth) {
    float _e5 = _group_0_binding_1_fs.size.x;
    float _e9 = _group_0_binding_1_fs.size.y;
    float _e14 = _group_0_binding_1_fs.size.y;
    float _e18 = _group_0_binding_1_fs.size.y;
    float _e22 = _group_0_binding_1_fs.size.x;
    float _e30 = _group_0_binding_0_fs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e30) / min(ray.z, -0.05)) : ((_e5 * _e9) / (_e14 - (depth * (_e18 - _e22)))));
    vec4 _e41 = _group_0_binding_0_fs.eye;
    vec4 _e48 = _group_0_binding_1_fs.size;
    float along = dot((_e41.xy + (ray.xy * away)), _e48.zw);
    float _e55 = _group_0_binding_1_fs.misc.x;
    float _e59 = _group_0_binding_1_fs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e59 : _e55));
    float _e68 = _group_0_binding_1_fs.misc.z;
    float _e75 = _group_0_binding_1_fs.origin.w;
    return ((sign(along) * smoothstep(_e68, 1.0, t)) * _e75);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1);
    vec4 _e3 = _group_0_binding_1_fs.origin;
    vec2 d = (_e3.xy * 0.25);
    vec4 _e12 = textureLod(_group_1_binding_0_fs, vec2((i.uv + d)), 0.0);
    vec4 _e19 = textureLod(_group_1_binding_0_fs, vec2((i.uv - d)), 0.0);
    vec4 _e31 = textureLod(_group_1_binding_0_fs, vec2((i.uv + vec2(d.x, -(d.y)))), 0.0);
    vec4 _e43 = textureLod(_group_1_binding_0_fs, vec2((i.uv + vec2(-(d.x), d.y))), 0.0);
    vec3 c = (((_e12.xyz + _e19.xyz) + _e31.xyz) + _e43.xyz);
    vec4 _e53 = textureLod(_group_1_binding_2_fs, vec2(i.uv), 0.0);
    float _e55 = defocus(i.ray, _e53.x);
    _fs2p_location0 = vec4((c * 0.25), (0.5 + (0.5 * _e55)));
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1}]},lens_out:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    vec3 ray;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

smooth out vec2 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float defocus(vec3 ray, float depth) {
    float _e5 = _group_0_binding_1_vs.size.x;
    float _e9 = _group_0_binding_1_vs.size.y;
    float _e14 = _group_0_binding_1_vs.size.y;
    float _e18 = _group_0_binding_1_vs.size.y;
    float _e22 = _group_0_binding_1_vs.size.x;
    float _e30 = _group_0_binding_0_vs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e30) / min(ray.z, -0.05)) : ((_e5 * _e9) / (_e14 - (depth * (_e18 - _e22)))));
    vec4 _e41 = _group_0_binding_0_vs.eye;
    vec4 _e48 = _group_0_binding_1_vs.size;
    float along = dot((_e41.xy + (ray.xy * away)), _e48.zw);
    float _e55 = _group_0_binding_1_vs.misc.x;
    float _e59 = _group_0_binding_1_vs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e59 : _e55));
    float _e68 = _group_0_binding_1_vs.misc.z;
    float _e75 = _group_0_binding_1_vs.origin.w;
    return ((sign(along) * smoothstep(_e68, 1.0, t)) * _e75);
}

void main() {
    uint id = uint(gl_VertexID);
    VOut o = VOut(vec4(0.0), vec2(0.0), vec3(0.0));
    vec2 c_1 = vec2(float(((id << 1u) & 2u)), float((id & 2u)));
    vec2 q_1 = ((c_1 * 2.0) - vec2(1.0));
    o.pos = vec4(q_1, 0.0, 1.0);
    float _e29 = _group_0_binding_1_vs.misc.w;
    o.uv = vec2(c_1.x, mix(c_1.y, (1.0 - c_1.y), _e29));
    mat4x4 _e34 = _group_0_binding_0_vs.view_proj;
    mat4x4 rows = transpose(_e34);
    o.ray = ((rows[3].xyz + ((q_1.x * rows[0].xyz) / vec3(dot(rows[0].xyz, rows[0].xyz)))) + ((q_1.y * rows[1].xyz) / vec3(dot(rows[1].xyz, rows[1].xyz))));
    VOut _e63 = o;
    gl_Position = _e63.pos;
    _vs2fs_location0 = _e63.uv;
    _vs2fs_location1 = _e63.ray;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    vec3 ray;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_2_fs;

uniform highp sampler2D _group_1_binding_4_fs;

smooth in vec2 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float defocus(vec3 ray, float depth) {
    float _e5 = _group_0_binding_1_fs.size.x;
    float _e9 = _group_0_binding_1_fs.size.y;
    float _e14 = _group_0_binding_1_fs.size.y;
    float _e18 = _group_0_binding_1_fs.size.y;
    float _e22 = _group_0_binding_1_fs.size.x;
    float _e30 = _group_0_binding_0_fs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e30) / min(ray.z, -0.05)) : ((_e5 * _e9) / (_e14 - (depth * (_e18 - _e22)))));
    vec4 _e41 = _group_0_binding_0_fs.eye;
    vec4 _e48 = _group_0_binding_1_fs.size;
    float along = dot((_e41.xy + (ray.xy * away)), _e48.zw);
    float _e55 = _group_0_binding_1_fs.misc.x;
    float _e59 = _group_0_binding_1_fs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e59 : _e55));
    float _e68 = _group_0_binding_1_fs.misc.z;
    float _e75 = _group_0_binding_1_fs.origin.w;
    return ((sign(along) * smoothstep(_e68, 1.0, t)) * _e75);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1);
    vec4 soft = vec4(0.0);
    int k = 0;
    vec3 c = vec3(0.0);
    vec4 _e6 = textureLod(_group_1_binding_2_fs, vec2(i.uv), 0.0);
    float _e8 = defocus(i.ray, _e6.x);
    float _e13 = _group_0_binding_1_fs.origin.z;
    float wide = (abs(_e8) * _e13);
    vec4 _e19 = textureLod(_group_1_binding_4_fs, vec2(i.uv), 0.0);
    soft = _e19;
    vec4 _e23 = _group_0_binding_1_fs.origin;
    vec2 d = (_e23.xy * max(0.6, (wide * 0.17)));
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e61 = k;
            k = (_e61 + 1);
        }
        loop_init = false;
        int _e32 = k;
        if ((_e32 < 8)) {
        } else {
            break;
        }
        {
            int _e35 = k;
            float a = (float(_e35) * 2.35619);
            vec4 _e39 = soft;
            int _e47 = k;
            vec4 _e58 = textureLod(_group_1_binding_4_fs, vec2((i.uv + ((vec2(cos(a), sin(a)) * d) * (((_e47 & 1) == 1) ? 0.55 : 1.0)))), 0.0);
            soft = (_e39 + _e58);
        }
    }
    vec4 _e63 = soft;
    soft = (_e63 / vec4(9.0));
    vec4 _e71 = textureLod(_group_1_binding_0_fs, vec2(i.uv), 0.0);
    vec4 _e73 = soft;
    float _e79 = soft.w;
    c = mix(_e71.xyz, _e73.xyz, max(smoothstep(0.2, 1.6, wide), _e79));
    vec3 _e83 = c;
    float grey = dot(_e83, vec3(0.3, 0.59, 0.11));
    vec3 _e90 = c;
    float _e94 = _group_0_binding_1_fs.origin.w;
    c = mix(vec3(grey), _e90, (1.0 + (0.24 * _e94)));
    vec3 _e100 = c;
    vec3 _e101 = c;
    vec3 _e102 = c;
    vec3 _e104 = c;
    float _e114 = _group_0_binding_1_fs.origin.w;
    c = mix(_e100, ((_e101 * _e102) * (vec3(3.0) - (2.0 * _e104))), (0.22 * _e114));
    vec3 _e118 = c;
    _fs2p_location0 = vec4(_e118, 1.0);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1},{name:`_group_1_binding_4_fs`,slot:2}]},line:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    float cross_;
    float cap;
    float along;
    vec2 normal;
    float half_width;
    uint cls;
    float fade;
    vec2 world;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in ivec2 _p2vs_location0;
layout(location = 1) in vec4 _p2vs_location1;
layout(location = 2) in uvec4 _p2vs_location2;
layout(location = 3) in uvec2 _p2vs_location3;
smooth out float _vs2fs_location0;
smooth out float _vs2fs_location1;
smooth out float _vs2fs_location2;
smooth out vec2 _vs2fs_location3;
smooth out float _vs2fs_location4;
flat out uint _vs2fs_location5;
flat out float _vs2fs_location6;
smooth out vec2 _vs2fs_location7;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_6 = (q.y >= 0.0);
    } else {
        local_6 = false;
    }
    bool _e35 = local_6;
    if (_e35) {
        local_7 = (q.x < 1.0);
    } else {
        local_7 = false;
    }
    bool _e42 = local_7;
    if (_e42) {
        local_8 = (q.y < 1.0);
    } else {
        local_8 = false;
    }
    bool _e49 = local_8;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

float stripe(float x, float half_size) {
    return clamp(((half_size + 0.5) - abs(x)), 0.0, 1.0);
}

void main() {
    ivec2 pos = _p2vs_location0;
    vec4 ext = _p2vs_location1;
    uvec4 cls = _p2vs_location2;
    uvec2 dist = _p2vs_location3;
    VOut o = VOut(vec4(0.0), 0.0, 0.0, 0.0, vec2(0.0), 0.0, 0u, 0.0, vec2(0.0));
    vec2 w = vec2(0.0);
    float width = 0.0;
    float slot = 0.0;
    float hw = 0.0;
    bool local = false;
    vec2 _e9 = tile_to_world((vec2(pos) / vec2(8192.0)));
    w = _e9;
    float casing = _group_0_binding_1_vs.misc.z;
    float street = _group_0_binding_0_vs.params.w;
    float _e24 = _group_0_binding_0_vs.line_casing[cls.x].w;
    uint profile = uint(_e24);
    float _e31 = _group_0_binding_0_vs.line_color[cls.x].w;
    width = _e31;
    if ((dist.y > 0u)) {
        float from_zoom = (float(dist.y) / 1024.0);
        float _e40 = width;
        float _e46 = _group_0_binding_0_vs.params.x;
        width = (_e40 * smoothstep(from_zoom, (from_zoom + 0.7), _e46));
    }
    slot = ((float(cls.y) - 128.0) * 0.5);
    o.fade = 1.0;
    if ((profile == 7u)) {
        float _e67 = _group_0_binding_0_vs.line_color[(cls.y - 128u)].w;
        width = (_e67 * 0.86);
        slot = 0.0;
        float _e75 = _group_0_binding_0_vs.params.x;
        o.fade = (smoothstep(16.3, 16.9, _e75) * (1.0 - casing));
    }
    float paved = (step(3.5, float(profile)) * street);
    float _e86 = width;
    float thin = max(_e86, 1.0);
    float _e90 = o.fade;
    float _e91 = width;
    o.fade = (_e90 * clamp(_e91, 0.0, 1.0));
    float _e96 = width;
    float _e102 = width;
    float _e107 = width;
    float rim = mix((clamp((_e96 * 0.13), 0.5, 2.6) * smoothstep(1.2, 2.6, _e102)), (_e107 * ((profile == 6u) ? 0.05 : 0.23)), paved);
    hw = ((thin * 0.5) + (casing * rim));
    float _e120 = width;
    if (!((_e120 < 0.12))) {
        float _e127 = o.fade;
        local = (_e127 < 0.01);
    } else {
        local = true;
    }
    bool _e131 = local;
    if (_e131) {
        hw = 0.0;
    }
    float _e133 = hw;
    float pad = ((_e133 > 0.0) ? 0.75 : 0.0);
    vec2 sn = (((vec2(cls.zw) / vec2(127.5)) - vec2(1.0)) * vec2(1.0, -1.0));
    vec2 _e151 = w;
    float _e152 = slot;
    float _e154 = width;
    w = (_e151 + (((sn * _e152) * _e154) * 1.02));
    vec2 n = (vec2(ext.x, -(ext.y)) * 2.0);
    vec2 _e165 = w;
    float _e166 = hw;
    w = (_e165 + (n * (_e166 + pad)));
    mat4x4 _e173 = _group_0_binding_0_vs.view_proj;
    vec2 _e174 = w;
    o.pos = (_e173 * vec4(_e174, 0.0, 1.0));
    float _e179 = hw;
    float _e181 = hw;
    float over = ((_e179 + pad) / max(_e181, 0.01));
    o.cross_ = (ext.z * over);
    o.cap = (ext.w * over);
    float _e199 = _group_0_binding_1_vs.origin.z;
    o.along = ((float(dist.x) / 8192.0) * _e199);
    o.normal = (n * ext.z);
    float _e205 = hw;
    o.half_width = _e205;
    o.cls = cls.x;
    vec2 _e209 = w;
    o.world = _e209;
    VOut _e210 = o;
    gl_Position = _e210.pos;
    _vs2fs_location0 = _e210.cross_;
    _vs2fs_location1 = _e210.cap;
    _vs2fs_location2 = _e210.along;
    _vs2fs_location3 = _e210.normal;
    _vs2fs_location4 = _e210.half_width;
    _vs2fs_location5 = _e210.cls;
    _vs2fs_location6 = _e210.fade;
    _vs2fs_location7 = _e210.world;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    float cross_;
    float cap;
    float along;
    vec2 normal;
    float half_width;
    uint cls;
    float fade;
    vec2 world;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in float _vs2fs_location0;
smooth in float _vs2fs_location1;
smooth in float _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
smooth in float _vs2fs_location4;
flat in uint _vs2fs_location5;
flat in float _vs2fs_location6;
smooth in vec2 _vs2fs_location7;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_6 = (q.y >= 0.0);
    } else {
        local_6 = false;
    }
    bool _e35 = local_6;
    if (_e35) {
        local_7 = (q.x < 1.0);
    } else {
        local_7 = false;
    }
    bool _e42 = local_7;
    if (_e42) {
        local_8 = (q.y < 1.0);
    } else {
        local_8 = false;
    }
    bool _e49 = local_8;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

float stripe(float x, float half_size) {
    return clamp(((half_size + 0.5) - abs(x)), 0.0, 1.0);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5, _vs2fs_location6, _vs2fs_location7);
    float alpha = 0.0;
    vec3 c = vec3(0.0);
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    bool _e2 = world_in_part(i.world);
    if (!(_e2)) {
        discard;
    }
    float d = length(vec2(i.cross_, i.cap));
    float _e8 = fwidth(d);
    float aa = max(_e8, 0.0001);
    alpha = (clamp((((1.0 - d) / aa) + 0.5), 0.0, 1.0) * i.fade);
    float casing = _group_0_binding_1_fs.misc.z;
    float street = _group_0_binding_0_fs.params.w;
    vec4 _e34 = _group_0_binding_0_fs.line_color[i.cls];
    vec3 col_1 = _e34.xyz;
    vec4 cas = _group_0_binding_0_fs.line_casing[i.cls];
    uint profile = uint(cas.w);
    c = col_1;
    if ((casing > 0.5)) {
        c = cas.xyz;
        if ((profile == 1u)) {
            float _e49 = alpha;
            alpha = (_e49 * (0.55 * smoothstep(1.0, 0.75, d)));
        }
        if ((profile == 3u)) {
            alpha = 0.0;
        }
        if ((profile >= 4u)) {
            local_1 = (street > 0.0);
        } else {
            local_1 = false;
        }
        bool _e66 = local_1;
        if (_e66) {
            float flag = max((i.half_width * 0.3), 3.0);
            float _e79 = stripe(((fract((i.along / flag)) - 0.5) * flag), 0.1);
            vec3 _e80 = c;
            float _e93 = stripe(((d - 1.0) * i.half_width), 1.0);
            c = (_e80 * (1.0 - (street * (((_e79 * 0.07) * smoothstep(8.0, 14.0, i.half_width)) + (0.16 * _e93)))));
        }
    } else {
        if (!((profile == 0u))) {
            local_2 = (profile == 4u);
        } else {
            local_2 = true;
        }
        bool _e109 = local_2;
        if (!(_e109)) {
            local_3 = (profile == 5u);
        } else {
            local_3 = true;
        }
        bool _e116 = local_3;
        if (!(_e116)) {
            local_4 = (profile == 6u);
        } else {
            local_4 = true;
        }
        bool _e123 = local_4;
        if (_e123) {
            vec4 _e131 = _group_0_binding_0_fs.sun_dir;
            float lit = (dot(normalize((i.normal + vec2(1e-5))), normalize(_e131.xy)) * i.cross_);
            vec3 _e137 = c;
            c = (_e137 * (1.0 + (((lit * 0.1) * smoothstep(0.55, 1.0, abs(i.cross_))) * (1.0 - street))));
            if ((profile >= 4u)) {
                local_5 = (street > 0.0);
            } else {
                local_5 = false;
            }
            bool _e159 = local_5;
            if (_e159) {
                float x_1 = (i.cross_ * i.half_width);
                float s = clamp((i.half_width / 16.0), 0.55, 2.4);
                float paint = ((street * smoothstep(5.0, 8.0, i.half_width)) * (1.0 - smoothstep(0.4, 0.9, abs(i.cap))));
                vec3 _e182 = c;
                c = (_e182 * (1.0 - ((0.1 * street) * smoothstep(0.72, 1.0, abs(i.cross_)))));
                vec3 _e194 = c;
                float _e205 = stripe((abs(x_1) - i.half_width), ((0.5 * s) + 0.4));
                c = mix(_e194, (cas.xyz * 0.8), (((street * _e205) * 0.85) * step(i.cap, 0.02)));
                float _e226 = stripe((((fract((i.along / (22.0 * s))) - 0.5) * 22.0) * s), (5.0 * s));
                if ((profile == 5u)) {
                    vec3 _e229 = c;
                    float _e237 = _group_0_binding_0_fs.env.y;
                    float _e248 = stripe((abs(x_1) - (1.5 * s)), (0.45 * s));
                    c = mix(_e229, (vec3(0.93, 0.73, 0.25) * mix(1.0, 0.5, _e237)), ((paint * _e248) * 0.9));
                }
                if ((profile == 6u)) {
                    vec3 _e255 = c;
                    float _e263 = _group_0_binding_0_fs.env.y;
                    float _e276 = stripe((abs(x_1) - (i.half_width * 0.34)), (0.5 * s));
                    c = mix(_e255, (vec3(0.95, 0.94, 0.9) * mix(1.0, 0.5, _e263)), (((paint * _e226) * _e276) * 0.8));
                }
            }
        } else {
            if ((profile == 1u)) {
                float nz = sqrt(max(0.0, (1.0 - (d * d))));
                vec3 n = vec3((normalize((i.normal + vec2(1e-5))) * i.cross_), nz);
                vec4 _e305 = _group_0_binding_0_fs.sun_dir;
                float l = dot(normalize((n + vec3(0.0, 0.0, 0.25))), _e305.xyz);
                vec3 _e308 = c;
                c = ((_e308 * (0.62 + (0.48 * max(l, 0.0)))) + (vec3(0.22) * pow(max(l, 0.0), 14.0)));
            } else {
                if ((profile == 2u)) {
                    float near = smoothstep(1.35, 2.3, i.half_width);
                    if ((near > 0.0)) {
                        float period = (i.half_width * 1.5);
                        float s_1 = (abs((fract((i.along / period)) - 0.5)) * period);
                        float tie = smoothstep(0.35, -0.35, (s_1 - (period * 0.2)));
                        float rail = smoothstep(0.12, 0.06, abs((abs(i.cross_) - 0.5)));
                        vec3 track = mix(mix(vec3(0.8, 0.72, 0.63), vec3(0.5, 0.38, 0.3), tie), vec3(0.45, 0.43, 0.45), rail);
                        vec3 _e370 = c;
                        c = mix(_e370, track, near);
                    }
                } else {
                    if ((profile == 7u)) {
                        float n_1 = max(2.0, roundEven((i.half_width / 3.4)));
                        float bar = abs((fract((((i.cross_ * n_1) * 0.5) + (0.25 * n_1))) - 0.5));
                        float _e391 = alpha;
                        alpha = (_e391 * (smoothstep(0.3, 0.22, bar) * 0.85));
                    } else {
                        float _e403 = _group_0_binding_0_fs.env.x;
                        float s_2 = (abs((fract(((i.along - (_e403 * 3.0)) / 11.0)) - 0.5)) * 11.0);
                        float _e413 = alpha;
                        alpha = (_e413 * (smoothstep(0.5, -0.5, (s_2 - 2.6)) * 0.5));
                    }
                }
            }
        }
    }
    float _e425 = _group_0_binding_0_fs.sky.w;
    if ((_e425 > 0.0)) {
        vec3 _e428 = c;
        vec3 g = vec3(dot(_e428, vec3(0.3, 0.59, 0.11)));
        vec3 _e435 = c;
        float _e447 = _group_0_binding_0_fs.sky.w;
        c = mix(_e435, ((profile == 1u) ? ((g * 0.45) + vec3(0.42)) : g), (_e447 * ((profile == 1u) ? 0.85 : 0.55)));
    }
    vec3 _e455 = c;
    float _e456 = alpha;
    float _e458 = alpha;
    _fs2p_location0 = vec4((_e455 * _e456), _e458);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[]},model:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VIn {
    vec4 anchor;
    ivec4 offset;
    vec4 normal;
    vec4 color;
    ivec2 uv;
    vec4 ipos;
    vec4 idims;
    vec4 itint;
    uvec4 iparams;
    vec2 iextra;
};
struct VOut {
    vec4 pos;
    vec3 world;
    vec3 normal;
    vec4 color;
    vec2 uv;
    uint material;
    float seed;
    vec4 mark;
    float opacity;
    vec2 cut;
};
const float BUILDING_BASE = 10.0;

layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

uniform highp sampler2D _group_1_binding_6_vs;

layout(location = 0) in vec4 _p2vs_location0;
layout(location = 1) in ivec4 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
layout(location = 4) in ivec2 _p2vs_location4;
layout(location = 5) in vec4 _p2vs_location5;
layout(location = 6) in vec4 _p2vs_location6;
layout(location = 7) in vec4 _p2vs_location7;
layout(location = 8) in uvec4 _p2vs_location8;
layout(location = 9) in vec2 _p2vs_location9;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec4 _vs2fs_location2;
smooth out vec2 _vs2fs_location3;
flat out uint _vs2fs_location4;
flat out float _vs2fs_location5;
flat out vec4 _vs2fs_location6;
flat out float _vs2fs_location8;
smooth out vec2 _vs2fs_location7;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q_1 = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q_1.x >= 0.0)) {
        local_8 = (q_1.y >= 0.0);
    } else {
        local_8 = false;
    }
    bool _e35 = local_8;
    if (_e35) {
        local_9 = (q_1.x < 1.0);
    } else {
        local_9 = false;
    }
    bool _e42 = local_9;
    if (_e42) {
        local_10 = (q_1.y < 1.0);
    } else {
        local_10 = false;
    }
    bool _e49 = local_10;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float grow_factor(float birth) {
    vec4 count = vec4(0.0);
    int i_1 = 0;
    if ((birth <= 0.0)) {
        return -(birth);
    }
    float _e7 = _group_0_binding_0_vs.rise.x;
    if ((_e7 == 0.0)) {
        float _e13 = _group_0_binding_1_vs.misc.x;
        float _e18 = _group_0_binding_1_vs.misc.y;
        float t = clamp(((_e13 - birth) / _e18), 0.0, 1.0);
        float u = (1.0 - t);
        return ((1.0 - ((u * u) * u)) + (((0.22 * t) * u) * u));
    }
    float _e37 = _group_0_binding_1_vs.misc.x;
    if ((birth < _e37)) {
        return 1.0;
    }
    float _e43 = _group_0_binding_1_vs.misc.y;
    if ((birth >= _e43)) {
        return 0.0;
    }
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e69 = i_1;
            i_1 = (_e69 + 1);
        }
        loop_init = false;
        int _e51 = i_1;
        if ((_e51 < 4)) {
        } else {
            break;
        }
        {
            vec4 _e54 = count;
            int _e61 = i_1;
            vec4 _e63 = _group_0_binding_0_vs.zoom_history[_e61];
            count = (_e54 + mix(vec4(0.0), vec4(1.0), greaterThan(_e63, vec4(birth))));
        }
    }
    vec4 _e71 = count;
    return smoothstep(0.0, 1.0, dot(_e71, vec4(0.0625)));
}

vec3 model_whole(VIn v_1) {
    bool local_11 = false;
    vec3 p_3 = vec3(0.0);
    vec2 xy_3 = vec2(0.0);
    bool _e3 = in_part(v_1.ipos.xy);
    if (!(_e3)) {
        return vec3(0.0);
    }
    vec3 safe = max(v_1.idims.xyz, vec3(0.001));
    bool late = (floor(v_1.iextra.y) == 5.0);
    float _e29 = _group_0_binding_0_vs.params.x;
    if (!(late)) {
        local_11 = (floor(v_1.iextra.y) == 6.0);
    } else {
        local_11 = true;
    }
    bool _e42 = local_11;
    float fit = (_e42 ? mix(fract(v_1.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e29)) : 1.0);
    float _e53 = _group_0_binding_1_vs.size.z;
    float _e60 = _group_0_binding_1_vs.size.y;
    float _e65 = _group_0_binding_1_vs.size.w;
    vec3 dims = (((((fit * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e53))) * _e60) * vec3(0.5, 0.5, _e65)) * step(vec3(0.002), v_1.idims.xyz));
    float _e85 = _group_0_binding_1_vs.size.x;
    vec3 detail = (((vec3(v_1.offset.xyz) / vec3(256.0)) * _e85) * v_1.idims.w);
    float _e92 = grow_factor(v_1.ipos.w);
    float _e109 = _group_0_binding_0_vs.rise.x;
    p_3 = ((((v_1.anchor.xyz * dims) + detail) + vec3(0.0, dims.y, 0.0)) * vec3(vec2(mix(_e92, (0.76 + (0.24 * _e92)), _e109)), _e92));
    float kind = floor(v_1.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_1.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_2 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e144 = p_3.x;
        float _e146 = p_3.y;
        float _e148 = p_3.z;
        float _e152 = p_3.z;
        float _e154 = p_3.y;
        float _e158 = p_3.x;
        p_3 = vec3(_e144, (_e146 - (_e148 * r)), (((_e152 + (_e154 * r)) + (_e158 * q_2)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_1.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e175 = p_3.z;
            float _e177 = p_3.y;
            p_3.z = (_e175 + (abs(_e177) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e198 = p_3;
                float _e202 = p_3.z;
                p_3 = vec3((_e198.xy * k), _e202);
            }
        }
    }
    float _e205 = p_3.z;
    p_3.z = (_e205 + v_1.iextra.x);
    float c_1 = cos(v_1.ipos.z);
    float s_1 = sin(v_1.ipos.z);
    vec2 _e217 = tile_to_world(v_1.ipos.xy);
    float _e219 = p_3.x;
    float _e222 = p_3.y;
    float _e226 = p_3.x;
    float _e229 = p_3.y;
    xy_3 = (_e217 + vec2(((_e219 * c_1) - (_e222 * s_1)), ((_e226 * s_1) + (_e229 * c_1))));
    if ((kind == 1.0)) {
        vec2 _e237 = xy_3;
        float _e250 = p_3.z;
        float _e257 = _group_0_binding_0_vs.sky.z;
        xy_3 = (_e237 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e250) * 0.035) * _e257));
    }
    vec2 _e260 = xy_3;
    float _e262 = p_3.z;
    return vec3(_e260, _e262);
}

float cut_height(VIn v_2) {
    bool local_12 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_12 = (v_2.idims.z <= 0.0);
    } else {
        local_12 = true;
    }
    bool _e15 = local_12;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_2.iparams.w) * 0.381966)))));
}

vec3 model_world(VIn v_3) {
    vec3 _e1 = model_whole(v_3);
    float _e4 = cut_height(v_3);
    return vec3(_e1.xy, min(_e1.z, _e4));
}

vec3 model_normal(VIn v_4) {
    float c_2 = cos(v_4.ipos.z);
    float s_2 = sin(v_4.ipos.z);
    return vec3(((v_4.normal.x * c_2) - (v_4.normal.y * s_2)), ((v_4.normal.x * s_2) + (v_4.normal.y * c_2)), v_4.normal.z);
}

vec3 model_color(VIn v_5) {
    vec3 c_3 = (v_5.color.xyz * mix(vec3(1.0), v_5.itint.xyz, v_5.color.w));
    return (((c_3 * c_3) * ((c_3 * 0.305306) + vec3(0.682171))) + (c_3 * 0.012523));
}

float height_at(vec2 p_4) {
    float _e4 = _group_0_binding_0_vs.grain_b.w;
    if ((_e4 == 0.0)) {
        return 0.0;
    }
    float _e11 = _group_0_binding_0_vs.eye.w;
    float _e15 = _group_0_binding_0_vs.sun_color.w;
    float _e20 = _group_0_binding_0_vs.sky_color.w;
    vec2 uv_1 = (vec2(_e11, _e15) + ((p_4 * _e20) * vec2(1.0, -1.3333334)));
    vec4 _e30 = textureLod(_group_1_binding_6_vs, vec2(uv_1), 0.0);
    vec2 rg = _e30.xy;
    float metres = dot(rg, vec2(16320.0, 63.75));
    float _e39 = _group_0_binding_0_vs.bounce_color.w;
    float _e44 = _group_0_binding_0_vs.grain_b.w;
    float dz = ((metres - _e39) * _e44);
    float _e49 = _group_0_binding_0_vs.viewport.y;
    float cap = (_e49 * 0.145);
    return (cap * tanh((dz / cap)));
}

float hash(vec2 p_5) {
    return fract((sin(dot(p_5, vec2(12.9898, 78.233))) * 43758.547));
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec2(0.0), 0u, 0.0, vec4(0.0), 0.0, vec2(0.0));
    vec2 uv = vec2(0.0);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    vec3 _e2 = model_whole(v);
    float _e6 = grow_factor(v.ipos.w);
    float _e13 = _group_0_binding_0_vs.rise.x;
    o.opacity = mix(1.0, smoothstep(0.0, 0.85, _e6), _e13);
    float _e16 = cut_height(v);
    o.world = vec3(_e2.xy, min(_e2.z, _e16));
    float _e30 = o.world.z;
    o.cut = vec2(((_e2.z > _e16) ? 1.0 : 0.0), (_e16 - _e30));
    vec2 _e35 = tile_to_world(v.ipos.xy);
    float _e36 = height_at(_e35);
    vec3 _e38 = o.world;
    float _e40 = height_at(_e38.xy);
    float _e49 = o.world.z;
    float lift = mix(_e40, _e36, smoothstep(0.0, max(3.0, (abs((_e40 - _e36)) * 2.0)), _e49));
    vec3 _e54 = o.world;
    vec3 raised = (_e54 + vec3(0.0, 0.0, lift));
    mat4x4 _e62 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e62 * vec4(raised, 1.0));
    vec3 _e67 = model_normal(v);
    o.normal = _e67;
    vec3 _e69 = model_color(v);
    o.color = vec4(_e69, v.normal.w);
    o.material = uint(((v.anchor.w * 127.0) + 0.5));
    uv = (vec2(v.uv) / vec2(256.0));
    float _e89 = o.cut.x;
    if ((_e89 > 0.0)) {
        float _e93 = uv.y;
        uv.y = (_e93 * (_e16 / _e2.z));
    }
    uint _e98 = o.material;
    if (!((_e98 == 1u))) {
        uint _e105 = o.material;
        local = (_e105 == 5u);
    } else {
        local = true;
    }
    bool _e109 = local;
    if (_e109) {
        vec2 _e110 = uv;
        uv = (_e110 * vec2(float(v.iparams.x), float(v.iparams.z)));
    }
    uint _e120 = o.material;
    if (!((_e120 == 2u))) {
        uint _e127 = o.material;
        local_1 = (_e127 == 6u);
    } else {
        local_1 = true;
    }
    bool _e131 = local_1;
    if (_e131) {
        vec2 _e132 = uv;
        uv = (_e132 * vec2(float(v.iparams.y), float(v.iparams.z)));
    }
    uint _e142 = o.material;
    if (!((_e142 == 5u))) {
        uint _e149 = o.material;
        local_2 = (_e149 == 6u);
    } else {
        local_2 = true;
    }
    bool _e153 = local_2;
    if (_e153) {
        o.material = 4u;
    }
    o.mark = vec4(v.itint.xyz, (1.0 - v.itint.w));
    vec2 _e165 = uv;
    o.uv = _e165;
    o.seed = float(v.iparams.w);
    if ((v.iparams.x >= 253u)) {
        if ((v.iparams.x == 255u)) {
            o.seed = -1.0;
        } else {
            float _e181 = o.seed;
            o.seed = (_e181 + 1000.0);
        }
        mat4x4 _e186 = _group_0_binding_0_vs.view_proj;
        vec4 _e189 = _group_0_binding_0_vs.eye;
        vec4 toward = (_e186 * vec4((raised + (normalize((_e189.xyz - raised)) * ((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0)))), 1.0));
        float _e218 = o.pos.w;
        o.pos.z = ((toward.z / toward.w) * _e218);
    }
    VOut _e220 = o;
    gl_Position = _e220.pos;
    _vs2fs_location0 = _e220.world;
    _vs2fs_location1 = _e220.normal;
    _vs2fs_location2 = _e220.color;
    _vs2fs_location3 = _e220.uv;
    _vs2fs_location4 = _e220.material;
    _vs2fs_location5 = _e220.seed;
    _vs2fs_location6 = _e220.mark;
    _vs2fs_location8 = _e220.opacity;
    _vs2fs_location7 = _e220.cut;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VIn {
    vec4 anchor;
    ivec4 offset;
    vec4 normal;
    vec4 color;
    ivec2 uv;
    vec4 ipos;
    vec4 idims;
    vec4 itint;
    uvec4 iparams;
    vec2 iextra;
};
struct VOut {
    vec4 pos;
    vec3 world;
    vec3 normal;
    vec4 color;
    vec2 uv;
    uint material;
    float seed;
    vec4 mark;
    float opacity;
    vec2 cut;
};
const float BUILDING_BASE = 10.0;

layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

uniform highp sampler2DShadow _group_1_binding_0_fs;

uniform highp sampler2D _group_1_binding_2_fs;

uniform highp sampler2D _group_1_binding_4_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec4 _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
flat in uint _vs2fs_location4;
flat in float _vs2fs_location5;
flat in vec4 _vs2fs_location6;
flat in float _vs2fs_location8;
smooth in vec2 _vs2fs_location7;
layout(location = 0) out vec4 _fs2p_location0;

float shadow_tap(vec3 p_2, vec2 o_1) {
    float _e8 = _group_0_binding_0_fs.sun_dir.w;
    float _e12 = textureLod(_group_1_binding_0_fs, vec3((p_2.xy + (o_1 * _e8)), p_2.z), 0.0);
    return _e12;
}

float shadow_narrow(vec3 world) {
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    mat4x4 _e10 = _group_0_binding_0_fs.light_uv;
    vec3 p_6 = (_e10 * vec4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_6, vec2(-1.4, -0.5));
    float _e22 = shadow_tap(p_6, vec2(0.5, -1.4));
    float _e27 = shadow_tap(p_6, vec2(1.4, 0.5));
    float _e32 = shadow_tap(p_6, vec2(-0.5, 1.4));
    return ((((_e18 + _e22) + _e27) + _e32) * 0.25);
}

float shadow_wide(vec3 world_1) {
    float s = 0.0;
    float y = -1.0;
    float x = 0.0;
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    float _e11 = _group_0_binding_0_fs.fall.z;
    if ((_e11 < 1.5)) {
        float _e14 = shadow_narrow(world_1);
        return _e14;
    }
    mat4x4 _e17 = _group_0_binding_0_fs.light_uv;
    vec3 p_7 = (_e17 * vec4(world_1, 1.0)).xyz;
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            float _e53 = y;
            y = (_e53 + 1.0);
        }
        loop_init = false;
        float _e26 = y;
        if ((_e26 <= 1.1)) {
        } else {
            break;
        }
        {
            x = -1.0;
            bool loop_init_1 = true;
            while(true) {
                if (!loop_init_1) {
                    float _e50 = x;
                    x = (_e50 + 1.0);
                }
                loop_init_1 = false;
                float _e31 = x;
                if ((_e31 <= 1.1)) {
                } else {
                    break;
                }
                {
                    float _e34 = s;
                    float _e35 = x;
                    float _e36 = y;
                    float _e40 = y;
                    float _e41 = x;
                    float _e48 = shadow_tap(p_7, (vec2((_e35 + (_e36 * 0.35)), (_e40 - (_e41 * 0.35))) * 3.6));
                    s = (_e34 + _e48);
                }
            }
        }
    }
    float _e56 = s;
    return (_e56 / 9.0);
}

vec4 occlusion(vec2 xy) {
    mat4x4 _e3 = _group_0_binding_0_fs.occl_uv;
    vec2 uv_1 = (_e3 * vec4(xy, 0.0, 1.0)).xy;
    vec4 s_1 = textureLod(_group_1_binding_2_fs, vec2(uv_1), 0.0);
    float _e18 = _group_0_binding_0_fs.params.y;
    return vec4(s_1.xyz, (s_1.w * _e18));
}

float cloud_shade(vec2 xy_1) {
    float _e4 = _group_0_binding_0_fs.sky.x;
    float _e8 = _group_0_binding_0_fs.env.y;
    if (((_e4 * (1.0 - _e8)) < 0.12)) {
        return 1.0;
    }
    float _e20 = _group_0_binding_0_fs.cloud_a.z;
    vec4 _e24 = _group_0_binding_0_fs.cloud_a;
    vec4 _e28 = textureLod(_group_1_binding_4_fs, vec2(((xy_1 * _e20) + _e24.xy)), 1.0);
    float a = _e28.x;
    float _e35 = _group_0_binding_0_fs.cloud_b.z;
    vec4 _e39 = _group_0_binding_0_fs.cloud_b;
    vec4 _e43 = textureLod(_group_1_binding_4_fs, vec2(((xy_1 * _e35) + _e39.xy)), 1.0);
    float b = _e43.x;
    float _e48 = _group_0_binding_0_fs.cloud_a.w;
    float n_1 = mix(a, b, _e48);
    float _e56 = _group_0_binding_0_fs.sky.x;
    float _e63 = _group_0_binding_0_fs.env.y;
    return (1.0 - (((smoothstep(0.46, 0.72, n_1) * _e56) * 0.13) * (1.0 - _e63)));
}

vec4 grain(vec2 xy_2) {
    float _e4 = _group_0_binding_0_fs.fall.w;
    if ((_e4 < 0.5)) {
        return vec4(0.5);
    }
    float _e14 = _group_0_binding_0_fs.grain_a.z;
    vec4 _e18 = _group_0_binding_0_fs.grain_a;
    vec4 a_1 = texture(_group_1_binding_4_fs, vec2(((xy_2 * _e14) + _e18.xy)));
    float _e27 = _group_0_binding_0_fs.grain_b.z;
    vec4 _e31 = _group_0_binding_0_fs.grain_b;
    vec4 b_1 = texture(_group_1_binding_4_fs, vec2(((xy_2 * _e27) + _e31.xy)));
    float _e38 = _group_0_binding_0_fs.grain_a.w;
    return mix(a_1, b_1, _e38);
}

float cut_height(VIn v_2) {
    bool local_12 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_12 = (v_2.idims.z <= 0.0);
    } else {
        local_12 = true;
    }
    bool _e15 = local_12;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_fs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_2.iparams.w) * 0.381966)))));
}

vec3 model_normal(VIn v_4) {
    float c_1 = cos(v_4.ipos.z);
    float s_2 = sin(v_4.ipos.z);
    return vec3(((v_4.normal.x * c_1) - (v_4.normal.y * s_2)), ((v_4.normal.x * s_2) + (v_4.normal.y * c_1)), v_4.normal.z);
}

vec3 model_color(VIn v_5) {
    vec3 c_2 = (v_5.color.xyz * mix(vec3(1.0), v_5.itint.xyz, v_5.color.w));
    return (((c_2 * c_2) * ((c_2 * 0.305306) + vec3(0.682171))) + (c_2 * 0.012523));
}

float hash(vec2 p_5) {
    return fract((sin(dot(p_5, vec2(12.9898, 78.233))) * 43758.547));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5, _vs2fs_location6, _vs2fs_location8, _vs2fs_location7);
    vec3 n = vec3(0.0);
    vec3 base = vec3(0.0);
    bool local_3 = false;
    float gloss = 0.1;
    vec3 glow = vec3(0.0);
    bool local_4 = false;
    bool local_5 = false;
    vec2 q = vec2(0.0);
    vec2 half_size = vec2(0.27, 0.31);
    vec3 glass = vec3(0.0);
    vec3 wall = vec3(0.0);
    vec3 cc = vec3(0.0);
    bool local_6 = false;
    bool local_7 = false;
    float sh = 1.0;
    vec3 c = vec3(0.0);
    n = normalize(i.normal);
    vec4 _e6 = _group_0_binding_0_fs.eye;
    vec3 v_6 = normalize((_e6.xyz - i.world));
    base = i.color.xyz;
    if ((i.cut.x > 0.999)) {
        local_3 = (i.cut.y < 0.02);
    } else {
        local_3 = false;
    }
    bool sliced = local_3;
    if (sliced) {
        n = vec3(0.0, 0.0, 1.0);
        base = mix((i.mark.xyz * i.mark.xyz), vec3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = (sliced ? 1.0 : i.color.w);
    float night = _group_0_binding_0_fs.env.y;
    vec2 fw = fwidth(i.uv);
    if ((i.material >= 1u)) {
        local_4 = (i.material <= 4u);
    } else {
        local_4 = false;
    }
    bool _e65 = local_4;
    if (_e65) {
        local_5 = !(sliced);
    } else {
        local_5 = false;
    }
    bool _e70 = local_5;
    if (_e70) {
        vec2 cell = floor(i.uv);
        q = (fract(i.uv) - vec2(0.5, 0.48));
        if ((i.material == 4u)) {
            half_size = vec2(0.42, 0.43);
        }
        vec2 _e91 = q;
        vec2 _e93 = half_size;
        vec2 e = ((abs(_e91) - _e93) + vec2(0.09));
        float d = ((length(max(e, vec2(0.0))) + min(max(e.x, e.y), 0.0)) - 0.09);
        float px = max(max(fw.x, fw.y), 0.0001);
        float sharp = (1.0 - smoothstep(0.35, 0.75, px));
        float inside = smoothstep((px * 0.6), (-(px) * 0.6), d);
        float frame_band = (smoothstep((px * 0.6), (-(px) * 0.6), (d - 0.085)) - inside);
        float _e138 = hash((cell + vec2((i.seed * 3.1))));
        float _e148 = q.y;
        glass = mix(vec3(0.075, 0.13, 0.19), vec3(0.16, 0.27, 0.36), clamp((_e148 + 0.5), 0.0, 1.0));
        vec3 _e156 = glass;
        glass = mix(_e156, vec3(0.95, 0.6, 0.2), (step(0.84, _e138) * 0.75));
        float lit = (step(((i.material == 4u) ? 0.66 : 0.52), _e138) * night);
        if ((i.material == 4u)) {
            vec3 _e177 = base;
            float _e185 = q.y;
            glass = mix((_e177 * 0.55), vec3(0.32, 0.55, 0.68), clamp(((0.25 + _e185) + (_e138 * 0.45)), 0.0, 1.0));
        }
        vec3 _e195 = glass;
        float _e197 = q.y;
        glass = (_e195 * (1.0 - (0.45 * smoothstep(0.1, 0.33, _e197))));
        float cover = ((i.material == 4u) ? 0.66 : 0.3);
        vec3 _e212 = base;
        vec3 _e213 = base;
        wall = mix(_e212, mix(_e213, vec3(0.92, 0.86, 0.76), 0.6), (frame_band * ((i.material == 4u) ? 0.0 : 0.8)));
        vec3 _e229 = wall;
        vec3 _e230 = glass;
        wall = mix(_e229, _e230, inside);
        vec3 _e232 = base;
        vec3 _e233 = glass;
        vec3 _e235 = wall;
        base = mix(mix(_e232, _e233, cover), _e235, sharp);
        vec3 lamp = mix(vec3(1.0, 0.62, 0.24), vec3(1.0, 0.8, 0.5), fract((_e138 * 7.3)));
        vec3 _e249 = glow;
        glow = (_e249 + (lamp * mix(((night * cover) * 0.28), ((lit * inside) * 0.95), sharp)));
        float _e259 = gloss;
        gloss = mix(_e259, 0.55, (inside * sharp));
        vec3 _e263 = n;
        n = normalize((_e263 + ((vec3(0.0, 0.0, 0.1) * inside) * sharp)));
    }
    if ((i.material == 8u)) {
        vec3 _e275 = n;
        vec4 _e278 = _group_0_binding_0_fs.sun_dir;
        float soft = (0.5 + (0.5 * dot(_e275, normalize((_e278.xyz + vec3(0.0, 0.0, 0.25))))));
        vec3 _e291 = n;
        float rim = pow((1.0 - max(dot(_e291, v_6), 0.0)), 2.5);
        vec3 lo = mix(vec3(0.7, 0.74, 0.86), vec3(0.16, 0.19, 0.32), night);
        vec3 hi = mix(vec3(1.0, 0.99, 0.965), vec3(0.42, 0.46, 0.62), night);
        vec4 _e334 = _group_0_binding_0_fs.sun_color;
        cc = (mix(lo, hi, ((smoothstep(0.05, 0.95, soft) * mix(0.62, 1.0, i.color.w)) + (rim * 0.22))) * mix(vec3(1.0), (normalize((_e334.xyz + vec3(0.6))) * 1.73), 0.3));
        vec3 _e346 = cc;
        float _e350 = _group_0_binding_0_fs.fall.x;
        cc = (_e346 * (1.0 - (_e350 * 0.18)));
        vec3 _e356 = cc;
        _fs2p_location0 = (vec4(_e356, 1.0) * i.opacity);
        return;
    }
    if ((i.cut.x > 0.0)) {
        local_6 = !(sliced);
    } else {
        local_6 = false;
    }
    bool _e369 = local_6;
    if (_e369) {
        float _e375 = _group_0_binding_0_fs.viewport.z;
        float fade = (i.cut.x * smoothstep((_e375 * 0.45), 0.0, i.cut.y));
        vec3 _e383 = base;
        base = mix(_e383, vec3(0.74, 0.6, 0.45), (fade * 0.65));
        vec3 _e391 = glow;
        glow = (_e391 * (1.0 - fade));
        float _e395 = gloss;
        gloss = (_e395 * (1.0 - fade));
    }
    vec4 _e413 = grain(((i.world.xy * 1.6) + vec2((i.world.z * 1.1), (i.world.z * 1.7))));
    vec3 _e414 = n;
    n = normalize((_e414 + (vec3((_e413.zw - vec2(0.5)), ((_e413.x - 0.5) * 0.5)) * 0.2)));
    vec3 _e429 = base;
    base = (_e429 * (0.95 + (_e413.y * 0.1)));
    if ((i.material == 7u)) {
        vec3 _e439 = glow;
        vec3 _e440 = base;
        glow = (_e439 + (_e440 * ((night * 1.5) + 0.12)));
    }
    float _e450 = _group_0_binding_0_fs.env.w;
    float _e452 = n.z;
    float snow = ((_e450 * smoothstep(0.35, 0.75, (_e452 + ((_e413.x - 0.5) * 0.5)))) * step(0.0, i.seed));
    vec3 _e467 = base;
    base = mix(_e467, vec3(0.9, 0.93, 0.97), snow);
    vec3 _e473 = base;
    float _e477 = _group_0_binding_0_fs.env.z;
    base = (_e473 * (1.0 - (_e477 * 0.22)));
    float _e483 = gloss;
    float _e487 = _group_0_binding_0_fs.env.z;
    gloss = (_e483 + (_e487 * 0.35));
    vec3 _e491 = base;
    base = mix(_e491, (i.mark.xyz * i.mark.xyz), (i.mark.w * 0.62));
    vec3 _e502 = glow;
    glow = (_e502 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16));
    vec4 _e516 = _group_0_binding_0_fs.sun_dir;
    vec3 l = _e516.xyz;
    vec3 _e518 = n;
    float nl = dot(_e518, l);
    if (!((i.seed < 0.0))) {
        local_7 = (i.seed >= 1000.0);
    } else {
        local_7 = true;
    }
    bool pinned = local_7;
    if (!(pinned)) {
        vec3 _e535 = n;
        float _e539 = shadow_narrow((i.world + (_e535 * 2.4)));
        sh = _e539;
    }
    float _e540 = sh;
    float _e543 = cloud_shade(i.world.xy);
    sh = (_e540 * _e543);
    float wrap = clamp(((nl + 0.3) / 1.3), 0.0, 1.0);
    float _e553 = sh;
    float key = ((wrap * wrap) * mix(0.3, 1.0, _e553));
    float _e563 = sh;
    float term = ((exp(((-(nl) * nl) * 14.0)) * _e563) * 0.22);
    vec3 _e569 = n;
    vec4 _e574 = occlusion((i.world.xy + (_e569.xy * 7.0)));
    float crowd = (1.0 - ((pinned ? 0.15 : 0.62) * smoothstep(-4.0, 34.0, (_e574.w - i.world.z))));
    float ao = (baked * crowd);
    vec4 _e591 = _group_0_binding_0_fs.bounce_color;
    vec4 _e595 = _group_0_binding_0_fs.sky_color;
    float _e598 = n.z;
    vec3 sky = mix(_e591.xyz, _e595.xyz, ((_e598 * 0.5) + 0.5));
    vec3 bounce = ((_e574.xyz * (1.0 - (baked * 0.4))) * 0.5);
    vec3 _e612 = base;
    vec4 _e615 = _group_0_binding_0_fs.sun_color;
    c = (_e612 * ((_e615.xyz * (vec3(key) + (term * vec3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao)));
    vec3 hv = normalize((l + v_6));
    vec3 _e633 = c;
    vec4 _e636 = _group_0_binding_0_fs.sun_color;
    vec3 _e638 = n;
    float _e645 = gloss;
    float _e647 = sh;
    c = (_e633 + (((_e636.xyz * pow(max(dot(_e638, hv), 0.0), 22.0)) * _e645) * _e647));
    vec3 _e650 = n;
    float fres = pow((1.0 - max(dot(_e650, v_6), 0.0)), 3.5);
    vec3 _e658 = c;
    vec4 _e661 = _group_0_binding_0_fs.sky_color;
    c = (_e658 + (((_e661.xyz * fres) * 0.16) * ao));
    vec3 _e668 = c;
    vec3 _e669 = glow;
    c = (_e668 + _e669);
    vec3 _e671 = c;
    vec3 _e672 = c;
    vec3 _e679 = c;
    c = ((_e671 * (vec3(1.0) + (_e672 * 0.1))) / (vec3(1.0) + (_e679 * 0.42)));
    vec3 _e686 = c;
    c = (pow(max(_e686, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e695 = c;
    float grey = dot(_e695, vec3(0.3, 0.59, 0.11));
    vec3 _e701 = c;
    float _e716 = _group_0_binding_0_fs.sky.w;
    c = mix(_e701, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), ((_e716 * 0.55) * (1.0 - min(1.0, (i.mark.w * 4.0)))));
    vec3 _e729 = c;
    _fs2p_location0 = (vec4(_e729, 1.0) * i.opacity);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_6_vs`,slot:3},{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1},{name:`_group_1_binding_4_fs`,slot:2}]},model_occl:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VIn {
    vec4 anchor;
    ivec4 offset;
    vec4 normal;
    vec4 color;
    ivec2 uv;
    vec4 ipos;
    vec4 idims;
    vec4 itint;
    uvec4 iparams;
    vec2 iextra;
};
struct VOut {
    vec4 pos;
    vec4 color;
};
const float BUILDING_BASE = 10.0;

layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in vec4 _p2vs_location0;
layout(location = 1) in ivec4 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
layout(location = 4) in ivec2 _p2vs_location4;
layout(location = 5) in vec4 _p2vs_location5;
layout(location = 6) in vec4 _p2vs_location6;
layout(location = 7) in vec4 _p2vs_location7;
layout(location = 8) in uvec4 _p2vs_location8;
layout(location = 9) in vec2 _p2vs_location9;
smooth out vec4 _vs2fs_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float grow_factor(float birth) {
    vec4 count = vec4(0.0);
    int i_1 = 0;
    if ((birth <= 0.0)) {
        return -(birth);
    }
    float _e7 = _group_0_binding_0_vs.rise.x;
    if ((_e7 == 0.0)) {
        float _e13 = _group_0_binding_1_vs.misc.x;
        float _e18 = _group_0_binding_1_vs.misc.y;
        float t = clamp(((_e13 - birth) / _e18), 0.0, 1.0);
        float u = (1.0 - t);
        return ((1.0 - ((u * u) * u)) + (((0.22 * t) * u) * u));
    }
    float _e37 = _group_0_binding_1_vs.misc.x;
    if ((birth < _e37)) {
        return 1.0;
    }
    float _e43 = _group_0_binding_1_vs.misc.y;
    if ((birth >= _e43)) {
        return 0.0;
    }
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e69 = i_1;
            i_1 = (_e69 + 1);
        }
        loop_init = false;
        int _e51 = i_1;
        if ((_e51 < 4)) {
        } else {
            break;
        }
        {
            vec4 _e54 = count;
            int _e61 = i_1;
            vec4 _e63 = _group_0_binding_0_vs.zoom_history[_e61];
            count = (_e54 + mix(vec4(0.0), vec4(1.0), greaterThan(_e63, vec4(birth))));
        }
    }
    vec4 _e71 = count;
    return smoothstep(0.0, 1.0, dot(_e71, vec4(0.0625)));
}

vec3 model_whole(VIn v_1) {
    bool local_3 = false;
    vec3 p_2 = vec3(0.0);
    vec2 xy = vec2(0.0);
    bool _e3 = in_part(v_1.ipos.xy);
    if (!(_e3)) {
        return vec3(0.0);
    }
    vec3 safe = max(v_1.idims.xyz, vec3(0.001));
    bool late = (floor(v_1.iextra.y) == 5.0);
    float _e29 = _group_0_binding_0_vs.params.x;
    if (!(late)) {
        local_3 = (floor(v_1.iextra.y) == 6.0);
    } else {
        local_3 = true;
    }
    bool _e42 = local_3;
    float fit = (_e42 ? mix(fract(v_1.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e29)) : 1.0);
    float _e53 = _group_0_binding_1_vs.size.z;
    float _e60 = _group_0_binding_1_vs.size.y;
    float _e65 = _group_0_binding_1_vs.size.w;
    vec3 dims = (((((fit * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e53))) * _e60) * vec3(0.5, 0.5, _e65)) * step(vec3(0.002), v_1.idims.xyz));
    float _e85 = _group_0_binding_1_vs.size.x;
    vec3 detail = (((vec3(v_1.offset.xyz) / vec3(256.0)) * _e85) * v_1.idims.w);
    float _e92 = grow_factor(v_1.ipos.w);
    float _e109 = _group_0_binding_0_vs.rise.x;
    p_2 = ((((v_1.anchor.xyz * dims) + detail) + vec3(0.0, dims.y, 0.0)) * vec3(vec2(mix(_e92, (0.76 + (0.24 * _e92)), _e109)), _e92));
    float kind = floor(v_1.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_1.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e144 = p_2.x;
        float _e146 = p_2.y;
        float _e148 = p_2.z;
        float _e152 = p_2.z;
        float _e154 = p_2.y;
        float _e158 = p_2.x;
        p_2 = vec3(_e144, (_e146 - (_e148 * r)), (((_e152 + (_e154 * r)) + (_e158 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_1.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e175 = p_2.z;
            float _e177 = p_2.y;
            p_2.z = (_e175 + (abs(_e177) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e198 = p_2;
                float _e202 = p_2.z;
                p_2 = vec3((_e198.xy * k), _e202);
            }
        }
    }
    float _e205 = p_2.z;
    p_2.z = (_e205 + v_1.iextra.x);
    float c = cos(v_1.ipos.z);
    float s = sin(v_1.ipos.z);
    vec2 _e217 = tile_to_world(v_1.ipos.xy);
    float _e219 = p_2.x;
    float _e222 = p_2.y;
    float _e226 = p_2.x;
    float _e229 = p_2.y;
    xy = (_e217 + vec2(((_e219 * c) - (_e222 * s)), ((_e226 * s) + (_e229 * c))));
    if ((kind == 1.0)) {
        vec2 _e237 = xy;
        float _e250 = p_2.z;
        float _e257 = _group_0_binding_0_vs.sky.z;
        xy = (_e237 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e250) * 0.035) * _e257));
    }
    vec2 _e260 = xy;
    float _e262 = p_2.z;
    return vec3(_e260, _e262);
}

float cut_height(VIn v_2) {
    bool local_4 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_4 = (v_2.idims.z <= 0.0);
    } else {
        local_4 = true;
    }
    bool _e15 = local_4;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_2.iparams.w) * 0.381966)))));
}

vec3 model_world(VIn v_3) {
    vec3 _e1 = model_whole(v_3);
    float _e4 = cut_height(v_3);
    return vec3(_e1.xy, min(_e1.z, _e4));
}

vec3 model_normal(VIn v_4) {
    float c_1 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    return vec3(((v_4.normal.x * c_1) - (v_4.normal.y * s_1)), ((v_4.normal.x * s_1) + (v_4.normal.y * c_1)), v_4.normal.z);
}

vec3 model_color(VIn v_5) {
    vec3 c_2 = (v_5.color.xyz * mix(vec3(1.0), v_5.itint.xyz, v_5.color.w));
    return (((c_2 * c_2) * ((c_2 * 0.305306) + vec3(0.682171))) + (c_2 * 0.012523));
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    VOut o = VOut(vec4(0.0), vec4(0.0));
    vec3 _e2 = model_world(v);
    mat4x4 _e6 = _group_0_binding_0_vs.occl_view_proj;
    o.pos = (_e6 * vec4(_e2, 1.0));
    vec3 _e11 = model_color(v);
    float _e16 = _group_0_binding_0_vs.params.y;
    o.color = vec4(_e11, clamp((_e2.z / _e16), 0.0, 1.0));
    VOut _e22 = o;
    gl_Position = _e22.pos;
    _vs2fs_location0 = _e22.color;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VIn {
    vec4 anchor;
    ivec4 offset;
    vec4 normal;
    vec4 color;
    ivec2 uv;
    vec4 ipos;
    vec4 idims;
    vec4 itint;
    uvec4 iparams;
    vec2 iextra;
};
struct VOut {
    vec4 pos;
    vec4 color;
};
const float BUILDING_BASE = 10.0;

smooth in vec4 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;

vec3 model_normal(VIn v_4) {
    float c = cos(v_4.ipos.z);
    float s = sin(v_4.ipos.z);
    return vec3(((v_4.normal.x * c) - (v_4.normal.y * s)), ((v_4.normal.x * s) + (v_4.normal.y * c)), v_4.normal.z);
}

vec3 model_color(VIn v_5) {
    vec3 c_1 = (v_5.color.xyz * mix(vec3(1.0), v_5.itint.xyz, v_5.color.w));
    return (((c_1 * c_1) * ((c_1 * 0.305306) + vec3(0.682171))) + (c_1 * 0.012523));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0);
    _fs2p_location0 = vec4((i.color.xyz * min(1.0, ((i.color.w * 3.0) + 0.12))), i.color.w);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1}],textures:[]},model_shadow:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VIn {
    vec4 anchor;
    ivec4 offset;
    vec4 normal;
    vec4 color;
    ivec2 uv;
    vec4 ipos;
    vec4 idims;
    vec4 itint;
    uvec4 iparams;
    vec2 iextra;
};
const float BUILDING_BASE = 10.0;

layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in vec4 _p2vs_location0;
layout(location = 1) in ivec4 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
layout(location = 4) in ivec2 _p2vs_location4;
layout(location = 5) in vec4 _p2vs_location5;
layout(location = 6) in vec4 _p2vs_location6;
layout(location = 7) in vec4 _p2vs_location7;
layout(location = 8) in uvec4 _p2vs_location8;
layout(location = 9) in vec2 _p2vs_location9;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float grow_factor(float birth) {
    vec4 count = vec4(0.0);
    int i = 0;
    if ((birth <= 0.0)) {
        return -(birth);
    }
    float _e7 = _group_0_binding_0_vs.rise.x;
    if ((_e7 == 0.0)) {
        float _e13 = _group_0_binding_1_vs.misc.x;
        float _e18 = _group_0_binding_1_vs.misc.y;
        float t = clamp(((_e13 - birth) / _e18), 0.0, 1.0);
        float u = (1.0 - t);
        return ((1.0 - ((u * u) * u)) + (((0.22 * t) * u) * u));
    }
    float _e37 = _group_0_binding_1_vs.misc.x;
    if ((birth < _e37)) {
        return 1.0;
    }
    float _e43 = _group_0_binding_1_vs.misc.y;
    if ((birth >= _e43)) {
        return 0.0;
    }
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e69 = i;
            i = (_e69 + 1);
        }
        loop_init = false;
        int _e51 = i;
        if ((_e51 < 4)) {
        } else {
            break;
        }
        {
            vec4 _e54 = count;
            int _e61 = i;
            vec4 _e63 = _group_0_binding_0_vs.zoom_history[_e61];
            count = (_e54 + mix(vec4(0.0), vec4(1.0), greaterThan(_e63, vec4(birth))));
        }
    }
    vec4 _e71 = count;
    return smoothstep(0.0, 1.0, dot(_e71, vec4(0.0625)));
}

vec3 model_whole(VIn v_1) {
    bool local_3 = false;
    vec3 p_2 = vec3(0.0);
    vec2 xy = vec2(0.0);
    bool _e3 = in_part(v_1.ipos.xy);
    if (!(_e3)) {
        return vec3(0.0);
    }
    vec3 safe = max(v_1.idims.xyz, vec3(0.001));
    bool late = (floor(v_1.iextra.y) == 5.0);
    float _e29 = _group_0_binding_0_vs.params.x;
    if (!(late)) {
        local_3 = (floor(v_1.iextra.y) == 6.0);
    } else {
        local_3 = true;
    }
    bool _e42 = local_3;
    float fit = (_e42 ? mix(fract(v_1.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e29)) : 1.0);
    float _e53 = _group_0_binding_1_vs.size.z;
    float _e60 = _group_0_binding_1_vs.size.y;
    float _e65 = _group_0_binding_1_vs.size.w;
    vec3 dims = (((((fit * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e53))) * _e60) * vec3(0.5, 0.5, _e65)) * step(vec3(0.002), v_1.idims.xyz));
    float _e85 = _group_0_binding_1_vs.size.x;
    vec3 detail = (((vec3(v_1.offset.xyz) / vec3(256.0)) * _e85) * v_1.idims.w);
    float _e92 = grow_factor(v_1.ipos.w);
    float _e109 = _group_0_binding_0_vs.rise.x;
    p_2 = ((((v_1.anchor.xyz * dims) + detail) + vec3(0.0, dims.y, 0.0)) * vec3(vec2(mix(_e92, (0.76 + (0.24 * _e92)), _e109)), _e92));
    float kind = floor(v_1.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_1.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e144 = p_2.x;
        float _e146 = p_2.y;
        float _e148 = p_2.z;
        float _e152 = p_2.z;
        float _e154 = p_2.y;
        float _e158 = p_2.x;
        p_2 = vec3(_e144, (_e146 - (_e148 * r)), (((_e152 + (_e154 * r)) + (_e158 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_1.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e175 = p_2.z;
            float _e177 = p_2.y;
            p_2.z = (_e175 + (abs(_e177) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e198 = p_2;
                float _e202 = p_2.z;
                p_2 = vec3((_e198.xy * k), _e202);
            }
        }
    }
    float _e205 = p_2.z;
    p_2.z = (_e205 + v_1.iextra.x);
    float c = cos(v_1.ipos.z);
    float s = sin(v_1.ipos.z);
    vec2 _e217 = tile_to_world(v_1.ipos.xy);
    float _e219 = p_2.x;
    float _e222 = p_2.y;
    float _e226 = p_2.x;
    float _e229 = p_2.y;
    xy = (_e217 + vec2(((_e219 * c) - (_e222 * s)), ((_e226 * s) + (_e229 * c))));
    if ((kind == 1.0)) {
        vec2 _e237 = xy;
        float _e250 = p_2.z;
        float _e257 = _group_0_binding_0_vs.sky.z;
        xy = (_e237 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e250) * 0.035) * _e257));
    }
    vec2 _e260 = xy;
    float _e262 = p_2.z;
    return vec3(_e260, _e262);
}

float cut_height(VIn v_2) {
    bool local_4 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_4 = (v_2.idims.z <= 0.0);
    } else {
        local_4 = true;
    }
    bool _e15 = local_4;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_2.iparams.w) * 0.381966)))));
}

vec3 model_world(VIn v_3) {
    vec3 _e1 = model_whole(v_3);
    float _e4 = cut_height(v_3);
    return vec3(_e1.xy, min(_e1.z, _e4));
}

vec3 model_normal(VIn v_4) {
    float c_1 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    return vec3(((v_4.normal.x * c_1) - (v_4.normal.y * s_1)), ((v_4.normal.x * s_1) + (v_4.normal.y * c_1)), v_4.normal.z);
}

vec3 model_color(VIn v_5) {
    vec3 c_2 = (v_5.color.xyz * mix(vec3(1.0), v_5.itint.xyz, v_5.color.w));
    return (((c_2 * c_2) * ((c_2 * 0.305306) + vec3(0.682171))) + (c_2 * 0.012523));
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    mat4x4 _e3 = _group_0_binding_0_vs.light_view_proj;
    vec3 _e4 = model_world(v);
    gl_Position = (_e3 * vec4(_e4, 1.0));
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VIn {
    vec4 anchor;
    ivec4 offset;
    vec4 normal;
    vec4 color;
    ivec2 uv;
    vec4 ipos;
    vec4 idims;
    vec4 itint;
    uvec4 iparams;
    vec2 iextra;
};
const float BUILDING_BASE = 10.0;

layout(location = 0) out vec4 _fs2p_location0;

vec3 model_normal(VIn v_4) {
    float c = cos(v_4.ipos.z);
    float s = sin(v_4.ipos.z);
    return vec3(((v_4.normal.x * c) - (v_4.normal.y * s)), ((v_4.normal.x * s) + (v_4.normal.y * c)), v_4.normal.z);
}

vec3 model_color(VIn v_5) {
    vec3 c_1 = (v_5.color.xyz * mix(vec3(1.0), v_5.itint.xyz, v_5.color.w));
    return (((c_1 * c_1) * ((c_1 * 0.305306) + vec3(0.682171))) + (c_1 * 0.012523));
}

void main() {
    _fs2p_location0 = vec4(0.0);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1}],textures:[]},route:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    float cross_;
    float along;
    float strength;
    vec3 color;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
layout(location = 2) in vec2 _p2vs_location2;
layout(location = 3) in vec3 _p2vs_location3;
layout(location = 4) in vec4 _p2vs_location4;
smooth out float _vs2fs_location0;
smooth out float _vs2fs_location1;
smooth out float _vs2fs_location2;
smooth out vec3 _vs2fs_location3;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    vec2 pos = _p2vs_location0;
    vec2 slot = _p2vs_location1;
    vec2 ext = _p2vs_location2;
    vec3 misc = _p2vs_location3;
    vec4 color = _p2vs_location4;
    VOut o = VOut(vec4(0.0), 0.0, 0.0, 0.0, vec3(0.0));
    vec2 w = vec2(0.0);
    float width = _group_0_binding_1_vs.size.x;
    float glow = _group_0_binding_1_vs.misc.z;
    float hw = ((width * (0.5 + (misc.z * 0.35))) + ((glow * width) * (0.6 + (misc.z * 1.3))));
    vec2 _e28 = tile_to_world(pos);
    w = (_e28 + ((vec2(slot.x, -(slot.y)) * width) * 1.02));
    vec2 _e38 = w;
    w = (_e38 + (vec2(ext.x, -(ext.y)) * hw));
    mat4x4 _e48 = _group_0_binding_0_vs.view_proj;
    vec2 _e49 = w;
    o.pos = (_e48 * vec4(_e49, 0.0, 1.0));
    o.cross_ = misc.x;
    float _e61 = _group_0_binding_1_vs.origin.z;
    o.along = (misc.y * _e61);
    o.strength = misc.z;
    o.color = color.xyz;
    VOut _e67 = o;
    gl_Position = _e67.pos;
    _vs2fs_location0 = _e67.cross_;
    _vs2fs_location1 = _e67.along;
    _vs2fs_location2 = _e67.strength;
    _vs2fs_location3 = _e67.color;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    float cross_;
    float along;
    float strength;
    vec3 color;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in float _vs2fs_location0;
smooth in float _vs2fs_location1;
smooth in float _vs2fs_location2;
smooth in vec3 _vs2fs_location3;
layout(location = 0) out vec4 _fs2p_location0;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    vec3 c = vec3(0.0);
    float d = abs(i.cross_);
    float _e6 = _group_0_binding_1_fs.misc.z;
    if ((_e6 > 0.5)) {
        float a = ((((1.0 - d) * (1.0 - d)) * i.strength) * 0.55);
        _fs2p_location0 = (vec4((i.color * a), (a * 0.75)) * smoothstep(0.3, 0.6, i.strength));
        return;
    }
    float aa = fwidth(d);
    float alpha = ((1.0 - smoothstep((1.0 - aa), 1.0, d)) * mix(0.34, 1.0, i.strength));
    float nz = sqrt(max(0.0, (1.0 - (d * d))));
    c = (mix(((i.color * 0.7) + vec3(0.16)), ((i.color * 1.12) + vec3(0.06)), i.strength) * (0.75 + (0.3 * nz)));
    float _e70 = _group_0_binding_0_fs.env.x;
    float wave = fract(((i.along - (_e70 * 46.0)) / 92.0));
    vec3 _e77 = c;
    c = (_e77 + ((((vec3(0.55) * smoothstep(0.8, 0.97, wave)) * smoothstep(1.0, 0.985, wave)) * smoothstep(0.75, 0.3, d)) * i.strength));
    vec3 _e95 = c;
    _fs2p_location0 = vec4((_e95 * alpha), alpha);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[]},terrain:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec3 uv;
    vec2 slope;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

uniform highp sampler2D _group_1_binding_6_vs;

layout(location = 0) in vec2 _p2vs_location0;
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;

vec2 tile_to_world(vec2 p) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p.x * _e9)), (_e15 - (p.y * _e20)));
}

bool in_part(vec2 p_1) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_1 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local = (q.y >= 0.0);
    } else {
        local = false;
    }
    bool _e35 = local;
    if (_e35) {
        local_1 = (q.x < 1.0);
    } else {
        local_1 = false;
    }
    bool _e42 = local_1;
    if (_e42) {
        local_2 = (q.y < 1.0);
    } else {
        local_2 = false;
    }
    bool _e49 = local_2;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float height_at(vec2 p_2) {
    float _e4 = _group_0_binding_0_vs.grain_b.w;
    if ((_e4 == 0.0)) {
        return 0.0;
    }
    float _e11 = _group_0_binding_0_vs.eye.w;
    float _e15 = _group_0_binding_0_vs.sun_color.w;
    float _e20 = _group_0_binding_0_vs.sky_color.w;
    vec2 uv = (vec2(_e11, _e15) + ((p_2 * _e20) * vec2(1.0, -1.3333334)));
    vec4 _e30 = textureLod(_group_1_binding_6_vs, vec2(uv), 0.0);
    vec2 rg = _e30.xy;
    float metres = dot(rg, vec2(16320.0, 63.75));
    float _e39 = _group_0_binding_0_vs.bounce_color.w;
    float _e44 = _group_0_binding_0_vs.grain_b.w;
    float dz = ((metres - _e39) * _e44);
    float _e49 = _group_0_binding_0_vs.viewport.y;
    float cap = (_e49 * 0.145);
    return (cap * tanh((dz / cap)));
}

void main() {
    vec2 grid = _p2vs_location0;
    VOut o = VOut(vec4(0.0), vec3(0.0), vec2(0.0));
    mat4x4 _e3 = _group_0_binding_0_vs.view_proj;
    mat4x4 rows = transpose(_e3);
    vec3 right = rows[0].xyz;
    vec3 up = rows[1].xyz;
    float _e14 = _group_0_binding_0_vs.viewport.w;
    vec3 ray = (rows[3].xyz + (_e14 * (((grid.x * right) / vec3(dot(right, right))) + ((grid.y * up) / vec3(dot(up, up))))));
    float _e31 = _group_0_binding_0_vs.eye.z;
    float w_1 = (-(_e31) / ray.z);
    vec4 _e37 = _group_0_binding_0_vs.eye;
    vec2 p_3 = (_e37.xy + (ray.xy * w_1));
    mat4x4 _e46 = _group_0_binding_0_vs.view_proj;
    float _e47 = height_at(p_3);
    o.pos = (_e46 * vec4(p_3, _e47, 1.0));
    float _e56 = height_at((p_3 + vec2(6.0, 0.0)));
    float _e60 = height_at((p_3 - vec2(6.0, 0.0)));
    float _e65 = height_at((p_3 + vec2(0.0, 6.0)));
    float _e69 = height_at((p_3 - vec2(0.0, 6.0)));
    o.slope = (vec2((_e56 - _e60), (_e65 - _e69)) / vec2((2.0 * 6.0)));
    vec3 on = vec3(p_3, 1.0);
    vec4 _e80 = _group_0_binding_1_vs.origin;
    vec4 _e85 = _group_0_binding_1_vs.size;
    vec4 _e90 = _group_0_binding_1_vs.misc;
    vec3 sheet = vec3(dot(_e80.xyz, on), dot(_e85.xyz, on), dot(_e90.xyz, on));
    o.uv = vec3(((sheet.xy + vec2(sheet.z)) * 0.5), sheet.z);
    VOut _e103 = o;
    gl_Position = _e103.pos;
    _vs2fs_location0 = _e103.uv;
    _vs2fs_location1 = _e103.slope;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec3 uv;
    vec2 slope;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
layout(location = 0) out vec4 _fs2p_location0;

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1);
    vec4 base = texture(_group_1_binding_0_fs, vec2((i.uv.xy / vec2(i.uv.z))));
    vec3 normal = normalize(vec3(-(i.slope), 1.0));
    vec4 _e17 = _group_0_binding_0_fs.sun_dir;
    float _e23 = _group_0_binding_0_fs.sun_dir.z;
    float key = (dot(normal, _e17.xyz) - _e23);
    _fs2p_location0 = vec4((base.xyz * (1.0 + clamp((key * 0.32), -0.23, 0.1))), 1.0);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_6_vs`,slot:3},{name:`_group_1_binding_0_fs`,slot:0}]},weather:{glsl:{vs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 px;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

smooth out vec2 _vs2fs_location0;

float rnd(vec2 p_2) {
    return fract((sin(dot(p_2, vec2(127.1, 311.7))) * 43758.547));
}

float rain(vec2 px, vec2 size, float speed, float seed) {
    vec2 q = vec2(0.0);
    vec2 slant = vec2((px.x + (px.y * 0.16)), px.y);
    q = (slant / size);
    float _e14 = q.x;
    float col = floor(_e14);
    float _e17 = q.y;
    float _e21 = _group_0_binding_0_vs.env.x;
    float _e24 = rnd(vec2(col, seed));
    float _e33 = rnd(vec2(col, (seed + 3.0)));
    q.y = (_e17 - (((_e21 * speed) * (0.8 + (_e24 * 0.5))) + (_e33 * 9.0)));
    float _e39 = q.y;
    vec2 cell = vec2(col, floor(_e39));
    float _e44 = rnd((cell + vec2(seed)));
    float _e48 = _group_0_binding_0_vs.fall.x;
    if ((_e44 > (0.55 * _e48))) {
        return 0.0;
    }
    vec2 _e53 = q;
    float _e59 = rnd((cell + vec2((seed * 2.0))));
    vec2 f = (fract(_e53) - vec2((0.2 + (0.6 * _e59)), 0.0));
    return ((smoothstep((1.1 / size.x), 0.0, abs(f.x)) * smoothstep(0.0, 0.25, f.y)) * smoothstep(0.62, 0.35, f.y));
}

float flakes(vec2 px_1, float size_1, float speed_1, float seed_1) {
    vec2 q_1 = vec2(0.0);
    float t = _group_0_binding_0_vs.env.x;
    float _e25 = _group_0_binding_0_vs.sky.z;
    q_1 = ((px_1 / vec2(size_1)) + vec2(((sin((((t * 0.4) + seed_1) + (px_1.y * 0.004))) * 0.5) - ((t * 0.12) * _e25)), (-(t) * speed_1)));
    vec2 _e33 = q_1;
    vec2 cell_1 = floor(_e33);
    float _e37 = rnd((cell_1 + vec2(seed_1)));
    float _e41 = _group_0_binding_0_vs.fall.y;
    if ((_e37 > (0.6 * _e41))) {
        return 0.0;
    }
    float _e51 = rnd(((cell_1 + vec2(seed_1)) + vec2(1.7)));
    float _e57 = rnd(((cell_1 + vec2(seed_1)) + vec2(5.1)));
    vec2 o_1 = ((vec2(_e51, _e57) * 0.6) + vec2(0.2));
    float _e69 = rnd(((cell_1 + vec2(seed_1)) + vec2(9.0)));
    float r = min((0.05 + (0.06 * _e69)), (3.4 / size_1));
    vec2 _e79 = q_1;
    return smoothstep(r, (r * 0.35), length((fract(_e79) - o_1)));
}

void main() {
    uint id = uint(gl_VertexID);
    VOut o = VOut(vec4(0.0), vec2(0.0));
    vec2 c_1 = vec2(float(((id << 1u) & 2u)), float((id & 2u)));
    o.pos = vec4(((c_1 * 2.0) - vec2(1.0)), 0.0, 1.0);
    vec4 _e28 = _group_0_binding_0_vs.viewport;
    o.px = (vec2(c_1.x, (1.0 - c_1.y)) * _e28.xy);
    VOut _e31 = o;
    gl_Position = _e31.pos;
    _vs2fs_location0 = _e31.px;
    return;
}

`,fs:`#version 300 es

precision highp float;
precision highp sampler2DShadow;
precision highp int;

struct Frame {
    mat4x4 view_proj;
    mat4x4 light_view_proj;
    mat4x4 light_uv;
    mat4x4 occl_view_proj;
    mat4x4 occl_uv;
    vec4 eye;
    vec4 sun_dir;
    vec4 sun_color;
    vec4 sky_color;
    vec4 bounce_color;
    vec4 params;
    vec4 grain_a;
    vec4 grain_b;
    vec4 ground_rect;
    vec4 viewport;
    vec4 env;
    vec4 sky;
    vec4 fall;
    vec4 cloud_a;
    vec4 cloud_b;
    vec4 fill_color[32];
    vec4 fill_style[32];
    vec4 line_color[32];
    vec4 line_casing[32];
    vec4 zoom_history[4];
    vec4 rise;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 px;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

uniform highp sampler2D _group_1_binding_4_fs;

smooth in vec2 _vs2fs_location0;
layout(location = 0) out vec4 _fs2p_location0;

float rnd(vec2 p_2) {
    return fract((sin(dot(p_2, vec2(127.1, 311.7))) * 43758.547));
}

float rain(vec2 px, vec2 size, float speed, float seed) {
    vec2 q = vec2(0.0);
    vec2 slant = vec2((px.x + (px.y * 0.16)), px.y);
    q = (slant / size);
    float _e14 = q.x;
    float col = floor(_e14);
    float _e17 = q.y;
    float _e21 = _group_0_binding_0_fs.env.x;
    float _e24 = rnd(vec2(col, seed));
    float _e33 = rnd(vec2(col, (seed + 3.0)));
    q.y = (_e17 - (((_e21 * speed) * (0.8 + (_e24 * 0.5))) + (_e33 * 9.0)));
    float _e39 = q.y;
    vec2 cell = vec2(col, floor(_e39));
    float _e44 = rnd((cell + vec2(seed)));
    float _e48 = _group_0_binding_0_fs.fall.x;
    if ((_e44 > (0.55 * _e48))) {
        return 0.0;
    }
    vec2 _e53 = q;
    float _e59 = rnd((cell + vec2((seed * 2.0))));
    vec2 f = (fract(_e53) - vec2((0.2 + (0.6 * _e59)), 0.0));
    return ((smoothstep((1.1 / size.x), 0.0, abs(f.x)) * smoothstep(0.0, 0.25, f.y)) * smoothstep(0.62, 0.35, f.y));
}

float flakes(vec2 px_1, float size_1, float speed_1, float seed_1) {
    vec2 q_1 = vec2(0.0);
    float t = _group_0_binding_0_fs.env.x;
    float _e25 = _group_0_binding_0_fs.sky.z;
    q_1 = ((px_1 / vec2(size_1)) + vec2(((sin((((t * 0.4) + seed_1) + (px_1.y * 0.004))) * 0.5) - ((t * 0.12) * _e25)), (-(t) * speed_1)));
    vec2 _e33 = q_1;
    vec2 cell_1 = floor(_e33);
    float _e37 = rnd((cell_1 + vec2(seed_1)));
    float _e41 = _group_0_binding_0_fs.fall.y;
    if ((_e37 > (0.6 * _e41))) {
        return 0.0;
    }
    float _e51 = rnd(((cell_1 + vec2(seed_1)) + vec2(1.7)));
    float _e57 = rnd(((cell_1 + vec2(seed_1)) + vec2(5.1)));
    vec2 o_1 = ((vec2(_e51, _e57) * 0.6) + vec2(0.2));
    float _e69 = rnd(((cell_1 + vec2(seed_1)) + vec2(9.0)));
    float r = min((0.05 + (0.06 * _e69)), (3.4 / size_1));
    vec2 _e79 = q_1;
    return smoothstep(r, (r * 0.35), length((fract(_e79) - o_1)));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0);
    vec3 c = vec3(0.0);
    float a = 0.0;
    float night = _group_0_binding_0_fs.env.y;
    float _e13 = _group_0_binding_0_fs.sky.y;
    if ((_e13 > 0.01)) {
        float t_1 = _group_0_binding_0_fs.env.x;
        vec4 _e33 = textureLod(_group_1_binding_4_fs, vec2(((i.px / vec2(900.0)) + vec2((t_1 * 0.006), (t_1 * 0.002)))), 1.0);
        vec4 _e47 = textureLod(_group_1_binding_4_fs, vec2(((i.px / vec2(520.0)) - vec2((t_1 * 0.009), 0.0))), 1.0);
        float m = (_e33.x + _e47.x);
        float _e55 = _group_0_binding_0_fs.viewport.y;
        float up = (1.0 - (i.px.y / _e55));
        float _e62 = _group_0_binding_0_fs.sky.y;
        a = (_e62 * clamp(((0.18 + ((m - 0.8) * 1.1)) + (up * 0.35)), 0.0, 0.82));
        float _e85 = a;
        c = (mix(vec3(0.9, 0.91, 0.92), vec3(0.2, 0.23, 0.31), night) * _e85);
    }
    float _e90 = _group_0_binding_0_fs.fall.x;
    if ((_e90 > 0.01)) {
        float _e99 = rain(i.px, vec2(13.0, 120.0), 6.5, 1.0);
        float _e108 = rain(i.px, vec2(19.0, 170.0), 5.8, 7.0);
        float _e118 = rain(i.px, vec2(29.0, 250.0), 5.0, 13.0);
        float r_1 = (((_e99 * 0.36) + (_e108 * 0.44)) + (_e118 * 0.5));
        vec3 rc = mix(vec3(0.88, 0.94, 1.0), vec3(0.55, 0.64, 0.8), night);
        vec3 _e131 = c;
        c = ((_e131 * (1.0 - r_1)) + (rc * r_1));
        float _e137 = a;
        float _e138 = a;
        a = (_e137 + (r_1 * (1.0 - _e138)));
    }
    float _e146 = _group_0_binding_0_fs.fall.y;
    if ((_e146 > 0.01)) {
        float _e153 = flakes(i.px, 34.0, 1.3, 2.0);
        float _e160 = flakes(i.px, 58.0, 1.0, 11.0);
        float _e168 = flakes(i.px, 96.0, 0.75, 23.0);
        float s = max(max((_e153 * 0.8), (_e160 * 0.9)), _e168);
        vec3 _e170 = c;
        c = ((_e170 * (1.0 - s)) + (mix(vec3(1.0), vec3(0.78, 0.83, 0.95), night) * s));
        float _e183 = a;
        float _e184 = a;
        a = (_e183 + (s * (1.0 - _e184)));
    }
    vec3 _e189 = c;
    float _e190 = a;
    _fs2p_location0 = vec4(_e189, _e190);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_4_fs`,slot:2}]}},tn={float32:{size:1,type:5126,norm:!1,int:!1},float32x2:{size:2,type:5126,norm:!1,int:!1},float32x3:{size:3,type:5126,norm:!1,int:!1},float32x4:{size:4,type:5126,norm:!1,int:!1},sint16x2:{size:2,type:5122,norm:!1,int:!0},sint16x4:{size:4,type:5122,norm:!1,int:!0},uint16x2:{size:2,type:5123,norm:!1,int:!0},snorm8x4:{size:4,type:5120,norm:!0,int:!1},unorm8x4:{size:4,type:5121,norm:!0,int:!1},uint8x4:{size:4,type:5121,norm:!1,int:!0}},nn=1,rn=class{gl;target;size;dynamic;onDestroy;id=nn++;handle;constructor(e,t,n,r,i){this.gl=e,this.target=t,this.size=n,this.dynamic=r,this.onDestroy=i,this.handle=e.createBuffer()}destroy(){this.onDestroy(this),this.gl.deleteBuffer(this.handle)}},an=class{gl;width;height;format;release;id=nn++;handle;constructor(e,t,n,r,i){this.gl=e,this.width=t,this.height=n,this.format=r,this.release=i,this.handle=e.createTexture()}destroy(){this.release(this.id),this.gl.deleteTexture(this.handle)}},on=class{desc;program;label;constructor(e,t){this.desc=e,this.program=t,this.label=e.label}},sn=class{canvas;backend=`webgl2`;clipZ=`neg-one-to-one`;uniformAlignment;stats={draws:0,triangles:0};gl;fbos=new Map;vaos=new Map;vaosByBuffer=new Map;onLost=()=>{};timing=!1;gpuMs=null;timer;queries=[];measuring=!1;constructor(e,t=!0){this.canvas=e;let n=e.getContext(`webgl2`,{antialias:t,alpha:!1,depth:!0,powerPreference:`high-performance`,desynchronized:!1});if(!n)throw Error(`WebGL2 is not available`);this.gl=n,e.addEventListener(`webglcontextlost`,()=>this.onLost()),this.timer=n.getExtension(`EXT_disjoint_timer_query_webgl2`),this.uniformAlignment=Math.max(256,n.getParameter(n.UNIFORM_BUFFER_OFFSET_ALIGNMENT))}createBuffer(e,t){let n=this.gl,r=e===`vertex`?n.ARRAY_BUFFER:e===`index`?n.ELEMENT_ARRAY_BUFFER:n.UNIFORM_BUFFER,i=new rn(n,r,typeof t==`number`?t:t.byteLength,typeof t==`number`,e=>this.dropVaos(e.id));return n.bindVertexArray(null),n.bindBuffer(r,i.handle),typeof t==`number`?n.bufferData(r,t,n.DYNAMIC_DRAW):n.bufferData(r,t,e===`uniform`?n.DYNAMIC_DRAW:n.STATIC_DRAW),i}writeBuffer(e,t,n){let r=e;this.gl.bindVertexArray(null),this.gl.bindBuffer(r.target,r.handle),this.gl.bufferSubData(r.target,t,n)}createTexture(e,t,n,r,i){let a=this.gl,o=new an(a,e,t,n,e=>{for(let[t,n]of this.fbos)if(t.split(`/`).includes(String(e))){a.deleteFramebuffer(n),this.fbos.delete(t);for(let e of this.smooth.get(t)?.buffers??[])a.deleteRenderbuffer(e);this.smooth.has(t)&&a.deleteFramebuffer(this.smooth.get(t).fbo),this.smooth.delete(t)}});a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,o.handle);let s=n===`rgba8`?a.RGBA8:n===`depth24`?a.DEPTH_COMPONENT24:a.DEPTH_COMPONENT32F,c=i?.mipmaps?Math.floor(Math.log2(Math.max(e,t)))+1:1;a.texStorage2D(a.TEXTURE_2D,c,s,e,t);let l=r===`linear-repeat`?a.REPEAT:a.CLAMP_TO_EDGE,u=n===`rgba8`||r===`compare`;return a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,u?a.LINEAR:a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,c>1?a.LINEAR_MIPMAP_LINEAR:u?a.LINEAR:a.NEAREST),r===`compare`&&(a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_FUNC,a.LEQUAL)),o}writeTexture(e,t,n,r,i,a){let o=this.gl;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,e.handle),o.texSubImage2D(o.TEXTURE_2D,0,t,n,r,i,o.RGBA,o.UNSIGNED_BYTE,a)}generateMipmaps(e){this.gl.activeTexture(this.gl.TEXTURE0),this.gl.bindTexture(this.gl.TEXTURE_2D,e.handle),this.gl.generateMipmap(this.gl.TEXTURE_2D)}programs=new Map;createPipeline(e){let t=this.gl,n=this.programs.get(e.shader);if(n)return new on(e,n);let r=en[e.shader];if(!r)throw Error(`Unknown shader ${e.shader}`);let i=t.createProgram(),a=(e,n)=>{let r=t.createShader(e);return t.shaderSource(r,n),t.compileShader(r),t.attachShader(i,r),r},o=a(t.VERTEX_SHADER,r.glsl.vs),s=a(t.FRAGMENT_SHADER,r.glsl.fs);if(t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(`${e.label}: ${t.getProgramInfoLog(i)}\n${t.getShaderInfoLog(o)}\n${t.getShaderInfoLog(s)}`);t.useProgram(i);for(let e of r.uniforms){let n=t.getUniformBlockIndex(i,e.name);n!==t.INVALID_INDEX&&t.uniformBlockBinding(i,n,e.slot)}for(let e of r.textures){let n=t.getUniformLocation(i,e.name);n&&t.uniform1i(n,e.slot)}return this.programs.set(e.shader,i),new on(e,i)}resize(e,t){(this.canvas.width!==e||this.canvas.height!==t)&&(this.canvas.width=e,this.canvas.height=t)}beginFrame(){let e=this.gl;if(this.stats={draws:0,triangles:0},!this.timer)return;for(;this.queries.length&&e.getQueryParameter(this.queries[0],e.QUERY_RESULT_AVAILABLE);){let t=this.queries.shift(),n=e.getQueryParameter(t,e.QUERY_RESULT);e.getParameter(this.timer.GPU_DISJOINT_EXT)||(this.gpuMs=this.gpuMs===null?n/1e6:this.gpuMs*.8+n/1e6*.2),e.deleteQuery(t)}if(!this.timing){this.gpuMs=null;return}if(this.queries.length>4)return;let t=e.createQuery();e.beginQuery(this.timer.TIME_ELAPSED_EXT,t),this.queries.push(t),this.measuring=!0}endFrame(){this.gl.bindVertexArray(null),this.measuring&&=(this.gl.endQuery(this.timer.TIME_ELAPSED_EXT),!1)}pass(e,t){let n=this.gl,r=e.target?.color,i=e.target?.depth,a=r&&i&&e.target.samples>1,o=this.canvas.width,s=this.canvas.height;if(e.target){let t=r??i;o=t.width,s=t.height,n.bindFramebuffer(n.FRAMEBUFFER,a?this.smoothed(r,i,e.target.samples):this.framebuffer(r,i))}else n.bindFramebuffer(n.FRAMEBUFFER,null);n.viewport(0,0,o,s);let c=0;e.clearColor&&(n.clearColor(...e.clearColor),c|=n.COLOR_BUFFER_BIT),e.clearDepth&&(n.depthMask(!0),n.clearDepth(1),c|=n.DEPTH_BUFFER_BIT),c&&n.clear(c),t(new cn(this)),a?(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,this.framebuffer(r,i)),n.blitFramebuffer(0,0,o,s,0,0,o,s,n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT,n.NEAREST),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[n.COLOR_ATTACHMENT0,n.DEPTH_ATTACHMENT])):(!e.target||e.target.color)&&e.target?.depth&&e.target.color&&n.invalidateFramebuffer(n.FRAMEBUFFER,[n.DEPTH_ATTACHMENT])}framebuffer(e,t){let n=this.gl,r=`${e?.id??0}/${t?.id??0}`,i=this.fbos.get(r);return i||(i=n.createFramebuffer(),n.bindFramebuffer(n.FRAMEBUFFER,i),e?n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,e.handle,0):(n.drawBuffers([n.NONE]),n.readBuffer(n.NONE)),t&&n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,t.handle,0),this.fbos.set(r,i),i)}smooth=new Map;smoothed(e,t,n){let r=this.gl,i=`${e.id}/${t.id}`,a=this.smooth.get(i);if(a)return a.fbo;this.framebuffer(e,t);let o=r.createFramebuffer(),s=r.getParameter(r.MAX_SAMPLES);r.bindFramebuffer(r.FRAMEBUFFER,o);let c=[[r.RGBA8,r.COLOR_ATTACHMENT0],[r.DEPTH_COMPONENT24,r.DEPTH_ATTACHMENT]].map(([t,i])=>{let a=r.createRenderbuffer();return r.bindRenderbuffer(r.RENDERBUFFER,a),r.renderbufferStorageMultisample(r.RENDERBUFFER,Math.min(n,s),t,e.width,e.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,i,r.RENDERBUFFER,a),a});return this.smooth.set(i,{fbo:o,buffers:c}),o}bindVao(e,t,n,r){let i=this.gl,a=`${r?.id??0}`;for(let r=0;r<e.length;r++)a+=`|${t[r].id}@${t[r].dynamic?``:n[r]}:${e[r].stride}:${e[r].attributes.length}`;let o=r=>{let a=e[r];i.bindBuffer(i.ARRAY_BUFFER,t[r].handle);for(let e of a.attributes){let t=tn[e.format];t.int?i.vertexAttribIPointer(e.location,t.size,t.type,a.stride,n[r]+e.offset):i.vertexAttribPointer(e.location,t.size,t.type,t.norm,a.stride,n[r]+e.offset)}},s=this.vaos.get(a);if(s){i.bindVertexArray(s.vao);for(let t=0;t<e.length;t++)s.at[t]!==n[t]&&(o(t),s.at[t]=n[t]);return}let c=i.createVertexArray();i.bindVertexArray(c),e.forEach((e,t)=>{o(t);for(let t of e.attributes)i.enableVertexAttribArray(t.location),i.vertexAttribDivisor(t.location,+(e.step===`instance`))}),r&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,r.handle),this.vaos.set(a,{vao:c,at:n.slice(0,e.length)});for(let e of[...t,r])if(e){let t=this.vaosByBuffer.get(e.id);t||this.vaosByBuffer.set(e.id,t=new Set),t.add(a)}}dropVaos(e){for(let t of this.vaosByBuffer.get(e)??[]){let e=this.vaos.get(t);e&&(this.gl.deleteVertexArray(e.vao),this.vaos.delete(t))}this.vaosByBuffer.delete(e)}},cn=class{dev;pipeline=null;buffers=[];offsets=[];index;indexType=0;indexSize=2;dirty=!0;constructor(e){this.dev=e}setPipeline(e){if(e===this.pipeline)return;let t=this.dev.gl,n=e.desc;this.pipeline=e,this.dirty=!0,t.useProgram(this.pipeline.program),n.blend===`none`?t.disable(t.BLEND):(t.enable(t.BLEND),n.blend===`alpha`?t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA):t.blendFunc(t.ZERO,t.SRC_COLOR)),n.depth===`off`?t.disable(t.DEPTH_TEST):(t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL)),t.depthMask(n.depth===`test-write`),n.cull===`none`?t.disable(t.CULL_FACE):(t.enable(t.CULL_FACE),t.cullFace(n.cull===`back`?t.BACK:t.FRONT)),n.depthBias?(t.enable(t.POLYGON_OFFSET_FILL),t.polygonOffset(n.depthBias.slope,n.depthBias.constant)):t.disable(t.POLYGON_OFFSET_FILL)}uniforms=[];setUniforms(e,t,n,r){let i=this.uniforms[e];i&&i.buffer===t&&i.offset===n||(this.uniforms[e]={buffer:t,offset:n},this.dev.gl.bindBufferRange(this.dev.gl.UNIFORM_BUFFER,e,t.handle,n,r))}setTexture(e,t){let n=this.dev.gl;n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t.handle)}setVertexBuffer(e,t,n=0){(this.buffers[e]!==t||this.offsets[e]!==n)&&(this.buffers[e]=t,this.offsets[e]=n,this.dirty=!0)}setIndexBuffer(e,t){this.index!==e&&(this.dirty=!0),this.index=e,this.indexType=t===`uint16`?5123:5125,this.indexSize=t===`uint16`?2:4}bind(){this.dirty&&=(this.dev.bindVao(this.pipeline.desc.buffers,this.buffers,this.offsets,this.index),!1)}drawIndexed(e,t=0,n=1){e&&n&&(this.bind(),this.dev.gl.drawElementsInstanced(4,e,this.indexType,t*this.indexSize,n),this.dev.stats.draws++,this.dev.stats.triangles+=e/3*n)}draw(e){this.bind(),this.dev.gl.drawArrays(4,0,e),this.dev.stats.draws++,this.dev.stats.triangles+=e/3}},ln={nyc:{id:`nyc`,name:`New York`,path:``,center:{lon:-73.9795,lat:40.6695},zoom:[15,14.6],detail:{west:-74.265,south:40.49,east:-73.69,north:40.925},blurb:`New York as a little clay model, with its real trains, buses, ferries, planes and weather.`,timeZone:`America/New_York`,credits:[`MTA`,`NYC Ferry`,[`adsb.lol`,`https://www.adsb.lol`]],stations:{under:`Subway station`,elevated:`Elevated station`,cut:`Open-cut station`,ferry:`Ferry landing`},live:!0,hills:!1,rise:!1,runway:[[-74.18,40.6777],[-74.1665,40.705]],locality:(e,t,n)=>/jersey/i.test(e)||t<-74.03&&n>40.66?`NJ`:`${/manhattan/i.test(e)?`New York`:e}, NY`},sf:{id:`sf`,name:`San Francisco`,path:`sf`,center:{lon:-122.422,lat:37.776},zoom:[12.7,13],detail:{west:-122.525,south:37.702,east:-122.35,north:37.838},blurb:`San Francisco as a little clay model, with its real hills, Muni and BART lines, and weather.`,timeZone:`America/Los_Angeles`,credits:[`SFMTA`,`BART`,`AWS Terrain Tiles`],stations:{under:`Underground station`,elevated:`Elevated station`,cut:`Street stop`,ferry:`Ferry landing`},live:!1,hills:!0,rise:!0,runway:[[-122.39,37.613],[-122.355,37.628]],locality:()=>`San Francisco, CA`}},un=e=>ln[/\/sf(\/|$)/.test(e)?`sf`:`nyc`];async function dn(){let e=document.createElement(`canvas`);e.width=I,e.height=L;let t=e.getContext(`2d`);await Promise.all(Oe.flatMap((e,n)=>ke.map(async(r,i)=>{let a=new Image;a.src=`/map/terrain/${e}-${r}.png`,await a.decode(),t.drawImage(a,n*256,i*256)})));let n=t.getImageData(0,0,I,L).data;return new Ne(Float32Array.from({length:I*L},(e,t)=>Math.max(0,n[t*4]*256+n[t*4+1]+n[t*4+2]/256-32768)))}var fn=20,pn=100,mn=class{el;cam;dirty;pointers=new Map;grab=null;targetZoom=null;zoomAt={x:0,y:0};vel={x:0,y:0,z:0};trail=[];fling=!1;pinch=null;orbit=null;lastTap={t:0,x:0,y:0};tapZoom=null;pressed={t:0,x:0,y:0,moved:!1,button:0};flight=null;gesture=null;turning=!1;edge=null;onTap=()=>{};onDoubleTap=()=>{};onHover=()=>{};constructor(e,t,n){this.el=e,this.cam=t,this.dirty=n,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),e.addEventListener(`wheel`,this.wheel,{passive:!1}),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`dblclick`,e=>{this.onDoubleTap(),e.pointerType!==`touch`&&this.zoomTo(this.cam.zoom+(e.shiftKey?-1:1),e.clientX,e.clientY)}),e.addEventListener(`gesturestart`,e=>{e.preventDefault(),this.pointers.size||(this.stop(),this.gesture={zoom:this.cam.zoom,bearing:this.cam.bearing,rotating:!1})}),e.addEventListener(`gesturechange`,e=>{e.preventDefault();let t=this.gesture,n=e;if(!t)return;let r=this.cam.toMercator(n.clientX,n.clientY);this.cam.zoom=f(t.zoom+Math.log2(n.scale),this.cam.minZoom,this.cam.maxZoom),this.turning&&Math.abs(n.rotation)>10&&(t.rotating=!0),t.rotating&&(this.cam.bearing=t.bearing-n.rotation),this.cam.anchor(r,n.clientX,n.clientY),this.dirty()}),e.addEventListener(`gestureend`,e=>{e.preventDefault(),this.gesture=null}),addEventListener(`keydown`,this.key)}zoomTo(e,t,n){this.targetZoom=f(e,this.cam.minZoom,this.cam.maxZoom),this.zoomAt={x:t,y:n},this.dirty()}flyTo(e,t,n){this.stop();let r=this.cam,i=Math.hypot(e-r.x,t-r.y)*r.worldSize;this.flight={x:e,y:t,z:f(n,r.minZoom,r.maxZoom),x0:r.x,y0:r.y,z0:r.zoom,t:0,ms:380+Math.min(700,i*.35+Math.abs(n-r.zoom)*110)},this.dirty()}get flying(){return this.flight!==null}stop(){this.fling=!1,this.targetZoom=null,this.flight=null}down=e=>{if(this.el.setPointerCapture(e.pointerId),this.stop(),this.pressed={t:performance.now(),x:e.clientX,y:e.clientY,moved:this.pointers.size>0,button:e.button},this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.pointers.size===1){if(this.turning&&(e.button===2||e.ctrlKey||e.button===0&&e.altKey)){this.orbit={x:e.clientX,y:e.clientY,bearing:this.cam.bearing,tilt:this.cam.tilt};return}let t=performance.now();this.edge=e.button===0&&e.clientX>=this.cam.width-fn?{y:e.clientY,zoom:this.cam.zoom,zooming:!1}:null,e.pointerType===`touch`&&t-this.lastTap.t<300&&Math.hypot(e.clientX-this.lastTap.x,e.clientY-this.lastTap.y)<40&&(this.tapZoom={y:e.clientY,zoom:this.cam.zoom,x0:e.clientX,y0:e.clientY,moved:!1}),this.grab=this.cam.toMercator(e.clientX,e.clientY),this.trail=[{t,x:e.clientX,y:e.clientY}]}else this.pointers.size===2&&(this.tapZoom=this.edge=null,this.startPinch())};two(){let[e,t]=[...this.pointers.values()];return{cx:(e.x+t.x)/2,cy:(e.y+t.y)/2,dist:Math.hypot(e.x-t.x,e.y-t.y),angle:Math.atan2(t.y-e.y,t.x-e.x)*180/Math.PI}}startPinch(){let e=this.two();this.pinch={dist:e.dist,angle:e.angle,zoom:this.cam.zoom,bearing:this.cam.bearing,rotating:!1,m:this.cam.toMercator(e.cx,e.cy)},this.trail=[]}move=e=>{let t=this.pointers.get(e.pointerId);if(!t){this.onHover(e.clientX,e.clientY,e.pointerType);return}Math.hypot(e.clientX-this.pressed.x,e.clientY-this.pressed.y)>(e.pointerType===`touch`?9:4)&&(this.pressed.moved=!0),t.x=e.clientX,t.y=e.clientY;let n=this.cam;if(this.orbit)n.bearing=this.orbit.bearing+(e.clientX-this.orbit.x)*.35,n.tilt=f(this.orbit.tilt+(this.orbit.y-e.clientY)*.2,-40,20);else if(this.pinch&&this.pointers.size>=2){let e=this.two(),t=this.pinch,r=(e.angle-t.angle+540)%360-180;this.turning&&!t.rotating&&Math.abs(r)>12&&(t.rotating=!0,t.angle+=Math.sign(r)*12,r-=Math.sign(r)*12),n.zoom=f(t.zoom+Math.log2(e.dist/t.dist),n.minZoom,n.maxZoom),t.rotating&&(n.bearing=t.bearing-r),n.anchor(t.m,e.cx,e.cy)}else if(this.edge?.zooming||this.edge&&this.pressed.moved&&Math.abs(e.clientY-this.edge.y)>Math.abs(e.clientX-this.pressed.x)){let t=this.edge;t.zooming||(t.zooming=!0,t.y=e.clientY,this.tapZoom=null),n.zoom=f(t.zoom+(t.y-e.clientY)/pn,n.minZoom,n.maxZoom)}else if(this.tapZoom){let t=this.tapZoom;Math.abs(e.clientY-t.y)>6&&(t.moved=!0),t.moved&&n.zoomAt(t.zoom+(e.clientY-t.y)/110,t.x0,t.y0)}else if(this.grab&&this.pressed.moved){this.edge=null,n.anchor(this.grab,e.clientX,e.clientY);let t=performance.now();for(this.trail.push({t,x:e.clientX,y:e.clientY});this.trail.length>2&&t-this.trail[0].t>90;)this.trail.shift()}this.dirty()};up=e=>{if(!this.pointers.delete(e.pointerId))return;this.orbit=null;let t=e.type===`pointerup`&&!this.pressed.moved&&!this.pointers.size&&this.pressed.button===0&&performance.now()-this.pressed.t<450;if(this.pinch){if(this.pinch=null,this.pointers.size===1){let[e]=[...this.pointers.values()];this.grab=this.cam.toMercator(e.x,e.y),this.trail=[]}else this.grab=null;return}if(this.tapZoom){this.onDoubleTap(),this.tapZoom.moved||this.zoomTo(this.cam.zoom+1,e.clientX,e.clientY),this.tapZoom=null,this.grab=null,this.lastTap.t=0;return}if(this.edge?.zooming){this.edge=null,this.grab=null,this.lastTap.t=0;return}this.edge=null;let n=performance.now(),r=this.trail[0],i=this.trail[this.trail.length-1];this.grab&&r&&i&&n-i.t<50&&i.t-r.t>12&&(this.vel.x=(i.x-r.x)/(i.t-r.t),this.vel.y=(i.y-r.y)/(i.t-r.t),this.fling=Math.hypot(this.vel.x,this.vel.y)>.12,this.fling&&this.dirty()),r&&i&&Math.hypot(i.x-r.x,i.y-r.y)<8&&(this.lastTap={t:n,x:e.clientX,y:e.clientY}),this.grab=null,t&&this.onTap(e.clientX,e.clientY)};wheel=e=>{e.preventDefault(),this.fling=!1,this.flight=null;let t=e.deltaMode===1?18:e.deltaMode===2?400:1;if(e.ctrlKey)this.targetZoom=null,this.cam.zoomAt(this.cam.zoom-f(e.deltaY*t,-60,60)*.0125,e.clientX,e.clientY),this.dirty();else if(hn(e))this.zoomTo((this.targetZoom??this.cam.zoom)-f(e.deltaY*t,-240,240)*.0032,e.clientX,e.clientY);else{this.targetZoom=null;let n=this.cam.toMercator(e.clientX,e.clientY);this.cam.anchor(n,e.clientX-e.deltaX*t,e.clientY-e.deltaY*t),this.dirty()}};key=e=>{if(e.target.closest?.(`input, textarea`))return;let{cam:t}=this,n=t.width/2,r=t.height/2,i=(e,i)=>{t.anchor(t.toMercator(n,r),n-e,r-i),this.dirty()};e.key===`+`||e.key===`=`?this.zoomTo((this.targetZoom??t.zoom)+.5,n,r):e.key===`-`?this.zoomTo((this.targetZoom??t.zoom)-.5,n,r):e.key===`ArrowLeft`?i(-90,0):e.key===`ArrowRight`?i(90,0):e.key===`ArrowUp`?i(0,-90):e.key===`ArrowDown`?i(0,90):e.key===`n`&&(t.bearing=0,t.tilt=0,this.dirty())};step(e){let t=this.cam,n=!1;if(this.flight){let r=this.flight;r.t=Math.min(1,r.t+e/r.ms);let i=r.t<.5?4*r.t**3:1-(-2*r.t+2)**3/2;t.zoom=r.z0+(r.z-r.z0)*i,t.x=r.x0+(r.x-r.x0)*i,t.y=r.y0+(r.y-r.y0)*i,t.clampCenter(),r.t>=1?this.flight=null:n=!0}if(this.targetZoom!==null){let r=this.targetZoom-t.zoom,i=1-Math.exp(-e/55);Math.abs(r)<.0015?(t.zoomAt(this.targetZoom,this.zoomAt.x,this.zoomAt.y),this.targetZoom=null):(t.zoomAt(t.zoom+r*i,this.zoomAt.x,this.zoomAt.y),n=!0)}if(this.fling){let r=t.width/2,i=t.height/2;t.anchor(t.toMercator(r,i),r+this.vel.x*e,i+this.vel.y*e);let a=Math.exp(-e/280);this.vel.x*=a,this.vel.y*=a,this.fling=Math.hypot(this.vel.x,this.vel.y)>.02,n||=this.fling}return n}};function hn(e){if(e.deltaMode!==0)return!0;let t=e.wheelDeltaY;return e.deltaX!==0||t===void 0||t===0?!1:Math.abs(t)%120==0&&Math.abs(t+e.deltaY*3)>1}var gn=class{el=document.querySelector(`#loading`);bar=this.el?.querySelector(`[role=progressbar]`);part=0;most=0;constructor(){this.at(.1),addEventListener(`error`,this.fail),addEventListener(`unhandledrejection`,this.fail)}at(e){!this.bar||e<=this.part||(this.part=e,this.bar.style.setProperty(`--part`,`${(e*100).toFixed(1)}%`),this.bar.setAttribute(`aria-valuenow`,String(Math.round(e*100))))}tiles(e){this.el&&(this.most=Math.max(this.most,e),e?this.at(.7+.3*(1-e/this.most)):(this.el.remove(),this.el=null,delete document.documentElement.dataset.loading,removeEventListener(`error`,this.fail),removeEventListener(`unhandledrejection`,this.fail)))}fail=()=>{if(!this.el)return;this.el.querySelector(`p`).textContent=`The map didn’t load`,this.bar.hidden=!0;let e=this.el.querySelector(`button`);e.hidden=!1,e.onclick=()=>location.reload()}},_n=`clay-map-perf`,H=(e,t,n)=>({key:e,label:t,options:[[!0,`On`],[!1,`Off`]],note:n}),vn=[[`Frame`,[{key:`resolution`,label:`Resolution`,options:[[0,`Screen`],[3,`3×`],[2,`2×`],[1.5,`1.5×`],[1.25,`1.25×`],[1,`1×`],[.75,`0.75×`]]},H(`auto`,`Lower it in motion if slow`),{key:`idle`,label:`Idle frame rate`,options:[[60,`60 fps`],[30,`30 fps`],[15,`15 fps`],[8,`8 fps`],[0,`1 fps`]]},H(`msaa`,`Smooth edges`,`reloads the page`)]],[`Light`,[{key:`shadow`,label:`Shadow detail`,options:[[4096,`4096`],[2048,`2048`],[1536,`1536`],[1024,`1024`],[512,`512`],[0,`No shadows`]]},{key:`shadowSoft`,label:`Shadow softness`,options:[[2,`Soft`],[1,`Fast`]]},{key:`shadeEvery`,label:`Idle shadows`,options:[[1,`Every frame`],[2,`Every 2nd`],[4,`Every 4th`],[15,`Every 15th`]]},H(`occlusion`,`Contact shading`),H(`grain`,`Clay texture`)]],[`Objects`,[{key:`hold`,label:`Building and tree density`,options:[[0,`Full`],[.25,`A little less`],[.5,`Less`],[1,`Sparse`]]},{key:`mesh`,label:`Model detail`,options:[[4,`Always fine`],[1.5,`Finer`],[1,`Normal`],[.7,`Coarser`],[.1,`Always coarse`]]},H(`trees`,`Trees and plants`),H(`streets`,`Street names`)]],[`Motion`,[H(`vehicles`,`Trains, buses, ferries`),H(`wildlife`,`Sailboats, gulls, planes`),H(`clouds`,`Clouds`),H(`weather`,`Rain, snow and fog`)]]],yn=class{native;changed;open=!1;s;base;presets;el=document.querySelector(`#perf`);last=0;frames=0;cpu=0;active=0;slowest=0;constructor(e,t,n){this.native=t,this.changed=n,this.base={...e,resolution:0,auto:!0,idle:30},this.presets={Fast:{...this.base,resolution:1,shadow:1024,shadowSoft:1,shadeEvery:4,hold:.5,mesh:.7,grain:!1,idle:15},Balanced:{...this.base,resolution:1.5,shadow:Math.min(1536,e.shadow),shadowSoft:1,shadeEvery:4,mesh:.7},Full:{...this.base}},this.s={...this.base};try{let e=JSON.parse(localStorage.getItem(_n)??`{}`);for(let[,t]of vn)for(let n of t)n.options.some(([t])=>t===e[n.key])&&(this.s[n.key]=e[n.key])}catch{}this.build()}get ratio(){return this.s.resolution||Math.min(this.native,3)}toggle(e=!this.open){this.open=e,this.el.hidden=!e,document.querySelector(`#debug`).setAttribute(`aria-expanded`,String(e)),this.last=this.frames=this.cpu=this.active=this.slowest=0,e&&this.paint()}set(e){let t=this.s.msaa;Object.assign(this.s,e);try{localStorage.setItem(_n,JSON.stringify(this.s))}catch{}this.paint(),this.s.msaa===t?this.changed():location.reload()}build(){this.el.innerHTML=`<h3>Performance<button class="reset">Reset</button></h3>
      <div class="nums"><div><b data-n="fps">–</b><span data-n="what">fps</span></div><div><b data-n="cpu">–</b><span>CPU ms</span></div><div><b data-n="gpu">–</b><span>GPU ms</span></div></div><pre></pre>
      <div class="seg"><div>${Object.keys(this.presets).map(e=>`<button data-p="${e}">${e}</button>`).join(``)}</div></div>`+vn.map(([e,t])=>`<h4>${e}</h4>${t.map(e=>`<div class="row"><label for="pf-${e.key}">${e.label}${e.note?` <small>${e.note}</small>`:``}</label>${typeof e.options[0][0]==`boolean`?`<label class="mark"><input type="checkbox" id="pf-${e.key}" data-k="${e.key}"><span></span></label>`:`<select id="pf-${e.key}" data-k="${e.key}">${e.options.map(([e,t])=>`<option value="${e}">${t}</option>`).join(``)}</select>`}</div>`).join(``)}`).join(``),this.el.onchange=e=>{let t=e.target,n=t.dataset.k;n&&this.set({[n]:t instanceof HTMLInputElement?t.checked:+t.value})},this.el.onclick=e=>{let t=e.target;t.closest(`.reset`)&&this.set(this.base);let n=t.closest(`[data-p]`);n&&this.set(this.presets[n.dataset.p])}}paint(){this.el.querySelectorAll(`[data-k]`).forEach(e=>{let t=this.s[e.dataset.k];e instanceof HTMLInputElement?e.checked=!!t:e.value=String(t)}),this.el.querySelectorAll(`[data-p]`).forEach(e=>{let t=this.presets[e.dataset.p];e.setAttribute(`aria-pressed`,String(Object.entries(t).every(([e,t])=>this.s[e]===t)))})}frame(e){if(!this.open)return;if(this.frames++,this.cpu+=e.cpu,this.active+=+!!e.acting,this.slowest=Math.max(this.slowest,e.gap),!this.last){this.last=e.t,this.frames=0,this.cpu=0;return}let t=e.t-this.last;if(t<500||!this.frames)return;let n=(e,t)=>{this.el.querySelector(`[data-n="${e}"]`).textContent=t};n(`fps`,(this.frames*1e3/t).toFixed(0)),n(`what`,`fps, ${this.active>this.frames/2?`moving`:`idle`}`),n(`cpu`,(this.cpu/this.frames).toFixed(1)),n(`gpu`,e.gpu===null?`n/a`:e.gpu.toFixed(1)),this.el.querySelector(`pre`).textContent=`${e.text()}\nslowest frame ${this.slowest.toFixed(0)} ms`,this.last=e.t,this.frames=this.cpu=this.active=this.slowest=0}},bn=class{full;auto;moving;gaps=[];before=0;settled=!1;constructor(e,t){this.full=e,this.auto=t,this.moving=e}next(e,t,n){if(t&&e<100&&this.gaps.push(e),this.auto&&!this.settled&&this.gaps.length>=24){let e=this.gaps.sort((e,t)=>e-t)[this.gaps.length>>1];this.gaps=[],e>20&&(this.before||=e,this.moving>2?this.moving=2:this.moving>1.5?this.moving=1.5:(this.settled=!0,e>this.before*.85&&(this.moving=this.full)))}return n>180?this.full:this.moving}},xn=4294967296,Sn=12,Cn=32,wn=new TextDecoder,Tn=0,En=1,Dn=2,On=5,kn=class{constructor(e){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer,this.buf.byteOffset,this.buf.byteLength),this.pos=0,this.type=0,this._valueStart=-1,this.length=this.buf.length}readFields(e,t,n=this.length){let r;for(;r=this.nextField(n);)e(r,t,this);return t}readMessage(e,t){return this.readFields(e,t,this.readVarint()+this.pos)}readFixed32(){let e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){let e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*xn;return this.pos+=8,e}readSFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*xn;return this.pos+=8,e}readFloat(){let e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){let e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){let t=this.buf,n=t[this.pos++];if(n<128)return n;let r=n&127,i;return i=t[this.pos++],r|=(i&127)<<7,i<128||(i=t[this.pos++],r|=(i&127)<<14,i<128)||(i=t[this.pos++],r|=(i&127)<<21,i<128)?r:(i=t[this.pos],r|=(i&15)<<28,An(r,e,this))}readSVarint(){let e=this.readVarint();return e<4294967296?e>>>1^-(e&1):e%2==1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){let e=this.readVarint()+this.pos,t=this.pos;return this.pos=e,e-t>=(this.buf[t]<128?Sn:Cn)?wn.decode(this.buf.subarray(t,e)):Mn(this.buf,t,e)}readBytes(){let e=this.readVarint()+this.pos,t=this.buf.subarray(this.pos,e);return this.pos=e,t}readPackedVarint(e=[],t){let n=this.readPackedEnd(),r=this.buf,i=this.pos;for(;i<n;){let n=r[i];if(n<128){e.push(n),i++;continue}let a=r[i+1];a<128?(e.push(n&127|a<<7),i+=2):(this.pos=i,e.push(this.readVarint(t)),i=this.pos)}return this.pos=i,e}readPackedSVarint(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFloat());return e}readPackedDouble(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===Dn?this.readVarint()+this.pos:this.pos+1}nextField(e=this.length){if(this.pos===this._valueStart&&this.skip(this.type),this.pos>=e)return 0;let t=this.readVarint();return this.type=t&7,this._valueStart=this.pos,t>>>3}skip(e){let t=e&7;if(t===Tn)for(;this.buf[this.pos++]>127;);else if(t===Dn)this.pos=this.readVarint()+this.pos;else if(t===On)this.pos+=4;else if(t===En)this.pos+=8;else throw Error(`Unimplemented type: ${t}`)}};function An(e,t,n){let r=n.buf,i,a;if(a=r[n.pos++],i=(a&112)>>4,a<128||(a=r[n.pos++],i|=(a&127)<<3,a<128)||(a=r[n.pos++],i|=(a&127)<<10,a<128)||(a=r[n.pos++],i|=(a&127)<<17,a<128)||(a=r[n.pos++],i|=(a&127)<<24,a<128)||(a=r[n.pos++],i|=(a&1)<<31,a<128))return jn(e,i,t);throw Error(`Expected varint not more than 10 bytes`)}function jn(e,t,n){return n?t*4294967296+(e>>>0):(t>>>0)*4294967296+(e>>>0)}function Mn(e,t,n){let r=``;for(let i=t;i<n;i++){let a=e[i];if(a>127){let r=e[i+1]^128,o=e[i+2]^128;if(a>=194&&a<224&&r<64&&i+1<n)a=(a&31)<<6|r,i++;else if((a&240)==224&&r<64&&o<64&&i+2<n&&(a=(a&15)<<12|r<<6|o)>=2048&&(a<55296||a>57343))i+=2;else return wn.decode(e.subarray(t,n))}r+=String.fromCharCode(a)}return r}var Nn=[``,`-ace`,`-bdfm`,`-g`,`-jz`,`-nqrw`,`-l`,`-si`].map(e=>`https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs${e}`);function Pn(e,t,n){for(;e.pos<t;){let t=e.readVarint(),r=t>>3,i=t&7,a=e.pos;n[r]?.(e,i),e.pos===a&&e.skip(t)}}var U=(e,t)=>{Pn(e,e.readVarint()+e.pos,t)};function Fn(e,t){let n=t?t.stops.findIndex(t=>t.id===e.stops[0].id):-1;return n>0&&(e.stops=[...t.stops.slice(0,n).map(t=>t.dep>e.seen?{...t,arr:Math.min(t.arr,e.seen),dep:e.seen}:t),...e.stops]),e}var In={AAL:`American`,DAL:`Delta`,UAL:`United`,JBU:`JetBlue`,SWA:`Southwest`,ASA:`Alaska`,NKS:`Spirit`,FFT:`Frontier`,RPA:`Republic`,EDV:`Endeavor`,ENY:`Envoy`,JIA:`PSA`,GJS:`GoJet`,FDX:`FedEx`,UPS:`UPS`,BAW:`British Airways`,VIR:`Virgin Atlantic`,AFR:`Air France`,DLH:`Lufthansa`,KLM:`KLM`,EIN:`Aer Lingus`,IBE:`Iberia`,TAP:`TAP`,SWR:`Swiss`,ACA:`Air Canada`,UAE:`Emirates`,QTR:`Qatar Airways`,THY:`Turkish`,ELY:`El Al`,SIA:`Singapore Airlines`,JAL:`Japan Airlines`,ANA:`ANA`,KAL:`Korean Air`,AVA:`Avianca`,CMP:`Copa`,EJA:`NetJets`},Ln=e=>{let t=/^([A-Z]{3})(\d.*)$/.exec(e);return t&&In[t[1]]?`${In[t[1]]} ${t[2]}`:e},Rn={B737:`Boeing 737-700`,B738:`Boeing 737-800`,B739:`Boeing 737-900`,B38M:`Boeing 737 MAX 8`,B39M:`Boeing 737 MAX 9`,B752:`Boeing 757-200`,B753:`Boeing 757-300`,B763:`Boeing 767-300`,B764:`Boeing 767-400`,B772:`Boeing 777-200`,B77W:`Boeing 777-300ER`,B77L:`Boeing 777-200LR`,B788:`Boeing 787-8`,B789:`Boeing 787-9`,B78X:`Boeing 787-10`,B748:`Boeing 747-8`,B744:`Boeing 747-400`,A319:`Airbus A319`,A320:`Airbus A320`,A321:`Airbus A321`,A20N:`Airbus A320neo`,A21N:`Airbus A321neo`,A332:`Airbus A330-200`,A333:`Airbus A330-300`,A339:`Airbus A330-900`,A343:`Airbus A340-300`,A346:`Airbus A340-600`,A359:`Airbus A350-900`,A35K:`Airbus A350-1000`,A388:`Airbus A380`,BCS1:`Airbus A220-100`,BCS3:`Airbus A220-300`,E170:`Embraer 170`,E75L:`Embraer 175`,E75S:`Embraer 175`,E190:`Embraer 190`,CRJ2:`CRJ200`,CRJ7:`CRJ700`,CRJ9:`CRJ900`,C172:`Cessna 172`,PC12:`Pilatus PC-12`},zn=`https://map-feeds.nateparrott.com`,Bn=class{city;tiles;onUpdate;data={trips:[],vehicles:new Map,planes:0,now:()=>Date.now()/1e3};updated={subway:0,bus:0,ferry:0};perFeed=new Map;timers=[];constructor(e,t,n){this.city=e,this.tiles=t,this.onUpdate=n}start(){let e=(e,t)=>{let n=()=>{document.hidden||t().then(this.onUpdate).catch(e=>console.info(`feed`,e.message))};n(),this.timers.push(window.setInterval(n,e))};e(2e4,async()=>{await Promise.allSettled(Nn.map(e=>this.subway(e))),this.data.trips=[...this.perFeed.values()].flatMap(e=>[...e.values()])}),e(3e4,()=>this.vehicles(`bus`,`${zn}/bus`)),e(15e3,()=>this.vehicles(`ferry`,`${zn}/ferry`)),this.data.planes=this.data.now(),e(3e4,()=>this.planes())}async get(e){let t=await fetch(e);if(!t.ok)throw Error(`${e}: ${t.status}`);return new kn(new Uint8Array(await t.arrayBuffer()))}async subway(e){let t=await this.get(e),n=[],r=this.data.now();Pn(t,t.length,{2:t=>U(t,{3:t=>{let i=``,a=``,o=!1,s=[];U(t,{1:e=>U(e,{1:e=>{i=e.readString()},5:e=>{a=e.readString()},1001:e=>U(e,{2:e=>{o=!!e.readVarint()}})}),2:e=>{let t={id:``,arr:0,dep:0};U(e,{2:e=>U(e,{2:e=>{t.arr=e.readVarint(!0)}}),3:e=>U(e,{2:e=>{t.dep=e.readVarint(!0)}}),4:e=>{t.id=e.readString()}}),t.arr||=t.dep,t.dep||=t.arr,t.id&&s.push(t)}}),o&&s.length&&s[0].arr<r+600&&n.push(Fn({id:i,route:a===`SS`?`SI`:a,stops:s,seen:r},this.perFeed.get(e)?.get(i)))}})});let i=new Map(n.map(e=>[e.id,e]));for(let[t,n]of this.perFeed.get(e)??[])!i.has(t)&&r-n.seen<75&&n.stops[n.stops.length-1].arr>r&&i.set(t,n);this.perFeed.set(e,i),this.updated.subway=r}async vehicles(e,r){let i=await this.get(r),a=this.data.now(),o=new Set,s=e===`bus`?34:18;Pn(i,i.length,{2:r=>{let i=``,c=``,l=``,u=``,d=0,f=0,p=-1,m=``;if(U(r,{1:e=>{i=e.readString()},4:e=>U(e,{1:e=>U(e,{1:e=>{l=e.readString()},5:e=>{c=e.readString()}}),7:e=>{u=e.readString()},2:e=>U(e,{1:e=>{d=e.readFloat()},2:e=>{f=e.readFloat()},3:e=>{p=e.readFloat()}}),8:e=>U(e,{2:e=>{m=e.readString()}})})}),!d||!f)return;let h=`${e}:${i}`,g=t(f),_=n(d),v=this.data.vehicles.get(h);o.add(h);let y=e===`bus`?`${c} bus`:`NYC Ferry ${m}`.trim();if(!v){let t=(p<0?90:p)*Math.PI/180;this.data.vehicles.set(h,{id:h,kind:e,label:y,route:e===`ferry`?`ferry-${c}`:c,trip:l,stop:u,x:g,y:_,fx:g,fy:_,t0:a-1,t1:a,hx:Math.sin(t),hy:-Math.cos(t)});return}let b=Math.max(0,Math.min(1.15,(a-v.t0)/(v.t1-v.t0)));v.fx+=(v.x-v.fx)*b,v.fy+=(v.y-v.fy)*b;let x=g-v.fx,S=_-v.fy,C=Math.hypot(x,S);C>3e-7&&(v.hx=x/C,v.hy=S/C),C>4e-5&&(v.fx=g,v.fy=_),v.x=g,v.y=_,v.t0=a,v.t1=a+s,v.label=y,v.trip=l,v.stop=u,v.route=e===`ferry`?`ferry-${c}`:c}});for(let[t,n]of this.data.vehicles)n.kind===e&&!o.has(t)&&this.data.vehicles.delete(t);this.updated[e]=a}planeInfo=new Map;async planes(){let e=await fetch(`${zn}/planes`);if(!e.ok)throw Error(`planes: ${e.status}`);let{ac:r,age:i}=await e.json(),o=this.data.now(),s=new Set;for(let e of r){if(e.lat===void 0||e.lon===void 0||(e.seen_pos??0)>40||e.category===`A7`||e.category?.startsWith(`C`))continue;let r=`plane:${e.hex}`,c=typeof e.alt_baro==`number`?Math.max(1,e.alt_baro):0,l=e.track??e.true_heading??45,u=l*Math.PI/180,d=Math.sin(u),f=-Math.cos(u),p=c||(e.gs??0)>45?(e.gs??0)*.5144/a(n(e.lat)):0,m=p*((e.seen_pos??0)+i),h=t(e.lon)+d*m,g=n(e.lat)+f*m,_=h+d*p*32,v=g+f*p*32,y=Ln(e.flight?.trim()||e.r||e.hex),b=this.data.vehicles.get(r),x=d*p,S=f*p,C=b&&Ue(b,o),w=C&&Math.hypot(C.x-h,C.y-g)<15e-5?C:{x:h,y:g,vx:x,vy:S,up:c};this.data.vehicles.set(r,{id:r,kind:`plane`,label:y,route:``,trip:``,stop:``,up:c,x:_,y:v,fx:w.x,fy:w.y,t0:o,t1:o+32,hx:d,hy:f,course:{vx0:w.vx,vy0:w.vy,vx1:x,vy1:S,up0:w.up}}),this.planeInfo.set(r,{type:(e.desc??Rn[e.t??``]??e.t??``).replace(/[A-Z]{4,}/g,e=>e[0]+e.slice(1).toLowerCase()),knots:e.gs??0,track:l}),s.add(r)}for(let[e,t]of this.data.vehicles)t.kind===`plane`&&!s.has(e)&&(this.data.vehicles.delete(e),this.planeInfo.delete(e));this.data.planes=o}once=new Map;json(e){let t=this.once.get(e);return t||(t=fetch(e).then(t=>{if(!t.ok)throw Error(`${e}: ${t.status}`);return t.json()}),t.catch(()=>this.once.delete(e)),this.once.set(e,t)),t}predictions=new Map;tripFeed(e){let t=this.predictions.get(e);if(t&&this.data.now()-t.at<25)return t.trips;let n=this.get(e).then(e=>{let t=new Map;return Pn(e,e.length,{2:e=>U(e,{3:e=>{let n=``,r=[];U(e,{1:e=>U(e,{1:e=>{n=e.readString()}}),2:e=>{let t={id:``,arr:0,dep:0};U(e,{2:e=>U(e,{2:e=>{t.arr=e.readVarint(!0)}}),3:e=>U(e,{2:e=>{t.dep=e.readVarint(!0)}}),4:e=>{t.id=e.readString()}}),t.arr||=t.dep,t.id&&t.arr&&r.push(t)}}),n&&t.set(n,r)}})}),t});return n.catch(()=>this.predictions.delete(e)),this.predictions.set(e,{at:this.data.now(),trips:n}),n}async busCalls(e){let[t,n]=await Promise.all([this.tripFeed(`${zn}/bus-trips`),this.json(`${this.tiles}/busstops.json`)]);return(t.get(e.trip)??[]).map(e=>({name:n[e.id]??`Stop ${e.id}`,t:e.arr}))}async ferryCalls(e,t){let n=await this.tripFeed(`${zn}/ferry-trips`).then(t=>t.get(e.trip)).catch(()=>void 0);if(n?.length)return{scheduled:!1,calls:n.map(e=>({name:t(`f${e.id}`),t:e.arr,stop:`f${e.id}`}))};let r=(await this.json(`${this.tiles}/ferry.json`))[e.trip]??[],i=new Date(this.data.now()*1e3),[a,o,s]=new Intl.DateTimeFormat(`en-US`,{timeZone:this.city.timeZone,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`}).format(i).split(`:`).map(Number),c=this.data.now()-(a*3600+o*60+s);return{scheduled:!0,calls:r.map(([e,n])=>({name:t(e),t:c+n,stop:e}))}}},Vn=`rgba(255,248,232,.95)`,Hn=`rgba(16,20,36,.9)`,Un={hood:{size:12.5,weight:600,day:{color:`#7a4c38`,halo:`rgba(255,247,229,.92)`},night:{color:`#dcbfa8`,halo:Hn},haloWidth:4,upper:!0,spacing:1.6},street:{size:13,weight:600,day:{color:`#fbf7ee`,halo:`rgba(84,78,80,.5)`},night:{color:`#d8d3cc`,halo:`rgba(20,20,28,.5)`},haloWidth:2.5},city:{size:25,weight:600,day:{color:`#5b3a2a`,halo:Vn},night:{color:`#f4e3c4`,halo:Hn},haloWidth:5},park:{size:13,weight:500,day:{color:`#2f6a35`,halo:`rgba(246,252,226,.92)`},night:{color:`#a5d29a`,halo:Hn},haloWidth:4},landmark:{size:13.5,weight:600,day:{color:`#8a2f26`,halo:`rgba(255,250,238,.97)`},night:{color:`#ffc59a`,halo:Hn},haloWidth:4.5},venue:{size:12,weight:500,day:{color:`#4d3a52`,halo:`rgba(255,251,240,.96)`},night:{color:`#e9d8f2`,halo:Hn},haloWidth:4},pin:{size:13.5,weight:600,day:{color:`#b02a22`,halo:`rgba(255,251,240,.97)`},night:{color:`#ff9c8c`,halo:Hn},haloWidth:4.5}},Wn=new Map;function Gn(e){Wn=e}var W=document.createElement(`canvas`),G=W.getContext(`2d`,{willReadFrequently:!0});function Kn(e,t){let n=G.getImageData(0,0,e,t).data;for(let e=0;e<n.length;e+=4){let t=n[e+3]/255;n[e]*=t,n[e+1]*=t,n[e+2]*=t}return{width:e,height:t,data:n}}var qn=(e,t)=>{let n=e.split(` `),r=[e];if(e.length>t&&n.length>1){let e=1e9;for(let t=1;t<n.length;t++){let i=n.slice(0,t).join(` `),a=n.slice(t).join(` `),o=Math.max(i.length,a.length);o<e&&(e=o,r=[i,a])}}return r},Jn=(e,t)=>{G.font=e,G.textAlign=`center`,G.textBaseline=`middle`,G.lineJoin=`round`,`letterSpacing`in G&&(G.letterSpacing=`${t}px`)},Yn=`"Fredoka Variable", ui-rounded, system-ui, sans-serif`,Xn=1,Zn=0;function Qn(e,t,n){Yn=e,Xn=t,Zn=n}var $n=e=>Math.max(200,Math.min(900,e+Zn)),er=(e,t,n)=>{let r=t*Xn;if(e.kind===`sign`||e.kind===`bullets`)return ir(e,r,n);if(e.kind===`train`)return rr(e,r);let i=Un[e.kind],a=i[n];return tr(e.kind===`street`?[e.text]:qn(i.upper?e.text.toUpperCase():e.text,16),`${$n(i.weight)} ${i.size*r}px ${Yn}`,i.size*r,(i.spacing??0)*r,a,i.haloWidth*r)};function tr(e,t,n,r,i,a){Jn(t,r);let o=Math.ceil(a),s=n*1.12,c=Math.ceil(Math.max(...e.map(e=>G.measureText(e).width)))+o*2,l=Math.ceil(s*e.length)+o*2;return W.width=c,W.height=l,Jn(t,r),e.forEach((e,t)=>{G.strokeStyle=i.halo,G.lineWidth=a,G.strokeText(e,c/2,o+s*(t+.52))}),e.forEach((e,t)=>{G.fillStyle=i.color,G.fillText(e,c/2,o+s*(t+.52))}),Kn(c,l)}function nr(e,t,n,r,i){let a=Wn.get(e),o=a?.mode===`ferry`,s=o?{"si-ferry":`SI`}[e]??e.replace(`ferry-`,``):a?.name??e,c=o||s.length>1?r*(s.length>2?2.9:2.5):r*2;if(i){G.fillStyle=a?.color??`#888`,G.beginPath(),G.roundRect(t,n-r,c,r*2,o?r*.6:r),G.fill();let e=parseInt((a?.color??`#888888`).slice(1),16);G.fillStyle=(e>>16&255)*.3+(e>>8&255)*.59+(e&255)*.11>178?`#26252c`:`#fff`,G.font=`${$n(700)} ${r*(s.length>1?1.05:1.42)}px ${Yn}`,G.textAlign=`center`,G.textBaseline=`middle`,G.fillText(s,t+c/2,n+r*.07)}return c}function rr(e,t){let n=7.2*t,r=2.5*t,i=nr(e.routes[0],0,0,n,!1);return W.width=Math.ceil(i+r*2),W.height=Math.ceil(n*2+r*2),G.shadowColor=`rgba(20,14,10,.5)`,G.shadowBlur=2*t,G.fillStyle=`#fff`,G.beginPath(),G.roundRect(r-1.3*t,r-1.3*t,i+2.6*t,n*2+2.6*t,n+1.3*t),G.fill(),G.shadowBlur=0,nr(e.routes[0],r,r+n,n,!0),Kn(W.width,W.height)}function ir(e,t,n){let r=e.routes??[],i=e.kind===`sign`,a=(i?8.2:7.4)*t,o=2.2*t,s=i?r.length>7?Math.ceil(r.length/2):7:r.length>6?Math.ceil(r.length/2):6,c=[];for(let e=0;e<r.length;e+=s)c.push(r.slice(e,e+s));let l=e=>e.reduce((e,t)=>e+nr(t,0,0,a,!1)+o,-o),u=`${$n(600)} ${12*t}px ${Yn}`,d=i?qn(e.text,20):[];Jn(u,0);let f=d.length?Math.max(...d.map(e=>G.measureText(e).width)):0,p=(i?8:3.5)*t,m=14*t,h=Math.max(f,...c.map(l)),g=3*t,_=Math.ceil(h+p*2+g*2),v=d.length*m+(i?5*t:0),y=Math.ceil(g*2+(i?5*t:p)+v+c.length*(a*2+o)-o+(i?7*t:p));W.width=_,W.height=y,Jn(u,0),G.shadowColor=`rgba(20,14,10,.45)`,G.shadowBlur=3*t,G.shadowOffsetY=t,G.fillStyle=i?`#222128`:n===`night`?`rgba(24,26,40,.92)`:`rgba(255,251,240,.95)`,G.beginPath(),G.roundRect(g,g,_-g*2,y-g*2,(i?4:10)*t),G.fill(),G.shadowBlur=0,G.shadowOffsetY=0;let b=g+(i?5*t:p);if(i){G.fillStyle=`rgba(255,255,255,.92)`,G.fillRect(g+4*t,g+3*t,_-g*2-8*t,1.1*t),G.fillStyle=`#fff`,b+=2*t;for(let e of d)G.fillText(e,_/2,b+m*.52),b+=m;b+=3*t}for(let e of c){let t=(_-l(e))/2;for(let n of e)t+=nr(n,t,b+a,a,!0)+o;b+=a*2+o}return Kn(_,y)}var ar={face:`Fredoka`,size:100,weight:0,spacing:0,onMap:!0,mapSize:100},or={Fredoka:`"Fredoka Variable", ui-rounded, system-ui, sans-serif`,Nunito:`"Nunito Variable", ui-rounded, system-ui, sans-serif`,Quicksand:`"Quicksand Variable", ui-rounded, system-ui, sans-serif`,Figtree:`"Figtree Variable", system-ui, sans-serif`,Bricolage:`"Bricolage Grotesque Variable", system-ui, sans-serif`,System:`system-ui, sans-serif`,Rounded:`ui-rounded, "SF Pro Rounded", system-ui, sans-serif`,Serif:`ui-serif, "New York", Georgia, serif`},sr={turning:!1,miniature:!1},cr=`clay-map-type`,lr=`clay-map-view`,ur=e=>e>0?`+${e}`:String(e),dr=[{key:`size`,label:`Size`,min:80,max:140,step:5,show:e=>`${e}%`},{key:`weight`,label:`Weight`,min:-200,max:100,step:20,show:ur},{key:`spacing`,label:`Spacing`,min:-4,max:8,step:1,show:ur}],fr=[{key:`mapSize`,label:`Size`,min:70,max:150,step:5,show:e=>`${e}%`}],pr=class{relabel;onView;t={...ar};view={...sr};el=document.querySelector(`#settings`);constructor(e,t){this.relabel=e,this.onView=t;try{let e=JSON.parse(localStorage.getItem(lr)??`{}`);for(let t of Object.keys(sr))typeof e[t]==`boolean`&&(this.view[t]=e[t]);let t=JSON.parse(localStorage.getItem(cr)??`{}`);t.face in or&&(this.t.face=t.face),typeof t.onMap==`boolean`&&(this.t.onMap=t.onMap);for(let e of[...dr,...fr])t[e.key]>=e.min&&t[e.key]<=e.max&&(this.t[e.key]=t[e.key])}catch{}let n=e=>`<div class="row"><label for="ty-${e.key}">${e.label}</label><input type="range" id="ty-${e.key}" data-k="${e.key}" min="${e.min}" max="${e.max}" step="${e.step}"><output></output></div>`,r=(e,t)=>`<div class="row"><label for="vw-${e}">${t}</label><label class="mark"><input type="checkbox" id="vw-${e}" data-v="${e}"><span></span></label></div>`;this.el.innerHTML=`<h3>Settings<button class="reset">Reset</button></h3><h4>View</h4>${r(`miniature`,`Miniature blur`)}${r(`turning`,`Turn and tilt the map`)}<h4>Interface font</h4><div class="faces">${Object.entries(or).map(([e,t])=>`<button data-face="${e}" style="font-family:${t.replace(/"/g,`'`)}">${e}</button>`).join(``)}</div>${dr.map(n).join(``)}
      <h4>Map labels</h4><div class="row"><label for="ty-onMap">Use the interface font</label><label class="mark"><input type="checkbox" id="ty-onMap"><span></span></label></div>${fr.map(n).join(``)}`,this.el.oninput=e=>{let t=e.target,n=t.dataset.k,r=t.dataset.v;r?this.see({[r]:t.checked}):n?this.set({[n]:+t.value}):t.id===`ty-onMap`&&this.set({onMap:t.checked})},this.el.onclick=e=>{let t=e.target,n=t.closest(`[data-face]`);n&&this.set({face:n.dataset.face}),t.closest(`.reset`)&&(this.set(ar),this.see(sr))},this.paint(),t(this.view)}set(e){Object.assign(this.t,e);try{localStorage.setItem(cr,JSON.stringify(this.t))}catch{}this.paint(),this.apply()}see(e){Object.assign(this.view,e);try{localStorage.setItem(lr,JSON.stringify(this.view))}catch{}this.paint(),this.onView(this.view)}paint(){let e=this.t;this.el.querySelectorAll(`[data-face]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.face===e.face)));for(let t of[...dr,...fr]){let n=this.el.querySelector(`#ty-${t.key}`);n.value=String(e[t.key]),n.nextElementSibling.textContent=t.show(e[t.key])}this.el.querySelectorAll(`[data-v]`).forEach(e=>{e.checked=this.view[e.dataset.v]}),this.el.querySelector(`#ty-onMap`).checked=e.onMap}async apply(){let e=this.t,t=document.documentElement.style;t.setProperty(`--font`,or[e.face]),t.setProperty(`--fs`,String(e.size/100)),t.setProperty(`--dw`,String(e.weight)),t.setProperty(`--track`,`${e.spacing/100}em`);let n=e.onMap?or[e.face]:or.Fredoka;await Promise.all([500,600,700].map(e=>document.fonts.load(`${e} 16px ${n}`))).catch(()=>{}),Qn(n,e.mapSize/100,e.onMap?e.weight:0),this.relabel()}},mr={clear:{cloud:.08,rain:0,snow:0,ground:0,fog:0,wet:0,wind:.4},cloudy:{cloud:.9,rain:0,snow:0,ground:0,fog:.04,wet:0,wind:.7},rain:{cloud:1,rain:.9,snow:0,ground:0,fog:.16,wet:1,wind:1},snow:{cloud:.85,rain:0,snow:.9,ground:.9,fog:.1,wet:.1,wind:.6},fog:{cloud:.6,rain:0,snow:0,ground:0,fog:.9,wet:.3,wind:.2}};function hr(e,t=new Date){let n=Math.PI/180,r=t.getTime()/864e5+2440587.5-2451545,i=(357.529+.98560028*r)*n,a=(280.459+.98564736*r+1.915*Math.sin(i)+.02*Math.sin(2*i))*n,o=23.439*n,s=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),l=(280.46062+360.98564737*r+e.lon)*n-c,u=e.lat*n;return Math.sin(u)*Math.sin(s)+Math.cos(u)*Math.cos(s)*Math.cos(l)}var gr=class{at;onChange;time=`auto`;weather=`auto`;real=mr.clear;realName=`Clear`;constructor(e,t){this.at=e,this.onChange=t;let n=()=>{document.hidden||this.fetch().catch(e=>console.info(`weather`,e.message))};n(),setInterval(n,6e5)}async fetch(){let e=(await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${this.at.lat.toFixed(2)}&longitude=${this.at.lon.toFixed(2)}&current=weather_code,cloud_cover,wind_speed_10m,snow_depth`)).json()).current,t=e.weather_code,n=Math.min(1,e.wind_speed_10m/35),r=(...e)=>e.includes(t),i=r(45,48)?`fog`:r(71,73,75,77,85,86)?`snow`:t>=51?`rain`:e.cloud_cover>60?`cloudy`:`clear`,a=r(51,53,56,61,66,71,80,85),o=mr[i];this.real={...o,wind:Math.max(.15,n),cloud:i===`clear`||i===`cloudy`?e.cloud_cover/100:o.cloud,rain:o.rain*(a?.5:1),snow:o.snow*(a?.55:1),ground:Math.max(o.ground,Math.min(1,(e.snow_depth??0)*12))},this.realName={clear:`Clear`,cloudy:`Cloudy`,rain:`Rain`,snow:`Snow`,fog:`Fog`}[i],this.onChange()}target(){return{sun:{auto:hr(this.at),day:.8,golden:.11,night:-.5}[this.time],...this.weather===`auto`?this.real:mr[this.weather]}}step(e,t){let n=this.target(),r=1-Math.exp(-t/420),i=!1;for(let t of[`sun`,`cloud`,`rain`,`snow`,`ground`,`fog`,`wet`,`wind`]){let a=n[t]-e[t];Math.abs(a)<.002?e[t]=n[t]:(e[t]+=a*r,i=!0)}return i}},_r=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),vr=[[/pizza/,`pizza`],[/coffee|cafe/,`coffee`],[/bagel/,`bagel`],[/bakery|pastry|donut|dessert|confectionery|chocolate/,`bakery`],[/ice cream|frozen yogurt|gelato/,`icecream`],[/deli|sandwich/,`deli`],[/mexican|taco|burrito|latin|tex mex/,`taco`],[/ramen|noodle|pho|vietnamese|japanese|udon/,`noodles`],[/dumpling|chinese|dim sum|korean/,`dumpling`],[/burger|american/,`burger`],[/seafood|fish|sushi|oyster/,`seafood`],[/steak|barbecue|bbq|grill|kebab|chicken|turkish/,`grill`],[/indian|thai|curry|pakistani|bangladeshi|caribbean|jamaican|ethiopian/,`curry`],[/beer|brewery|pub|biergarten/,`beer`],[/\bbar\b|wine|nightclub|cocktail|distillery|alcohol/,`bar`],[/book|library/,`books`],[/museum|attraction|aquarium|zoo/,`museum`],[/gallery|arts centre|artwork|\bart\b/,`gallery`],[/theatre|theater/,`theater`],[/music|events venue|record/,`music`],[/cinema/,`cinema`],[/supermarket|greengrocer|market|butcher|cheese|convenience/,`market`],[/garden|park|playground|florist/,`garden`],[/restaurant|fast food/,`restaurant`]],yr=/restaurant|fast_food|cafe|bar|pub|food|bakery|deli|ice_cream/,br=(e,t)=>(yr.test(e)?vr.find(([e])=>t&&e.test(_r(t)))?.[1]:void 0)??vr.find(([t])=>t.test(_r(e)))?.[1]??`shop`,xr=e=>e.normalize(`NFD`).replace(/[̀-ͯ]/g,``).replace(/[’'`]/g,``).toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),Sr={coffee:[`coffee`,`cafe`],cafe:[`cafe`,`coffee`],bookstore:[`books`],bookstores:[`books`],bookshop:[`books`],books:[`books`],drinks:[`bar`,`pub`],cocktails:[`bar`,`cocktail`],beer:[`beer`,`pub`,`brewery`,`biergarten`],breakfast:[`bagel`,`cafe`,`bakery`,`breakfast`],brunch:[`brunch`,`cafe`],tacos:[`taco`,`mexican`],taco:[`taco`,`mexican`],noodles:[`noodle`,`ramen`,`pho`],ramen:[`ramen`],sushi:[`sushi`,`japanese`],dumplings:[`dumpling`,`dim sum`],bbq:[`barbecue`,`bbq`],movies:[`cinema`],movie:[`cinema`],theater:[`theatre`,`theater`],theatre:[`theatre`,`theater`],art:[`gallery`,`arts centre`,`art`,`museum`],museums:[`museum`],groceries:[`supermarket`,`greengrocer`,`market`,`grocery`],grocery:[`supermarket`,`greengrocer`,`grocery`],music:[`music`,`jazz`,`concert`],icecream:[`ice cream`],bakeries:[`bakery`],bars:[`bar`,`pub`],restaurants:[`restaurant`],pharmacy:[`pharmacy`],hotels:[`hotel`],bagels:[`bagel`],burgers:[`burger`],parks:[`park`],gardens:[`garden`],galleries:[`gallery`],food:[`restaurant`,`fast food`]},Cr=e=>{let t=e.replace(/_/g,` `).replace(/;\s*/g,`, `);return t?t[0].toUpperCase()+t.slice(1):``},wr=class{scene;net;cards;hoods;mpw;base;version;index=[];ready=null;areas;constructor(e,t,n,r,i,a,o){this.scene=e,this.net=t,this.cards=n,this.hoods=r,this.mpw=i,this.base=a,this.version=o,this.areas=[...r,...e.labels.filter(e=>e.kind===`hood`).map(e=>({name:e.text,x:e.x,y:e.y}))]}load(){return this.ready??=(async()=>{let e=await(await fetch(`${this.base}/pois.json?v=${this.version}`)).json();for(let e of this.scene.nodes){let t=e.data,n=this.cards[t.id];if(e.temporary||e.local)continue;let r=t.station===void 0?null:this.net.stations[t.station],i=t.kind===`station`?`${r.kind===`ferry`?`Ferry landing`:`Station`} · ${r.routes.map(e=>this.net.routes.get(e)?.name??e).join(` `)}`:t.kind===`landmark`?`Landmark`:Cr(t.venue??``);this.index.push({hit:{key:t.id,name:t.name,sub:i,x:t.x,y:t.y,score:0,node:e},name:xr(t.name),what:xr([t.venue??``,...n?.tags??[],n?.hood??``,t.kind===`landmark`?`landmark`:``].join(` `)),boost:t.kind===`station`?.6:1.3})}for(let e of this.hoods)this.index.push({hit:{key:`h-${e.name}`,name:e.name,sub:`Neighborhood · ${e.borough}`,x:e.x,y:e.y,score:0,hood:e},name:xr(e.name),what:``,boost:1.6});e.items.forEach(([t,n,r,i,a],o)=>{let s=e.kinds[n],c=e.details[r];this.index.push({hit:{key:e.ids[o],name:t,sub:Cr(c||s),x:i,y:a,score:0,poi:{kind:s,detail:c,pin:br(s,c),website:e.sites[o]??``,address:e.addresses[o]??``}},name:xr(t),what:xr(`${s} ${c}`),boost:0})})})()}run(e,t,n,r){let i=xr(e);if(i.length<2)return[];let a=i.split(` `),o=[],s=a.map(e=>Sr[e]??Sr[e.replace(/s$/,``)]??[e]);for(let e of this.index){let c=e.boost,l=s.every(t=>t.some(t=>` ${e.what} `.includes(` ${t}`)));if(l&&(c+=1.2),e.name===i)c+=6;else if(`${e.name} `.startsWith(`${i} `))c+=3;else if(` ${e.name} `.includes(` ${i} `))c+=2.2;else if(e.name.startsWith(i))c+=1.4;else if(!l){let t=!0;for(let n=0;n<a.length&&t;n++)` ${e.name}`.includes(` ${a[n]}`)?c+=.9:s[n].some(t=>` ${e.what}`.includes(` ${t}`))?c+=1.1:t=!1;if(!t)continue}let u=Math.hypot(e.hit.x-t,e.hit.y-n)/r;c-=Math.min(4,u*.9),o.push({...e.hit,score:c})}o.sort((e,t)=>t.score-e.score);let c=o.slice(0,48);for(let e of c)e.hood||(e.sub=[e.sub,e.node&&this.cards[e.key]?.hood||this.area(e.x,e.y),e.poi?.address??this.cards[e.key]?.address?.split(`,`)[0]].filter(Boolean).join(` · `));let l=new Map,u=e=>`${xr(e.name)}|${e.sub}`;for(let e of c)l.set(u(e),(l.get(u(e))??0)+1);let d=new Set(c.filter(e=>l.get(u(e))>1));for(let e of d)e.sub+=` · ${(Math.hypot(e.x-t,e.y-n)*this.mpw/1609).toFixed(1)} mi away`;return c}area(e,t){let n=``,r=1e-4;for(let i of this.areas){let a=Math.hypot(i.x-e,i.y-t);a<r&&(r=a,n=i.name)}if(n)return n;r=4e-4;for(let i of this.scene.labels)if(i.kind===`city`){let a=Math.hypot(i.x-e,i.y-t);a<r&&(r=a,n=i.text)}return n}},Tr=()=>innerWidth<=640,Er=matchMedia(`(prefers-reduced-motion: reduce)`),Dr=(e,t,n)=>Math.max(t,Math.min(n,e)),Or=class{el;onDismiss=()=>{};at=null;room=null;drag=null;constructor(e){this.el=e,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),addEventListener(`resize`,()=>this.place())}get open(){return!this.el.hidden}hide(){this.el.hidden=!0}box(){let e=this.el;return{left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight,width:e.offsetWidth}}show(e,t,n){let r=!this.open;this.el.innerHTML=`<header>${e}</header><div class="body">${t}</div>`,this.el.hidden=!1,this.place(),this.pop(r,n)}pop(e,t){if(Er.matches)return;let n=this.box(),r=t?Dr(t[0]-n.left,-60,n.width+60):n.width/2,i=t?Dr(t[1]-n.top,-60,n.bottom-n.top+60):n.bottom-n.top;this.el.style.transformOrigin=`${r}px ${i}px`,this.el.getAnimations().forEach(e=>e.cancel()),e?this.el.animate([{transform:`scale(.62)`,opacity:0},{opacity:1,offset:.3},{transform:`scale(1.035)`,offset:.55},{transform:`scale(.992)`,offset:.78},{transform:`none`,opacity:1}],{duration:420,easing:`cubic-bezier(.25,.8,.4,1)`}):this.el.animate([{transform:`scale(.975)`},{transform:`scale(1.006)`,offset:.55},{transform:`none`}],{duration:240,easing:`ease-out`})}place(){let e=this.el.style;if(Tr()||!this.at){e.left=e.top=e.bottom=e.right=e.maxHeight=``;let t=innerHeight*.78;this.el.classList.toggle(`shut`,Tr()&&this.room===0),e.setProperty(`--room`,this.room===null?``:`${Dr(this.room,0,t)}px`);return}e.right=`auto`;let t=this.el.offsetWidth;this.at.x=Dr(this.at.x,8-t*.5,innerWidth-t*.5),this.at.y=Dr(this.at.y,8,Math.max(8,innerHeight-70)),e.left=`${this.at.x}px`,e.top=`${this.at.y}px`,e.bottom=`auto`,e.maxHeight=`${Math.min(560,Math.max(180,innerHeight-this.at.y-12))}px`}down=e=>{let t=e.target;if(e.button!==0||!t.closest(`header`)||t.closest(`button, label, a`))return;e.preventDefault(),this.el.setPointerCapture(e.pointerId);let n=this.box(),r=this.el.querySelector(`.body`);this.drag={id:e.pointerId,px:e.clientX,py:e.clientY,x:n.left,y:n.top,room:r.offsetHeight,natural:r.scrollHeight,lastY:e.clientY,lastT:e.timeStamp,v:0},this.el.getAnimations().forEach(e=>e.finish()),this.el.classList.add(`dragging`)};move=e=>{let t=this.drag;if(t&&e.pointerId===t.id){if(Tr()){let n=t.room-(e.clientY-t.py),r=Math.max(1,e.timeStamp-t.lastT);t.v=t.v*.6+(e.clientY-t.lastY)/r*.4,t.lastY=e.clientY,t.lastT=e.timeStamp;let i=this.el.querySelector(`.body`);i.style.height=`${Dr(n,0,Math.min(t.natural,innerHeight*.78))}px`,i.style.maxHeight=`none`,i.style.padding=`2px 18px 0`,this.el.style.transform=n<0?`translateY(${-n}px)`:``}else this.at={x:t.x+e.clientX-t.px,y:t.y+e.clientY-t.py},this.place()}};up=e=>{let t=this.drag;if(!t||e.pointerId!==t.id||(this.drag=null,this.el.classList.remove(`dragging`),!Tr()||Math.abs(e.clientY-t.py)<4&&Math.abs(t.v)<.05))return;let n=this.el.querySelector(`.body`),r=t.room-(e.clientY-t.py),i=n.offsetHeight,a=innerHeight,o=r-t.v*160;if(n.style.height=n.style.maxHeight=n.style.padding=``,this.el.style.transform=``,o<-70||r<40&&t.v>.5){this.onDismiss();return}let s=[0,Math.min(t.natural,a*.34),Math.min(t.natural,a*.78)];this.room=s.reduce((e,t)=>Math.abs(t-o)<Math.abs(e-o)?t:e),this.place();let c=n.offsetHeight;!Er.matches&&i!==c&&n.animate([{height:`${i}px`,maxHeight:`none`},{height:`${c}px`,maxHeight:`none`}],{duration:220,easing:`cubic-bezier(.2,.9,.3,1)`})}},K=e=>document.querySelector(e),q=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),kr={art:`Art`,film:`Film location`,tv:`TV location`,photo:`Famous photo`,record:`Music history`,writing:`Literary landmark`},Ar={art:`Art`,film:`Film location`,photo:`Famous photo`,record:`Music history`,writing:`Literary landmark`,grill:`Grill & barbecue`,noodles:`Noodles`,curry:`Curry & spice`,icecream:`Ice cream`,books:`Books`,theater:`Theater`,deli:`Deli & sandwiches`,bar:`Bar`,taco:`Tacos & Mexican`},jr=class{city;r;cam;input;live;skies;dirty;sheet=new Or(K(`#sheet`));box=K(`#q`);list=K(`#results`);tip=K(`#tip`);selected=null;station=null;reach=null;hovered=null;mouse=null;toasting=0;pending=0;search;hits=[];ticking=null;mpw;focus=0;constructor(e,t,n,r,i,o,s,c){this.city=e,this.r=n,this.cam=r,this.input=i,this.live=o,this.skies=s,this.dirty=c;let l=n.manifest;this.mpw=a(l.center[1]),this.search=new wr(n.scene,n.net,l.cards,l.hoods,this.mpw,t,l.version),this.restoreMarks(),i.onTap=(e,t)=>this.tap(e,t),i.onDoubleTap=()=>clearTimeout(this.pending),i.onHover=(e,t,n)=>{n===`mouse`&&this.hover(e,t)},K(`#map`).addEventListener(`pointerleave`,()=>{this.tip.hidden=!0,this.mouse=null}),this.box.onfocus=()=>{this.search.load().then(()=>this.query())},this.box.oninput=()=>this.query(),this.box.onkeydown=e=>{e.key===`Enter`&&this.hits[0]&&(this.open(this.hits[0]),this.box.blur()),e.key===`Escape`&&this.clearSearch()},K(`#clear`).onclick=()=>this.clearSearch(),this.list.onclick=e=>{let t=e.target.closest(`[data-i]`);t&&(this.open(this.hits[+t.dataset.i]),this.box.blur())},addEventListener(`keydown`,e=>{e.key===`Escape`&&this.close(),e.key!==`k`||e.metaKey||e.ctrlKey||e.target.closest?.(`input`)||this.copyId()}),this.sheet.el.onclick=e=>this.sheetClick(e),this.sheet.el.addEventListener(`error`,e=>{e.target instanceof HTMLImageElement&&e.target.remove()},!0),this.sheet.onDismiss=()=>this.close(),setInterval(()=>this.tick(),4e3),this.skyPanel(),this.cityPanel()}tap(e,t){this.tip.hidden=!0,clearTimeout(this.pending),this.openPanel(null),this.list.hidden=!0;let n=this.r.pickLabel(e,t),r=n&&n.kind!==`hood`&&n.kind!==`park`&&n.kind!==`city`?this.r.nodeOf(n):null,i=this.r.scene.pick(e,t),a=this.mover(e,t);if(r)return this.select(r);if(a&&(!i||a.d<9))return this.ride(a.v,e,t);if(i)return this.select(i);if(n?.kind===`hood`){let e=this.r.manifest.hoods.find(e=>e.name===n.text);return e?this.showHood(e):this.showArea(n)}if(n?.kind===`park`)return this.showArea(n);if(this.selected||this.sheet.open){this.close();return}let[o,s]=this.cam.toMercator(e,t);this.pending=window.setTimeout(()=>this.drop(o,s),280)}hover(e,t){this.mouse=[e,t];let n=this.r.scene.pick(e,t);n!==this.hovered&&(this.hovered&&(this.hovered.hovered=!1),this.hovered=n,n&&(n.hovered=!0),this.dirty());let r=``,i=n?null:this.mover(e,t);if(K(`#map`).style.cursor=n||i?`pointer`:``,n&&this.reach&&n.data.station!==void 0&&n.data.station!==this.station)r=`<b>${q(n.data.name)}</b>${this.trip(this.reach.get(n.data.station))}`;else if(n)r=n.selected?``:`<b>${q(n.data.name)}</b>`;else if(i){let e=i.v.kind===`train`?this.trainCalls(i.v.id):null;r=e?.length?`<b>${q(i.v.label)}</b><span>to ${q(e[e.length-1].name)}</span><span>${q(e[0].name)} ${this.eta(e[0].t)}</span>`:`<b>${q(i.v.label)}</b>`}if(this.tip.hidden=!r,r){this.tip.innerHTML=r;let n=this.tip.offsetWidth;this.tip.style.transform=`translate(${Math.min(e+14,innerWidth-n-8)}px, ${Math.max(8,t-this.tip.offsetHeight-12)}px)`}}idAt(e,t){let n=this.r.scene.pick(e,t),r=n?null:this.mover(e,t)?.v;if(n)return`${n.data.kind}:${n.data.id}`;if(r)return r.id.startsWith(`${r.kind}:`)?r.id:`${r.kind}:${r.id}`;let i=this.r.pickThing(this.cam,e,t);return i?`${i.name}@${i.lat.toFixed(6)},${i.lon.toFixed(6)}`:``}async copyId(){let e=this.mouse&&this.idAt(...this.mouse);e&&this.toast(await navigator.clipboard.writeText(e).then(()=>`Copied ${e}`,()=>`Couldn’t copy ${e}`))}toast(e){let t=K(`#toast`);t.hidden=!0,t.offsetWidth,t.textContent=e,t.hidden=!1,clearTimeout(this.toasting),this.toasting=window.setTimeout(()=>{t.hidden=!0},1800)}mover(e,t){let n=null;for(let r of this.r.life.drawn)for(let i=0;i<r.cars.length;i+=2){let[a,o]=this.screen(r.cars[i],r.cars[i+1],r.up),s=Math.max(0,Math.hypot(a-e,o-r.top*.35-t)-r.reach*.5);s<11&&(!n||s<n.d)&&(n={v:r,d:s})}return n}screen(e,t,n=0){let[r,i]=v(this.cam.viewProj(!1),e,t,this.cam.heightAt(e,t)+n,this.cam.width,this.cam.height);return[r,i]}trip(e){if(!e)return`<span>No connection found</span>`;let t=e.legs.map(e=>this.bullet(e.route)).join(`<i>›</i>`);return`<span>about ${Math.max(1,Math.round(e.minutes))} min · ${e.stops} stop${e.stops===1?``:`s`} · ${e.transfers?`${e.transfers} transfer${e.transfers>1?`s`:``}`:`direct`}</span><span class="bullets">${t}</span>`}bullet(e){let t=this.r.net.routes.get(e);if(!t)return``;let n=parseInt(t.color.slice(1),16),r=(n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11;return`<em class="${t.mode}" style="background:${t.color};color:${r>178?`#26252c`:`#fff`}">${q(t.name)}</em>`}deselect(){this.selected&&(this.selected.selected=!1),this.selected=null,this.r.life.selected=null,this.ticking=null,this.station!==null&&(this.station=null,this.reach=null,this.r.focusStation(null),this.focus=0)}close(){this.deselect(),this.sheet.hide(),this.tip.hidden=!0,this.dirty()}select(e){let t=this.reach,n=this.station;this.deselect(),this.selected=e,e.selected=!0;let r=e.data,i=this.r.manifest.cards[r.id],a=``,o=``;if(r.station!==void 0){this.station=r.station,this.reach=this.r.net.reach(r.station),this.r.focusStation(r.station),this.focus=1;let e=this.r.net.stations[r.station];o=this.city.stations[e.kind];let i=[...this.reach].filter(([,e])=>e.transfers===0&&e.stops).length,s=[...this.reach].filter(([,e])=>e.minutes<=30).length-1;if(a+=`<p class="bullets big">${e.routes.map(e=>this.bullet(e)).join(``)}</p>`,t&&n!==null&&n!==r.station){let e=t.get(r.station);a+=`<p class="trip">From <b>${q(this.r.net.stations[n].name)}</b> ${this.trip(e)}</p>`}let c=r.station,l=this.city.id===`sf`?e.routes.filter(e=>e.length>2):[];l.length&&(a+=`<p>BART ${q(l.join(`, `))}</p>`),this.city.live&&(this.ticking=()=>this.arrivals(c),a+=`<div class="live">${this.arrivals(c)}</div>`),a+=`<p class="note">${i} stations on a one-seat ride (bright lines), ${s} within 30 minutes. Fainter lines are one change away.${this.city.live?``:` Times come from the timetable.`}<span class="hover"> Point at any stop for travel time.</span></p>`}else o=i?.work?[i.hood,kr[i.work.kind]].filter(Boolean).join(` · `):r.kind===`landmark`?i?.built?`Landmark · ${i.built}`:`Landmark`:r.id.startsWith(`drop-`)?`Dropped pin`:[i?.hood,Ar[r.venue??``]??(r.venue?r.venue[0].toUpperCase()+r.venue.slice(1):``)].filter(Boolean).join(` · `);if(i){let e=i.work,t=e&&i.links[0]?.image?i.links[0]:null;t&&(a+=`<a class="still" href="${q(t.url)}" target="_blank" rel="noopener noreferrer"><img src="${q(t.image)}" alt="" referrerpolicy="no-referrer"><span>${q(t.source)}</span></a>`),e&&(a+=`<p class="work"><b>${q(e.title)}</b> ${q(e.by)}, ${q(e.year)}</p>`),a+=`<p>${q(i.blurb)}</p>`,i.address&&(a+=`<p class="note">${q(i.address)}</p>`),a+=this.placeLinks(r,i.address??``,i.website??``),i.links.length&&(a+=`<ul class="links">${i.links.map(e=>`<li><a href="${q(e.url)}" target="_blank" rel="noopener noreferrer">${e.image&&e!==t?`<img src="${q(e.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:``}<b>${q(e.title)}</b><span>${q(e.source)}</span></a></li>`).join(``)}</ul>`)}else r.station===void 0&&(r.id.startsWith(`p-`)?a+=`${r.address?`<p>${q(r.address)}</p>`:``}${this.placeLinks(r,r.address??``,r.website??``)}<p class="note">Listed in OpenStreetMap.</p>`:a+=this.placeLinks(r,``,``),a+=this.around(r.x,r.y,r.id));this.show(o,r.name,a,e,e.seen?[e.sx,(e.sy+e.top)/2]:null),requestAnimationFrame(()=>this.reveal(r.x,r.y)),this.dirty()}placeLinks(e,t,n){let a=`${i(e.y).toFixed(6)},${r(e.x).toFixed(6)}`,o=e.id.startsWith(`drop-`),s=[...this.r.manifest.hoods].sort((t,n)=>Math.hypot(t.x-e.x,t.y-e.y)-Math.hypot(n.x-e.x,n.y-e.y))[0],c=this.city.locality(s?.borough??``,r(e.x),i(e.y)),l=t&&!/,/.test(t)?`${t}, ${c}`:t||c,u=`${e.name}, ${l}`,d=o?a:u,f=o?`ll=${a}&q=Dropped%20pin`:`q=${encodeURIComponent(e.name)}&sll=${a}${t?`&address=${encodeURIComponent(l)}`:``}`,p=``;try{p=new URL(n).host.replace(/^www\./,``)}catch{}let m=(e,t)=>`<a href="${q(e)}" target="_blank" rel="noopener noreferrer">${q(t)}</a>`;return`<p class="away">${p?m(n,p):``}${m(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d)}`,`Google Maps`)}${m(`https://maps.apple.com/?${f}`,`Apple Maps`)}</p>`}reveal(e,t){if(this.input.flying||!this.sheet.open)return;let[n,r]=this.cam.toWorld(e,t),[i,a]=this.screen(n,r),o=this.sheet.box(),s=this.cam.width,c=this.cam.height,l=i>o.left-40&&i<o.right+40&&a>o.top-40&&a<o.bottom+40,u=i<40||i>s-40||a<90||a>c-40;(l||u)&&this.go(e,t,this.cam.zoom)}go(e,t,n,r){let i=this.uncovered(),a=Math.max(this.cam.minZoom,Math.min(this.cam.maxZoom,n)),o=i.x1-i.x0,s=i.y1-i.y0;if(r?.data.base!==void 0){let n=3.1*this.r.scene.unit(r,a,this.mpw)/(512*2**a);e-=Math.sin(r.data.rot)*n,t-=Math.cos(r.data.rot)*n}let c=r&&!r.data.span?Math.min(s*.22,r.data.height*this.r.scene.unit(r,a,this.mpw)*Math.sin(this.cam.pitch)/2):0,[l,u]=this.cam.centerFor([e,t],a,i.x0+o/2,i.y0+s/2+c);this.input.flyTo(l,u,a)}uncovered(){let e=this.cam.width,t=this.cam.height,n=[K(`#bar`),this.list].filter(e=>!e.hidden).map(e=>{let t=e.getBoundingClientRect();return{left:t.left,top:t.top,right:t.right,bottom:t.bottom}});this.sheet.open&&n.push(this.sheet.box());let r=[0,e,...n.flatMap(e=>[e.left,e.right])],i=[0,t,...n.flatMap(e=>[e.top,e.bottom])],a={x0:0,y0:0,x1:e,y1:t},o=0;for(let e of r)for(let t of r)for(let r of i)for(let s of i){let i=Math.max(0,t-e)*Math.max(0,s-r);i>o&&!n.some(n=>n.left<t&&n.right>e&&n.top<s&&n.bottom>r)&&(o=i,a={x0:e,y0:r,x1:t,y1:s})}return a}arrivals(e){let t=this.r.net.stations[e],n=this.live.data.now(),r=[],i=new Set(t.stops.flatMap(e=>[`${e}N`,`${e}S`]));for(let t of this.live.data.trips)for(let a of t.stops)if(i.has(a.id)&&a.arr>n-20&&a.arr<n+1800){let i=t.stops[t.stops.length-1].id.replace(/[NS]$/,``),o=this.r.net.stationOf.get(i);r.push({r:t.route===`FX`?`F`:t.route.replace(`X`,``),t:(a.arr-n)/60,to:o===void 0||o===e?`Last stop`:this.r.net.stations[o].name})}return r.sort((e,t)=>e.t-t.t),r.length?`<table>${r.slice(0,6).map(e=>`<tr><td>${this.bullet(e.r)}</td><td>${q(e.to)}</td><td>${e.t<.7?`now`:`${Math.round(e.t)} min`}</td></tr>`).join(``)}</table>`:``}around(e,t,n=``){let r=this.mpw,i=n=>Math.hypot(n.x-e,n.y-t)*r,a=[...this.r.manifest.hoods].sort((e,t)=>i(e)-i(t))[0],o=this.r.scene.labels.filter(e=>e.kind===`park`).sort((e,t)=>i(e)-i(t))[0],s=this.r.net.stations.map(e=>({s:e,d:i(e)})).sort((e,t)=>e.d-t.d).slice(0,3).filter(e=>e.d<1800),c=this.r.scene.nodes.filter(e=>!e.temporary&&!e.local&&e.data.kind!==`station`&&e.data.id!==n).map(e=>({n:e,d:i(e.data)})).sort((e,t)=>e.d-t.d).slice(0,5).filter(e=>e.d<900),l=``;return a&&i(a)<2500&&(l+=`<p>In or near <button class="link" data-hood="${q(a.name)}">${q(a.name)}</button>${o&&i(o)<300?`, by ${q(o.text)}`:``}.</p>`),s.length&&(l+=`<ul class="near">${s.map(e=>`<li data-node="${this.r.manifest.nodes[e.s.node].id}"><b>${q(e.s.name)}</b><span class="bullets">${e.s.routes.slice(0,7).map(e=>this.bullet(e)).join(``)}</span><i>${Math.max(1,Math.round(e.d/80))} min walk</i></li>`).join(``)}</ul>`),c.length&&(l+=`<ul class="near">${c.map(e=>`<li data-node="${q(e.n.data.id)}"><b>${q(e.n.data.name)}</b><i>${Math.max(1,Math.round(e.d/80))} min walk</i></li>`).join(``)}</ul>`),l||`<p class="note">Nothing notable nearby.</p>`}drop(e,t){let n=this.r.scene.add(`drop-${e.toFixed(8)}-${t.toFixed(8)}`,`Dropped pin`,`pin-drop`,e,t);this.select(n)}showHood(e){this.deselect();let t=this.mpw,n=this.r.scene.nodes.filter(e=>!e.temporary&&!e.local&&e.data.kind!==`station`).map(n=>({n,d:Math.hypot(n.data.x-e.x,n.data.y-e.y)*t,named:this.r.manifest.cards[n.data.id]?.hood===e.name})).filter(e=>e.named||e.d<900).sort((e,t)=>Number(t.named)-Number(e.named)||e.n.data.rank-t.n.data.rank||e.d-t.d).slice(0,7),r=`<p>${q(e.blurb)}</p>`;for(let t of e.facts)r+=`<p class="fact">${q(t)}</p>`;n.length&&(r+=`<ul class="near">${n.map(e=>`<li data-node="${q(e.n.data.id)}"><b>${q(e.n.data.name)}</b><i>${q(e.n.data.kind===`landmark`?`Landmark`:Ar[e.n.data.venue??``]??e.n.data.venue??``)}</i></li>`).join(``)}</ul>`),this.show(`Neighborhood · ${e.borough}`,e.name,r,null,null),this.dirty()}showArea(e){this.deselect(),this.show(e.kind===`park`?`Park`:`Neighborhood`,e.text,this.around(e.x,e.y),null,null),this.dirty()}show(e,t,n,r,i){this.sheet.show(`<div class="titles"><small>${q(e)}</small><h2>${q(t)}</h2></div>${r?`<label class="mark"><input type="checkbox" ${r.marked?`checked`:``}><span></span>Mark</label>`:``}<button class="x" aria-label="Close">×</button>`,n,i);let a=this.sheet.el.querySelector(`.mark input`);a&&r&&(a.onchange=()=>{r.marked=a.checked,this.saveMarks(),this.dirty()})}tick(){let e=this.sheet.el.querySelector(`.live`);if(!this.ticking||!e||!this.sheet.open||document.hidden)return;let t=this.ticking();e.innerHTML!==t&&(e.innerHTML=t)}eta(e){let t=(e-this.live.data.now())/60;return t<.7?`now`:`${Math.round(t)} min`}clock(e){return new Date(e*1e3).toLocaleTimeString([],{hour:`numeric`,minute:`2-digit`,timeZone:this.city.timeZone})}stopName(e){let t=this.r.net.stationAt(e);return t===void 0?``:this.r.net.stations[t].name}trainCalls(e){let t=this.live.data.trips.find(t=>t.id===e),n=this.live.data.now();return t?t.stops.filter(e=>Math.max(e.arr,e.dep)>n).map(e=>({name:this.stopName(e.id),t:Math.max(e.arr,0),stop:e.id})).filter(e=>e.name):[]}calls(e,t,n=40){return`<ol class="calls">${e.slice(0,n).map((e,n)=>{let r=e.stop?this.r.net.stationAt(e.stop):void 0,i=r===void 0?null:this.r.net.stations[r],a=i?i.routes.filter(e=>e!==t).slice(0,6).map(e=>this.bullet(e)).join(``):``;return`<li${i?` data-node="${q(this.r.manifest.nodes[i.node].id)}"`:``}${n===0?` class="next"`:``}><b>${q(e.name)}</b><span class="bullets">${a}</span><i>${this.eta(e.t)}</i><time>${this.clock(e.t)}</time></li>`}).join(``)}</ol>${e.length>n?`<p class="note">and ${e.length-n} more stops, ending at ${q(e[e.length-1].name)}</p>`:``}`}ride(e,t,n){this.deselect(),this.r.life.selected=e.id;let r=this.r.net.routes.get(e.route)?.color??`#2464b0`,i=(e,i,a)=>this.show(e,i,`<div class="live" style="--route:${r}">${a}</div>`,null,[t,n]),a=t=>{let n=()=>t().then(t=>{this.r.life.selected===e.id&&(r=t,this.tick())}).catch(()=>{this.r.life.selected===e.id&&(r=`<p class="note">Couldn’t reach the live feed just now.</p>`,this.tick())}),r=`<p class="note">Looking up its stops…</p>`,i=performance.now();return this.ticking=()=>(performance.now()-i>2e4&&(i=performance.now(),n()),r),n(),r};if(e.kind===`plane`)this.ticking=()=>{let t=this.live.data.vehicles.get(e.id),n=this.live.planeInfo.get(e.id);if(!t||!n)return`<p class="note">This plane has flown out of range.</p>`;let r=[`north`,`northeast`,`east`,`southeast`,`south`,`southwest`,`west`,`northwest`][Math.round(n.track/45)%8];return`<p class="status">${t.up?`<b>${(Math.round(t.up/100)*100).toLocaleString(`en-US`)} ft</b> up, heading ${r} at ${Math.round(n.knots*1.15078)} mph`:`On the ground`}</p>${n.type?`<p>${q(n.type)}</p>`:``}<p class="note">Live from <a href="https://www.adsb.lol" target="_blank" rel="noopener">adsb.lol</a>, <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a></p>`},i(`Plane`,e.label,this.ticking());else if(e.kind===`train`){let t=this.trainCalls(e.id),n=this.r.net.routes.get(e.route),r=t[t.length-1]?.name;this.ticking=()=>{let t=this.trainCalls(e.id);if(!t.length)return`<p class="note">This train has finished its run.</p>`;let n=this.live.data.trips.find(t=>t.id===e.id),r=this.live.data.now(),i=n.stops.findIndex(e=>Math.max(e.arr,e.dep)>r),a=i>=0&&n.stops[i].arr<=r;return`<p class="bullets big">${this.bullet(e.route)}</p><p class="status">${a?`At`:`Next`} <b>${q(t[0].name)}</b>${a?``:`, ${this.eta(t[0].t)===`now`?`arriving now`:`in ${this.eta(t[0].t)}`}`}</p>${this.calls(t,e.route)}`},i(`Subway train`,`${n?.name??e.route} train${r?` to ${r}`:``}`,this.ticking())}else if(e.id.startsWith(`si:`)){let t=e.id.slice(3);this.ticking=()=>{let n=this.live.data.now(),r=n/60%30,i=n+(25-r)*60,a=n+(30-r)*60,o=this.stopName(t),s=this.stopName(t===`fStGeorge`?`fWhitehall`:`fStGeorge`),c=r<25?[{name:o,t:i,stop:t}]:[];return`<p class="status">${r<25?`Crossing to <b>${q(o)}</b>`:`Docked at <b>${q(o)}</b>, leaving in ${this.eta(a)}`}</p>${this.calls([...c,{name:s,t:a+1500,stop:t===`fStGeorge`?`fWhitehall`:`fStGeorge`}],e.route)}<p class="note">There is no live feed for this boat. Times assume a departure every half hour.</p>`},i(`Ferry`,`Staten Island Ferry`,this.ticking())}else{let t=e.kind===`bus`,n=this.live.data.vehicles.get(e.id),r=this.r.net.routes.get(e.route),o=n?a(async()=>{let r=this.live.data.now();if(t){let e=(await this.live.busCalls(n)).filter(e=>e.t>r-20);return e.length?`<p class="status">Next <b>${q(e[0].name)}</b></p>${this.calls(e,``,14)}`:`<p class="note">No stops are predicted for this bus right now.</p>`}let{calls:i,scheduled:a}=await this.live.ferryCalls(n,e=>this.stopName(e)),o=i.filter(e=>e.t>r-60&&e.name);if(o.length)return`<p class="status">Next <b>${q(o[0].name)}</b></p>${this.calls(o,e.route)}${a?`<p class="note">Timetable times; live predictions aren’t available for this trip.</p>`:``}`;let s=this.r.net.stations.filter(t=>t.routes.includes(e.route));return s.length?`<p class="note">No stop times are published for this boat right now. Its route calls at:</p><ul class="near">${s.map(e=>`<li data-node="${q(this.r.manifest.nodes[e.node].id)}"><b>${q(e.name)}</b></li>`).join(``)}</ul>`:`<p class="note">This boat isn’t running a listed route right now.</p>`}):``;i(t?`Bus`:`NYC Ferry`,t?e.label:r?.name??e.label,o)}requestAnimationFrame(()=>this.reveal(this.cam.x+e.x/this.cam.worldSize,this.cam.y-e.y/this.cam.worldSize)),this.dirty()}sheetClick(e){let t=e.target;if(t.closest(`.x`))return this.close();let n=t.closest(`[data-hood]`);if(n){let e=this.r.manifest.hoods.find(e=>e.name===n.dataset.hood);e&&this.showHood(e);return}let r=t.closest(`[data-node]`);if(r){let e=this.r.scene.byId.get(r.dataset.node);e&&(this.select(e),this.go(e.data.x,e.data.y,Math.max(this.cam.zoom,15.6),e))}}get marks(){return this.city.id===`nyc`?`clay-map-marks`:`clay-map-marks-${this.city.id}`}saveMarks(){let e=this.r.scene.nodes.filter(e=>e.marked).map(e=>e.temporary||e.local?{id:e.data.id,name:e.data.name,model:this.r.manifest.models[e.data.model].name,x:e.data.x,y:e.data.y,extra:{venue:e.data.venue,base:e.data.base,tint:e.data.tint,rot:e.data.rot,height:e.data.height,website:e.data.website,address:e.data.address}}:{id:e.data.id,name:e.data.name});try{localStorage.setItem(this.marks,JSON.stringify(e))}catch{}}restoreMarks(){let e=[];try{e=JSON.parse(localStorage.getItem(this.marks)??`[]`)}catch{}for(let t of e){let e=t.model&&t.x!==void 0?this.r.scene.add(t.id,t.name,t.model,t.x,t.y,t.extra):this.r.scene.byId.get(t.id);e&&(e.marked=!0)}}query(){let e=this.box.value.trim();K(`#clear`).hidden=!e;for(let e of this.r.scene.nodes)e.matched=!1;if(e.length<2)this.hits=[],this.list.hidden=!0,this.r.scene.searching=!1,this.dirty();else{this.hits=this.search.run(e,this.cam.x,this.cam.y,Math.min(this.cam.width,this.cam.height)/this.cam.worldSize*.7);for(let e of this.hits)e.hood||(this.nodeFor(e).matched=!0);this.r.scene.searching=!0,this.openPanel(null),this.list.hidden=!1,this.list.innerHTML=this.hits.length?this.hits.slice(0,24).map((e,t)=>`<li data-i="${t}"><b>${q(e.name)}</b><i>${q(e.sub)}</i></li>`).join(``):`<li class="none">No matches</li>`,this.dirty()}}nodeFor(e){return e.node?e.node:this.r.scene.byId.get(e.key)||this.r.scene.add(e.key,e.name,`pin-${e.poi.pin}`,e.x,e.y,{venue:e.poi.pin??br(e.poi.kind,e.poi.detail),website:e.poi.website,address:e.poi.address,scale:.85,...this.localLook(e.x,e.y)})}localLook(e,t){let n=null,r=1e9;for(let i of this.r.scene.nodes)if(!i.temporary&&i.data.base!==void 0){let a=Math.hypot(i.data.x-e,i.data.y-t);a<r&&(r=a,n=i)}return n?{base:n.data.base,tint:n.data.tint,rot:n.data.rot,height:n.data.height}:{}}open(e){if(this.list.hidden=!0,e.hood){this.showHood(e.hood),this.go(e.x,e.y,14.8);return}let t=this.nodeFor(e);this.select(t),this.go(e.x,e.y,Math.max(this.cam.zoom,15.8),t)}asked=``;invite(){let{x:e,y:t,zoom:n}=this.cam,r=`${e},${t},${n}`;if(r===this.asked)return;this.asked=r;let i=(n,r)=>{let i=null,a=r/this.mpw;for(let r of n){let n=Math.hypot(r.x-e,r.y-t);n<a&&(a=n,i=r)}return i},a=``;n>=13.8&&(a=i(this.r.scene.labels.filter(e=>e.kind===`hood`),1600)?.text??``),!a&&n>=12.2&&(a=(i(this.r.manifest.hoods,6e3)?.borough??``).replace(/^The /,`the `));let o=a?`Search ${a} and beyond…`:`Search ${this.city.name}…`;this.box.placeholder!==o&&(this.box.placeholder=o)}clearSearch(){this.box.value=``,this.box.blur(),this.query()}skyPanel(){let e=K(`#sky`),t=(t,n,r,i)=>{let a=document.createElement(`div`);a.className=`seg`,a.innerHTML=`<small>${t}</small><div>${n.map(([e,t])=>`<button data-v="${e}">${t}</button>`).join(``)}</div>`;let o=()=>a.querySelectorAll(`button`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.v===r())));a.onclick=e=>{let t=e.target.closest(`button`);t&&(i(t.dataset.v),o(),this.dirty())},o(),e.append(a)};t(`Time`,[[`auto`,`Now`],[`day`,`Day`],[`golden`,`Golden`],[`night`,`Night`]],()=>this.skies.time,e=>{this.skies.time=e}),t(`Weather`,[[`auto`,`Live`],[`clear`,`Clear`],[`cloudy`,`Cloudy`],[`rain`,`Rain`],[`snow`,`Snow`],[`fog`,`Fog`]],()=>this.skies.weather,e=>{this.skies.weather=e}),K(`#skybtn`).onclick=()=>this.openPanel(`sky`),K(`#setbtn`).onclick=()=>this.openPanel(`settings`)}cityPanel(){let e=K(`#citybtn`),t=e=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#city-${e.id}"/></svg><b>${q(e.name)}</b>`;e.innerHTML=`${t(this.city)}<svg class="more" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>`,e.onclick=()=>this.openPanel(`cities`),K(`#cities`).innerHTML=Object.values(ln).map(e=>`<a href="/map/${e.path}"${e===this.city?` aria-current="page"`:``}>${t(e)}</a>`).join(``),K(`#cities`).onclick=e=>{e.target.closest(`[aria-current]`)&&(e.preventDefault(),this.openPanel(null))},K(`#credits`).innerHTML=this.city.credits.map(e=>` · ${typeof e==`string`?q(e):`<a href="${e[1]}">${q(e[0])}</a>`}`).join(``)}openPanel(e){for(let[t,n]of[[`sky`,`skybtn`],[`settings`,`setbtn`],[`cities`,`citybtn`]]){let r=e===t&&K(`#${t}`).hidden;K(`#${t}`).hidden=!r,K(`#${n}`).setAttribute(`aria-expanded`,String(r))}e&&(this.list.hidden=!0)}},J=un(location.pathname),Mr=`/map/tiles/${J.id}`;document.title=`${J.name} · Clay Map`;var Nr=document.querySelector(`#map`),Pr=document.querySelector(`#compass`),Fr=document.querySelector(`#debug`),Y=new URLSearchParams(location.search),Ir=new gn,Lr=matchMedia(`(pointer: coarse)`).matches,Rr=matchMedia(`(prefers-reduced-motion: reduce)`).matches||Y.has(`still`);document.documentElement.dataset.theme=(Y.has(`time`)?Y.get(`time`)===`night`:hr(J.center)<-.04)?`night`:`day`,await document.fonts.load(`600 16px "Fredoka Variable"`);var zr=devicePixelRatio||1,X=new yn({...It,shadow:Lr?1536:2048},zr,()=>ii()),Br=X.ratio,Vr=new bn(Br,X.s.auto),Hr=new sn(Nr,X.s.msaa);Hr.onLost=()=>{let e=()=>{document.hidden||Date.now()-Number(sessionStorage.getItem(`clay-map-lost`)??0)<2e4||(sessionStorage.setItem(`clay-map-lost`,String(Date.now())),location.reload())};document.addEventListener(`visibilitychange`,e),e()};var Ur=J.hills&&!Y.has(`flat`)?dn().catch(e=>{console.warn(`no terrain`,e)}):void 0,Z=await Jt.create(Hr,Mr,er,Math.min(3,zr),X.s,J,e=>Ir.at(.1+.6*e)),Q=new _;Q.towers=Z.towers,Q.elevation=await Ur,Q.elevation&&Z.setElevation(Q.elevation);var Wr=Z.tiles.roots,Gr=2**Z.manifest.minLevel,Kr=1.7;Q.bounds={x0:(Math.min(...Wr.map(e=>e.x))+Kr)/Gr,x1:(Math.max(...Wr.map(e=>e.x))+1-Kr)/Gr,y0:(Math.min(...Wr.map(e=>e.y))+Kr)/Gr,y1:(Math.max(...Wr.map(e=>e.y))+1-Kr)/Gr};function qr(){let e=location.hash.slice(1).split(`/`).map(Number);e.length>=3&&e.every(Number.isFinite)?(Q.zoom=e[0],Q.y=n(e[1]),Q.x=t(e[2]),Q.bearing=e[3]??0,Q.tilt=e[4]??0):(Q.x=t(J.center.lon),Q.y=n(J.center.lat),Q.zoom=J.zoom[+!!Lr]),Q.clampCenter()}qr();var Jr=!1,Yr=0,Xr=0,Zr=!0,Qr=0;function $(){Zr=!0,$r()}function $r(){Jr||(Jr=!0,requestAnimationFrame(ui))}var ei=new mn(Nr,Q,$);Z.tiles.onLoad=$,Gn(Z.net.routes);var ti=new Bn(J,Mr,$);Z.life.live=ti.data;var ni=new gr(J.center,$);Y.has(`time`)&&(ni.time=Y.get(`time`)),Y.has(`weather`)&&(ni.weather=Y.get(`weather`)),await new pr(()=>{Z.relabel(),$()},e=>{ei.turning&&!e.turning&&(Q.bearing=0,Q.tilt=0),ei.turning=e.turning,Z.miniature=e.miniature||Y.has(`miniature`),$()}).apply();var ri=new jr(J,Mr,Z,Q,ei,ti,ni,$);Object.assign(Z.env,ni.target()),J.live&&!Y.has(`nolive`)&&ti.start();function ii(){Z.setQuality(X.s),Br=X.ratio,Vr=new bn(Br,X.s.auto),di()}var ai=``,oi=!1,si=0,ci=new Map,li=(e,t,n)=>{ci.get(e)!==t&&(ci.set(e,t),n(t))};function ui(e){Jr=!1;let t=Yr?e-Yr:16;if(!Zr&&t<1e3/(X.s.idle||1)-4){$r();return}let n=Math.min(t,50);Yr=e;let a=Zr;Zr=!1;let o=Z.env;Rr||(o.time+=n/1e3);let s=ei.step(n);s=ni.step(o,n)||s;let c=ri.focus-o.focus;Math.abs(c)>.004?(o.focus+=c*(1-Math.exp(-n/90)),s=!0):o.focus=ri.focus;let l=`${Q.x},${Q.y},${Q.zoom},${Q.bearing},${Q.tilt}`,u=l!==ai;ai=l,u&&(si=e);let d=Vr.next(t,u&&oi,e-si);oi=u,d!==Br&&(Br=d,di());let f=performance.now();s=Z.render(Q,Br,n)||s;let p=performance.now()-f;Ir.tiles(Z.tiles.missing),li(`theme`,Te(o)>.5?`night`:`day`,e=>{document.documentElement.dataset.theme=e}),li(`compass`,Math.abs(Q.bearing)>.5||Math.abs(Q.tilt)>.5?`grid`:`none`,e=>{Pr.style.display=e}),li(`bearing`,`${-Q.bearing}deg`,e=>Pr.style.setProperty(`--b`,e)),li(`zoom`,`z ${Q.zoom.toFixed(2)}`,e=>{Fr.textContent=e}),ri.invite(),Hr.timing=X.open,X.frame({t:e,gap:t,cpu:p,gpu:Hr.gpuMs,acting:a,text:()=>`${Hr.stats.draws} draws · ${(Hr.stats.triangles/1e3).toFixed(0)}k triangles · ${Nr.width}×${Nr.height} (${Br}×)\n${Z.tiles.visible.length} tiles at level ${[...new Set(Z.tiles.visible.map(e=>e.z))].sort().join(`, `)} · ${ti.data.trips.length} trains · ${ti.data.vehicles.size} buses and boats · ${ni.realName.toLowerCase()}`}),clearTimeout(Xr),Xr=window.setTimeout(()=>history.replaceState(null,``,`${location.search}#${Q.zoom.toFixed(2)}/${i(Q.y).toFixed(5)}/${r(Q.x).toFixed(5)}/${Q.bearing.toFixed(0)}/${Q.tilt.toFixed(0)}`),250),s?$():document.hidden||(clearTimeout(Qr),Rr||!X.s.idle?Qr=window.setTimeout($,1e3):$r())}function di(){Q.width=innerWidth,Q.height=innerHeight,Hr.resize(Math.round(innerWidth*Br),Math.round(innerHeight*Br)),$()}Pr.onclick=()=>{Q.bearing=0,Q.tilt=0,$()},Fr.onclick=()=>{X.toggle(),$()},addEventListener(`keydown`,e=>{e.key===`d`&&!e.target.closest?.(`input`)&&(Fr.hidden=!Fr.hidden,X.toggle(!1))}),addEventListener(`resize`,di),addEventListener(`hashchange`,()=>{qr(),$()}),document.addEventListener(`visibilitychange`,()=>{document.hidden||(Yr=0,$())}),ii(),Y.has(`debug`)&&X.toggle(!0),Object.assign(window,{map:{cam:Q,renderer:Z,invalidate:$,ui:ri,live:ti,skies:ni,input:ei,perf:X}});