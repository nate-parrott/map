(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=40075016.686,t=e=>(e+180)/360,n=e=>{let t=Math.sin(e*Math.PI/180);return .5-Math.log((1+t)/(1-t))/(4*Math.PI)},r=e=>e*360-180,i=e=>Math.atan(Math.sinh(Math.PI*(1-2*e)))*180/Math.PI,a=t=>e*Math.cos(i(t)*Math.PI/180),o=()=>new Float32Array(16);function s(e,t){let n=o();for(let r=0;r<4;r++)for(let i=0;i<4;i++)n[r*4+i]=e[i]*t[r*4]+e[4+i]*t[r*4+1]+e[8+i]*t[r*4+2]+e[12+i]*t[r*4+3];return n}function c(e,t,n,r,i){let a=o(),s=1/Math.tan(e/2);return a[0]=s/t,a[5]=s,a[11]=-1,i?(a[10]=r/(n-r),a[14]=n*r/(n-r)):(a[10]=(r+n)/(n-r),a[14]=2*r*n/(n-r)),a}function l(e,t,n,r){let i=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];return new Float32Array([e[0],t[0],n[0],0,e[1],t[1],n[1],0,e[2],t[2],n[2],0,-i(e,r),-i(t,r),-i(n,r),1])}var u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],d=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},f=(e,t,n)=>Math.max(t,Math.min(n,e)),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>{let r=f((n-e)/(t-e),0,1);return r*r*(3-2*r)},h=24*Math.PI/180,g=Math.PI/180,_=class e{x=.5;y=.5;zoom=12;bearing=0;tilt=0;width=1;height=1;minZoom=10.8;maxZoom=19;bounds={x0:0,y0:0,x1:1,y1:1};towers=()=>0;elevation;get gain(){return this.elevation?this.worldSize/a(this.y)*p(2.65,1.12,m(13,17,this.zoom)):0}get relief(){return this.elevation?this.height*.145:0}heightAt(e,t){if(!this.elevation)return 0;let n=this.worldSize,r=this.elevation.at(this.x+e/n,this.y-t/n)-this.elevation.at(this.x,this.y);return this.relief*Math.tanh(r*this.gain/this.relief)}get worldSize(){return 512*2**this.zoom}get pitch(){if(this.elevation)return f(p(p(34,46,m(11,15.5,this.zoom)),13,m(.08,.72,this.towers(this.x,this.y))*m(14,17.35,this.zoom))+this.tilt,0,58)*g;let e=m(14.6,16.4,this.zoom);return f(p(24,40,m(11,15.5,this.zoom))-(e&&19*e*this.towers(this.x,this.y))+this.tilt,0,58)*g}get distance(){return this.height/2/Math.tan(h/2)}get depths(){return[this.distance*.25,this.distance*3]}basis(){let e=this.bearing*g,t=this.pitch,n=[Math.cos(e),-Math.sin(e),0],r=[Math.sin(e),Math.cos(e),0],i=[-r[0]*Math.sin(t),-r[1]*Math.sin(t),Math.cos(t)];return{right:n,up:u(i,n),back:i,fwd2:r}}eye(){let{back:e}=this.basis(),t=this.distance;return[e[0]*t,e[1]*t,e[2]*t]}viewProj(e){let{right:t,up:n,back:r}=this.basis();return s(c(h,this.width/this.height,...this.depths,e),l(t,n,r,this.eye()))}ray(e,t){let{right:n,up:r,back:i}=this.basis(),a=Math.tan(h/2),o=(e/this.width*2-1)*a*(this.width/this.height),s=(1-t/this.height*2)*a;return{from:this.eye(),dir:[n[0]*o+r[0]*s-i[0],n[1]*o+r[1]*s-i[1],n[2]*o+r[2]*s-i[2]]}}plane(e,t){let{from:n,dir:r}=this.ray(e,t),i=-n[2]/Math.min(r[2],-.05);return[n[0]+r[0]*i,n[1]+r[1]*i]}ground(e,t){if(!this.elevation)return this.plane(e,t);let{from:n,dir:r}=this.ray(e,t),i=this.relief,a=e=>(e-n[2])/r[2],o=e=>n[2]+e*r[2]-this.heightAt(n[0]+e*r[0],n[1]+e*r[1]),s=a(i),c=a(-i),l=(c-s)/24;for(let e=1;e<=24;e++){if(o(s+l)<=0){c=s+l;break}s+=l}for(let e=0;e<14;e++){let e=(s+c)/2;o(e)>0?s=e:c=e}return[n[0]+r[0]*c,n[1]+r[1]*c]}toMercator(e,t){let[n,r]=this.ground(e,t),i=this.worldSize;return[this.x+n/i,this.y-r/i]}anchor(e,t,n){let r=this.worldSize;for(let i=0;i<(this.elevation?48:1);i++){let[a,o]=this.toWorld(...e),{from:s,dir:c}=this.ray(t,n),l=(this.heightAt(a,o)-s[2])/c[2],u=a-s[0]-c[0]*l,d=o-s[1]-c[1]*l,f=i===0?1:.72;if(this.x+=f*u/r,this.y-=f*d/r,this.clampCenter(),Math.abs(u)+Math.abs(d)<.02)break}}centerFor(t,n,r,i){let a=Object.assign(new e,this,{zoom:n,x:t[0],y:t[1]});for(let e=0;e<3;e++)a.anchor(t,r,i);return[a.x,a.y]}zoomAt(e,t,n){let r=this.toMercator(t,n);this.zoom=f(e,this.minZoom,this.maxZoom),this.anchor(r,t,n)}clampCenter(){this.x=f(this.x,this.bounds.x0,this.bounds.x1),this.y=f(this.y,this.bounds.y0,this.bounds.y1)}toWorld(e,t){let n=this.worldSize;return[(e-this.x)*n,(this.y-t)*n]}};function v(e,t,n,r,i,a){let o=e[3]*t+e[7]*n+e[11]*r+e[15];return[((e[0]*t+e[4]*n+e[8]*r+e[12])/o*.5+.5)*i,(.5-(e[1]*t+e[5]*n+e[9]*r+e[13])/o*.5)*a,o]}function y(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let[r,i]=e[n-1],[a,o]=e[n];return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]}var b=(e,t)=>512*2**e/t,x=[[11,4.4],[11.5,6.2],[12,8.8],[12.4,11.6],[12.8,15.3],[13.2,20.1],[13.6,26.4],[14,27.5],[14.5,26.5],[15,24],[15.4,21.5],[15.7,19.5],[16,19],[16.5,22.5],[17,28],[17.5,35],[18,47],[19,90]],S=[[11,18],[13,24],[14,28],[15,28],[15.7,24],[16,23.5],[17,28],[17.5,35],[18,47],[19,90]],C=[[11,.42],[14,.5],[15,.58],[16,.74],[17,.92],[18,1]],w=[[11,1.35],[15,1.3],[17,1.15],[19,1]];function T(e,t){let n=b(e,t);return{unit:Math.max(y(x,e)/10,n),prop:Math.max(y(S,e)/10,n),pow:y(C,e),heightBoost:y(w,e)}}var E=e=>{let t=Math.max(0,Math.min(1,(e-15.9)/1.4));return 24*2**(5*(1-t*t*(3-2*t)))},D=(e,t,n=!1)=>{let r=Math.max(0,Math.min(1,n?(t-14)/1.6:t-17));return e+(1-e)*r*r*(3-2*r)},O=(e,t)=>10*(e/10)**t,ee=[[11,2.6],[12,3.6],[13,4.8],[14,6.2],[15,7.8],[16,10.5],[17,15],[18,24],[19,44]];function k(e,t,n=e){let r=E(e),i=T(n,t);return r<700?O(r,i.pow)*i.unit*i.heightBoost:0}function A(e,t,n,r=t){let i=T(r,n),a=i.unit*D(e.fit,t,e.early),o=e.seed*.381966,s=k(t,n,r)*(.82+.36*(o-Math.floor(o))),c=O(e.h,i.pow)*a*i.heightBoost;return{wide:O(e.w,i.pow)*a,roof:s?Math.min(c,s):c}}var te=(e,t,n,r)=>Math.max(y(ee,e)*n,b(e,r)*t),j=[[11,2.8],[13,3.5],[14.5,4.4],[16,5.2],[17,5.9],[18,7],[19,9]],M=e=>y(j,e),ne=[[11,2.8],[12,3.4],[12.8,6],[13,6.4],[14,7.4],[14.5,7],[15.5,5.5],[16,5.2],[17,5.9],[18,7],[19,9]],re=e=>y(ne,e),ie=[[11,.95],[13,1.35],[14.5,1.9],[16,2.5],[17,3.2],[18,4.6],[19,8]],ae=[[11,1.5],[12,2.1],[13,3.1],[14,3.7],[15,4.1],[16,4.6],[17,5.4],[18,6.6],[19,9]],oe=e=>y(ae,e),N=(e,t,n)=>Math.max(y(ie,e),b(e,n)*t),P=17.4,se=.74,F=2.9,I=(e,t,n,r)=>Math.min(Math.max(M(e)*t,b(e,r)),n/6.9),ce=(e,t)=>Math.max(M(e)*.6,b(e,t)*2.2),le=(e,t,n,r)=>{let i=Math.max(0,n/2-3.4*r);return Math.max(-i,Math.min(i,e*n/t))},ue=(e,t,n,r,i=0,a)=>({name:e,color:t,casing:n,width:r,profile:i,paved:a}),de=e=>{let t=Math.max(0,Math.min(1,(e-15.3)/.8));return t*t*(3-2*t)},fe=e=>({...e,name:`${e.name}Shops`,color:`#ffd9a0`,casing:`#d98f4c`,paved:`#9b8a80`,pavement:`#f0cda0`,width:e.width.map(([e,t],n)=>[n===0?e-.7:e,t*(e<15?1.35:e<16?1.22:1.1)])}),pe=e=>[e,fe(e)],me=[ue(`path`,`#f3e2bd`,`#b59a6c`,[[14,0],[14.6,1],[16,2.6],[18,7],[19,12]]),ue(`service`,`#fdf3df`,`#c7ab85`,[[14.8,0],[15.4,1.3],[16,2.6],[17,6.4],[18,13],[19,25]],4,`#a8a29b`),...pe(ue(`minor`,`#fff8ea`,`#cdb08a`,[[13.3,0],[14,2],[14.5,3.6],[15,5.4],[15.5,8],[16,11.5],[16.5,18],[17,26],[18,47],[19,86]],4,`#8d898a`)),...pe(ue(`tertiary`,`#fffaf0`,`#cbaa82`,[[11.9,0],[12.8,1.6],[13.4,2.6],[14,4],[15,7.2],[16,14],[16.5,21],[17,30],[18,54],[19,98]],5,`#858183`)),...pe(ue(`secondary`,`#fff3d2`,`#cfa56c`,[[10.6,0],[11.4,1.2],[12,2.2],[13,3.5],[14,5.4],[15,9],[16,16.5],[16.5,24],[17,34],[18,61],[19,112]],5,`#828082`)),...pe(ue(`primary`,`#ffe6ac`,`#d29a56`,[[9.5,0],[11,2],[12,3],[13,4.4],[14,6.6],[15,10.4],[16,18],[16.5,26],[17,36],[18,65],[19,120]],5,`#807e81`)),ue(`link`,`#ffd27f`,`#cf8a45`,[[11.8,0],[13,2],[14,3.4],[15,5.4],[16,10],[17,18],[18,32],[19,58]],4,`#8a8689`),ue(`motorway`,`#ffc45f`,`#cc7c34`,[[9,1],[11,3.4],[12,4.4],[13,6],[14,8],[15,11.5],[16,19],[17,33],[18,60],[19,110]],6,`#7d7b7f`),{name:`rail`,color:`#8f7a68`,casing:`#6d5a4c`,width:[[11,0],[12.5,1.4],[14,2.6],[16,5],[18,13],[19,24]],profile:2},{name:`ferry`,color:`#f4fbf6`,casing:`#3e93a6`,width:[[10,.9],[13,1.4],[16,2.6],[19,5]],profile:3},{name:`runway`,color:`#cfc6bd`,casing:`#a79c92`,width:[[10,1.5],[12,4],[14,11],[16,40],[18,150]],profile:0},{name:`crossing`,color:`#f1ece2`,casing:`#f1ece2`,width:[[10,1]],profile:7}],he=Object.fromEntries(me.map((e,t)=>[e.name,t])),ge=[`#2f6fd0`,`#f5822c`,`#6cbe45`,`#a7713c`,`#9a9ea3`,`#fbc531`,`#e8463c`,`#1f9d5b`,`#b04bb5`],_e=[[10.5,1.4],[12,2.2],[14,3.4],[16,5.4],[18,9],[19,14]],ve=me.length;for(let e of ge)me.push({name:`transit${e}`,color:e,casing:`#5b4636`,width:_e,profile:1});var ye=(e,t)=>y(me[e].width,t),be=[{name:`water`,color:`#56b8c8`,bevel:0,pattern:1},{name:`land`,color:`#f3dfbd`,bevel:4.5,pattern:0},{name:`residential`,color:`#f4dcb6`,bevel:0,pattern:0},{name:`industrial`,color:`#e3cdbb`,bevel:0,pattern:0},{name:`commercial`,color:`#f6d3ac`,bevel:0,pattern:0},{name:`park`,color:`#a6ce72`,bevel:3.4,pattern:2},{name:`grass`,color:`#bcdb82`,bevel:1.6,pattern:2},{name:`wood`,color:`#83b860`,bevel:1.6,pattern:2},{name:`cemetery`,color:`#a8c88b`,bevel:3,pattern:2},{name:`pitch`,color:`#8fd08a`,bevel:1.2,pattern:3},{name:`sand`,color:`#fbe3a0`,bevel:2,pattern:4},{name:`wetland`,color:`#9cc29a`,bevel:.8,pattern:2},{name:`plaza`,color:`#f2d8bb`,bevel:0,pattern:0},{name:`campus`,color:`#f5d7a6`,bevel:0,pattern:0},{name:`hospital`,color:`#f6cfc0`,bevel:0,pattern:0},{name:`railyard`,color:`#d8c6b4`,bevel:0,pattern:0},{name:`airport`,color:`#dccfbd`,bevel:2,pattern:0},{name:`pier`,color:`#e0bd8c`,bevel:1.5,pattern:5},{name:`rock`,color:`#cdbba8`,bevel:1.5,pattern:0},{name:`farm`,color:`#d9bf74`,bevel:.8,pattern:6},{name:`crop`,color:`#bfc476`,bevel:.8,pattern:7}],xe=Object.fromEntries(be.map((e,t)=>[e.name,t])),Se=e=>Math.min(16.6,e+3.2),Ce=.3;function we(e){let t=parseInt(e.slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}var Te=()=>({time:0,sun:.8,cloud:0,rain:0,snow:0,ground:0,fog:0,wet:0,wind:.4,focus:0,turn:0,dim:0}),L=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Ee=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},De=e=>e[0]*.3+e[1]*.59+e[2]*.11,R={key:[1.62,1.22,.78],sky:[.47,.5,.68],bounce:[.58,.42,.32],land:[1.02,.985,.9],vivid:1.1},Oe={key:[1.42,.92,.52],sky:[.5,.48,.62],bounce:[.52,.38,.34]},ke={key:[.1,.14,.3],sky:[.055,.08,.19],bounce:[.16,.08,.05],water:[.02,.055,.125],land:[.135,.15,.29],park:[.1,.21,.2],road:[.98,.66,.33],paving:[.62,.46,.36],casing:[.3,.17,.13],lamps:[[1,.36,.06],[1,.54,.17]],lit:.5,glow:1.5,street:[1.5,.72,.24],pools:.34,near:[1,.92,.8],far:[.66,.72,.92],edges:.5,vivid:1.12,signs:.55,lines:.3,shadow:.2},Ae={key:[.56,.57,.6],sky:[.66,.7,.77],bounce:[.42,.4,.4]};function je(e){return 1-Ee(-.14,.06,e.sun)}var Me=(e,t)=>e.dim*Math.min(1,t*(1-t)*5);function Ne(e){let t=je(e),n=Ee(.42,.08,e.sun)*(1-t),r=Math.min(1,e.cloud*.75+e.fog*.6)*(1-t),i=e=>L(L(L(R[e],Oe[e],n),Ae[e],r),ke[e],t),a=ke,o=Me(e,t),s=(e,t)=>t?[e[0]*t[0],e[1]*t[1],e[2]*t[2]]:e,c=e.look?.vivid??R.vivid,l=[...a.lamps[0],a.lit,...a.lamps[1],a.glow,...a.street,a.pools,...a.near,c+(a.vivid-c)*t,...a.far,a.edges,a.signs,a.lines,a.shadow,e.dim];return{key:s(i(`key`),e.look?.key),sky:s(s(i(`sky`),e.look?.sky),[1+.3*o,1-.04*o,1+.28*o]),bounce:s(i(`bounce`),e.look?.bounce),night:t,gold:n,lamps:l}}function Pe(e,t,n){let r=we(e),{night:i,gold:a}=Ne(t);if(n===`transit`)return L(r,[r[0]*.95,r[1]*.95,r[2]*1.02],i);n===`land`&&r[1]<=r[0]*1.06&&(r=[r[0]*R.land[0],r[1]*R.land[1],r[2]*R.land[2]].map(e=>Math.min(1,e))),n!==`water`&&t.ground>0&&(r=L(r,n===`road`||n===`paving`?[.82,.83,.86]:n===`casing`?[.62,.62,.66]:[.93,.95,.98],t.ground*(n===`paving`?.42:n===`road`?.55:.86))),n===`water`&&t.ground>0&&(r=L(r,[.45,.62,.72],t.ground*.5)),a>0&&(r=L(r,[r[0]*1.03,r[1]*.93,r[2]*.82],a*.8));let o=Math.min(1,t.cloud*.5+t.fog*.5);if(o>0){let e=De(r);r=L(r,[e*.93,e*.95,e*.98],o*.32)}if(i>0){let e=De(r),{land:a,park:o,road:s,paving:c}=ke,l=e=>[r[0]*e[0],r[1]*e[1],r[2]*e[2]],u=[r[0]*.8+e*.2,r[1]*.8+e*.2,r[2]*.6+e*.4],d=r[1]>r[0]*1.06?o:a,f=n===`water`?ke.water:n===`casing`?ke.casing:n===`road`?l(s):n===`paving`?l(c):[u[0]*d[0],u[1]*d[1],u[2]*d[2]];n===`paving`&&r[0]>r[2]*1.14&&(f[0]*=1.22,f[1]*=1.08,f[2]*=.9),r=L(r,f,i);let p=Me(t,i);r=L(r,[r[0]*1.12,r[1]*.87,r[2]*1.1],p)}return r}var Fe=2300,Ie=.4,Le=1.35;function Re(e,t,n){let r=t-e.x,i=n-e.y;return(e.r-Math.hypot(r,i)-13*Math.sin(r*.021+1.3*Math.sin(i*.013))-11*Math.sin(i*.027-r*.011))*e.k}function ze(e,t,n,r){let i=Re(e,t,n);if(e.leaving){let e=f((i+Le-.7*r)/.85,0,1);return 1-e*e}let a=f((i+.3-.75*r)/1.25,0,1)-1;return 1+2.3*a*a*a+1.3*a*a}function Be(e,t,n,r){let i=f(e.x,t,t+r),a=f(e.y,n-r,n),o=Math.hypot(i-e.x,a-e.y),s=Math.hypot(Math.max(e.x-t,t+r-e.x),Math.max(n-e.y,e.y-n+r)),c=e.leaving===e.k>0?s+26:o-26,l=(e.r-c)*e.k;return e.leaving?l<.36:l>-.4}var Ve=class{from;to;x;y;forward;t=0;pace=1;odd=!1;r=NaN;constructor(e,t,n,r,i){this.from=e,this.to=t,this.x=n,this.y=r,this.forward=i}get part(){return Math.min(1,this.t/Fe)}hurry(){this.pace=2.4}step(e,t){this.t+=t*this.pace,this.odd=!this.odd;let{part:n}=this,[r,i]=e.toWorld(this.x,this.y),a=e.width,o=e.height,s=Math.max(...[[0,0],[a,0],[0,o],[a,o]].map(([t,n])=>{let a=e.plane(t,n);return Math.hypot(a[0]-r,a[1]-i)})),c=s*Ie,l=this.forward?n-.06*Math.sin(n*Math.PI*2):1-(1-n)**1.3,u=(s+3.05*c)*l,d=this.forward?u-Le*c:s+Le*c-u,f=(this.forward?1:-1)/c,p=d-this.r||0;return this.r=d,this.from.wave={leaving:!0,x:r,y:i,r:d,k:f,part:n,hush:m(0,.14,n),turn:this.odd,ahead:p},this.to.wave={leaving:!1,x:r,y:i,r:d,k:f,part:n,hush:1-m(.84,1,n),turn:!this.odd,ahead:p},n>=1&&(this.to.wave=null),n<1}},He={nyc:{birth:{},hide:[],fill:{zooms:[11.5,12,12.5,13,13.5],ahead:2,room:95}},sf:{birth:{},hide:[],fill:{zooms:[],ahead:0,room:95}}},Ue=[653,654,655,656],We=[1582,1583,1584],z=Ue.length*256,Ge=We.length*256,Ke=Ue[0]/4096,qe=We[0]/4096,Je=1048576,Ye=class{pixels=new Uint8Array(z*Ge*4);constructor(e){let t=new Float32Array(e.length);for(let n=0;n<4;n++){for(let n=1;n<e.length-1;n++)t[n]=(e[n-1]+2*e[n]+e[n+1])/4;for(let n=z;n<e.length-z;n++)e[n]=(t[n-z]+2*t[n]+t[n+z])/4}for(let t=0;t<e.length;t++){let n=t%z,r=Math.floor(t/z),i=Math.min(1,n/40,r/40,(z-1-n)/40,(Ge-1-r)/40),a=Math.round(4*e[t]*i);this.pixels[t*4]=a>>8,this.pixels[t*4+1]=a&255,this.pixels[t*4+3]=255}}at(e,t){let n=(e-Ke)*Je-.5,r=(t-qe)*Je-.5;if(n<0||r<0||n>=z-1||r>=Ge-1)return 0;let i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=e=>this.pixels[4*e]*64+this.pixels[4*e+1]*.25,l=a*z+i;return(1-s)*((1-o)*c(l)+o*c(l+1))+s*((1-o)*c(l+z)+o*c(l+z+1))}},Xe=2048,Ze=4096,Qe=256,$e=128,et=160,tt=130,nt=class{device;raster;scale;tex;vb;ib;glyphs=new Map;shelf={x:0,y:0,h:0};shown=new Set;quads=0;ground=0;above=0;budget=0;starved=!1;thrifty=!1;fading=!1;fades=new Map;theme=`day`;boxes=[];verts=new Float32Array(Qe*16);groundVerts=new Float32Array(2048);groundBuf;dispose(){for(let e of[this.tex,this.vb,this.ib,this.groundBuf])e.destroy()}constructor(e,t,n){this.device=e,this.raster=t,this.scale=n,this.tex=e.createTexture(Xe,Ze,`rgba8`,`linear-clamp`),this.vb=e.createBuffer(`vertex`,this.verts.byteLength),this.groundBuf=e.createBuffer(`vertex`,this.groundVerts.byteLength);let r=new Uint16Array(Qe*6);for(let e=0;e<Qe;e++)r.set([0,1,2,2,1,3].map(t=>t+e*4),e*6);this.ib=e.createBuffer(`index`,r)}glyph(e){let t=this.glyphs.get(e);if(t?.theme===this.theme)return t;if((t||this.thrifty||e.kind===`street`||e.kind===`track`)&&this.budget--<=0)return this.starved=!0,t??null;let n=this.raster(e,this.scale,this.theme),r=this.shelf;return t&&t.w===n.width&&t.h===n.height?(this.device.writeTexture(this.tex,t.u,t.v,t.w,t.h,n.data),t.theme=this.theme,t):(r.x+n.width>Xe&&(r.x=0,r.y+=r.h+2,r.h=0),r.y+n.height>Ze?(this.clear(),null):(this.device.writeTexture(this.tex,r.x,r.y,n.width,n.height,n.data),t={u:r.x,v:r.y,w:n.width,h:n.height,theme:this.theme},r.x+=n.width+2,r.h=Math.max(r.h,n.height),this.glyphs.set(e,t),t))}clear(){this.glyphs.clear(),this.shelf={x:0,y:0,h:0}}has(e){return this.fades.has(e)}pick(e,t){return this.boxes.find(n=>e>=n.x0&&e<=n.x1&&t>=n.y0&&t<=n.y1)?.label??null}layoutGround(e){this.ground=this.above=0,this.budget=6,this.starved=!1,this.letter(e)}layoutAbove(e){let t=this.ground;this.letter(e,!0),this.above=this.ground-t}taken(e,t){let n=this.groundVerts;for(let r=0;r<=6;r++){let i=r/6,a=((e[0]+e[4])*(1-i)+(e[2]+e[6])*i)/2,o=((e[1]+e[5])*(1-i)+(e[3]+e[7])*i)/2;for(let e of this.boxes)if(a>e.x0-5&&a<e.x1+5&&o>e.y0-5&&o<e.y1+5)return!0;for(let e=t;e<this.ground;e++)for(let t=0;t<=6;t++){let r=t/6,i=e*16;if(Math.hypot(((n[i]+n[i+8])*(1-r)+(n[i+4]+n[i+12])*r)/2-a,((n[i+1]+n[i+9])*(1-r)+(n[i+5]+n[i+13])*r)/2-o)<17)return!0}}return!1}letter(e,t=!1){let n=this.ground;for(let r of e){if(this.ground>=$e)break;let e=this.glyph(r.label);if(!e)continue;let i=r.place(e.w/this.scale,e.h/this.scale);if(!i||t&&this.taken(i,n))continue;let a=e.u/Xe,o=e.v/Ze,s=(e.u+e.w)/Xe,c=(e.v+e.h)/Ze;this.groundVerts.set([i[0],i[1],a,o,i[2],i[3],s,o,i[4],i[5],a,c,i[6],i[7],s,c],this.ground++*16)}this.ground>n&&this.device.writeBuffer(this.groundBuf,n*64,this.groundVerts.subarray(n*16,this.ground*16))}drawGround(e){this.ground<=this.above||(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.groundBuf),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed((this.ground-this.above)*6))}setTheme(e){this.theme=e}layout(e,t,n,r=[],i=!1,a=16,o=[],s=[]){e.sort((e,t)=>rt(e)-rt(t)-(this.shown.has(e.label)?.3:0)+(this.shown.has(t.label)?.3:0));let c=[],l=new Set,u=new Map;for(let e of o)u.set(e.label,e);let d=[];this.boxes=[];let f=e=>t=>i||e?t:Math.round(t*this.scale)/this.scale;for(let i of e){if(u.set(i.label,i),d.length>=Qe)continue;let e=this.glyph(i.label);if(!e)continue;let a=e.w/this.scale,o=e.h/this.scale,p=i.label.kind===`train`,m=f(p),h=m(i.x-a/2),g=m(i.y-o/2);if(h>t||g>n||h+a<0||g+o<0)continue;let _=this.shown.has(i.label),v=(i.label.kind===`hood`?9:i.label.kind===`bullets`?2:i.label.kind===`ghost`?10:5)-(_?8:0),y=_?14:6;!p&&c.some(e=>h-v<e[2]&&h+a+v>e[0]&&g-v*.5<e[3]&&g+o+v*.5>e[1])||i.label.kind===`hood`&&r.some(e=>h+y<e[2]&&h+a-y>e[0]&&g+y<e[3]&&g+o-y>e[1])||(i.label.kind===`venue`||i.label.kind===`ghost`)&&i.rank>-2&&s.some(e=>h+y/2<e[2]&&h+a-y/2>e[0]&&g+y/2<e[3]&&g+o-y/2>e[1])||(p||c.push([h,g,h+a,g+o]),l.add(i.label),p||this.boxes.push({label:i.label,x0:h,y0:g,x1:h+a,y1:g+o}),d.push({label:i.label,g:e,x:h,y:g}))}let p=a/et,m=a/tt,h=[];this.fading=!1;for(let e of d){let t=this.fades.get(e.label);t?(t.a=Math.min(1,t.a+p),t.x=e.x,t.y=e.y):this.fades.set(e.label,{a:Math.min(1,p),x:e.x,y:e.y})}for(let[e,t]of this.fades){if(l.has(e)){t.a<1&&(this.fading=!0);continue}t.a-=m;let n=this.glyphs.get(e),r=u.get(e);if(t.a<=0||!n||e.kind===`train`&&!r)this.fades.delete(e);else{if(r){let i=f(e.kind===`train`);t.x=i(r.x-n.w/this.scale/2),t.y=i(r.y-n.h/this.scale/2)}this.fading=!0,h.push({label:e,g:n,x:t.x,y:t.y})}}let g=0;for(let e of[...h,...d]){if(g>=Qe)break;let{g:t,x:n,y:r}=e,i=t.w/this.scale,a=t.h/this.scale,o=this.fades.get(e.label).a,s=2*Math.round((1-o*o*(3-2*o))*255),c=t.u/Xe+s,l=t.v/Ze,u=(t.u+t.w)/Xe+s,d=(t.v+t.h)/Ze;this.verts.set([n,r,c,l,n+i,r,u,l,n,r+a,c,d,n+i,r+a,u,d],g*16),g++}this.shown=l,this.quads=g,g&&this.device.writeBuffer(this.vb,0,this.verts.subarray(0,g*16))}draw(e){this.above&&(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.groundBuf),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed(this.above*6,(this.ground-this.above)*6)),this.quads&&(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.vb),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed(this.quads*6))}},rt=e=>e.rank+{ghost:0,city:0,hood:-.5,park:.6,landmark:-.1,sign:.5,bullets:.7,venue:.9,pin:0,street:0,track:0,stop:.4,train:-9}[e.label.kind],it=class{samples=new Float32Array(16);low=1/0;high=-1/0;elapsed=0;cursor=0;advance(e,t){let n=Math.fround(e);for(this.low===1/0&&this.samples.fill(n),this.elapsed+=t;this.elapsed>=18;)this.samples[this.cursor]=n,this.cursor=(this.cursor+1)%this.samples.length,this.elapsed-=18;return this.low=Math.min(n,...this.samples),this.high=Math.max(n,...this.samples),this.low!==this.high}factor(e){if(e<this.low)return 1;if(e>=this.high)return 0;let t=0;for(let n of this.samples)n>e&&t++;return m(0,1,t/this.samples.length)}},at=e=>{let t=Math.sin(e*91.7+5.3)*43758.547;return t-Math.floor(t)},ot=1.7,st=14.3,ct=1.7,lt=(e,t)=>Math.max(e*2.5,t*2.1),ut=1.12,dt={street:0,kerb:0,water:1,rail:2};function ft(e,t,n,r){let i=e.vertexBytes,a=(t.byteLength-i)/2,o=new Uint8Array(t.byteLength+r.byteLength),s=new Uint8Array(t),c=new Uint8Array(r);o.set(s.subarray(0,i)),o.set(c.subarray(0,n.vertexBytes),i),o.set(s.subarray(i),i+n.vertexBytes),o.set(c.subarray(n.vertexBytes),t.byteLength+n.vertexBytes);let l=e=>({...e,vertexOffset:e.vertexOffset+i,indexOffset:e.indexOffset+a});for(let t of n.models)e.models.push({...t,hi:l(t.hi),lo:l(t.lo)});return e.vertexBytes=i+n.vertexBytes,o.buffer}var pt=class{mpw;runs;pool=[];look={anim:0,tint:[1,1,1],mark:0,front:1};spot=new Float64Array(2);constructor(e,t,n,r){this.mpw=r;let i=0;this.runs=e.lines.map(e=>{let a=new Float64Array(e.pts.length/2),o=[1,1,0,0];for(let t=0;t<a.length;t++){let n=e.pts[t*2],i=e.pts[t*2+1];t&&(a[t]=a[t-1]+Math.hypot(n-e.pts[t*2-2],i-e.pts[t*2-1])*r),o[0]=Math.min(o[0],n),o[1]=Math.min(o[1],i),o[2]=Math.max(o[2],n),o[3]=Math.max(o[3],i)}let s=Math.max(2,Math.round(a[a.length-1]*2/e.gap)),c={...e,id:n[e.model],along:a,box:o,count:s,first:i,r:t[n[e.model]].radius,after:(e.behind??[]).map(([e,t])=>[n[e],t])};return i+=s,c})}at(e,t){let n=e.along,r=1,i=n.length-1;for(;r<i;){let e=r+i>>1;n[e]<t?r=e+1:i=e}let a=Math.max(0,Math.min(1,(t-n[r-1])/(n[r]-n[r-1]||1)));this.spot[0]=e.pts[r*2-2]+(e.pts[r*2]-e.pts[r*2-2])*a,this.spot[1]=e.pts[r*2-1]+(e.pts[r*2+1]-e.pts[r*2-1])*a}room(e,t,n,r,i,a,o,s){let c=1;for(let l=0;l<s&&c>0;l++){let s=this.pool[l],u=(s.x-e)/i,d=(s.y-t)/i,f=a+s.r/i;if(s.on!==o||u*u+d*d>f*f)continue;let p=Math.abs(u*n+d*r),m=Math.abs(u*r-d*n),h=n*s.hx+r*s.hy,g=Math.abs(h)>.7,_=o===2?1.7:o?3.6:h<0?1.5:1.8;c=Math.min(c,Math.max(0,g?Math.max((p-f*.76)/1.4,(m-_)/.3):(Math.hypot(p,m)-f*.42)/1.5))}return c}step(e,t,n,r,i,a,o){let s=e.zoom,c=e.worldSize,l=b(s,this.mpw),u=N(s,0,this.mpw),d=Math.hypot(e.width,e.height)/c,f=0;for(let p of this.runs){let m=p.box,h=p.on??`street`,g=p.from??st;if(s<g||m[2]<e.x-d||m[0]>e.x+d||m[3]<e.y-d||m[1]>e.y+d)continue;let _=h===`rail`?lt(l,u):Math.max(l*(p.unit??ot),u*(h===`water`?1.15:1.45)),v=3*_/l,y=dt[h],b=ye(p.cls??he.primary,s),x=h===`street`?Math.max(.92*_,Math.min(b/2-_,Math.max(b*.1,1.4*_))):h===`kerb`?Math.max(.85*_,b/2-1.15*_):h===`rail`?ut*_:p.dock?2.2*_:5*_,S=p.along[p.along.length-1],C=S*2,w=2*Math.max(1,Math.round(S/p.stop)),T=C/w,E=T/p.speed,D=E+p.wait,O=Math.max(1,Math.round(T*l/(1.75*_))),ee=Math.min(1,.45*w/p.count);for(let u=0;u<p.count;u++){let d=Math.min(1,(s-g-ct*(u*.618034%1))/.2);if(d<=0)continue;let m=t/D+u*w/p.count+at(p.first)*w+(h===`rail`?u*.618034%1*ee:0),b=Math.floor(m),k=Math.min(1,(m-b)*D/E),A=k+Math.sin(k*2*Math.PI)/(2*Math.PI)*-.7,te=(b%w+A)*T%C,j=te>S,M=j?C-te:te,ne=Math.min(M,S-M);if(this.at(p,M),!r((this.spot[0]-e.x)*c,(e.y-this.spot[1])*c,3*p.r*_))continue;let re=p.dock?x*Math.min(1,ne/150):x,ie=this.look;this.lay(p,M,v,j,re,e);let ae=d*(p.dock?1:Math.min(1,ne*l/(p.r*3*_))),oe=this.x,N=this.y,P=this.hx,se=this.hy,F=_*ae*this.room(oe,N,P,se,_,p.r,y,f);if(F<=.02*_)continue;let I=this.pool[f]??(this.pool[f]={id:``,kind:`bygone`,label:``,route:``,x:0,y:0,top:0,reach:0,cars:[0,0],hx:0,hy:0,r:0,on:0});f++,I.id=`bygone:${p.first+u}`,I.label=p.label,I.note=p.note,I.x=I.cars[0]=oe,I.y=I.cars[1]=N,I.hx=P,I.hy=se,I.r=p.r*_,I.on=y,I.top=3*F,I.reach=p.r*.9*F;let ce=I.id===a;ce&&n(o,oe,N,0,p.r*.94*F/5,{anim:4,tint:[1,.95,.8],lift:.5}),ie.anim=y===1?2+at(p.first+u)*.9:y===2?0:7+A*O%1*.999,ie.tint=p.tint,ie.mark=ce?.2:0,ie.front=ce?255:1,n(p.id,oe,N,Math.atan2(p.dock&&j?-se:se,p.dock&&j?-P:P),F,ie),i.push(I);for(let[t,r]of p.after){let i=r*_/l,a=j?M+i:M-i;a<0||a>S||(this.lay(p,a,v,j,x,e),n(t,this.x,this.y,Math.atan2(this.hy,this.hx),F,ie))}}}}x=0;y=0;hx=1;hy=0;lay(e,t,n,r,i,a){let o=e.along[e.along.length-1],s=a.worldSize;this.at(e,Math.min(o,t+n));let c=(this.spot[0]-a.x)*s,l=(a.y-this.spot[1])*s;this.at(e,Math.max(0,t-n));let u=(this.spot[0]-a.x)*s,d=(a.y-this.spot[1])*s,f=(Math.hypot(c-u,l-d)||1)*(r?-1:1);this.hx=(c-u)/f,this.hy=(l-d)/f,this.x=(c+u)/2+this.hy*i,this.y=(l+d)/2-this.hx*i}},mt={subway:0,el:1,rail:2,street:3,road:3},ht=14.9,gt=class{tracks;stations;labels;words;constructor(e,t){this.tracks=e,this.stations=t,this.labels=t.map(e=>({text:e.name,x:e.x,y:e.y,kind:`stop`,min:ht,max:24,rank:5})),this.words=e.map(e=>({text:e.name,x:0,y:0,kind:`track`,min:0,max:24,rank:9}))}station(e){return this.stations[this.labels.indexOf(e)]??null}lines(e){return e.lines.map(e=>this.tracks[e])}mesh(e){let t=[],n=[],r=[],[i,a]=e;for(let e of this.tracks)for(let o of e.ways){let s=we(e.color).map(e=>Math.round(e*255)),c=o.length/2,l=0;for(let u=0;u<c;u++){let d=(e,t)=>{let n=o[t*2]-o[e*2],r=o[t*2+1]-o[e*2+1],i=Math.hypot(n,r)||1;return[-r/i,n/i]},f=d(Math.max(0,u-1),Math.max(1,u)),p=d(Math.min(c-2,u),Math.min(c-1,u+1)),m=f[0]+p[0],h=f[1]+p[1],g=Math.hypot(m,h)||1,_=Math.min(1.6,2/g);u&&(l+=Math.hypot(o[u*2]-o[u*2-2],o[u*2+1]-o[u*2-1]));for(let n of[1,-1])t.push(o[u*2]-i,o[u*2+1]-a,m/g*(e.aside??0),h/g*(e.aside??0),m/g*_*n,h/g*_*n,n,l,e.under?0:mt[e.kind],0),r.push(...s);if(u){let e=t.length/10-4;n.push(e,e+1,e+2,e+1,e+3,e+2)}}}for(let e of this.stations){let o=we(this.tracks[e.lines[0]].color).map(e=>Math.round(e*255)),s=t.length/10;for(let[n,s]of[[-1,-1],[1,-1],[-1,1],[1,1]])t.push(e.x-i,e.y-a,0,0,n,s,0,0,4,0),r.push(...o);n.push(s,s+1,s+2,s+1,s+3,s+2)}let o=t.length/10,s=new Float32Array(t),c=new Uint8Array(s.buffer);for(let e=0;e<o;e++)c.set([r[e*3],r[e*3+1],r[e*3+2],255],e*40+36);return{vertices:s,indices:new Uint32Array(n)}}named(e,t){let n=e<13.7;this.tracks.forEach((r,i)=>{if(r.kind===`street`?e<15.4:r.kind===`road`&&e>16.4)return;let a=n?r.far:r.near;for(let e=0;e<a.length;e+=4)t(this.words[i],a[e],a[e+1],a[e+2],a[e+3])})}near(e){let t=new Map,n=(t,n)=>Math.floor(t/e)*2**24+Math.floor(n/e);for(let r of this.tracks)if(mt[r.kind]<3)for(let i of r.ways)for(let r=2;r<i.length;r+=2){let a=Math.ceil(Math.hypot(i[r]-i[r-2],i[r+1]-i[r-1])/e)||1;for(let e=0;e<=a;e++){let o=i[r-2]+(i[r]-i[r-2])*e/a,s=i[r-1]+(i[r+1]-i[r-1])*e/a,c=n(o,s),l=t.get(c);l?l.push(o,s):t.set(c,[o,s])}}let r=e*e*1.25;return(i,a)=>{for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++){let c=t.get(n(i+o*e,a+s*e));if(c){for(let e=0;e<c.length;e+=2)if((c[e]-i)**2+(c[e+1]-a)**2<r)return!0}}return!1}}pick(e,t,n,r){let i=13*n,a=null;for(let n of this.stations){let r=Math.hypot(n.x-e,n.y-t);r<i&&(i=r,a=n)}if(a)return{station:a,lines:this.lines(a)};let o=null;i=10*n;for(let n of this.tracks)if(mt[n.kind]<3||r>13.6)for(let r of n.ways)for(let a=2;a<r.length;a+=2){let s=r[a-2],c=r[a-1],l=r[a]-s,u=r[a+1]-c,d=Math.max(0,Math.min(1,((e-s)*l+(t-c)*u)/(l*l+u*u||1))),f=Math.hypot(s+l*d-e,c+u*d-t);f<i&&(i=f,o=n)}return o&&{lines:[o]}}},_t=class{net;known=new Map;constructor(e){this.net=e}step(e,t){let n=this.net.progress(e,t);if(n===null)return this.known.delete(e.id),null;let r=this.known.get(e.id);if(r&&r.stops!==e.stops){let t=Math.max(0,Math.min(r.stops.length-1,Math.floor(r.at)+1)),n=e.stops.findIndex(e=>e.id===r.stops[t].id);n<0?r=void 0:(r.at+=n-t,r.stops=e.stops)}if(!r||t-r.now>5||n-r.at>3)return r={stops:e.stops,at:n,v:this.speed(e,n,t),now:t},this.known.set(e.id,r),n;let i=Math.max(0,t-r.now);return r.now=t,r.v+=(this.speed(e,r.at,t)-r.v)*(1-Math.exp(-i/1.5)),r.at=Math.min(e.stops.length-1,r.at+r.v*i),r.at}speed(e,t,n){let r=e.stops.length,i=Math.max(0,Math.min(r-1,Math.floor(t)+1)),a=1/this.net.ride(e,i),o=r=>(r-t)/Math.max(1,e.stops[r].arr-n);return Math.min(a*2.5,Math.max(o(i),i+1<r?o(i+1)*.5:0))}forget(e){for(let t of this.known.keys())e.has(t)||this.known.delete(t)}},vt=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},yt=class{eased=new Map;sides=new Map;scratch=[];between(e,t,n,r){for(let i of r){if(i===e||i===t)continue;let r=this.sideOf(e,i,n),a=this.sideOf(i,t,0);if(r!==void 0&&a!==void 0&&r===a*(e.tx[n]*i.tx[0]+e.ty[n]*i.ty[0]<0?-1:1))return r}}sideOf(e,t,n){if(e.id<t.id)return this.sides.get(`${e.id}|${t.id}`);let r=this.sides.get(`${t.id}|${e.id}`);return r===void 0?void 0:r*(e.tx[n]*t.tx[0]+e.ty[n]*t.ty[0]<0?1:-1)}step(e,t,n,r){let i=[],a=new Set;for(let t=0;t<e.length;t++)for(let r=t+1;r<e.length;r++){let a=e[t].id>e[r].id,o=e[a?r:t],s=e[a?t:r],c=n*(o.n+s.n+2);Math.abs(o.x[0]-s.x[0])<c&&Math.abs(o.y[0]-s.y[0])<c&&i.push([o,s])}for(let r=0;r<12;r++)for(let[o,s]of i){let i=`${o.id}|${s.id}`;for(let c=0;c<o.n;c++)for(let l=0;l<s.n;l++){let u=o.tx[c],d=o.ty[c],f=s.tx[l],p=s.ty[l],m=u*f+d*p,h=Math.abs(m),g=Math.abs(u*p-d*f),_=d,v=-u,y=p,b=-f,x=o.x[c]-s.x[l],S=o.y[c]-s.y[l];if(Math.abs(x)>n*2.4||Math.abs(S)>n*2.4)continue;if(h<.55){if(r)continue;let e=o.id>s.id?o:s,i=e===o?c:l;e.up[i]=Math.max(e.up[i],t*1.4*(1-vt(n*.75,n*1.9,Math.hypot(x,S))));continue}let C=x+_*o.off[c]-y*s.off[l],w=S+v*o.off[c]-b*s.off[l],T=Math.abs(C*u+w*d),E=n*(.5+.5*h)+t*.5*g,D=1-vt(E*.98,E+n*.95,T);if(D<=0)continue;a.add(i);let O=C*_+w*v,ee=t*(.5+.5*h)+n*.5*g*Math.min(1,D*1.2)*.35+t*.12,k=this.sides.get(i);if(k===void 0){let n=x*_+S*v;k=Math.abs(n)>t*(m<0?.6:.12)?Math.sign(n):m<0||o.id>s.id?1:-1,k=this.between(o,s,c,e)??k,this.sides.set(i,k)}let A=(ee-O*k)*D*.5;A<=0||(o.off[c]+=k*A,s.off[l]-=k*A*(_*y+v*b))}}for(let e of this.sides.keys())a.has(e)||this.sides.delete(e);let o=new Set,s=1-Math.exp(-r/260);for(let n of e){o.add(n.id);let e=this.scratch;for(let t=0;t<n.n;t++)e[t]=(n.off[Math.max(0,t-1)]+n.off[t]*2+n.off[Math.min(n.n-1,t+1)])/4;let r=this.eased.get(n.id),i=!r||r.length!==n.n*2;i&&this.eased.set(n.id,r=new Float64Array(n.n*2));for(let a=0;a<n.n;a++){let o=Math.max(-3,Math.min(3,e[a]/t)),c=n.up[a]/t;i?(r[a]=o,r[n.n+a]=c):(r[a]+=(o-r[a])*s,r[n.n+a]+=(c-r[n.n+a])*s),n.off[a]=r[a]*t,n.up[a]=r[n.n+a]*t}}for(let e of this.eased.keys())o.has(e)||this.eased.delete(e)}},bt=class{known=new Map;sunk(e){return!this.known.get(e)?.on}step(e,t,n,r,i,a){let o=e=>e.id===i?0:this.known.get(e.id)?.on?1:2,s=[...e].sort((e,t)=>o(e)-o(t)||(e.id<t.id?-1:1)),c=[],l=new Map;for(let e of s){let o=this.known.get(e.id),s=o&&!o.on?1.45:1.15,u=null,d=!0;for(let r of c){let i=this.meet(e,r.t,t*s,n*s);if(i){if(!a||i===`cross`||u||r.pals){d=!1;break}u=r}}let f=d||e.id===i;f&&(c.push({t:e,pals:+!!u}),u&&u.pals++);let p=o?Math.max(0,Math.min(1,o.size+(f?1:-1)*r/260)):+!!f;this.known.set(e.id,{on:f,size:p}),l.set(e.id,p*p*(3-2*p))}for(let e of this.known.keys())l.has(e)||this.known.delete(e);return l}meet(e,t,n,r){let i=r*(e.n+t.n);if(Math.abs(e.x[0]-t.x[0])>i||Math.abs(e.y[0]-t.y[0])>i)return null;let a=null;for(let i=0;i<e.n;i++)for(let o=0;o<t.n;o++){let s=e.x[i]-t.x[o],c=e.y[i]-t.y[o],l=Math.abs(e.tx[i]*t.tx[o]+e.ty[i]*t.ty[o]),u=Math.sqrt(Math.max(0,1-l*l)),d=Math.abs(s*e.tx[i]+c*e.ty[i]),f=Math.abs(s*e.ty[i]-c*e.tx[i]);if(!(d>r*(.5+.5*l)+n*.5*u||f>n*(.5+.5*l)+r*.5*u)){if(l<.8)return`cross`;a=`pass`}}return a}};function xt(e,t){let n=e.course,r=e.t1-e.t0,i=t-e.t0;if(i>=r)return{x:e.x+n.vx1*(i-r),y:e.y+n.vy1*(i-r),vx:n.vx1,vy:n.vy1,up:e.up};let a=Math.max(0,i/r),o=a*a,s=o*a,c=2*s-3*o+1,l=s-2*o+a,u=s-o,d=(6*o-6*a)/r,f=3*o-4*a+1,p=3*o-2*a;return{x:c*e.fx+l*r*n.vx0+(1-c)*e.x+u*r*n.vx1,y:c*e.fy+l*r*n.vy0+(1-c)*e.y+u*r*n.vy1,vx:d*(e.fx-e.x)+f*n.vx0+p*n.vx1,vy:d*(e.fy-e.y)+f*n.vy0+p*n.vy1,up:n.up0+(e.up-n.up0)*a}}var St=[[.84,.28,.24],[.18,.44,.62],[.96,.92,.82],[.25,.62,.58]],Ct=e=>e-Math.floor(e),wt=(e,t)=>1.2*Math.max(1.5,b(e,t)*4.5),B=e=>Ct(Math.sin(e*127.1+3.7)*43758.547),Tt=class{m;net;mpw;ids;flocks=[0,1,2].map(e=>({x:0,y:0,a:0,n:5+e*2,seed:e*31+1,on:!1}));spots=[];pacer;passing=new yt;crowd=new bt;known=[];few=new Map;chosen=new Set;runs=new WeakMap;strips=[];live={trips:[],vehicles:new Map,planes:0,now:()=>Date.now()/1e3};drawn=[];berths=[];show={cars:!0,vehicles:!0,wildlife:!0,clouds:!0};selected=null;bygone=null;constructor(e,r,i,a,o=null){this.m=e,this.net=r,this.mpw=i,this.pacer=new _t(r),this.ids=Object.fromEntries(e.models.map((e,t)=>[e.name,t])),o&&(this.bygone=new pt(o,e.models,this.ids,i));let s=new Map;for(let t of e.runways){let e=s.get(t.airport);(!e||Math.hypot(t.x1-t.x0,t.y1-t.y0)>Math.hypot(e.x1-e.x0,e.y1-e.y0))&&s.set(t.airport,t)}this.strips=a?[...s.values(),{x0:t(a[0][0]),y0:n(a[0][1]),x1:t(a[1][0]),y1:n(a[1][1])}]:[]}step(e,t,n,r,i,a,o=()=>!0){let s=t.time,c=e.zoom,l=e.worldSize,u=this.mpw,d=je(t);this.drawn=[],this.berths=[];let f=(t,n)=>e.toWorld(t,n),p=(e,t)=>Math.atan2(-t,e),m=(e,t,n,i)=>e===this.selected?(r(this.ids.halo,t,n,0,i/5,{anim:4,tint:[1,.95,.8],lift:.5}),{mark:.2,front:255}):{mark:0},h=this.live.now();if(this.live.trips!==this.known&&(this.known=this.live.trips,this.pacer.forget(new Set(this.known.map(e=>e.id)))),c>10.6&&this.show.vehicles){let t=Math.max(0,Math.min(1,(c-12)/.4)),a=oe(c),s=c<13.6?2:c<15.6?3:4,u=y(_e,c)*1.02,d=Ot*a/l,p=[],g=[];for(let e of this.live.trips){let n=this.pacer.step(e,h);if(n===null||!this.net.locate(e,n,s,d,this.spots))continue;let[r,o]=f(this.spots[0].x,this.spots[0].y);if(!i(r,o,Ot*a*s))continue;g.push({id:e.id,x:r,y:o});let c=Math.max(t,this.few.get(e.id)??0);if(c<=0&&t<1)continue;let l=At(this.net.routes.get(this.net.canon(e.route))?.color??`#9a9ea3`),m={x:[],y:[],width:Math.max(u*1.35,1.45*a),tint:l,hidden:0},_={trip:e,berth:m,id:e.id,n:s,x:new Float64Array(s),y:new Float64Array(s),tx:new Float64Array(s),ty:new Float64Array(s),off:new Float64Array(s),up:new Float64Array(s)};this.spots.forEach((e,t)=>{let[n,r]=f(e.x,e.y);_.x[t]=n+e.ox*u,_.y[t]=r-e.oy*u,_.tx[t]=e.hx,_.ty[t]=-e.hy});let v=s*3;this.net.locate(e,n,v,d*s/v,this.spots);for(let e of this.spots){let[t,n]=f(e.x,e.y);m.x.push(t+e.ox*u),m.y.push(n-e.oy*u)}this.berths.push(m),p.push({..._,k:c})}t<1?this.pickFew(g,e,n,o):(this.few.clear(),this.chosen.clear());let _=this.crowd.step(p,2.5*a,Ot*a,n,this.selected,c>15.4),v=p.filter(e=>_.get(e.id)>0);this.passing.step(v,2.5*a,Ot*a,n);for(let e of p){let t=a*e.k*_.get(e.id);e.berth.hidden=1-e.k*_.get(e.id);let n=this.net.routes.get(this.net.canon(e.trip.route)),i=e.berth.tint,o=this.crowd.sunk(e.id),l=[];for(let t=0;t<s;t++)l.push(e.x[t]+e.ty[t]*e.off[t],e.y[t]-e.tx[t]*e.off[t]);let u=m(e.id,l[0],l[1],Ot*a*e.k*.8);for(let n=0;n<s;n++){let o=n===s-1,d=Math.atan2(e.off[Math.max(0,n-1)]-e.off[Math.min(s-1,n+1)],Ot*a*(n===0||o?1:2));r(this.ids[c<13.4?`train-far`:n===0||o?`train-cab`:`train-car`],l[n*2],l[n*2+1],Math.atan2(e.ty[n],e.tx[n])-d+(o?Math.PI:0),t,{tint:i,lift:.8+e.up[n],front:253,...u})}this.drawn.push({id:e.id,kind:`train`,label:`${n?.name??e.trip.route} train`,route:n?.id??``,x:l[0],y:l[1],top:3.6*t+e.up[0],reach:Ot*a*e.k*(o?.4:.6),cars:l,sunk:o})}}if(c>16.9&&this.show.vehicles&&this.show.cars&&this.traffic(c,s,a,f,r,i),this.bygone&&this.show.vehicles&&this.bygone.step(e,s,r,i,this.drawn,this.selected,this.ids.halo),this.show.vehicles)for(let e of this.live.vehicles.values()){if(e.kind===`plane`)continue;let t=e.kind===`bus`;if(c<(t?14.2:10.8))continue;let n=Math.max(0,Math.min(1.15,(h-e.t0)/(e.t1-e.t0))),[a,o]=f(e.fx+(e.x-e.fx)*n,e.fy+(e.y-e.fy)*n);if(!i(a,o,60))continue;let s=t?N(c,1.7,u)*.8*Math.min(1,(c-14.2)/.4):N(c,2.2,u)*1.15;r(this.ids[t?`bus`:`ferry-nyc`],a,o,p(e.hx,e.hy),s,{anim:t?0:2+B(e.id.length)*.9,...m(e.id,a,o,5*s)}),this.drawn.push({id:e.id,kind:e.kind,label:e.label,route:e.route,x:a,y:o,top:3*s,reach:4*s,cars:[a,o]})}let g=h/60%30;if(this.show.vehicles)for(let[e,t]of[[`fWhitehall`,`fStGeorge`],[`fStGeorge`,`fWhitehall`]]){let n=Math.min(1,g/25),a=n*n*(3-2*n)*.3+n*.7,o=this.net.along(e,t,a);if(!o)continue;let s=3e-6,[l,d]=f(o.x-o.hy*s*Math.sin(n*Math.PI),o.y+o.hx*s*Math.sin(n*Math.PI));if(!i(l,d,80))continue;let h=N(c,4.5,u)*1.15;r(this.ids[`ferry-si`],l,d,p(o.hx,o.hy),h,{anim:2.3,...m(`si:${t}`,l,d,9*h)}),this.drawn.push({id:`si:${t}`,kind:`ferry`,label:`Staten Island Ferry`,route:`si-ferry`,x:l,y:d,top:5*h,reach:7*h,cars:[l,d]})}if(this.show.wildlife&&d<.9&&t.rain<.6&&this.m.moorings.forEach(([e,t,n,a],o)=>{if(c<a)return;let[u,d]=f(e,t);if(!i(u,d,n*1.2*l))return;let m=.035+B(o)*.03,h=B(o+7)*6.283,g=e=>Math.sin(e*m+h)+.4*Math.sin(e*m*2.3+h*2),_=e=>Math.cos(e*m*.83+h*1.7)+.35*Math.sin(e*m*1.9+h),v=e+g(s)*n*.7,y=t+_(s)*n*.7,[b,x]=f(v,y);if(!i(b,x,40))return;let S=g(s+.5)-g(s),C=_(s+.5)-_(s),w=Math.min(1,(c-a)/.3)*(1.5+B(o+3)*.5)*Math.min(1.9,Math.max(1,2**((c-a)*.5)));r(this.ids.sailboat,b,x,p(S,C),w,{anim:2+B(o+11)*.99,tint:St[o%4]})}),this.show.wildlife&&c>12.2&&d<.5&&t.rain<.5&&t.snow<.5)for(let t of this.flocks){let i=Math.hypot(e.width,e.height)*.62,[a,o]=f(t.x,t.y);if(!t.on||Math.hypot(a,o)>i*1.25){let n=B(s*.37+t.seed)*6.283,r=(B(s*.11+t.seed*3)-.5)*i;if(t.a=n,a=-Math.cos(n)*i-Math.sin(n)*r,o=-Math.sin(n)*i+Math.cos(n)*r,!t.on){let e=B(t.seed)*i*1.6;a+=Math.cos(n)*e,o+=Math.sin(n)*e,t.on=!0}t.x=e.x+a/l,t.y=e.y-o/l}t.a+=Math.sin(s*.23+t.seed)*.0035*n*.06;let c=30*n/1e3;t.x+=Math.cos(t.a)*c/l,t.y-=Math.sin(t.a)*c/l;for(let e=0;e<t.n;e++){let n=e+1>>1,i=e&1?1:-1,c=-n*17+Math.sin(s*.8+e*2+t.seed)*6,l=i*n*13+Math.cos(s*.6+e*1.3)*5,u=Math.cos(t.a),d=Math.sin(t.a);r(this.ids.bird,a+c*u-l*d,o+c*d+l*u,t.a+Math.sin(s+e)*.12,2.5+B(e+t.seed)*.7,{lift:64+Math.sin(s*.7+e)*5,anim:3+B(e*3+t.seed)*.99,airborne:!0})}}let _=h-this.live.planes<90;if(_&&this.show.vehicles&&c>10.6)for(let e of this.live.vehicles.values()){if(e.kind!==`plane`)continue;let t=xt(e,h),[n,a]=f(t.x,t.y),o=1+150*(1-Math.exp(-t.up/7e3)),s=Math.hypot(t.vx,t.vy)*u<12;if(!i(n,a,180))continue;let l=wt(c,u);r(this.ids.plane,n,a,s?p(e.hx,e.hy):p(t.vx,t.vy),l,{lift:o,airborne:t.up>0,mark:e.id===this.selected?.2:0}),this.drawn.push({id:e.id,kind:`plane`,label:e.label,route:``,x:n,y:a,up:o,top:0,reach:3.5*l,cars:[n,a]})}!_&&this.show.wildlife&&c>10.6&&this.strips.forEach((e,t)=>{let n=Math.hypot(e.x1-e.x0,e.y1-e.y0),a=(e.x1-e.x0)/n,o=(e.y1-e.y0)/n;for(let l of[0,.5]){let d=Ct(s/46+t*.31+l),m=l===0,h=m?d:1-d,g=h<.2?(h/.2)**2*n*.75:n*.75+(h-.2)*n*5.5,_=m?1:-1,v=m?e.x0:e.x1,y=m?e.y0:e.y1,b=Math.max(0,h-.2),[x,S]=f(v+a*_*g,y+o*_*g);if(!i(x,S,150))continue;let C=Math.min(1,(1-h)*6,.25+h*20);r(this.ids.plane,x,S,p(a,o),wt(c,u)*C,{lift:1+Math.min(150,b*260),airborne:b>.02})}});let v=Math.min(1,t.cloud*1.1),b=Math.max(0,Math.min(1,(14.3-c)/.9));if(this.show.clouds&&v>.15&&b>0){let n=22e-5,a=s*26e-7*(.5+t.wind),o=e.width*.85/l,u=e.height*1.1/l;for(let t=Math.floor((e.y-u)/n);t<=(e.y+u)/n;t++)for(let s=Math.floor((e.x-o-a)/n);s<=(e.x+o-a)/n;s++){let e=s*71+t*913,o=Math.min(1,(c-10.2-B(e+2)*2.1)/.4)*b*Math.min(1,(v*.85-B(e))*8);if(o<=0)continue;let[l,u]=f((s+.15+B(e+1)*.7)*n+a,(t+.15+B(e+3)*.7)*n),d=.75+B(e+4)*.6;i(l,u,220)&&r(this.ids[B(e+5)<.5?`cloud-a`:`cloud-b`],l,u,B(e+6)*.9-.45,5.4*d*2**((c-12.4)*.4)*Math.min(1,o),{lift:130+d*30,airborne:!0,shadow:!1})}}}pickFew(e,t,n,r){let i=Math.min(t.width,t.height)*.42,a=Math.min(t.width,t.height)*.3,o=new Map(e.map(e=>[e.id,e]));for(let e of this.chosen){let t=o.get(e);t&&r(t.x,t.y,60)||this.chosen.delete(e)}if(this.chosen.size<2){let t=e.filter(e=>!this.chosen.has(e.id)&&Math.hypot(e.x,e.y)<i&&r(e.x,e.y,90)).sort((e,t)=>e.id<t.id?-1:1);for(let e of t){if(this.chosen.size>=2)break;[...this.chosen].every(t=>{let n=o.get(t);return Math.hypot(n.x-e.x,n.y-e.y)>a})&&this.chosen.add(e.id)}}for(let e of new Set([...this.few.keys(),...this.chosen])){let t=Math.max(0,Math.min(1,(this.few.get(e)??0)+(this.chosen.has(e)?1:-1)*n/400));t<=0&&!this.chosen.has(e)?this.few.delete(e):this.few.set(e,t)}}traffic(e,t,n,r,i,a){let o=b(e,this.mpw),s=Math.max(o*1.12,2.7);for(let o of n)o.head.drives.forEach(([n,c,l],u)=>{let d=1/2**o.z,f=o.x*13+o.y*57+u*7,p=this.runs.get(l);if(!p){p=new Float64Array(l.length/2);for(let e=1;e<p.length;e++)p[e]=p[e-1]+Math.hypot(l[e*2]-l[e*2-2],l[e*2+1]-l[e*2-1])*d*this.mpw;this.runs.set(l,p)}let m=p[p.length-1],h=Math.max(1,Math.floor(m/Et)),g=6+B(f)*4,_=ye(n,e),v=e=>{let t=Math.max(0,Math.min(m,e)),n=1;for(;n<p.length-1&&p[n]<t;)n++;let i=(t-p[n-1])/(p[n]-p[n-1]||1);return r((o.x+l[n*2-2]+(l[n*2]-l[n*2-2])*i)*d,(o.y+l[n*2-1]+(l[n*2+1]-l[n*2-1])*i)*d)};for(let n=0;n<h;n++){let r=B(f+n*3.7+1),o=Math.min(1,(e-16.9-1.5*r**.6)/.15);if(o<=0)continue;let l=Ct(t*g/m+(n+r*.4)/h)*m,[u,d]=v(l+1.4),[p,y]=v(l-1.4),b=(u+p)/2,x=(d+y)/2;if(!a(b,x,20))continue;let S=Math.hypot(u-p,d-y)||1,C=(u-p)/S,w=(d-y)/S,T=_*(c?B(f+2)<.5?-.1:.1:.14),E=Dt[Math.floor(B(f+n*5.1+3)*Dt.length)];i(this.ids.car,b+w*T,x-C*T,Math.atan2(w,C),s*o*Math.min(1,l/9,(m-l)/9),{tint:E})}})}},Et=85,Dt=[[.93,.92,.89],[.2,.21,.24],[.55,.58,.62],[.72,.2,.18],[.2,.36,.58],[.98,.76,.16],[.98,.76,.16],[.35,.5,.42],[.85,.83,.78]],Ot=5.9,kt=new Map;function At(e){let t=kt.get(e);if(!t){let n=parseInt(e.slice(1),16);kt.set(e,t=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255])}return t}function jt(e,t,n){let r=e.kind===`landmark`?te(t,e.unitMeters,e.scale,n):(e.base===void 0?M:re)(t)*e.scale;return Math.min(e.radius,9)*r}var Mt=(e,t)=>!!e.away&&t>=e.away[0]&&t<=e.away[1];function Nt(e,t,n,r){let i=e.map(e=>e.birth),a=new Set,o=e=>[e.id,`${e.kind}:${e.id}`],s=new Set(n.hide);if(e.forEach((e,t)=>{if(o(e).some(e=>s.has(e))){e.birth=99,a.add(t);return}let r=o(e).map(e=>n.birth[e]).find(e=>e!==void 0);r!==void 0&&(e.birth=r,a.add(t))}),n.fill.ahead>0)for(let t of n.fill.zooms){let i=512*2**t,o=e.filter(e=>e.birth<=t&&!Mt(e,t)&&!e.span),s=o.map(e=>jt(e,t,r)),c=e.map((e,t)=>t).filter(r=>{let i=e[r];return!a.has(r)&&i.birth>t&&i.birth<=t+n.fill.ahead&&!i.span&&!i.away});c.sort((t,n)=>e[t].rank-e[n].rank||e[t].birth-e[n].birth);for(let a of c){let c=e[a],l=jt(c,t,r),u=!0;for(let e=0;e<o.length&&u;e++){let t=o[e];Math.hypot(t.x-c.x,t.y-c.y)*i<Math.max(n.fill.room,l+s[e]+12)&&(u=!1)}u&&(c.birth=t,o.push(c),s.push(l))}}let c=0;e.forEach((e,t)=>{e.birth!==i[t]&&(c++,e.birth<i[t]?e.full=Math.max(e.full??i[t],e.birth):e.full!==void 0&&e.full<e.birth&&(e.full=void 0))});for(let n of t)if(n.node!==void 0){let t=e[n.node].birth-i[n.node];t&&n.min<90&&(n.min=Math.min(90,Math.max(e[n.node].birth,n.min+t)))}return c}var Pt=class{data;labels=[];marked=!1;selected=!1;matched=!1;hovered=!1;show=0;pop=0;lift=0;sx=0;sy=0;top=0;half=0;seen=!1;hidden=!1;temporary=!1;local=!1;constructor(e){this.data=e}},Ft=(e,t,n)=>{let r=e+(t-e)*n;return Math.abs(r-t)<.004?t:r},It=class{manifest;rise;nodes;byId=new Map;labels;searching=!1;dropped;ghosts=!0;constructor(e,t,n,r=0){this.manifest=e,this.rise=t,n&&Nt(e.nodes,e.labels,n,r),this.dropped=this.modelIndex(`pin-drop`),this.nodes=e.nodes.map(e=>new Pt(e));for(let e of this.nodes)this.byId.set(e.data.id,e);this.labels=[];for(let t of e.labels)t.node===void 0?this.labels.push(t):this.nodes[t.node].labels.push(t)}modelIndex(e){return this.manifest.models.findIndex(t=>t.name===e)}add(e,t,n,r,i,a={}){let o=this.byId.get(e);if(o)return o;let s=this.modelIndex(n),c=this.manifest.models[s],l=new Pt({id:e,kind:`venue`,name:t,model:s,x:r,y:i,rot:0,birth:99,rank:2,height:c.height,radius:c.radius,scale:1,unitMeters:0,span:0,...a});return l.temporary=!0,l.labels=[{text:t,x:r,y:i,kind:n===`pin-drop`?`pin`:`venue`,min:0,max:24,rank:0}],this.nodes.push(l),this.byId.set(e,l),l}adopted=new Map;listed=new Map;toldBy=new Map;shops(e,t){let n=new Set(t>16.1?e.filter(e=>e.head?.pois.length).map(e=>e.key):[]);for(let[e,t]of this.adopted)if(!n.has(e)){for(let e of t)e.local=!1,e.temporary=!0,this.forced(e)||this.remove(e);for(let t of this.toldBy.get(e)??[])this.listed.delete(t);this.adopted.delete(e),this.toldBy.delete(e)}for(let t of e){if(!n.has(t.key)||this.adopted.has(t.key))continue;let e=1/2**t.z,r=[],i=t.head.hosts.map(([e,t,n,r,i,a,o])=>({id:e,w:t,h:n,seed:r,fit:i,early:!!a,born:o})),a=[];for(let[n,o,s,c,l,u,d,f,p,m,h,g,_]of t.head.pois){let v=(t.x+c)*e,y=(t.y+l)*e,b=i[m];if(b){let e=[n,o,s,v,y,u,f,p,h],t=this.listed.get(b.id);t?t.push(e):(this.listed.set(b.id,[e]),a.push(b.id))}if(d>=99)continue;let x=this.add(n,o,`pin-${s}`,v,y),S={x:v,y,kind:`venue`,max:24,rank:4};x.temporary=!1,x.local=!0,Object.assign(x.data,{venue:s,x:v,y,rot:u,birth:d,rank:4,scale:b||g>=0?se:.9,host:b,along:h,base:g<0?void 0:g,website:f,address:p}),x.labels=[{...S,text:o,min:d+.35,max:_?P:24}],_&&x.labels.push({...S,text:`${o} +${_}`,min:Math.max(d+.35,P+.001)}),r.push(x)}this.adopted.set(t.key,r),this.toldBy.set(t.key,a)}}occupants(e){let t=e.host?.id??e.id,n=new Map;for(let e of[...this.listed.get(t)??[],...this.manifest.tenants[t]??[]])n.set(e[0],e);if(e.host)for(let{data:e}of this.nodes)e.host?.id===t&&e.venue&&n.set(e.id,[e.id,e.name,e.venue,e.x,e.y,e.rot,e.website??``,e.address??``,e.along??0]);return n.delete(e.id),[...n.values()].sort((e,t)=>e[1].localeCompare(t[1]))}occupant(e,t){let[n,r,i,a,o,s,c,l,u]=e;return this.add(n,r,`pin-${i}`,a,o,{venue:i,rot:s,website:c,address:l,...t.host?{scale:se,host:t.host,along:u}:{scale:.9}})}remove(e){let t=this.nodes.indexOf(e);t>=0&&this.nodes.splice(t,1),this.byId.delete(e.data.id)}unit(e,t,n){let r=e.data,i=r.base!==void 0&&this.manifest.bases[r.base].lot,a=r.kind===`landmark`||r.kind===`ghost`?te(t,r.unitMeters,r.scale,n):r.base===void 0||i||this.hosted(r,t)?M(t)*r.scale:Math.max(re(t)*r.scale,b(t,n)*1.45);return this.ease(r,t)*a*(1+e.pop*.42)}hosted(e,t){return e.host?e.base===void 0?1:Math.max(0,Math.min(1,(t-e.host.born)/.15)):0}ease(e,t){return e.full===void 0||t>=e.full?1:.66+.34*Math.max(0,(t-e.birth)/(e.full-e.birth))**2}due(e,t){if(this.rise)return+(t>e.birth&&(!e.away||t<e.away[0]||t>e.away[1]));let n=e=>Math.max(0,Math.min(1,(t-e)/Ce));return e.away?Math.max(n(e.birth)*(1-n(e.away[0]-Ce)),n(e.away[1])):n(e.birth)}forced(e){return e.marked||e.selected||e.matched}step(e,t){let n=!1,r=1-Math.exp(-e/70),i=this.nodes.filter(e=>e.data.host&&this.forced(e)).map(e=>e.data);for(let a=this.nodes.length-1;a>=0;a--){let o=this.nodes[a],s=o.data,c=this.forced(o)?1:this.due(s,t);c&&s.host&&!this.forced(o)&&i.some(e=>e.host.id===s.host.id&&Math.abs(e.along-s.along)<8)&&(c=0),this.searching&&s.kind===`venue`&&!this.forced(o)&&(c=0),s.kind===`ghost`&&(!this.ghosts||(this.searching||o.hidden)&&!this.forced(o))&&(c=0);let l=s.model===this.dropped,u=l?0:o.selected?1:o.matched?.5:o.hovered?.35:0,d=l?0:(o.selected?10:0)+(o.marked?11:0)+(o.matched?4:0);this.rise?(o.show+=Math.sign(c-o.show)*Math.min(Math.abs(c-o.show),e/280),n||=o.show!==c):Math.abs(c-o.show)>.02&&o.show!==c?(o.show=Ft(o.show,c,r),n||=o.show!==c):o.show=c,o.pop=Ft(o.pop,u,r),o.lift=Ft(o.lift,d,r),(o.pop!==u||o.lift!==d)&&(n=!0),o.temporary&&c===0&&o.show===0&&this.remove(o)}return n}pick(e,t){let n=null,r=1e9;for(let i of this.nodes){if(!i.seen||i.show<.3||e<i.sx-i.half-5||e>i.sx+i.half+5||t<i.top-5||t>i.sy+i.half*.6+5)continue;let a=Math.hypot(e-i.sx,t-(i.sy+i.top)/2)/(i.half+10)+(i.data.span?1.5:0)+(i.data.kind===`ghost`?2:0);a<r&&(r=a,n=i)}return n}},Lt={above:.96,cast:.98},Rt=[5,7,18];function zt(e,t,n){let r=new Int8Array(t),i=new Uint16Array(t,e.vertexBytes),a=new Int16Array(t),o=[],s=[],c=[],l=(e,t)=>{let r=e.reduce((e,[t])=>e+t,0)*t,a=o.length;for(let[t,n]of e.sort((e,t)=>t[0]-e[0])){if(r<=0)break;r-=t,o.push(i[n],i[n+1],i[n+2])}return{indexOffset:n+a,indexCount:o.length-a}};for(let{lo:t}of e.models){let e=(e,n)=>{let o=t.vertexOffset+i[e]*24;return r[o+n]/127*Rt[n]+a[o/2+2+n]/256},n=[],o=[];for(let r=t.indexOffset;r<t.indexOffset+t.indexCount;r+=3){let[t,i,a,s,c,l]=[1,2].flatMap(t=>[0,1,2].map(n=>e(r+t,n)-e(r,n))),u=t*c-i*s,d=Math.hypot(i*l-a*c,a*s-t*l,u);u>1e-4&&n.push([u,r]),d>1e-4&&o.push([d,r])}s.push(l(n,Lt.above)),c.push(l(o,Lt.cast))}return{above:s,cast:c,indices:Uint16Array.from(o)}}var Bt=4.5,Vt={subway:3,ferry:14},Ht=e=>e.replace(/[NS]$/,``),Ut=(e,t)=>e<t?`${e}|${t}`:`${t}|${e}`,Wt=class{m;stations;routes=new Map;stationOf=new Map;seg=new Map;len=new Map;edges;before;constructor(e){this.m=e;let t=e.transit;this.stations=t.stations,this.before=t.before;for(let e of t.routes)this.routes.set(e.id,e);t.stations.forEach((e,t)=>e.stops.forEach(e=>this.stationOf.set(e,t))),this.edges=t.stations.map(()=>[]);for(let e of t.segments){this.seg.set(Ut(e.a,e.b),e);let t=this.stationOf.get(e.a),n=this.stationOf.get(e.b);if(t!==void 0&&n!==void 0)for(let r of e.routes)this.edges[t].push({to:n,route:r,t:e.t,seg:e}),this.edges[n].push({to:t,route:r,t:e.t,seg:e})}}lengths(e){let t=this.len.get(e);if(t)return t;let n=e.pts.length/4;t=new Float64Array(n);for(let r=1;r<n;r++)t[r]=t[r-1]+Math.hypot(e.pts[r*4]-e.pts[r*4-4],e.pts[r*4+1]-e.pts[r*4-3]);return this.len.set(e,t),t}at(e,t,n){let r=this.lengths(e),i=r.length,a=r[i-1],o=Math.max(0,Math.min(a,t?n:a-n)),s=1;for(;s<i-1&&r[s]<o;)s++;let c=(o-r[s-1])/(r[s]-r[s-1]||1),l=e.pts,u=(s-1)*4,d=s*4,f=t?1:-1,p=(l[d]-l[u])*f,m=(l[d+1]-l[u+1])*f,h=Math.hypot(p,m)||1;return{x:l[u]+(l[d]-l[u])*c,y:l[u+1]+(l[d+1]-l[u+1])*c,ox:l[u+2]+(l[d+2]-l[u+2])*c,oy:l[u+3]+(l[d+3]-l[u+3])*c,hx:p/h,hy:m/h}}canon(e){return e===`FX`?`F`:e.replace(`X`,``)}stationAt(e){return this.stationOf.get(Ht(e))}progress(e,t){let n=e.stops.findIndex(e=>Math.max(e.arr,e.dep)>t);if(n<0)return null;let r=e.stops[n],i=n>0?e.stops[n-1].dep:r.arr-(this.leg(e,0)?.seg.t??90);return n-1+Math.max(0,Math.min(1,(t-i)/Math.max(20,r.arr-i)))}ride(e,t){return Math.max(20,this.leg(e,t)?.seg.t??90)}leg(e,t){let n=e.stops[t],r=t>0?e.stops[t-1].id:this.before[`${this.canon(e.route)}|${n.id}`];if(!r)return null;let i=Ht(r),a=this.seg.get(Ut(i,Ht(n.id)));return a?{seg:a,from:i}:null}locate(e,t,n,r,i){i.length=0;let a=Math.max(0,Math.min(e.stops.length-1,Math.floor(t)+1)),o=this.leg(e,a);if(!o)return!1;let{seg:s,from:c}=o,l=this.lengths(s),u=l[l.length-1],d=Math.max(0,Math.min(1,t-(a-1)));d=d*d*(3-2*d)*.55+d*.45;let f=d*u,p=(a>1?e.stops[a-2].id:a===1?this.before[`${this.canon(e.route)}|${e.stops[0].id}`]:void 0)??(a===0?this.before[`${this.canon(e.route)}|${this.before[`${this.canon(e.route)}|${e.stops[0].id}`]}`]:void 0),m=p?this.seg.get(Ut(Ht(p),c)):void 0,h=e=>{if(e>=0||!m)return this.at(s,s.a===c,e);let t=this.lengths(m);return this.at(m,m.b===c,t[t.length-1]+e)};for(let e=0;e<n;e++){let t=f-r*(e+.5),n=h(t+r*.34),a=h(t-r*.34),o=n.x-a.x,s=n.y-a.y,c=Math.hypot(o,s);i.push({x:(n.x+a.x)/2,y:(n.y+a.y)/2,ox:(n.ox+a.ox)/2,oy:(n.oy+a.oy)/2,hx:c>1e-12?o/c:n.hx,hy:c>1e-12?s/c:n.hy})}return!0}along(e,t,n){let r=this.seg.get(Ut(e,t));if(!r)return null;let i=this.lengths(r);return this.at(r,r.a===e,n*i[i.length-1])}reach(e){let t=new Map,n=new Map,r=[],i=e=>{let n=`${e.s}|${e.r}`;if((t.get(n)??1e9)<=e.cost)return;t.set(n,e.cost);let i=r.push(e)-1;for(;i>0;){let e=i-1>>1;if(r[e].cost<=r[i].cost)break;[r[e],r[i]]=[r[i],r[e]],i=e}},a=()=>{let e=r[0],t=r.pop();if(r.length){r[0]=t;let e=0;for(;;){let t=e*2+1;if(t>=r.length||(t+1<r.length&&r[t+1].cost<r[t].cost&&t++,r[e].cost<=r[t].cost))break;[r[e],r[t]]=[r[t],r[e]],e=t}}return e};for(i({cost:0,stops:0,legs:[],s:e,r:``});r.length;){let e=a();if(!(e.cost>(t.get(`${e.s}|${e.r}`)??1e9))){n.has(e.s)||n.set(e.s,{minutes:e.cost,stops:e.stops,legs:e.legs,transfers:Math.max(0,e.legs.length-1)});for(let t of this.edges[e.s]){let n=t.route!==e.r,r=n?Vt[this.routes.get(t.route).mode]+(e.r?Bt:0):0,a=n?[...e.legs,{route:t.route,to:t.to}]:[...e.legs.slice(0,-1),{route:t.route,to:t.to}];i({cost:e.cost+t.t/60+r,stops:e.stops+1,legs:a,s:t.to,r:t.route})}}}return n}highlight(e,t){let n=new Set(this.stations[e].routes),r=new Map,i=new Map,a=new Set([e]),o=new Set,s=(e,t,n,r,i)=>{let a=new Map([[t,i]]),o=[t];for(;o.length;){let t=o.shift();for(let i of this.edges[t])if(i.route===e){let s=this.lengths(i.seg),c=a.get(t),l=this.stationOf.get(i.seg.a)===t;n.has(i.seg)||n.set(i.seg,{route:e,d:l?c:-(c+s[s.length-1])}),a.has(i.to)||(a.set(i.to,c+s[s.length-1]),r.add(i.to),o.push(i.to))}}};for(let t of n)s(t,e,r,a,0);for(let e of a)for(let t of this.stations[e].routes)n.has(t)||s(t,e,i,o,1e-5);let c=[],l=[],u=[],d=(e,n,r,i)=>{let a=e.pts,o=a.length/4,s=this.lengths(e),d=we(this.routes.get(n).color);for(let e=0;e<o;e++){let n=Math.max(0,e-1)*4,f=Math.min(o-1,e+1)*4,p=-(a[f+1]-a[n+1]),m=a[f]-a[n],h=Math.hypot(p,m)||1;p/=h,m/=h;let g=r>=0?r+s[e]:-r-s[e];for(let n of[1,-1])c.push(a[e*4]-t[0],a[e*4+1]-t[1],a[e*4+2],a[e*4+3],p*n,m*n,n,g,i,0),u.push(d[0],d[1],d[2]);if(e){let e=c.length/10-4;l.push(e,e+1,e+2,e+1,e+3,e+2)}}};for(let[e,t]of i)r.has(e)||d(e,t.route,t.d,.3);for(let[e,t]of r)d(e,t.route,t.d,1);let f=new ArrayBuffer(c.length/10*40),p=new Float32Array(f),m=new Uint8Array(f);for(let e=0;e<c.length/10;e++){for(let t=0;t<9;t++)p[e*10+t]=c[e*10+t];for(let t=0;t<3;t++)m[e*40+36+t]=Math.round(u[e*3+t]*255);m[e*40+39]=255}return{vertices:new Uint8Array(f),indices:Uint32Array.from(l),directStops:a,secondStops:o}}},Gt=(e,t,n)=>t*e.n>=e.x&&t*e.n<e.x+1&&n*e.n>=e.y&&n*e.n<e.y+1,Kt=150,qt=10,Jt=15e3,Yt=1.75,Xt=5,Zt=200;function Qt(e,t,n,r,i){let a=new Uint8Array(e*e);if(!i)return a.fill(1);let o=xe.water,s=new Int16Array(t,n),c=new Uint8Array(t,n),l=new Uint32Array(t,r,i),u=e/8192,d=0;for(let t=0;t<i;t+=3){if(c[l[t]*8+4]!==o)continue;let n=[0,1,2].map(e=>s[l[t+e]*4]*u),r=[0,1,2].map(e=>s[l[t+e]*4+1]*u),i=t=>Math.max(0,Math.min(e-1,Math.floor(t)));d+=Math.abs((n[1]-n[0])*(r[2]-r[0])-(n[2]-n[0])*(r[1]-r[0]))/2;for(let t=i(Math.min(...r));t<=i(Math.max(...r));t++)for(let o=i(Math.min(...n));o<=i(Math.max(...n));o++){if(a[t*e+o])continue;let i=!1;for(let e=0;e<3&&!i;e++){let a=e,s=(e+1)%3,c=(e+2)%3,l=r[a]-r[s],u=n[s]-n[a],d=Math.sign(l*(n[c]-n[a])+u*(r[c]-r[a]));i=[0,1,2,3].every(e=>d*(l*(o+(e&1)-n[a])+u*(t+(e>>1)-r[a]))<=0)}i||(a[t*e+o]=1)}}return d<e*e*.004?a.fill(0):a}function $t(e,t,n,r,i,a){let o=new Int16Array(t,n),s=new Uint8Array(t,n),c=new Uint32Array(t,r,i),l=1/2**e.z,u=(t,n,r)=>a((e.x+(o[t*8]+(o[n*8]-o[t*8])*r)/8192)*l,(e.y+(o[t*8+1]+(o[n*8+1]-o[t*8+1])*r)/8192)*l);for(let e=0;e<i;e+=6){let t=c[e],n=c[e+4];s[t*16+8]===he.rail&&u(t,n,0)&&u(t,n,.5)&&u(t,n,1)&&c.fill(t,e,e+6)}}async function en(e,t,n){let r=await fetch(e,{signal:n});if(!r.ok||!r.body)throw Error(`${e}: ${r.status}`);let i=Number(r.headers.get(`Content-Length`)),a=0,o=r.body;return t&&i&&(o=o.pipeThrough(new TransformStream({transform(e,n){a+=e.byteLength,t(Math.min(1,a/i)),n.enqueue(e)}}))),new Response(o.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}var tn=class{device;base;manifest;all=new Map;roots=[];visible=[];parts=[];missing=0;part=0;lost=0;frame=0;loading=0;ready=new Set;wanted=[];inView=()=>!0;onLoad=()=>{};covered=null;constructor(e,t,n){this.device=e,this.base=t,this.manifest=n;for(let e of n.tiles){let[t,n,r]=e.split(`/`).map(Number);this.all.set(e,{key:e,z:t,x:n,y:r,state:`idle`,children:[],parent:null,lastUsed:0,lastDrawn:0,priority:0})}for(let e of this.all.values()){let t=this.all.get(`${e.z-1}/${e.x>>1}/${e.y>>1}`);t?(e.parent=t,t.children.push(e)):this.roots.push(e)}}update(e,t,n){this.frame++,this.visible=[],this.parts=[],this.wanted=[],this.missing=this.lost=0;let r=0,i=0,a=e.worldSize,o=e.distance,s=e.eye(),c=(n,r=0,i=0,o=1,s=1.12)=>{let c=1/2**n.z,[l,u]=e.toWorld((n.x+r)*c,(n.y+i)*c),d=c*a*o,f=!0,p=!0,m=!0,h=!0;for(let e=0;e<8;e++){let n=l+(e&1?d:0),r=u-(e&2?d:0),i=e&4?130:0,a=t[0]*n+t[4]*r+t[8]*i+t[12],o=t[1]*n+t[5]*r+t[9]*i+t[13],c=t[3]*n+t[7]*r+t[11]*i+t[15],g=Math.abs(c)*s;a>-g&&(f=!1),a<g&&(p=!1),o>-g&&(m=!1),o<g&&(h=!1)}return!(f||p||m||h)};this.inView=c;let l=t=>{if(t.children.length<4)return 0;let r=1/2**t.z,[i,l]=e.toWorld((t.x+.5)*r,(t.y+.5)*r),u=r*a/2,d=Math.max(Math.abs(s[0]-i)-u,0),f=Math.max(Math.abs(s[1]-l)-u,0),p=Math.max(0,Math.log2(Math.hypot(d,f,s[2])/o)-.12);return t.z<Math.floor(e.zoom-p+1e-6)?2:t.z<Math.floor(n-p+1e-6)&&t.children.every(e=>e.state===`ready`||!c(e))?1:0},u=(e,t)=>{e.state===`idle`&&e.lastUsed!==this.frame&&(e.priority=t,this.wanted.push(e)),e.lastUsed=this.frame},d=(e,t=1,n=0,r=0)=>{e.lastDrawn!==this.frame&&this.visible.push(e),e.lastUsed=e.lastDrawn=this.frame,this.parts.push({t:e,n:t,x:n,y:r})},f=(e,t)=>c(e)&&(e.state===`ready`||(l(e)?e.children.some(e=>f(e,t)):t>0&&e.children.some(e=>f(e,t-1)))),p=(e,t,n)=>{if(!c(e))return;let r=l(e),i=r?n:n-1;if(!r&&e.state===`ready`)d(e);else if((r||n>0)&&e.children.some(e=>f(e,i))){let n=e.state===`ready`?e:t;for(let t of e.children)p(t,n,i)}else if(e.state===`ready`)d(e);else if(t){let n=2**(e.z-t.z);d(t,n,e.x-t.x*n,e.y-t.y*n)}},m=(e,t,n)=>{if(!c(e,0,0,1,t))return;let a=l(e);if(u(e,a===2?n+100-e.z:n),a!==2&&!n&&(r++,i+=e.state===`ready`?1:e.got??0,e.state===`failed`?this.lost++:e.state!==`ready`&&this.missing++),a)for(let r of e.children)m(r,t,n)};for(let e of this.roots)p(e,null,2),m(e,1.12,0);this.part=r?i/r:1;for(let e of this.roots)m(e,Yt,Zt);this.pump(),this.evict()}pump(){for(this.wanted.sort((e,t)=>e.priority-t.priority);this.loading<qt&&this.wanted.length;){let e=this.wanted.shift();if(e.state===`idle`){if(e.priority>=Zt&&this.loading>=Xt)break;e.state=`loading`,e.got=0,this.loading++,en(`${this.base}/${e.key}.clay?v=${this.manifest.version}`,t=>{e.got=t},this.stop.signal).then(t=>{this.gone||this.upload(e,t)}).catch(t=>{e.state=`failed`,this.gone||(console.warn(t),this.later(e))}).finally(()=>{this.loading--,this.onLoad()})}}}later(e){e.misses=(e.misses??0)+1,setTimeout(()=>{!this.gone&&e.state===`failed`&&(e.state=`idle`,this.onLoad())},Math.min(Jt,1e3*2**e.misses))}upload(e,t){let n=new DataView(t);if(n.getUint32(0,!0)!==0x59414c43)throw Error(`${e.key}: not a clay tile`);let r=n.getUint32(8,!0),i=12+r,a=JSON.parse(new TextDecoder().decode(new Uint8Array(t,12,r))),o=e=>new Uint8Array(t,i+a.sections[e][0],a.sections[e][1]),s=this.device;e.head=a,e.wet=Qt(a.cells,t,i+a.sections.fillV[0],i+a.sections.fillI[0],a.fillCount),a.fillCount&&(e.fillV=s.createBuffer(`vertex`,o(`fillV`)),e.fillI=s.createBuffer(`index`,o(`fillI`))),a.edgeCount&&(e.edgeV=s.createBuffer(`vertex`,o(`edgeV`)),e.edgeI=s.createBuffer(`index`,o(`edgeI`))),this.covered&&a.sections.lineI[1]&&$t(e,t,i+a.sections.lineV[0],i+a.sections.lineI[0],a.sections.lineI[1]/4,this.covered),a.sections.lineI[1]&&(e.lineV=s.createBuffer(`vertex`,o(`lineV`)),e.lineI=s.createBuffer(`index`,s.lead(new Uint32Array(t,i+a.sections.lineI[0],a.sections.lineI[1]/4))));let c=o(`inst`);if(c.byteLength){e.inst=s.createBuffer(`vertex`,c);let t=e.things=new Float32Array(c.slice().buffer);e.runs=a.runs.map(e=>({proto:e.proto,cell:e.cell,offset:e.start*48,births:Float32Array.from({length:e.count},(n,r)=>t[(e.start+r)*48/4+3])}))}else e.runs=[];e.state=`ready`,e.misses=0,this.ready.add(e)}free(e){for(let t of[`fillV`,`fillI`,`edgeV`,`edgeI`,`lineV`,`lineI`,`inst`])e[t]?.destroy(),e[t]=void 0;e.things=void 0,e.state=`idle`,this.ready.delete(e)}gone=!1;stop=new AbortController;dispose(){this.gone=!0,this.stop.abort(),this.wanted=[],this.onLoad=()=>{};for(let e of[...this.ready])this.free(e)}evict(){if(this.ready.size<=Kt)return;let e=[...this.ready];e.sort((e,t)=>e.lastUsed-t.lastUsed);for(let t of e.slice(0,e.length-Kt)){if(t.lastUsed>=this.frame-1)break;this.free(t)}}},nn=150,rn=140,an=396,on=652,sn=668,cn=672,ln=696,un=704,dn=6144,fn=256,pn=384,mn=.0125,hn=.24,gn=1.25,_n=16.4,vn=17.6,yn=14.6,bn=14,xn=150,Sn=.6,Cn=[{stride:24,step:`vertex`,attributes:[{location:0,format:`snorm8x4`,offset:0},{location:1,format:`sint16x4`,offset:4},{location:2,format:`snorm8x4`,offset:12},{location:3,format:`unorm8x4`,offset:16},{location:4,format:`sint16x2`,offset:20}]},{stride:48,step:`instance`,attributes:[{location:5,format:`float32x4`,offset:0},{location:6,format:`float32x4`,offset:16},{location:7,format:`unorm8x4`,offset:32},{location:8,format:`uint8x4`,offset:36},{location:9,format:`float32x2`,offset:40}]}],wn=[{stride:8,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`uint8x4`,offset:4}]}],Tn=[{stride:12,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`snorm8x4`,offset:4},{location:2,format:`uint8x4`,offset:8}]}],En=[{stride:16,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`snorm8x4`,offset:4},{location:2,format:`uint8x4`,offset:8},{location:3,format:`uint16x2`,offset:12}]}],Dn=[{stride:40,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32x2`,offset:16},{location:3,format:`float32x3`,offset:24},{location:4,format:`unorm8x4`,offset:36}]}],On=[{stride:28,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32x2`,offset:16},{location:3,format:`unorm8x4`,offset:24}]}],kn=[{stride:16,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8}]}],An={msaa:!0,shadow:2048,shadowSoft:2,occlusion:!0,shadeEvery:2,hold:0,mesh:1,detail:!0,trees:!0,grain:!0,mirror:!0,weather:!0,streets:!0,vehicles:!0,wildlife:!0,clouds:!0},jn=384,Mn={constant:8,slope:4},Nn=4,Pn=2,Fn=24,In=40,Ln=[[13,80],[15,190]],Rn=1,zn=1.25,Bn=1.5,Vn=5,Hn=[1,1,1],Un=[1,.7,.16],Wn=new WeakMap;function Gn(e){let t=(t,n,r,i,a,o,s)=>e.createPipeline({label:t,shader:n,buffers:r,blend:i,depth:a,cull:o,depthBias:s});return{terrain:t(`terrain`,`terrain`,[{stride:8,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0}]}],`none`,`test-write`,`none`),fill:t(`fill`,`fill`,wn,`none`,`test`,`none`,Mn),fillOver:t(`fill over`,`fill`,wn,`alpha`,`test`,`none`,Mn),edge:t(`edge`,`edge`,Tn,`alpha`,`test`,`none`,Mn),line:t(`line`,`line`,En,`alpha`,`test`,`none`,Mn),ground:t(`ground`,`ground`,[],`multiply`,`test`,`none`,Mn),model:t(`model`,`model`,Cn,`none`,`test-write`,`back`),rising:t(`rising`,`model`,Cn,`alpha`,`test-write`,`back`),plain:t(`model plain`,`model_plain`,Cn,`none`,`test-write`,`back`),plainRising:t(`rising plain`,`model_plain`,Cn,`alpha`,`test-write`,`back`),ghostDepth:t(`ghost depth`,`ghost`,Cn,`keep`,`test-write`,`back`),ghost:t(`ghost`,`ghost`,Cn,`alpha`,`test`,`back`),ghostLine:t(`ghost line`,`ghost`,Cn,`alpha`,`test-write`,`front`),mirror:t(`mirror`,`model_mirror`,Cn,`none`,`test-write`,`front`),shadow:t(`shadow`,`model_shadow`,Cn,`none`,`test-write`,`back`,{constant:3,slope:2}),occl:t(`occlusion`,`model_occl`,Cn,`none`,`test-write`,`back`),blur:t(`blur`,`blur`,[],`none`,`off`,`none`),route:t(`route`,`route`,Dn,`alpha`,`test`,`none`,Mn),bygone:t(`bygone`,`bygone`,Dn,`alpha`,`test`,`none`,Mn),berth:t(`berth`,`berth`,On,`alpha`,`test`,`none`,Mn),weather:t(`weather`,`weather`,[],`alpha`,`off`,`none`),label:t(`label`,`label`,kn,`alpha`,`off`,`none`),lensIn:t(`lens in`,`lens_in`,[],`none`,`off`,`none`),lensBlur:t(`lens blur`,`lens_blur`,[],`none`,`off`,`none`),lensOut:t(`lens out`,`lens_out`,[],`none`,`off`,`none`),lettering:t(`lettering`,`label`,kn,`alpha`,`test`,`none`,Mn)}}var Kn=new Set([`1660`,`1776`,`1865`,`1911`,`1955`]);async function qn(e){try{let t=await fetch(`${e}.json`);if(!t.ok)throw Error(`${t.status}`);let n=await t.json(),r=await fetch(`${e}.bin?v=${n.version}`),i=await r.arrayBuffer();if(!r.ok||i.byteLength!==n.bytes)throw Error(`${r.status}, ${i.byteLength} bytes`);return{data:n,bin:i}}catch(e){return console.warn(`no traffic`,e),null}}var Jn=class e{device;manifest;q;city;era;tiles;labels;pipes;elevationTex;hills=null;surface;painting=!1;frameBuf;drawBuf;frame=new Float32Array(un);draws=new Float32Array(pn*fn/4);drawCount=0;shadowTex;occlTex;occlTmp;occlDepth;grainTex;mirror=null;mirrorKey=``;mirrorAge=0;modelV;modelI;slim;dynBuf;dynData=new ArrayBuffer(dn*48);dyn=[];berthV=null;berthI=null;berthRoom=0;berthCount=0;tracks=null;trackV=null;trackI=null;trackCount=0;routeV=null;routeI=null;routeCount=0;scene;net;life;ghosts=null;env=Te();wave=null;miniature=!1;photo=null;halo;entrance;mpw;batches=[];foliage=new Set;props=new Set;trains=new Set;bygone;shadeKey=``;shadeAge=0;shadeReach=0;shade={x:0,y:0,ws:1,light:o(),occl:o()};sheetKey=``;sheetAge=0;sheet={x:0,y:0,ws:1,vp:o()};last={x:0,y:0,ws:1};words=new Map;signs=new Map;tints=new Map;growth=new it;grown=NaN;sized=0;stood=``;static async create(t,n,r,i,a,o,s,c=null,l){let u=await(await fetch(`${n}/map.json`,{signal:l})).json();s(.35);let d=await en(`${n}/models.bin?v=${u.version}`,e=>s(.35+.65*e),l),f=c&&Kn.has(c.id)?await qn(n.replace(/tiles\/([^/]+)$/,`life/$1`)):null;return new e(t,n,u,f?ft(u,d,f.data,f.bin):d,r,i,a,o,c,f?.data)}constructor(e,t,n,r,i,o,s,c,l=null,u=null){if(this.device=e,this.manifest=n,this.q=s,this.city=c,this.era=l,this.env.look=l?.look,this.mpw=a(n.center[1]),n.models.forEach((e,t)=>{/^(tree|conifer|bush|graves|umbrella|headstone|obelisk)/.test(e.name)&&this.foliage.add(t),(this.foliage.has(t)||/^(mausoleum|sailboat)$/.test(e.name))&&this.props.add(t),e.name.startsWith(`train`)&&this.trains.add(t)}),this.tiles=new tn(e,t,n),this.scene=new It(n,c.rise,He[c.id],this.mpw),this.net=new Wt(n),this.life=new Tt(n,this.net,this.mpw,l&&l.year<1945?null:c.runway,u),this.bygone=n.models.length-(u?.models.length??0),this.halo=this.scene.modelIndex(`halo`),this.entrance=this.scene.modelIndex(`entrance`),this.labels=new nt(e,i,o),u?.tracks){this.tracks=new gt(u.tracks,u.stations??[]),this.tiles.covered=this.tracks.near(26/this.mpw);let t=this.tracks.mesh(n.center);this.trackV=e.createBuffer(`vertex`,t.vertices),this.trackI=e.createBuffer(`index`,t.indices),this.trackCount=t.indices.length,this.scene.labels.push(...this.tracks.labels)}this.pipes=Wn.get(e)??Gn(e),Wn.set(e,this.pipes),this.elevationTex=e.createTexture(1,1,`rgba8`,`linear-clamp`),this.frameBuf=e.createBuffer(`uniform`,un*4),this.drawBuf=e.createBuffer(`uniform`,pn*fn),this.shadowTex=this.makeShadow(),this.occlTex=e.createTexture(jn,jn,`rgba8`,`linear-clamp`),this.occlTmp=e.createTexture(jn,jn,`rgba8`,`linear-clamp`),this.occlDepth=e.createTexture(jn,jn,`depth24`,`linear-clamp`),this.grainTex=e.createTexture(256,256,`rgba8`,`linear-repeat`,{mipmaps:!0}),e.writeTexture(this.grainTex,0,0,256,256,$n(256)),e.generateMipmaps(this.grainTex),this.modelV=e.createBuffer(`vertex`,new Uint8Array(r,0,n.vertexBytes));let d=new Uint16Array(r,n.vertexBytes),f=zt(n,r,d.length),p=new Uint16Array(d.length+f.indices.length);p.set(d),p.set(f.indices,d.length),this.modelI=e.createBuffer(`index`,e.lead(p)),this.slim=f,this.dynBuf=e.createBuffer(`vertex`,this.dynData.byteLength),be.forEach((e,t)=>{this.frame.set([e.pattern,0,0,0],rn+t*4+128)})}dispose(){this.tiles.dispose(),this.labels.dispose(),this.develop();for(let e of[this.elevationTex,this.shadowTex,this.occlTex,this.occlTmp,this.occlDepth,this.grainTex,this.mirror?.color,this.mirror?.depth,this.surface])e?.destroy();for(let e of[this.frameBuf,this.drawBuf,this.modelV,this.modelI,this.dynBuf,this.berthV,this.berthI,this.routeV,this.routeI,this.trackV,this.trackI,this.hills?.v,this.hills?.i,this.hills?.frame])e?.destroy()}haunt(e){this.ghosts=e;for(let t of e.nodes)this.scene.byId.has(t.data.id)||(this.scene.nodes.push(t),this.scene.byId.set(t.data.id,t),this.manifest.cards[t.data.id]=e.of(t.data.id).card)}gone(e){return this.ghosts?.of(e)}before(e){return!this.scene.ghosts||e.kind===`ghost`?[]:this.ghosts?.before(e,this.mpw)??[]}prepare(e){return this.tiles.update(e,e.viewProj(this.device.clipZ===`zero-to-one`),e.zoom),this.tiles.missing}setElevation(e){this.elevationTex.destroy(),this.elevationTex=this.device.createTexture(z,Ge,`rgba8`,`linear-clamp`),this.device.writeTexture(this.elevationTex,0,0,z,Ge,e.pixels),this.hills={count:0,frame:this.device.createBuffer(`uniform`,un*4),size:``}}mesh(e){let t=this.hills,n=`${e.width}x${e.height}`,r=this.device;if(t.size===n)return t;let i=e.width*zn,a=e.height*Bn,o=Math.max(Vn,Math.sqrt(i*a/6e4)),s=Math.ceil(i/o),c=Math.ceil(a/o),l=[],u=[];for(let e=0;e<=c;e++)for(let t=0;t<=s;t++){l.push((t*2/s-1)*zn/Bn,e*2/c-1);let n=e*(s+1)+t;t&&e&&u.push(n-s-2,n-s-1,n-1,n-1,n-s-1,n)}return t.v?.destroy(),t.i?.destroy(),t.v=r.createBuffer(`vertex`,new Float32Array(l)),t.i=r.createBuffer(`index`,new Uint16Array(u)),t.count=u.length,t.size=n,t}film(e,t){let n=Math.round(e.width*t),r=Math.round(e.height*t),i=this.photo;if(i&&i.sharp.width===n&&i.sharp.height===r)return i;this.develop();let a=Math.min(1,gn/t),o=(e,t)=>this.device.createTexture(Math.round(n*e),Math.round(r*e),t,`linear-clamp`);return this.photo={sharp:o(1,`rgba8`),depth:o(1,`depth24`),small:o(a,`rgba8`),blurred:o(a,`rgba8`)}}blurred(e){return this.miniature===`always`?1:this.miniature?m(_n,vn,e):0}develop(){if(this.photo)for(let e of Object.values(this.photo))e.destroy();this.photo=null}towers=(e,t)=>{let n=this.manifest.tall,r=(e-n.x)/n.cell-.5,i=(t-n.y)/n.cell-.5,a=Math.floor(r),o=Math.floor(i),s=(e,t)=>e<0||t<0||e>=n.cols||t>=n.rows?0:(n.digits.charCodeAt(t*n.cols+e)-48)/9;return p(p(s(a,o),s(a+1,o),r-a),p(s(a,o+1),s(a+1,o+1),r-a),i-o)};makeShadow(){let e=this.q.shadow||64;return this.device.createTexture(e,e,`depth24`,`compare`)}setQuality(e){let t=(e.shadow||64)!==this.shadowTex.width;this.q={...e},Object.assign(this.life.show,{vehicles:e.vehicles,wildlife:e.wildlife,clouds:e.clouds}),t&&(this.shadowTex.destroy(),this.shadowTex=this.makeShadow()),this.shadeKey=this.sheetKey=this.mirrorKey=``}focusStation(e){if(this.routeV?.destroy(),this.routeI?.destroy(),this.routeV=this.routeI=null,this.routeCount=0,e===null)return null;let t=this.net.highlight(e,this.manifest.center);return t.indices.length&&(this.routeV=this.device.createBuffer(`vertex`,t.vertices),this.routeI=this.device.createBuffer(`index`,t.indices),this.routeCount=t.indices.length),t}relabel(){this.labels.clear()}pickLabel(e,t){return this.labels.pick(e,t)}nodeOf(e){return this.scene.nodes.find(t=>t.labels.includes(e))??null}pushDraw(e){return this.drawCount>=pn?383:(this.draws.set(e,this.drawCount*fn/4),this.drawCount++)}ease(e,t){let n=e-this.grown;if(!(Math.abs(n)<2))this.grown=e;else{let r=f(n*Math.exp(-t/xn),-.6,Sn);this.grown=Math.abs(r)<.002?e:e-r}this.sized=e-(e-this.grown)*(1-m(16.2,17.4,e))}get held(){return this.city.rise?this.growth.high:this.grown-this.q.hold}scaleOf(e){let t=e.children.length||e.z>=this.manifest.maxLevel?this.sized:Math.min(this.sized,Se(e.z)),n=T(t,this.mpw),r=2**(this.sized-t);return{unit:n.unit*r,prop:n.prop*r,pow:n.pow,heightBoost:n.heightBoost}}pickThing(e,t,n){let{from:a,dir:o}=e.ray(t,n),s=e.worldSize,c=this.cut(e.zoom)||1/0,l=this.held,u=e=>(e-a[2])/Math.min(o[2],-.05),d=u(700+e.relief),p=a[0]+o[0]*d,m=a[1]+o[1]*d,h=o[0]*(u(-e.relief)-d),g=o[1]*(u(-e.relief)-d),_=h*h+g*g||1,v=null,y=1/0;for(let t of this.tiles.parts){let{t:n}=t;if(!n.things)continue;let u=n.things,d=1/2**n.z,[b,x]=e.toWorld(n.x*d,n.y*d),S=this.scaleOf(n);for(let C of n.runs){if(!this.q.trees&&this.foliage.has(C.proto))continue;let w=this.manifest.models[C.proto],T=Qn(C.births,l);for(let E=0;E<T;E++){let T=(C.offset+E*48)/4,ee=b+u[T]*d*s,k=x-u[T+1]*d*s,A=u[T+4],te=u[T+5],j=A>0,M=f(((ee-p)*h+(k-m)*g)/_,0,1),ne=j?Math.max(10,A,te)*S.unit*1.5:w.radius*u[T+7]*S.prop*1.5;if(Math.hypot(ee-p-h*M,k-m-g*M)>ne||!Gt(t,u[T],u[T+1]))continue;let re=Math.floor(u[T+11]),ie=re===5||re===6?D(u[T+11]-re,e.zoom,re===6):1,ae=this.city.rise?this.growth.factor(u[T+3]):Math.min(1,(l-u[T+3])/Ce),oe=this.city.rise?.76+.24*ae:ae;if(ae<.1)continue;let N=e=>O(e,S.pow)*S.unit*ie*oe,P=j?N(A)/2:w.radius*u[T+7]*S.prop*oe,se=[-P,j?0:-P,0],F=[P,j?N(te):P,j?Math.min(c,N(u[T+6])*S.heightBoost*ae/oe):w.height*u[T+7]*S.prop*ae],I=Math.cos(u[T+2]),ce=Math.sin(u[T+2]),le=a[0]-ee,ue=a[1]-k,de=[le*I+ue*ce,-le*ce+ue*I,a[2]-e.heightAt(ee,k)],fe=[o[0]*I+o[1]*ce,-o[0]*ce+o[1]*I,o[2]],pe=0,me=y;for(let e=0;e<3;e++){let t=1/(fe[e]||1e-9),n=(se[e]-de[e])*t,r=(F[e]-de[e])*t;pe=Math.max(pe,Math.min(n,r)),me=Math.min(me,Math.max(n,r))}pe<me&&(y=pe,v={name:w.name,lat:i((n.y+u[T+1])*d),lon:r((n.x+u[T])*d)})}}}return v}cut(e){return k(e,this.mpw,this.sized)}met=new WeakSet;fresh=1/0;warm(e,t){this.wave={leaving:!1,x:0,y:0,r:-1e6,k:.001,hush:1,part:0,turn:!0,ahead:0},this.fresh=1,this.labels.thrifty=!0,this.scene.step(1e3,e.zoom);let n=this.stage(e,t,16,!1);this.device.pass({label:`warm`,clearDepth:!0},e=>{n.land(e),n.solid(e),n.flat(e),n.names(e)}),this.device.endFrame();let r=this.fresh<0||this.labels.starved||this.tiles.missing>0;return this.wave=null,this.fresh=1/0,this.labels.thrifty=!1,r}render(e,t,n,r=null){let i=this.device;i.beginFrame(),r?.photo&&(this.develop(),this.photo=r.photo,r.photo=null);let a=[...r?[r.stage(e,t,n,!1)]:[],this.stage(e,t,n,!0)],o=a[a.length-1],{film:s,lens:c,sea:l}=o;if(i.pass({label:`main`,target:s?{color:s.sharp,depth:s.depth,samples:this.q.msaa?t>2?2:4:1}:void 0,clearColor:[...l,1],clearDepth:!0},e=>{if(a.some(e=>e.fading))for(let t of a)t.land(e);for(let t of a)t.solid(e);for(let t of a)t.flat(e);for(let t of a)t.gone(e);if(o.sky(e),!s)for(let t of a)t.names(e)}),s){let e=(e,t,...n)=>{e.setPipeline(t),this.bind(e,c),n.forEach((t,n)=>e.setTexture(n,t)),e.draw(3)};i.pass({label:`lens in`,target:{color:s.small}},t=>e(t,this.pipes.lensIn,s.sharp,s.depth)),i.pass({label:`lens blur`,target:{color:s.blurred}},t=>e(t,this.pipes.lensBlur,s.small)),i.pass({label:`lens out`},t=>{e(t,this.pipes.lensOut,s.sharp,s.depth,s.blurred);for(let e of a)e.names(t)})}return i.endFrame(),!!r||o.busy}stage(e,t,n,r){let i=this.env,a=Ne(i),c=this.device,l=c.clipZ===`zero-to-one`,u=e.viewProj(l),f=e.worldSize;this.ease(e.zoom,n);let h=e.elevation&&this.hills?this.mesh(e):null,g=h?zn:1,_=h?Bn:1,v=u.slice();for(let e=0;e<16;e+=4)v[e]/=g,v[e+1]/=_;this.tiles.update(e,v,this.grown),this.scene.shops(this.tiles.visible,e.zoom);let x=this.grown-this.q.hold,S=this.city.rise&&this.growth.advance(x,n),C=this.scene.step(n,this.grown)||this.grown!==e.zoom||S;this.frame.set(this.growth.samples,on),this.frame[sn]=+!!this.city.rise,this.drawCount=0,this.batches=[];let w=this.held,T=this.city.rise?[this.growth.low,w]:[w,Ce],E=1/this.q.mesh,D=[];if(this.q.mirror&&!h)for(let t of this.tiles.visible){let n=t.head.cells,r=1/2**t.z,i=r/n*f;t.wet.forEach((a,o)=>{let s=o%n,c=Math.floor(o/n);a&&this.tiles.inView(t,s/n,c/n,1/n)&&D.push(...e.toWorld((t.x+s/n)*r,(t.y+c/n)*r),i)})}let O=y(Ln,e.zoom),ee=(e,t,n)=>{for(let r=0;r<D.length;r+=3)if(D[r]<e+n+O&&D[r]+D[r+2]>e-O&&D[r+1]>t-n-O&&D[r+1]-D[r+2]<t+O)return!0;return!1},k=[],{wave:A}=this,te=this.fresh<1/0;for(let{t,n,x:r,y:i}of this.tiles.parts){let a=1/2**t.z,[o,s]=e.toWorld(t.x*a,t.y*a);if(te){if(!this.met.has(t)&&--this.fresh<0)continue;this.met.add(t)}else if(A&&!Be(A,o+r/n*a*f,s-i/n*a*f,a*f/n))continue;let c=n>1?n+128*(r+128*i):0,{unit:l,prop:u,pow:d,heightBoost:p}=this.scaleOf(t),m=(e,t=l)=>[o,s,a*f,0,t,t,d,p,...T,e,c],h=this.pushDraw(m(0)),g=this.pushDraw(m(1)),_=u===l?h:this.pushDraw(m(0,u));k.push({t,d:h,casing:g,props:_});let v=t.head.cells,y=Array.from({length:v*v},(e,c)=>{let l=c%v,u=Math.floor(c/v);return l*n<(r+1)*v&&(l+1)*n>r*v&&u*n<(i+1)*v&&(u+1)*n>i*v&&(!A||te||Be(A,o+l/v*a*f,s-u/v*a*f,a*f/v))&&this.tiles.inView(t,l/v,u/v,1/v)}),b=y.map((e,t)=>e&&D.length>0&&ee(o+t%v/v*a*f,s-Math.floor(t/v)/v*a*f,a*f/v));if(t.inst)for(let e of t.runs){if(!y[e.cell]||!this.q.trees&&this.foliage.has(e.proto))continue;let n=this.props.has(e.proto),r=n?_:h,i=Qn(e.births,w);if(!i)continue;let a=this.batches[this.batches.length-1],o=i===e.births.length;a&&a.full&&a.draw===r&&a.wet===b[e.cell]&&a.model===e.proto&&a.offset+a.count*48===e.offset?(a.count+=i,a.full=o):this.batches.push({model:e.proto,airborne:!1,shadow:!0,coarse:(n?u:l)<(n?3:2.85)*E,buffer:t.inst,offset:e.offset,count:i,draw:r,wet:b[e.cell],full:o})}}let j=b(e.zoom,this.mpw);this.collect(e,u,j,i,n),this.batches.sort((e,t)=>e.model-t.model),this.ghosts?.collect(e,u,this.scene,this.sized,this.mpw,A?A.leaving?1-m(0,.2,A.part):m(.8,1,A.part):1,this.cut(e.zoom)||1e6,e=>this.pushDraw(e));let{right:M,fwd2:ne}=e.basis(),re=Math.cos(i.turn),ie=Math.sin(i.turn),ae=-.6*re-.16*ie,oe=-.16*re+.6*ie,P=d([ae*M[0]+oe*ne[0],ae*M[1]+oe*ne[1],p(.86,.46,a.gold)-.09*(1-re)]),se=e.width*(g-1)/2,F=e.height*(_-1)/2,I=[e.plane(-se,-F),e.plane(e.width+se,-F),e.plane(-se,e.height+F),e.plane(e.width+se,e.height+F)],ce=Math.min(...I.map(e=>e[0])),le=Math.max(...I.map(e=>e[0])),ue=Math.min(...I.map(e=>e[1])),fe=Math.max(...I.map(e=>e[1])),pe=`${e.zoom},${e.bearing},${e.tilt},${e.width},${e.height},${this.tiles.parts.map(e=>`${e.t.key}/${e.n}`)}`,he=`${pe},${P}`,ge=t=>Math.hypot(e.x-t.x,e.y-t.y)*f,xe=this.last.ws===f?ge(this.last):0,Se=[(e.x-this.last.x)*f,-(e.y-this.last.y)*f],we=A?A.turn||!this.shadeKey:C||he!==this.shadeKey||++this.shadeAge>=(xe?Nn:this.q.shadeEvery)||ge(this.shade)>this.shadeReach;this.last={x:e.x,y:e.y,ws:f};let Te=new Float32Array([.5,0,0,0,0,l?-.5:.5,0,0,0,0,l?1:.5,0,.5,.5,l?0:.5,1]);if(we){this.shadeKey=he,this.shadeAge=0,this.shadeReach=Fn;let t=I,[n,r,i,a]=[ce,le,ue,fe];if(xe*3>Fn&&xe<200){let[e,o]=Se.map(e=>e*3);t=[...I,...I.map(([t,n])=>[t+e,n+o])],n+=Math.min(0,e),r+=Math.max(0,e),i+=Math.min(0,o),a+=Math.max(0,o),this.shadeReach+=xe*3}let s=r-n+140,c=a-i+140,u=o();u[0]=2/s,u[5]=2/c,u[10]=l?-.0025:-.005,u[12]=-(n+r)/2*u[0],u[13]=-(i+a)/2*u[5],u[14]=1,u[15]=1,this.shade={...this.last,light:this.lightMatrix(P,t,e),occl:u}}let{light:L,occl:Ee}=this.shade,De=Zn(this.shade,e),R=this.frame;R.set(u,0),R.set(L,16),R.set(s(Te,s(L,De)),32),R.set(Ee,48),R.set(s(Te,s(Ee,De)),64),R.set([...e.eye(),(e.x-Ke)*Je/z],80),R.set([...P,1/this.shadowTex.width],84),R.set([...a.key,(e.y-qe)*Je/Ge],88),R.set([...a.sky,Je/z/f],92),R.set([...a.bounce,e.elevation?.at(e.x,e.y)??0],96);let Oe=de(e.zoom);R.set([e.zoom,nn,t,Oe],100);let ke=Math.floor(e.zoom),Ae=e.zoom-ke,je=t=>{let n=512*2**t/256;return[Xn(e.x*n),Xn(-e.y*n),2**(t-e.zoom)/256]},Me=je(ke),Fe=je(ke+1);R.set([...Me,Ae],104),R.set([...Fe,e.gain],108),R.set([ce-4,ue-4,le+4,fe+4],112),R.set([e.width,e.height,this.cut(e.zoom),_],116);let Ie=i.time%4e3;R.set([Ie,a.night,i.wet,i.ground],120),R.set([i.cloud,i.fog,i.wind,i.focus],124),R.set([i.rain,i.snow,this.q.shadow?this.q.shadowSoft:0,+!!this.q.grain],128);let Le=i.time*.0035*(.4+i.wind),Re=t=>{let n=512*2**t/1500;return[Xn(e.x*n-Le),Xn(-e.y*n+Le*.4),2**(t-e.zoom)/1500]};R.set([...Re(ke),Ae],132),R.set([...Re(ke+1),+!!D.length],136),R.set(a.lamps,cn),R.set(A?[A.x,A.y,A.r,A.k,A.leaving?1:2,A.hush,0,0]:[0,0,0,0,0,0,0,0],ln),be.forEach((e,t)=>R.set([...Pe(i.look?.fills[e.name]??e.color,i,e.name===`water`?`water`:`land`),e.bevel],rn+t*4)),me.forEach((t,n)=>{let r=n>=ve,a=an+n*4,o=r||t.name===`rail`||t.profile===7?void 0:i.look,s=this.era&&this.era.year<1920&&t.profile>4&&t.profile<7?4:t.profile,c=o?.pavement??(t.profile===6?t.casing:t.pavement??`#e3dacb`),l=Pe(o?.road??t.color,i,r?`transit`:t.profile===7?`paving`:`road`),u=Pe(o?.casing??t.casing,i,`casing`);t.paved&&Oe>0&&(l=Yn(l,Pe(o?.paved??t.paved,i,`paving`),Oe),u=Yn(u,Pe(c,i,`paving`),Oe)),R.set([...l,ye(n,e.zoom)],a),R.set([...u,s],a+128)});let ze=1/jn,Ve=+!!l,He=this.pushDraw([0,0,0,0,0,0,0,0,ze,0,0,Ve]),Ue=this.pushDraw([0,0,0,0,0,0,0,0,0,ze,0,Ve]),[We,Ye]=e.toWorld(this.manifest.center[0],this.manifest.center[1]),Xe=y(_e,e.zoom)*1.15,Ze=this.pushDraw([We,Ye,f,0,Xe,0,0,0,0,0,1,0]),Qe=this.pushDraw([We,Ye,f,0,Xe,0,0,0,0,0,0,0]),$e=this.trackV?this.pushDraw([We,Ye,f,0,Xe,lt(b(e.zoom,this.mpw),N(e.zoom,0,this.mpw)),0,0,0,0,0,0]):0,et=this.blurred(e.zoom),tt=r&&et>0?this.film(e,t):null;tt||this.develop();let nt=t=>{let[n,r]=e.plane(e.width/2,t);return Math.abs(n*ne[0]+r*ne[1])},rt=tt?this.pushDraw([1/tt.small.width,1/tt.small.height,mn*tt.small.height,et,...e.depths,ne[0],ne[1],1/nt(e.height),1/nt(0),hn,Ve]):0,it=!1,at=0;if(h){let n=`${pe},${t},${this.routeCount}`;it=C||n!==this.sheetKey||ge(this.sheet)>In||!this.surface||++this.sheetAge>=Pn&&(!we||this.sheetAge>Pn),it&&(this.sheetKey=n,this.sheetAge=0,this.sheet={...this.last,vp:v});let r=s(this.sheet.vp,Zn(this.sheet,e));at=this.pushDraw([r[0],r[4],r[12],0,r[1],r[5],r[13],0,r[3],r[7],r[15],0])}this.layoutLabels(e,u,a.night>.5?`night`:`day`,n);let ot=t=>{let[n,r]=e.plane(0,t);return(u[2]*n+u[6]*r+u[14])/(u[3]*n+u[7]*r+u[15])},st=ot(e.height),ct=ot(0);if(R[670]=h?0:(st+ct)/2,R[671]=h?0:(ct-st)/2,c.writeBuffer(this.frameBuf,0,R),h){R.set(v,0),R[139]=0,R[119]=1/_,R[669]=_/g-1,c.writeBuffer(h.frame,0,R),R[669]=0;let n=Math.min(t,4096/Math.max(g*e.width,_*e.height)),r=Math.ceil(e.width*n*g),i=Math.ceil(e.height*n*_);this.surface&&this.surface.width===r&&this.surface.height===i||(this.surface?.destroy(),this.surface=c.createTexture(r,i,`rgba8`,`linear-clamp`))}if(c.writeBuffer(this.drawBuf,0,this.draws.subarray(0,this.drawCount*fn/4)),we){let t=e=>c.writeBuffer(this.frameBuf,2792,new Float32Array([e])),n=A?.leaving&&A.ahead;n&&t(A.r+A.ahead),this.q.shadow&&c.pass({label:`shadow`,target:{depth:this.shadowTex},clearDepth:!0},t=>{t.setPipeline(this.pipes.shadow),this.drawModels(t,!0,!0,!0,!1,e.zoom<17?this.slim.cast:null)}),c.pass({label:`occlusion`,target:{color:this.occlTex,depth:this.occlDepth},clearColor:[0,0,0,0],clearDepth:!0},e=>{this.q.occlusion&&(e.setPipeline(this.pipes.occl),this.drawModels(e,!0,!1,!1,!1,this.slim.above))});for(let[e,t,n]of[[this.occlTex,this.occlTmp,He],[this.occlTmp,this.occlTex,Ue]])c.pass({label:`blur`,target:{color:t}},t=>{t.setPipeline(this.pipes.blur),this.bind(t,n),t.setTexture(0,e),t.draw(3)});n&&t(A.r)}if(D.length){let n=Math.min(1,Rn/t),r=Math.round(e.width*t*n),i=Math.round(e.height*t*n),a=`${pe},${e.x},${e.y},${r}`;(this.mirror?.color.width!==r||this.mirror.color.height!==i)&&(this.mirror?.color.destroy(),this.mirror?.depth.destroy(),this.mirror={color:c.createTexture(r,i,`rgba8`,`linear-clamp`),depth:c.createTexture(r,i,`depth24`,`linear-clamp`)},this.mirrorKey=``),(A?!A.turn||!this.mirrorKey:C||a!==this.mirrorKey||++this.mirrorAge>=this.q.shadeEvery)&&(this.mirrorKey=a,this.mirrorAge=0,c.pass({label:`mirror`,target:this.mirror,clearColor:[0,0,0,0],clearDepth:!0},e=>{e.setPipeline(this.pipes.mirror),this.drawModels(e,!0,!1,!1,!0)}))}else this.mirror&&=(this.mirror.color.destroy(),this.mirror.depth.destroy(),null);let ut=Pe(i.look?.fills.water??be[0].color,i,`water`),dt=e=>{e.setPipeline(this.pipes.label),this.bind(e,0),this.labels.draw(e)},ft=e=>{e.setPipeline(A&&!A.leaving?this.pipes.fillOver:this.pipes.fill);for(let{t,d:n}of k)t.fillV&&(this.bind(e,n),e.setVertexBuffer(0,t.fillV),e.setIndexBuffer(t.fillI,`uint32`),e.drawIndexed(t.head.fillCount))},pt=e=>{e.setTexture(2,this.grainTex),e.setTexture(4,this.mirror?.color??this.grainTex),ft(e),e.setPipeline(this.pipes.edge);for(let{t,d:n}of k)t.edgeV&&(this.bind(e,n),e.setVertexBuffer(0,t.edgeV),e.setIndexBuffer(t.edgeI,`uint32`),e.drawIndexed(t.head.edgeCount));e.setPipeline(this.pipes.line);for(let t of[`low`,`high`,`transit`])for(let n of[!0,!1])for(let r of k){let i=r.t.head.lines[t];r.t.lineV&&i[1]&&(this.bind(e,n?r.casing:r.d),e.setVertexBuffer(0,r.t.lineV),e.setIndexBuffer(r.t.lineI,`uint32`),e.drawIndexed(i[1],i[0]))}if(this.trackV&&(e.setPipeline(this.pipes.bygone),this.bind(e,$e),e.setVertexBuffer(0,this.trackV),e.setIndexBuffer(this.trackI,`uint32`),e.drawIndexed(this.trackCount)),e.setTexture(0,this.shadowTex),e.setTexture(1,this.occlTex),e.setPipeline(this.pipes.ground),this.bind(e,0),e.draw(6),e.setPipeline(this.pipes.lettering),this.bind(e,0),this.labels.drawGround(e),this.routeV){e.setPipeline(this.pipes.route),e.setVertexBuffer(0,this.routeV),e.setIndexBuffer(this.routeI,`uint32`);for(let t of[Ze,Qe])this.bind(e,t),e.drawIndexed(this.routeCount)}this.berthCount&&(e.setPipeline(this.pipes.berth),this.bind(e,0),e.setVertexBuffer(0,this.berthV),e.setIndexBuffer(this.berthI,`uint32`),e.drawIndexed(this.berthCount))};it&&(this.painting=!0,c.pass({label:`surface`,target:{color:this.surface},clearColor:[...ut,1]},pt),this.painting=!1);let mt=S||this.dyn.some(e=>(e.show??1)<1),ht=e=>{e.setTexture(0,this.shadowTex),e.setTexture(1,this.occlTex),e.setTexture(2,this.grainTex),e.setTexture(3,this.elevationTex),e.setTexture(4,this.mirror?.color??this.grainTex)};return{film:tt,lens:rt,sea:ut,fading:mt&&!h,busy:C||this.labels.starved||this.labels.fading||ge(this.shade)>0||!!h&&ge(this.sheet)>0,land:e=>{ht(e),ft(e)},solid:e=>{e.setTexture(3,this.elevationTex),h&&(e.setPipeline(this.pipes.terrain),this.bind(e,at),e.setTexture(0,this.surface),e.setVertexBuffer(0,h.v),e.setIndexBuffer(h.i,`uint16`),e.drawIndexed(h.count)),ht(e),e.setPipeline(this.q.detail?mt?this.pipes.rising:this.pipes.model:mt?this.pipes.plainRising:this.pipes.plain),this.drawModels(e,!1)},flat:e=>{h||pt(e)},gone:e=>{if(this.ghosts?.any)for(let[t,n]of[[this.pipes.ghostDepth,!1],[this.pipes.ghost,!1],[this.pipes.ghostLine,!0]])e.setTexture(3,this.elevationTex),e.setPipeline(t),this.ghosts.draws(e,n,(e,t)=>this.bind(e,t))},sky:e=>{this.q.weather&&i.rain+i.snow+i.fog>.02&&(e.setTexture(2,this.grainTex),e.setPipeline(this.pipes.weather),this.bind(e,0),e.draw(3))},names:dt}}bind(e,t){e.setUniforms(0,this.painting?this.hills.frame:this.frameBuf,0,un*4),e.setUniforms(1,this.drawBuf,t*fn,48)}drawModels(e,t=!0,n=!0,r=!1,i=!1,a=null){e.setIndexBuffer(this.modelI,`uint16`);for(let o of this.batches){if(o.airborne&&!n||r&&!o.shadow||i&&!o.wet)continue;let s=this.manifest.models[o.model],c=t||o.coarse?s.lo:s.hi,{indexCount:l,indexOffset:u}=a?.[o.model]??c;l&&(this.bind(e,o.draw),e.setVertexBuffer(0,this.modelV,c.vertexOffset),e.setVertexBuffer(1,o.buffer,o.offset),e.drawIndexed(l,u,o.count))}}near(e,t,n,r,i){let[a,o]=v(e,n,r,t.heightAt(n,r),t.width,t.height),s=i+60;return a>-s&&a<t.width+s&&o>-s&&o<t.height+s}lightMatrix(e,t,n){let r=[0,1,0],i=d([r[1]*e[2]-r[2]*e[1],r[2]*e[0]-r[0]*e[2],r[0]*e[1]-r[1]*e[0]]),a=[e[1]*i[2]-e[2]*i[1],e[2]*i[0]-e[0]*i[2],e[0]*i[1]-e[1]*i[0]],s=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],c=1e9,l=-1e9,u=1e9,f=-1e9,p=1e9,m=-1e9;for(let[n,r]of t)for(let t of[0,260]){let o=[n,r,t],d=s(o,i),h=s(o,a),g=s(o,e);t===0&&(c=Math.min(c,d),l=Math.max(l,d),u=Math.min(u,h),f=Math.max(f,h)),p=Math.min(p,g),m=Math.max(m,g)}c-=30,l+=60,u-=60,f+=60;let h=(l-c)/this.shadowTex.width,g=(f-u)/this.shadowTex.width,_=n.worldSize,v=n.x*_,y=-n.y*_,b=(e,t,n)=>Math.floor((e+t)/n)*n-t,x=l-c,S=f-u;c=b(c,(v*i[0]+y*i[1])%(h*65536),h),u=b(u,(v*a[0]+y*a[1])%(g*65536),g);let C=this.device.clipZ===`zero-to-one`,w=m-p+80,T=o(),E=2/x,D=2/S,O=(C?-1:-2)/w;for(let t=0;t<3;t++)T[t*4]=i[t]*E,T[t*4+1]=a[t]*D,T[t*4+2]=e[t]*O;return T[12]=-(c+x/2)*E,T[13]=-(u+S/2)*D,T[14]=C?(m+40)/w:(m+40)/w*2-1,T[15]=1,T}collect(e,t,n,r,i){let a=this.dyn,o=e.zoom,s=-e.bearing*Math.PI/180;a.length=0;let c=(n,r,i)=>this.near(t,e,n,r,i),l=(e,t,n,r,i,o={})=>{a.length<dn&&i>0&&a.push({model:e,x:t,y:n,rot:r,unit:i,span:0,lift:o.lift??0,anim:o.anim??0,tint:o.tint??Hn,mark:o.mark??0,airborne:!!o.airborne,front:o.front??1,shadow:o.shadow??!0})},u=[];for(let r of this.scene.nodes){let i=r.data;if(i.kind===`ghost`||(r.seen=!1,r.show<=.01))continue;let[d,f]=e.toWorld(i.x,i.y),p=a.length,h=this.city.rise?m(0,1,r.show):1,g=this.city.rise?1:r.show,_=this.scene.unit(r,this.sized,this.mpw)*g,y=Math.max(i.span*n*.6,i.radius*_)+i.height*_;if(!c(d,f,y))continue;let b=i.model===this.scene.dropped,x=b?0:r.marked?.42:r.selected?.22:r.matched?.14:r.hovered?.1:0,S=this.scene.forced(r),C=this.scene.hosted(i,this.sized),w=0,T=i.height;if(i.venue&&i.host&&C>0){let e=this.manifest.trades[i.venue],t=Math.cos(i.rot),a=Math.sin(i.rot),c=A(i.host,o,this.mpw,this.sized),u=I(this.sized,i.scale,c.wide,this.mpw),p=(le(i.along,i.host.w,c.wide,u)-i.along*n)*C,m=S?255:254;d+=t*p,f+=a*p,C<1&&l(this.manifest.bases[i.base].model,d,f,i.rot,_*(1-C),{tint:i.tint?[i.tint[0]/255,i.tint[1]/255,i.tint[2]/255]:Hn,front:m}),l(e.front,d,f,i.rot,u*g,{tint:this.tint(e.color),front:m,mark:x});let v=i.base===void 0?0:this.manifest.bases[i.base].top*_,y=(3.1+(F-3.1)*C)*_;d-=a*y,f+=t*y,w=v+(c.roof-v)*C,T=6.2,l(i.model,d,f,s,_,{lift:r.lift+w*h,front:255,mark:x,tint:Un})}else if(i.venue&&i.base!==void 0&&this.manifest.bases[i.base].lot){let e=this.manifest.bases[i.base],t=ce(this.sized,this.mpw)*g;l(e.model,d,f,i.rot,t,{front:S?255:254,mark:x}),d-=Math.sin(i.rot)*1.2*t,f+=Math.cos(i.rot)*1.2*t,w=e.top*t,T=6.2,l(i.model,d,f,s,_,{lift:r.lift+w*h,front:255,mark:x*.5,tint:Un})}else if(i.venue&&i.base!==void 0){let e=this.manifest.bases[i.base],t=this.manifest.trades[i.venue],n=r.marked?Un:i.tint?[i.tint[0]/255,i.tint[1]/255,i.tint[2]/255]:Hn,a=S?255:254;l(e.model,d,f,i.rot,_,{tint:n,mark:x,lift:r.lift,front:a}),l(t.front,d,f,i.rot,_,{tint:this.tint(t.color),lift:r.lift,front:a}),d-=Math.sin(i.rot)*3.1*_,f+=Math.cos(i.rot)*3.1*_,l(i.model,d,f,s,_,{lift:r.lift+e.top*_*h,front:255,mark:x*.5,tint:Un})}else a.push({model:i.model,airborne:!1,x:d,y:f,rot:r.temporary?s:i.rot,span:i.span*g,unit:_,lift:r.lift,anim:0,tint:Un,mark:x,shadow:!0,front:i.kind!==`landmark`||!i.span&&S?255:1,tall:i.kind===`landmark`&&(i.span||!S)?i.height*_:void 0});(r.selected||r.marked)&&!i.span&&!b&&l(this.halo,d,f,0,Math.max(3.4,Math.min(i.radius,7))*_/4.4,{anim:r.selected?4:0,tint:r.marked?Un:[1,.95,.8],lift:.5+w,front:w?254:1});for(let e=p;e<a.length;e++)a[e].show=h;let E=e.heightAt(d,f)+w*h,[D,O]=v(t,d,f,E,e.width,e.height),[,ee]=v(t,d,f,E+T*_*h+r.lift,e.width,e.height);r.seen=!0,r.sx=D,r.sy=O,r.top=ee,r.half=i.span?Math.max(24,i.span*n*.22):Math.max(10,Math.min(i.radius,9)*_*.85),!i.span&&r.show>.5&&u.push(d,f)}if(o>16.2)for(let[t,r,i]of this.manifest.entrances){let[a,s]=e.toWorld(t,r);c(a,s,30)&&l(this.entrance,a,s,i,Math.max(2.6,n*1.4)*Math.min(1,(o-16.2)/.4))}this.life.step(e,r,i,l,c,this.tiles.visible,(e,t,n)=>{for(let r=0;r<u.length;r+=2)if(Math.abs(u[r]-e)<n&&Math.abs(u[r+1]-t)<n&&Math.hypot(u[r]-e,u[r+1]-t)<n)return!1;return!0}),this.layBerths(),this.wave&&this.tide(this.wave),a.sort((e,t)=>Number(e.airborne)-Number(t.airborne)||e.model-t.model||Number(e.shadow)-Number(t.shadow));let d=this.pushDraw([0,0,1,0,1,n,1,1,o,o,0,0]),f=new DataView(this.dynData);for(let e=0;e<a.length;e++){let t=a[e],n=e*48;f.setFloat32(n,t.x,!0),f.setFloat32(n+4,-t.y,!0),f.setFloat32(n+8,t.rot,!0),f.setFloat32(n+12,-(t.show??1),!0),f.setFloat32(n+16,t.span,!0),f.setFloat32(n+20,0,!0),f.setFloat32(n+24,0,!0),f.setFloat32(n+28,t.unit,!0);for(let e=0;e<3;e++)f.setUint8(n+32+e,t.tint[e]*255);f.setUint8(n+35,255*(1-t.mark)),f.setUint8(n+36,t.front),f.setUint8(n+37,1),f.setUint8(n+38,1),f.setUint8(n+39,t.model*37&255),f.setFloat32(n+40,t.lift,!0),f.setFloat32(n+44,t.anim,!0);let r=this.batches[this.batches.length-1];r&&r.buffer===this.dynBuf&&r.model===t.model&&r.airborne===t.airborne?r.count++:this.batches.push({model:t.model,coarse:t.unit<(t.model>=this.bygone?5:this.trains.has(t.model)?3.3:1.4),airborne:t.airborne,shadow:t.shadow,buffer:this.dynBuf,offset:n,count:1,draw:d,wet:!0,full:!1})}a.length&&this.device.writeBuffer(this.dynBuf,0,new Uint8Array(this.dynData,0,a.length*48))}tide(e){let t=0;for(let n of this.dyn){let r=n.airborne?e.leaving?1-m(.1,.5,e.part):m(.5,.9,e.part):ze(e,n.x,n.y,n.tall?.2:Xn(n.x*.013+n.y*.017));r<=.01||(n.tall?n.lift-=(1-Math.min(1,r))*(n.tall+4):(n.unit*=r,n.span*=r,n.lift*=r),this.dyn[t++]=n)}this.dyn.length=t}layBerths(){let e=this.life.berths,t=e.reduce((e,t)=>e+t.x.length+2,0);if(this.berthCount=0,!t)return;t>this.berthRoom&&(this.berthV?.destroy(),this.berthI?.destroy(),this.berthRoom=t*2,this.berthV=this.device.createBuffer(`vertex`,this.berthRoom*56),this.berthI=this.device.createBuffer(`index`,this.berthRoom*24));let n=new ArrayBuffer(t*56),r=new Float32Array(n),i=new Uint8Array(n),a=new Uint32Array(t*6),o=0;for(let{x:t,y:n,width:s,tint:c,hidden:l}of e){let e=t.length,u=s/2,d=Math.hypot(t[0]-t[1],n[0]-n[1])/2,f=0;for(let s=-1;s<=e;s++){let p=Math.max(0,Math.min(e-1,s)),m=Math.max(0,p-1),h=Math.min(e-1,p+1),g=t[h]-t[m],_=n[h]-n[m],v=Math.hypot(g,_)||1,y=s<0?-d/v:s===e?d/v:0;s>=0&&(f+=s===0||s===e?d:Math.hypot(t[s]-t[s-1],n[s]-n[s-1]));for(let e of[-1,1]){let a=o*7;r[a]=t[p]+g*y-_/v*u*e,r[a+1]=n[p]+_*y+g/v*u*e,r[a+2]=u*e,r[a+3]=f,r[a+5]=u;for(let e=0;e<3;e++)i[a*4+24+e]=c[e]*255;i[a*4+27]=l*255,o++}s>=0&&(a.set([o-4,o-3,o-2,o-3,o-1,o-2],this.berthCount),this.berthCount+=6)}for(let t=o-(e+2)*2;t<o;t++)r[t*7+4]=f}this.device.writeBuffer(this.berthV,0,i),this.device.writeBuffer(this.berthI,0,a)}tint(e){let t=this.tints.get(e);return t||this.tints.set(e,t=we(e)),t}layoutStreets(e,t){let n=[],r=e.zoom,i=b(r,this.mpw),a=e.width,o=e.height,{right:s,fwd2:c}=e.basis(),[l,u]=[o,0].map(t=>{let[n,r]=e.plane(a/2,t);return n*c[0]+r*c[1]}),d=(e,t)=>{let n=e*c[0]+t*c[1];return n>l*.42&&n<u*.42};if(r>16&&this.q.streets)for(let c of this.tiles.visible){let l=1/2**c.z;for(let[u,f,p,m,h,g]of c.head.streets){let _=ye(g,r);if(_<12.5)continue;let[y,b]=e.toWorld((c.x+f)*l,(c.y+p)*l);if(!this.near(t,e,y,b,40)||this.blurred(r)>.5&&!d(y,b))continue;let x=this.words.get(u);x||this.words.set(u,x={text:u,x:0,y:0,kind:`street`,min:16,max:24,rank:9});let S=Math.cos(m),C=Math.sin(m);S*s[0]+C*s[1]<0&&(S=-S,C=-C),n.push({label:x,place:(e,n)=>{let r=Math.max(.72,Math.min(1.5,_*.62/n)),s=e*r/2,c=n*r/2;if(s*2>h*i*.96)return null;let l=(e,n)=>v(t,y+S*e-C*n,b+C*e+S*n,0,a,o);return[l(-s,c),l(s,c),l(-s,-c),l(s,-c)].flatMap(e=>[e[0],e[1]])}})}}this.labels.layoutGround(n)}layoutTracks(e,t){if(!this.tracks)return;let n=[],r=e.zoom,i=b(r,this.mpw),a=e.width,o=e.height,{right:s}=e.basis();r>11.3&&this.tracks.named(r,(c,l,u,d,f)=>{let[p,m]=e.toWorld(l,u);if(!this.near(t,e,p,m,40))return;let h=Math.cos(d),g=-Math.sin(d);h*s[0]+g*s[1]<0&&(h=-h,g=-g),n.push({label:c,place:(e,n)=>{let s=e/2,c=n/2,l=c+y(_e,r)*.6+1;if(e>f*i*1.05)return null;let u=(e,n)=>v(t,p+h*e-g*n,m+g*e+h*n,0,a,o);return[u(-s,l+c),u(s,l+c),u(-s,l-c),u(s,l-c)].flatMap(e=>[e[0],e[1]])}})}),this.labels.layoutAbove(n)}layoutLabels(e,t,n,r){let i=e.zoom,a=e.width,o=e.height,s=[];if(this.labels.setTheme(n),this.layoutStreets(e,t),i>yn){for(let n of this.life.drawn)if(n.kind===`train`&&!n.sunk&&this.net.routes.has(n.route)){let r=this.signs.get(n.route);r||this.signs.set(n.route,r={text:n.route,x:0,y:0,kind:`train`,min:0,max:24,rank:0,routes:[n.route]});let[i,c]=v(t,n.x,n.y,e.heightAt(n.x,n.y)+n.top,a,o);i>-20&&c>-20&&i<a+20&&c<o+20&&s.push({label:r,x:i,y:c-4,rank:0})}}let c=[],l=e=>(i<e.min||i>e.max)&&this.labels.has(e);for(let n of this.scene.labels){let r=l(n);if(!r&&(i<n.min||i>n.max))continue;let[u,d]=e.toWorld(n.x,n.y);if(Math.abs(u)>a*1.6||Math.abs(d)>o*2.2)continue;let[f,p]=v(t,u,d,e.heightAt(u,d),a,o);f<-120||p<-30||f>a+120||p>o+30||(r?c:s).push({label:n,x:f,y:p,rank:n.rank})}let u=this.env.focus>.5;for(let t of this.scene.nodes){if(!t.seen||t.show<.5)continue;let n=this.scene.forced(t),r=t.data,a=this.scene.unit(t,this.sized,this.mpw),o=n?t.labels.find(e=>e.kind!==`bullets`):void 0;for(let l of o?[o]:t.labels){let d=!o&&(i<l.min||i>l.max||l.kind===`bullets`&&i<bn);if(d&&!this.labels.has(l))continue;let f=r.span?3*a:r.host||r.base!==void 0&&this.manifest.bases[r.base].lot?3.3*a:Math.min(r.radius,7)*.72*a;(d?c:s).push({label:l,x:t.sx,y:t.sy+f*Math.cos(e.pitch)+(l.kind===`sign`||l.kind===`bullets`?10:11),rank:n?-2:u&&r.station===void 0?9:l.rank})}}let d=i<13.5?this.scene.nodes.filter(e=>e.seen&&e.data.kind===`landmark`&&!e.data.span&&e.show>.5).map(e=>[e.sx-e.half*.7,e.top,e.sx+e.half*.7,e.sy]):[],f=`${e.x},${e.y},${e.zoom},${e.bearing},${e.tilt}`,p=i>17.4?this.scene.nodes.filter(e=>e.seen&&e.show>.5&&e.data.venue).map(e=>[e.sx-e.half*.55,e.top+(e.sy-e.top)*.3,e.sx+e.half*.55,e.sy]):[];this.labels.layout(s,a,o,d,f!==this.stood,r,c,p),this.layoutTracks(e,t),this.stood=f}},Yn=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Xn=e=>e-Math.floor(e);function Zn(e,t){let n=o();return n[0]=n[5]=n[10]=e.ws/t.worldSize,n[12]=(t.x-e.x)*e.ws,n[13]=-(t.y-e.y)*e.ws,n[15]=1,n}function Qn(e,t){let n=0,r=e.length;for(;n<r;){let i=n+r>>1;e[i]<t?n=i+1:r=i}return n}function $n(e){let t=(e,t,n)=>{let r=e*374761393+t*668265263+n*0x7fffffff|0;return r=Math.imul(r^r>>>13,0x4bf19f61),((r^r>>>16)>>>0)/4294967296},n=(n,r,i,a)=>{let o=n/e*i,s=r/e*i,c=Math.floor(o),l=Math.floor(s),u=e=>e*e*e*(e*(e*6-15)+10),d=u(o-c),f=u(s-l),p=(e,n)=>t((e%i+i)%i,(n%i+i)%i,a);return(p(c,l)*(1-d)+p(c+1,l)*d)*(1-f)+(p(c,l+1)*(1-d)+p(c+1,l+1)*d)*f},r=(e,t,r,i,a)=>{let o=0,s=.5,c=0;for(let l=0;l<i;l++)o+=n(e,t,r<<l,a+l)*s,c+=s,s*=.5;return o/c},i=new Float32Array(e*e);for(let t=0;t<e;t++)for(let a=0;a<e;a++)i[t*e+a]=r(a,t,8,3,11)*.75+n(a,t,40,71)*.25;let a=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let o=0;o<e;o++){let s=(t,n)=>i[(n+e)%e*e+(t+e)%e],c=(t*e+o)*4;a[c]=r(o,t,4,4,3)*255,a[c+1]=(n(o,t,64,31)*.55+n(o,t,24,47)*.45)*255,a[c+2]=127.5+Math.max(-1,Math.min(1,(s(o-1,t)-s(o+1,t))*7))*127,a[c+3]=127.5+Math.max(-1,Math.min(1,(s(o,t-1)-s(o,t+1))*7))*127}return a}var er={berth:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2);
    float r = i.size.y;
    float d_1 = (length(vec2(i.at.x, (i.at.y - clamp(i.at.y, r, max(r, (i.size.x - r)))))) - r);
    float _e18 = fwidth(d_1);
    float aa = max(_e18, 0.001);
    float rim = (0.5 + (0.16 * r));
    float cover = (1.0 - smoothstep(-(aa), 0.0, d_1));
    float core = (1.0 - smoothstep(-(aa), 0.0, (d_1 + rim)));
    float night = _group_0_binding_0_fs.env.y;
    vec3 edge = mix(vec3(1.0, 0.97, 0.9), ((i.color.xyz * 0.6) + vec3(0.35)), night);
    vec3 dark = mix(vec3(0.13, 0.09, 0.08), (i.color.xyz * 0.16), 0.45);
    vec3 c = mix(edge, dark, core);
    float a = mix((core * 0.8), cover, i.color.w);
    float _e73 = _group_0_binding_0_fs.tide.y;
    _fs2p_location0 = (vec4((c * a), a) * (1.0 - _e73));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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

`},uniforms:[{name:`UB1_vs`,slot:1},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_0_fs`,slot:0}]},bygone:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    float along;
    float kind;
    vec3 color;
    vec2 world;
    float half_width;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
layout(location = 2) in vec2 _p2vs_location2;
layout(location = 3) in vec3 _p2vs_location3;
layout(location = 4) in vec4 _p2vs_location4;
smooth out vec2 _vs2fs_location0;
smooth out float _vs2fs_location1;
flat out float _vs2fs_location2;
smooth out vec3 _vs2fs_location3;
smooth out vec2 _vs2fs_location4;
flat out float _vs2fs_location5;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_4 = (q.y >= 0.0);
    } else {
        local_4 = false;
    }
    bool _e35 = local_4;
    if (_e35) {
        local_5 = (q.x < 1.0);
    } else {
        local_5 = false;
    }
    bool _e42 = local_5;
    if (_e42) {
        local_6 = (q.y < 1.0);
    } else {
        local_6 = false;
    }
    bool _e49 = local_6;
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
    VOut o = VOut(vec4(0.0), vec2(0.0), 0.0, 0.0, vec3(0.0), vec2(0.0), 0.0);
    float hw = 0.0;
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    vec2 w = vec2(0.0);
    bool stop = (misc.z > 3.5);
    float zoom = _group_0_binding_0_vs.params.x;
    float _e16 = _group_0_binding_1_vs.size.x;
    hw = (_e16 * ((misc.z > 1.5) ? 0.42 : 0.5));
    if ((misc.z > 2.5)) {
        local = !(stop);
    } else {
        local = false;
    }
    bool horse = local;
    if (horse) {
        float _e36 = _group_0_binding_1_vs.size.x;
        hw = ((_e36 * 0.34) * smoothstep(13.4, 14.2, zoom));
    }
    if ((misc.z > 0.5)) {
        local_1 = !(horse);
    } else {
        local_1 = false;
    }
    bool _e50 = local_1;
    if (_e50) {
        local_2 = !(stop);
    } else {
        local_2 = false;
    }
    bool _e55 = local_2;
    if (_e55) {
        float _e56 = hw;
        float _e57 = hw;
        float _e61 = _group_0_binding_1_vs.size.y;
        hw = mix(_e56, max(_e57, (2.2 * _e61)), smoothstep(14.2, 15.4, zoom));
    }
    if (stop) {
        float _e72 = _group_0_binding_1_vs.size.x;
        hw = ((_e72 * 0.78) * smoothstep(12.2, 13.4, zoom));
    }
    float _e79 = hw;
    float _e82 = hw;
    float over = ((_e79 + 0.75) / max(_e82, 0.01));
    vec2 _e86 = tile_to_world(pos);
    float _e91 = hw;
    float _e95 = hw;
    w = (_e86 + ((vec2(ext.x, -(ext.y)) * (_e91 + 0.75)) * ((_e95 < 0.05) ? 0.0 : 1.0)));
    vec2 _e104 = w;
    float _e112 = _group_0_binding_1_vs.size.x;
    w = (_e104 + (vec2(slot.x, -(slot.y)) * _e112));
    mat4x4 _e118 = _group_0_binding_0_vs.view_proj;
    vec2 _e119 = w;
    o.pos = (_e118 * vec4(_e119, 0.0, 1.0));
    o.uv = ((stop ? ext : vec2(misc.x, 0.0)) * over);
    float _e135 = _group_0_binding_1_vs.origin.z;
    o.along = (misc.y * exp2(floor(log2((_e135 / 7.0)))));
    o.kind = misc.z;
    o.color = color.xyz;
    vec2 _e147 = w;
    o.world = _e147;
    float _e149 = hw;
    o.half_width = _e149;
    VOut _e150 = o;
    gl_Position = _e150.pos;
    _vs2fs_location0 = _e150.uv;
    _vs2fs_location1 = _e150.along;
    _vs2fs_location2 = _e150.kind;
    _vs2fs_location3 = _e150.color;
    _vs2fs_location4 = _e150.world;
    _vs2fs_location5 = _e150.half_width;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    float along;
    float kind;
    vec3 color;
    vec2 world;
    float half_width;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in vec2 _vs2fs_location0;
smooth in float _vs2fs_location1;
flat in float _vs2fs_location2;
smooth in vec3 _vs2fs_location3;
smooth in vec2 _vs2fs_location4;
flat in float _vs2fs_location5;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_4 = (q.y >= 0.0);
    } else {
        local_4 = false;
    }
    bool _e35 = local_4;
    if (_e35) {
        local_5 = (q.x < 1.0);
    } else {
        local_5 = false;
    }
    bool _e42 = local_5;
    if (_e42) {
        local_6 = (q.y < 1.0);
    } else {
        local_6 = false;
    }
    bool _e49 = local_6;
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
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5);
    vec3 c = vec3(0.0);
    bool local_3 = false;
    float d_1 = length(i.uv);
    float aa = (1.0 / max(i.half_width, 0.5));
    float zoom = _group_0_binding_0_fs.params.x;
    float _e13 = ground_share(i.world);
    float t = (abs((fract(i.along) - 0.5)) * 2.0);
    float _e24 = _group_0_binding_1_fs.origin.z;
    float grown = fract(log2((_e24 / 7.0)));
    float nz = sqrt(max(0.0, (1.0 - min((d_1 * d_1), 1.0))));
    vec3 cream = vec3(0.97, 0.93, 0.84);
    if ((i.kind > 3.5)) {
        float a = (1.0 - smoothstep((1.0 - aa), (1.0 + (aa * 0.5)), d_1));
        vec3 c_1 = mix(cream, (i.color * 0.75), smoothstep((0.62 - aa), (0.62 + aa), d_1));
        _fs2p_location0 = (vec4((c_1 * a), a) * _e13);
        return;
    }
    float alpha = ((1.0 - smoothstep((1.0 - aa), (1.0 + (aa * 0.5)), d_1)) * mix(0.92, 0.6, smoothstep(16.2, 17.6, zoom)));
    c = (i.color * (0.78 + (0.3 * nz)));
    if ((i.kind > 0.5)) {
        local_3 = (i.kind < 2.5);
    } else {
        local_3 = false;
    }
    bool _e97 = local_3;
    if (_e97) {
        float tie = max(smoothstep(0.62, 0.8, t), (smoothstep(0.38, 0.2, t) * grown));
        float much = smoothstep(12.6, 13.8, zoom);
        float two = smoothstep(14.8, 15.8, zoom);
        float across = abs((abs(d_1) - 0.51));
        float bed = mix(1.0, smoothstep((0.36 + aa), 0.36, across), two);
        float rail = ((smoothstep((0.05 + aa), 0.05, abs((across - 0.2))) * two) * smoothstep(3.0, 7.0, i.half_width));
        vec3 _e135 = c;
        vec3 _e136 = c;
        c = mix(_e135, ((i.kind > 1.5) ? cream : (_e136 * 0.62)), ((((bed * tie) * much) * ((i.kind > 1.5) ? 0.8 : 0.75)) * ((i.kind > 1.5) ? mix(smoothstep(0.95, 0.6, d_1), 1.0, two) : 1.0)));
        vec3 _e164 = c;
        c = mix(_e164, vec3(0.25, 0.22, 0.21), (rail * 0.8));
    }
    vec3 _e172 = c;
    _fs2p_location0 = (vec4((_e172 * alpha), alpha) * _e13);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[]},edge:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_1 = (q.y >= 0.0);
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = (q.x < 1.0);
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = (q.y < 1.0);
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_1 = (q.y >= 0.0);
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = (q.x < 1.0);
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = (q.y < 1.0);
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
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
    bool local = false;
    vec3 c = vec3(0.0);
    float a = 0.0;
    float _e2 = ground_share(i.world);
    if (!((_e2 <= 0.0))) {
        bool _e9 = world_in_part(i.world);
        local = !(_e9);
    } else {
        local = true;
    }
    bool _e12 = local;
    if (_e12) {
        discard;
    }
    if ((i.mode == 1u)) {
        float shallow = (((1.0 - i.t) * (1.0 - i.t)) * 0.55);
        float ph = ((i.world.x * 0.021) - (i.world.y * 0.017));
        float _e37 = _group_0_binding_0_fs.env.x;
        float _e49 = _group_0_binding_0_fs.env.x;
        float at = ((0.46 + (0.16 * sin(((_e37 * 0.9) + ph)))) + (0.05 * sin(((_e49 * 1.7) - (ph * 2.3)))));
        float _e72 = _group_0_binding_0_fs.env.x;
        float foam = ((smoothstep(0.05, 0.0, (abs((i.t - at)) - 0.02)) * 0.4) * (0.6 + (0.4 * cos(((_e72 * 0.9) + ph)))));
        float shade = (smoothstep(0.22, 0.0, i.t) * 0.38);
        c = (vec3(0.66, 0.92, 0.9) * shallow);
        a = shallow;
        vec3 _e95 = c;
        c = ((_e95 * (1.0 - foam)) + (vec3(0.97, 1.0, 0.98) * foam));
        float _e105 = a;
        float _e106 = a;
        a = (_e105 + (foam * (1.0 - _e106)));
        vec3 _e111 = c;
        c = ((_e111 * (1.0 - shade)) + (vec3(0.1, 0.28, 0.36) * shade));
        float _e121 = a;
        float _e122 = a;
        a = (_e121 + (shade * (1.0 - _e122)));
        vec3 _e127 = c;
        float _e131 = _group_0_binding_0_fs.env.y;
        float _e136 = a;
        _fs2p_location0 = (vec4((_e127 * mix(1.0, 0.42, _e131)), _e136) * _e2);
        return;
    }
    float roll = (1.0 - i.t);
    vec4 _e146 = _group_0_binding_0_fs.sun_dir;
    float lit = dot(-(i.normal), normalize(_e146.xy));
    float hi = ((max(lit, 0.0) * roll) * 0.55);
    float lo = ((max(-(lit), 0.0) * roll) * 0.34);
    float rim = (smoothstep(0.3, 0.0, i.t) * 0.12);
    float a_1 = ((hi + lo) + rim);
    vec3 c_1 = ((vec3(1.0, 0.98, 0.88) * hi) + (vec3(0.3, 0.22, 0.2) * (lo + rim)));
    float _e184 = _group_0_binding_0_fs.env.y;
    _fs2p_location0 = (vec4((c_1 * mix(1.0, 0.45, _e184)), a_1) * _e2);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec2 on_tile;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in ivec2 _p2vs_location0;
layout(location = 1) in uvec4 _p2vs_location1;
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out uint _vs2fs_location2;
smooth out vec2 _vs2fs_location3;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_1 = (q.y >= 0.0);
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = (q.x < 1.0);
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = (q.y < 1.0);
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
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
    VOut o = VOut(vec4(0.0), vec3(0.0), vec2(0.0), 0u, vec2(0.0));
    vec2 _e7 = tile_to_world((vec2(pos) / vec2(8192.0)));
    mat4x4 _e11 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e11 * vec4(_e7, 0.0, 1.0));
    vec4 _e21 = _group_0_binding_0_vs.fill_color[kind.x];
    o.color = _e21.xyz;
    float _e29 = _group_0_binding_0_vs.fill_style[kind.x].x;
    o.pattern = uint(_e29);
    o.world = _e7;
    o.on_tile = (vec2(pos) / vec2(8192.0));
    VOut _e37 = o;
    gl_Position = _e37.pos;
    _vs2fs_location0 = _e37.color;
    _vs2fs_location1 = _e37.world;
    _vs2fs_location2 = _e37.pattern;
    _vs2fs_location3 = _e37.on_tile;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec2 on_tile;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

uniform highp sampler2D _group_1_binding_4_fs;

uniform highp sampler2D _group_1_binding_8_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
flat in uint _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_1 = (q.y >= 0.0);
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = (q.x < 1.0);
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = (q.y < 1.0);
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

vec4 grain4_(vec2 xy, float k_1) {
    float _e5 = _group_0_binding_0_fs.fall.w;
    if ((_e5 < 0.5)) {
        return vec4(0.5);
    }
    float _e15 = _group_0_binding_0_fs.grain_a.z;
    vec4 _e19 = _group_0_binding_0_fs.grain_a;
    vec4 a = texture(_group_1_binding_4_fs, vec2((((xy * _e15) + _e19.xy) * k_1)));
    float _e29 = _group_0_binding_0_fs.grain_b.z;
    vec4 _e33 = _group_0_binding_0_fs.grain_b;
    vec4 b = texture(_group_1_binding_4_fs, vec2((((xy * _e29) + _e33.xy) * k_1)));
    float _e41 = _group_0_binding_0_fs.grain_a.w;
    return mix(a, b, _e41);
}

vec4 swell(vec2 xy_1, float k_2, vec2 drift) {
    float _e6 = _group_0_binding_0_fs.fall.w;
    if ((_e6 < 0.5)) {
        return vec4(0.5);
    }
    float _e16 = _group_0_binding_0_fs.grain_a.z;
    vec4 _e20 = _group_0_binding_0_fs.grain_a;
    vec4 a_1 = texture(_group_1_binding_4_fs, vec2(((((xy_1 * _e16) + _e20.xy) * k_2) + drift)));
    float _e31 = _group_0_binding_0_fs.grain_b.z;
    vec4 _e35 = _group_0_binding_0_fs.grain_b;
    vec4 b_1 = texture(_group_1_binding_4_fs, vec2(((((xy_1 * _e31) + _e35.xy) * k_2) + drift)));
    float f = _group_0_binding_0_fs.grain_a.w;
    return (vec4(0.5) + ((mix(a_1, b_1, f) - vec4(0.5)) / vec4(sqrt(((f * f) + ((1.0 - f) * (1.0 - f)))))));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    bool local = false;
    vec3 c = vec3(0.0);
    vec4 m = vec4(0.0);
    float k = -2.0;
    float _e2 = ground_share(i.world);
    if (!((_e2 <= 0.0))) {
        bool _e9 = world_in_part(i.world);
        local = !(_e9);
    } else {
        local = true;
    }
    bool _e12 = local;
    if (_e12) {
        discard;
    }
    vec4 _e15 = grain4_(i.world, 1.0);
    vec4 _e18 = grain4_(i.world, 4.0);
    c = i.color;
    if ((i.pattern == 1u)) {
        float t = _group_0_binding_0_fs.env.x;
        vec4 _e35 = swell(i.world, 1.0, fract((t * vec2(0.02, 0.0086))));
        vec4 _e44 = swell(i.world, 4.0, -(fract((t * vec2(0.048, 0.072)))));
        vec2 n = (((_e35.zw - vec2(0.5)) * 1.6) + ((_e44.zw - vec2(0.5)) * 0.7));
        vec4 _e60 = _group_0_binding_0_fs.sun_dir;
        float lit = dot(n, _e60.xy);
        vec3 _e63 = c;
        vec3 _e64 = c;
        c = mix(_e63, (_e64 * vec3(0.8, 0.92, 0.98)), smoothstep(0.35, 0.75, _e15.x));
        vec3 _e75 = c;
        float _e84 = _group_0_binding_0_fs.env.y;
        c = (_e75 + ((vec3(0.9, 1.0, 1.0) * lit) * mix(0.14, 0.06, _e84)));
        vec3 _e90 = c;
        float _e104 = _group_0_binding_0_fs.env.y;
        c = (_e90 + ((vec3(0.12) * smoothstep(0.62, 0.8, (lit + (_e35.x * 0.45)))) * (1.0 - (_e104 * 0.5))));
        float _e114 = _group_0_binding_0_fs.cloud_b.w;
        if ((_e114 > 0.0)) {
            float night = _group_0_binding_0_fs.env.y;
            float _e130 = _group_0_binding_0_fs.params.z;
            vec2 at = (i.pos.xy + ((n * vec2(12.0, 20.0)) * _e130));
            float _e139 = _group_0_binding_0_fs.params.z;
            float reach = (mix(3.0, 9.0, night) * _e139);
            vec4 _e143 = _group_0_binding_0_fs.viewport;
            float _e148 = _group_0_binding_0_fs.params.z;
            vec2 one = (vec2(1.0) / (_e143.xy * _e148));
            bool loop_init = true;
            while(true) {
                if (!loop_init) {
                    float _e184 = k;
                    k = (_e184 + 1.0);
                }
                loop_init = false;
                float _e158 = k;
                if ((_e158 <= 2.1)) {
                } else {
                    break;
                }
                {
                    vec4 _e161 = m;
                    float _e164 = k;
                    float _e169 = k;
                    vec4 _e175 = textureLod(_group_1_binding_8_fs, vec2(((at + vec2(((_e164 * n.y) * 3.0), (_e169 * reach))) * one)), 0.0);
                    float _e176 = k;
                    m = (_e161 + (_e175 * (0.28 - (abs(_e176) * 0.04))));
                }
            }
            vec4 _e187 = m;
            m = (_e187 / vec4(1.16));
            vec4 _e193 = _group_0_binding_0_fs.eye;
            vec3 v = normalize((_e193.xyz - vec3(i.world, 0.0)));
            float flat_on = pow((1.0 - clamp(dot(v, normalize(vec3((n * 0.5), 1.0))), 0.0, 1.0)), 2.0);
            vec3 _e213 = c;
            float _e225 = m.w;
            c = (_e213 + ((mix(vec3(0.1, 0.12, 0.1), vec3(0.13, 0.22, 0.42), night) * flat_on) * (1.0 - _e225)));
            vec4 _e232 = _group_0_binding_0_fs.sun_dir;
            float glint = smoothstep(0.5, 0.95, (dot(n, normalize(_e232.xy)) + (_e44.x * 0.45)));
            vec3 _e243 = c;
            c = (_e243 + (((vec3(0.3, 0.4, 0.62) * glint) * smoothstep(0.7, 1.0, night)) * 0.35));
            vec4 _e256 = m;
            float _e259 = m.w;
            vec3 seen = (_e256.xyz / vec3(max(_e259, 0.001)));
            vec3 _e264 = c;
            float _e266 = m.w;
            c = mix(_e264, seen, ((_e266 * mix(0.46, 0.55, night)) * (0.8 + (0.4 * _e44.y))));
            vec3 _e278 = c;
            float _e286 = m.w;
            c = (_e278 + (((((seen * seen) * vec3(1.0, 0.86, 0.66)) * _e286) * night) * (0.75 + glint)));
        }
    } else {
        if ((i.pattern == 2u)) {
            vec3 _e296 = c;
            c = (_e296 * ((1.0 + ((_e15.x - 0.5) * 0.22)) + ((_e18.y - 0.5) * 0.14)));
            vec3 _e311 = c;
            vec3 _e312 = c;
            c = mix(_e311, (_e312 * vec3(1.07, 1.03, 0.82)), (smoothstep(0.45, 0.7, _e15.y) * 0.7));
        } else {
            if ((i.pattern == 3u)) {
                vec3 _e328 = c;
                c = (_e328 * (1.0 + ((_e18.x - 0.5) * 0.1)));
            } else {
                if ((i.pattern >= 6u)) {
                    float _e361 = _group_0_binding_1_fs.origin.z;
                    float across = (((i.pattern == 7u) ? (i.on_tile.y - (i.on_tile.x * 0.5)) : (i.on_tile.x + (i.on_tile.y * 0.5))) * _e361);
                    float _e366 = _group_0_binding_0_fs.params.x;
                    float level = ((_e366 + 9.0) - 2.807355);
                    float _e374 = _group_0_binding_0_fs.params.x;
                    float period = (512.0 * exp2((_e374 - floor(level))));
                    float wobble = ((_e18.y - 0.5) * 0.25);
                    float ridge = mix((0.5 + (0.5 * cos((((across / period) + wobble) * 6.2832)))), (0.5 + (0.5 * cos((((across / period) + wobble) * 12.5664)))), smoothstep(0.2, 1.0, fract(level)));
                    vec3 _e408 = c;
                    c = (_e408 * ((0.9 + (0.17 * ridge)) + ((_e15.x - 0.5) * 0.2)));
                    vec3 _e420 = c;
                    vec3 _e421 = c;
                    c = mix(_e420, (_e421 * vec3(0.93, 1.06, 0.86)), (smoothstep(0.45, 0.7, _e15.y) * 0.7));
                } else {
                    if ((i.pattern == 4u)) {
                        vec3 _e437 = c;
                        c = (_e437 * ((1.0 + ((_e18.y - 0.5) * 0.16)) + ((_e15.x - 0.5) * 0.1)));
                    } else {
                        vec3 _e452 = c;
                        c = (_e452 * ((1.0 + ((_e15.x - 0.5) * 0.07)) + ((_e18.y - 0.5) * 0.06)));
                    }
                }
            }
        }
    }
    float _e470 = _group_0_binding_0_fs.sky.w;
    if ((_e470 > 0.0)) {
        vec3 _e473 = c;
        vec3 _e474 = c;
        float _e489 = _group_0_binding_0_fs.sky.w;
        c = mix(_e473, (vec3(dot(_e474, vec3(0.3, 0.59, 0.11))) * vec3(0.94, 0.95, 1.0)), (_e489 * 0.55));
    }
    vec3 _e493 = c;
    _fs2p_location0 = (vec4(_e493, 1.0) * _e2);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_4_fs`,slot:2},{name:`_group_1_binding_8_fs`,slot:4}]},ghost:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec2 state;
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
flat out vec2 _vs2fs_location5;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_1 = (q.y >= 0.0);
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = (q.x < 1.0);
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = (q.y < 1.0);
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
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

vec2 standing(VIn v_1) {
    bool local_4 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_4 = (v_1.ipos.w <= 0.0);
    } else {
        local_4 = true;
    }
    bool _e15 = local_4;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_vs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_1 = (1.0 - u_2);
    return vec2((1.0 - ((w_1 * w_1) * w_1)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_1)));
}

float snug_fit(VIn v_2) {
    bool local_5 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_5 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_5 = true;
    }
    bool _e31 = local_5;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_vs.size.z;
    float _e22 = _group_0_binding_1_vs.size.y;
    float _e27 = _group_0_binding_1_vs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_6 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_6 = (_e1.x <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e13 = local_6;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_vs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_4;
    p_4 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_4.x;
        float _e106 = p_4.y;
        float _e108 = p_4.z;
        float _e112 = p_4.z;
        float _e114 = p_4.y;
        float _e118 = p_4.x;
        p_4 = vec3(_e104, (_e106 - (_e108 * r)), (((_e112 + (_e114 * r)) + (_e118 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_4.z;
            float _e137 = p_4.y;
            p_4.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_4;
                float _e162 = p_4.z;
                p_4 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e175 = p_4;
                    float _e184 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e175 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e195 = p_4.z;
    p_4.z = (_e195 + v_4.iextra.x);
    float c_1 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_4.x;
    float _e212 = p_4.y;
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    xy = (_e207 + vec2(((_e209 * c_1) - (_e212 * s_1)), ((_e216 * s_1) + (_e219 * c_1))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy;
        float _e240 = p_4.z;
        float _e247 = _group_0_binding_0_vs.sky.z;
        xy = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy;
    float _e252 = p_4.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_7 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_7 = (v_5.idims.z <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_8 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_8 = (v_6.idims.z <= 0.0);
    } else {
        local_8 = true;
    }
    bool _e15 = local_8;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_vs.size.z;
    float _e33 = _group_0_binding_1_vs.size.y;
    float _e38 = _group_0_binding_1_vs.size.w;
    float _e43 = _group_0_binding_1_vs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_2 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_2) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_2)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_10 = (v_9.anchor.w < 0.004);
        } else {
            local_10 = false;
        }
        bool _e22 = local_10;
        if (_e22) {
            local_11 = (v_9.color.w < 0.5);
        } else {
            local_11 = false;
        }
        bool _e30 = local_11;
        if (_e30) {
            local_12 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_12 = false;
        }
        bool _e39 = local_12;
        if (_e39) {
            local_13 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_13 = false;
        }
        bool _e48 = local_13;
        local_9 = _e48;
    } else {
        local_9 = true;
    }
    bool _e50 = local_9;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_4 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_4 * c_4) * ((c_4 * 0.305306) + vec3(0.682171))) + (c_4 * 0.012523));
}

float height_at(vec2 p_5) {
    float _e4 = _group_0_binding_0_vs.grain_b.w;
    if ((_e4 == 0.0)) {
        return 0.0;
    }
    float _e11 = _group_0_binding_0_vs.eye.w;
    float _e15 = _group_0_binding_0_vs.sun_color.w;
    float _e20 = _group_0_binding_0_vs.sky_color.w;
    vec2 uv = (vec2(_e11, _e15) + ((p_5 * _e20) * vec2(1.0, -1.3333334)));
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
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec2(0.0), 0u, vec2(0.0));
    vec3 _e3 = model_normal(v);
    o.normal = _e3;
    vec3 _e5 = model_whole(v);
    vec3 _e7 = o.normal;
    float _e11 = _group_0_binding_1_vs.misc.x;
    o.world = (_e5 + (_e7 * _e11));
    vec3 _e15 = o.world;
    vec2 _e18 = tile_to_world(v.ipos.xy);
    float _e19 = height_at(_e18);
    vec3 raised = (_e15 + vec3(0.0, 0.0, _e19));
    mat4x4 _e27 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e27 * vec4(raised, 1.0));
    o.color = vec4(v.color.xyz, v.normal.w);
    o.material = uint(((v.anchor.w * 127.0) + 0.5));
    o.uv = (vec2(v.uv) / vec2(256.0));
    o.state = vec2(v.itint.x, (1.0 - v.itint.w));
    VOut _e59 = o;
    gl_Position = _e59.pos;
    _vs2fs_location0 = _e59.world;
    _vs2fs_location1 = _e59.normal;
    _vs2fs_location2 = _e59.color;
    _vs2fs_location3 = _e59.uv;
    _vs2fs_location4 = _e59.material;
    _vs2fs_location5 = _e59.state;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec2 state;
};
const float BUILDING_BASE = 10.0;

layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec4 _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
flat in uint _vs2fs_location4;
flat in vec2 _vs2fs_location5;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_1 = (q.y >= 0.0);
    } else {
        local_1 = false;
    }
    bool _e35 = local_1;
    if (_e35) {
        local_2 = (q.x < 1.0);
    } else {
        local_2 = false;
    }
    bool _e42 = local_2;
    if (_e42) {
        local_3 = (q.y < 1.0);
    } else {
        local_3 = false;
    }
    bool _e49 = local_3;
    return _e49;
}

bool world_in_part(vec2 w) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w.x - _e5), (_e10 - w.y)) / vec2(_e17)));
    return _e20;
}

float grow_factor(float birth) {
    vec4 count = vec4(0.0);
    int i_1 = 0;
    if ((birth <= 0.0)) {
        return -(birth);
    }
    float _e7 = _group_0_binding_0_fs.rise.x;
    if ((_e7 == 0.0)) {
        float _e13 = _group_0_binding_1_fs.misc.x;
        float _e18 = _group_0_binding_1_fs.misc.y;
        float t = clamp(((_e13 - birth) / _e18), 0.0, 1.0);
        float u = (1.0 - t);
        return ((1.0 - ((u * u) * u)) + (((0.22 * t) * u) * u));
    }
    float _e37 = _group_0_binding_1_fs.misc.x;
    if ((birth < _e37)) {
        return 1.0;
    }
    float _e43 = _group_0_binding_1_fs.misc.y;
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
            vec4 _e63 = _group_0_binding_0_fs.zoom_history[_e61];
            count = (_e54 + mix(vec4(0.0), vec4(1.0), greaterThan(_e63, vec4(birth))));
        }
    }
    vec4 _e71 = count;
    return smoothstep(0.0, 1.0, dot(_e71, vec4(0.0625)));
}

vec2 standing(VIn v_1) {
    bool local_4 = false;
    float _e4 = _group_0_binding_0_fs.tide.x;
    if (!((_e4 == 0.0))) {
        local_4 = (v_1.ipos.w <= 0.0);
    } else {
        local_4 = true;
    }
    bool _e15 = local_4;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_fs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_1 = (1.0 - u_2);
    return vec2((1.0 - ((w_1 * w_1) * w_1)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_1)));
}

float snug_fit(VIn v_2) {
    bool local_5 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late_1)) {
        local_5 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_5 = true;
    }
    bool _e31 = local_5;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_fs.size.z;
    float _e22 = _group_0_binding_1_fs.size.y;
    float _e27 = _group_0_binding_1_fs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_6 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_6 = (_e1.x <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e13 = local_6;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_fs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_fs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_4;
    p_4 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_fs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_4.x;
        float _e106 = p_4.y;
        float _e108 = p_4.z;
        float _e112 = p_4.z;
        float _e114 = p_4.y;
        float _e118 = p_4.x;
        p_4 = vec3(_e104, (_e106 - (_e108 * r)), (((_e112 + (_e114 * r)) + (_e118 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_4.z;
            float _e137 = p_4.y;
            p_4.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_4;
                float _e162 = p_4.z;
                p_4 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e175 = p_4;
                    float _e184 = _group_0_binding_1_fs.size.x;
                    p_4 = (_e175 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e195 = p_4.z;
    p_4.z = (_e195 + v_4.iextra.x);
    float c_1 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_4.x;
    float _e212 = p_4.y;
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    xy = (_e207 + vec2(((_e209 * c_1) - (_e212 * s_1)), ((_e216 * s_1) + (_e219 * c_1))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy;
        float _e240 = p_4.z;
        float _e247 = _group_0_binding_0_fs.sky.z;
        xy = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy;
    float _e252 = p_4.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_7 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_7 = (v_5.idims.z <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_fs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_8 = false;
    float _e4 = _group_0_binding_0_fs.tide.x;
    if (!((_e4 == 0.0))) {
        local_8 = (v_6.idims.z <= 0.0);
    } else {
        local_8 = true;
    }
    bool _e15 = local_8;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_fs.size.z;
    float _e33 = _group_0_binding_1_fs.size.y;
    float _e38 = _group_0_binding_1_fs.size.w;
    float _e43 = _group_0_binding_1_fs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_2 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_2) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_2)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_10 = (v_9.anchor.w < 0.004);
        } else {
            local_10 = false;
        }
        bool _e22 = local_10;
        if (_e22) {
            local_11 = (v_9.color.w < 0.5);
        } else {
            local_11 = false;
        }
        bool _e30 = local_11;
        if (_e30) {
            local_12 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_12 = false;
        }
        bool _e39 = local_12;
        if (_e39) {
            local_13 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_13 = false;
        }
        bool _e48 = local_13;
        local_9 = _e48;
    } else {
        local_9 = true;
    }
    bool _e50 = local_9;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_4 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_4 * c_4) * ((c_4 * 0.305306) + vec3(0.682171))) + (c_4 * 0.012523));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5);
    vec3 dark = vec3(0.33, 0.45, 0.68);
    vec3 light = vec3(0.84, 0.92, 1.0);
    vec3 c = vec3(0.0);
    bool local = false;
    float a = 0.0;
    float night = _group_0_binding_0_fs.env.y;
    float _e12 = _group_0_binding_1_fs.misc.z;
    float thin = (i.state.x * (1.0 - (0.75 * smoothstep(0.55, 1.3, (i.world.z / max(_e12, 1.0))))));
    vec3 chalk = mix(vec3(1.0, 1.0, 1.0), vec3(0.72, 0.84, 1.0), night);
    float _e36 = _group_0_binding_1_fs.misc.x;
    if ((_e36 > 0.0)) {
        _fs2p_location0 = (vec4(chalk, 1.0) * (0.85 * thin));
        return;
    }
    vec3 n = normalize(i.normal);
    vec4 _e48 = _group_0_binding_0_fs.eye;
    vec3 v_11 = normalize((_e48.xyz - i.world));
    float rim = pow((1.0 - max(dot(n, v_11), 0.0)), 2.2);
    float foot = exp((-(max(i.world.z, 0.0)) / 2.6));
    vec4 _e70 = _group_0_binding_0_fs.sun_dir;
    float sun = clamp(((dot(n, _e70.xyz) * 0.62) + 0.38), 0.0, 1.0);
    float lit = (sun * mix(0.45, 1.0, i.color.w));
    vec3 own = (i.color.xyz / vec3(max(dot(i.color.xyz, vec3(0.3, 0.59, 0.11)), 0.05)));
    vec3 _e109 = dark;
    dark = mix(_e109, vec3(0.1, 0.16, 0.36), night);
    vec3 _e115 = light;
    light = mix(_e115, vec3(0.48, 0.62, 0.95), night);
    vec3 _e121 = dark;
    vec3 _e122 = light;
    c = (mix(_e121, _e122, lit) * mix(vec3(1.0), own, 0.12));
    if ((i.material >= 1u)) {
        local = (i.material <= 6u);
    } else {
        local = false;
    }
    bool _e139 = local;
    if (_e139) {
        vec2 q_2 = abs((fract(i.uv) - vec2(0.5, 0.48)));
        float _e149 = fwidth(i.uv.x);
        float _e152 = fwidth(i.uv.y);
        float px = max(max(_e149, _e152), 0.0001);
        vec3 _e156 = c;
        c = (_e156 * (1.0 - ((0.28 * smoothstep(px, -(px), max((q_2.x - 0.25), (q_2.y - 0.3)))) * (1.0 - smoothstep(0.3, 0.7, px)))));
    }
    a = (0.66 + (0.22 * rim));
    vec3 _e182 = c;
    c = mix(_e182, chalk, (0.5 * rim));
    float _e186 = a;
    float _e187 = a;
    a = mix(_e186, min(1.0, ((_e187 * 1.3) + 0.08)), i.state.y);
    vec3 _e197 = c;
    float _e200 = a;
    _fs2p_location0 = (vec4(_e197, 1.0) * (_e200 * thin));
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_6_vs`,slot:3}]},ground:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

float shadow_tap(vec3 p_4, vec2 o_1) {
    float _e8 = _group_0_binding_0_fs.sun_dir.w;
    float _e12 = textureLod(_group_1_binding_0_fs, vec3((p_4.xy + (o_1 * _e8)), p_4.z), 0.0);
    return _e12;
}

float shadow_narrow(vec3 world) {
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    mat4x4 _e10 = _group_0_binding_0_fs.light_uv;
    vec3 p_5 = (_e10 * vec4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_5, vec2(-1.4, -0.5));
    float _e22 = shadow_tap(p_5, vec2(0.5, -1.4));
    float _e27 = shadow_tap(p_5, vec2(1.4, 0.5));
    float _e32 = shadow_tap(p_5, vec2(-0.5, 1.4));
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
    vec3 p_6 = (_e17 * vec4(world_1, 1.0)).xyz;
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
                    float _e48 = shadow_tap(p_6, (vec2((_e35 + (_e36 * 0.35)), (_e40 - (_e41 * 0.35))) * 3.6));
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
    float _e2 = ground_share(i.world);
    if ((_e2 <= 0.0)) {
        discard;
    }
    float _e8 = shadow_wide(vec3(i.world, 0.0));
    float _e12 = _group_0_binding_0_fs.signs.w;
    float _e16 = cloud_shade(i.world);
    float s_2 = (mix(_e8, 0.6, _e12) * _e16);
    vec4 _e19 = occlusion(i.world);
    float ao = (1.0 - (0.5 * smoothstep(0.5, 26.0, _e19.w)));
    float _e33 = _group_0_binding_0_fs.params.y;
    vec3 tint = (_e19.xyz / vec3(max((((_e19.w / _e33) * 3.0) + 0.12), 0.12)));
    m = mix(vec3(0.74, 0.7, 0.8), vec3(1.0), s_2);
    vec3 _e51 = m;
    m = (_e51 * mix(vec3(0.62, 0.5, 0.5), vec3(1.0), ao));
    vec3 _e60 = m;
    m = (_e60 * mix(vec3(1.0), (vec3(0.82) + (tint * 0.36)), (smoothstep(0.0, 14.0, _e19.w) * 0.5)));
    float spill = smoothstep(0.3, 9.0, _e19.w);
    vec3 _e80 = m;
    vec4 _e83 = _group_0_binding_0_fs.far;
    vec4 _e87 = _group_0_binding_0_fs.near;
    float _e93 = _group_0_binding_0_fs.signs.z;
    float _e100 = _group_0_binding_0_fs.env.y;
    m = mix(_e80, (mix(_e83.xyz, _e87.xyz, spill) * mix(1.0, s_2, _e93)), _e100);
    vec3 _e102 = m;
    float _e106 = _group_0_binding_0_fs.env.z;
    m = (_e102 * (1.0 - (_e106 * 0.14)));
    vec4 _e115 = grain((i.world * 2.0));
    vec3 _e116 = m;
    vec4 _e128 = _group_0_binding_0_fs.sun_dir;
    m = (_e116 * ((0.985 + (_e115.y * 0.03)) + (dot((_e115.zw - vec2(0.5)), _e128.xy) * 0.1)));
    vec3 _e137 = m;
    _fs2p_location0 = vec4(mix(vec3(1.0), _e137, _e2), 1.0);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    float alpha;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
smooth out vec2 _vs2fs_location0;
smooth out float _vs2fs_location1;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

void main() {
    vec2 pos = _p2vs_location0;
    vec2 uv = _p2vs_location1;
    VOut o = VOut(vec4(0.0), vec2(0.0), 0.0);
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
    float steps = floor((uv.x * 0.5));
    o.uv = vec2((uv.x - (steps * 2.0)), uv.y);
    float _e81 = _group_0_binding_0_vs.tide.y;
    o.alpha = ((1.0 - (steps / 255.0)) * (1.0 - _e81));
    VOut _e85 = o;
    gl_Position = _e85.pos;
    _vs2fs_location0 = _e85.uv;
    _vs2fs_location1 = _e85.alpha;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
};
struct Draw {
    vec4 origin;
    vec4 size;
    vec4 misc;
};
struct VOut {
    vec4 pos;
    vec2 uv;
    float alpha;
};
uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec2 _vs2fs_location0;
smooth in float _vs2fs_location1;
layout(location = 0) out vec4 _fs2p_location0;

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1);
    vec4 _e4 = texture(_group_1_binding_0_fs, vec2(i.uv));
    _fs2p_location0 = (_e4 * i.alpha);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec2 d_1 = (_e3.xy * 0.25);
    vec4 _e12 = textureLod(_group_1_binding_0_fs, vec2((i.uv + d_1)), 0.0);
    vec4 _e19 = textureLod(_group_1_binding_0_fs, vec2((i.uv - d_1)), 0.0);
    vec4 _e31 = textureLod(_group_1_binding_0_fs, vec2((i.uv + vec2(d_1.x, -(d_1.y)))), 0.0);
    vec4 _e43 = textureLod(_group_1_binding_0_fs, vec2((i.uv + vec2(-(d_1.x), d_1.y))), 0.0);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec2 d_1 = (_e23.xy * max(0.6, (wide * 0.17)));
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
            vec4 _e58 = textureLod(_group_1_binding_4_fs, vec2((i.uv + ((vec2(cos(a), sin(a)) * d_1) * (((_e47 & 1) == 1) ? 0.55 : 1.0)))), 0.0);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec2 on_tile;
    vec2 normal;
    float half_width;
    uint cls;
    float fade;
    vec2 world;
};
struct Beat {
    float mark;
    float half_;
    float grow;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

layout(location = 0) in ivec2 _p2vs_location0;
layout(location = 1) in vec4 _p2vs_location1;
layout(location = 2) in uvec4 _p2vs_location2;
layout(location = 3) in uvec2 _p2vs_location3;
smooth out float _vs2fs_location0;
smooth out float _vs2fs_location1;
smooth out vec2 _vs2fs_location2;
smooth out vec2 _vs2fs_location3;
smooth out float _vs2fs_location4;
flat out uint _vs2fs_location5;
flat out float _vs2fs_location6;
smooth out vec2 _vs2fs_location7;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_7 = (q.y >= 0.0);
    } else {
        local_7 = false;
    }
    bool _e35 = local_7;
    if (_e35) {
        local_8 = (q.x < 1.0);
    } else {
        local_8 = false;
    }
    bool _e42 = local_8;
    if (_e42) {
        local_9 = (q.y < 1.0);
    } else {
        local_9 = false;
    }
    bool _e49 = local_9;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

Beat beat(VOut i_1, float want, float drift, bool aside) {
    Beat b = Beat(0.0, 0.0, 0.0);
    vec2 n = abs(normalize((i_1.normal + vec2(1e-5))));
    float _e21 = _group_0_binding_1_vs.origin.z;
    float px = (((n.y >= n.x) ? i_1.on_tile.x : i_1.on_tile.y) * _e21);
    float _e26 = _group_0_binding_0_vs.params.x;
    float level = ((_e26 + 9.0) - log2(want));
    float k = floor(level);
    float _e35 = _group_0_binding_0_vs.params.x;
    float period = (512.0 * exp2((_e35 - k)));
    float third = (aside ? (((fract((k * 0.5)) > 0.25) ? 2.0 : 1.0) / 3.0) : 0.0);
    float u = fract((((px - drift) / period) - third));
    float stretch = (period / max(n.x, n.y));
    b.mark = ((0.5 - abs((u - 0.5))) * stretch);
    b.half_ = (abs((u - 0.5)) * stretch);
    b.grow = smoothstep(0.1, 1.0, (level - k));
    Beat _e78 = b;
    return _e78;
}

float dashes(Beat b_1, float half_size) {
    return max(clamp(((half_size + 0.5) - b_1.mark), 0.0, 1.0), clamp((((half_size + 0.5) * b_1.grow) - b_1.half_), 0.0, 1.0));
}

float stripe(float x, float half_size_1) {
    return clamp(((half_size_1 + 0.5) - abs(x)), 0.0, 1.0);
}

void main() {
    ivec2 pos = _p2vs_location0;
    vec4 ext = _p2vs_location1;
    uvec4 cls = _p2vs_location2;
    uvec2 dist = _p2vs_location3;
    VOut o = VOut(vec4(0.0), 0.0, 0.0, vec2(0.0), vec2(0.0), 0.0, 0u, 0.0, vec2(0.0));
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
    vec2 n_1 = (vec2(ext.x, -(ext.y)) * 2.0);
    vec2 _e165 = w;
    float _e166 = hw;
    w = (_e165 + (n_1 * (_e166 + pad)));
    mat4x4 _e173 = _group_0_binding_0_vs.view_proj;
    vec2 _e174 = w;
    o.pos = (_e173 * vec4(_e174, 0.0, 1.0));
    float _e179 = hw;
    float _e181 = hw;
    float over = ((_e179 + pad) / max(_e181, 0.01));
    o.cross_ = (ext.z * over);
    o.cap = (ext.w * over);
    o.on_tile = (vec2(pos) / vec2(8192.0));
    o.normal = (n_1 * ext.z);
    float _e200 = hw;
    o.half_width = _e200;
    o.cls = cls.x;
    vec2 _e204 = w;
    o.world = _e204;
    VOut _e205 = o;
    gl_Position = _e205.pos;
    _vs2fs_location0 = _e205.cross_;
    _vs2fs_location1 = _e205.cap;
    _vs2fs_location2 = _e205.on_tile;
    _vs2fs_location3 = _e205.normal;
    _vs2fs_location4 = _e205.half_width;
    _vs2fs_location5 = _e205.cls;
    _vs2fs_location6 = _e205.fade;
    _vs2fs_location7 = _e205.world;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec2 on_tile;
    vec2 normal;
    float half_width;
    uint cls;
    float fade;
    vec2 world;
};
struct Beat {
    float mark;
    float half_;
    float grow;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in float _vs2fs_location0;
smooth in float _vs2fs_location1;
smooth in vec2 _vs2fs_location2;
smooth in vec2 _vs2fs_location3;
smooth in float _vs2fs_location4;
flat in uint _vs2fs_location5;
flat in float _vs2fs_location6;
smooth in vec2 _vs2fs_location7;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_7 = (q.y >= 0.0);
    } else {
        local_7 = false;
    }
    bool _e35 = local_7;
    if (_e35) {
        local_8 = (q.x < 1.0);
    } else {
        local_8 = false;
    }
    bool _e42 = local_8;
    if (_e42) {
        local_9 = (q.y < 1.0);
    } else {
        local_9 = false;
    }
    bool _e49 = local_9;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_fs.origin.x;
    float _e10 = _group_0_binding_1_fs.origin.y;
    float _e17 = _group_0_binding_1_fs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
    return _e20;
}

Beat beat(VOut i_1, float want, float drift, bool aside) {
    Beat b = Beat(0.0, 0.0, 0.0);
    vec2 n = abs(normalize((i_1.normal + vec2(1e-5))));
    float _e21 = _group_0_binding_1_fs.origin.z;
    float px = (((n.y >= n.x) ? i_1.on_tile.x : i_1.on_tile.y) * _e21);
    float _e26 = _group_0_binding_0_fs.params.x;
    float level = ((_e26 + 9.0) - log2(want));
    float k = floor(level);
    float _e35 = _group_0_binding_0_fs.params.x;
    float period = (512.0 * exp2((_e35 - k)));
    float third = (aside ? (((fract((k * 0.5)) > 0.25) ? 2.0 : 1.0) / 3.0) : 0.0);
    float u = fract((((px - drift) / period) - third));
    float stretch = (period / max(n.x, n.y));
    b.mark = ((0.5 - abs((u - 0.5))) * stretch);
    b.half_ = (abs((u - 0.5)) * stretch);
    b.grow = smoothstep(0.1, 1.0, (level - k));
    Beat _e78 = b;
    return _e78;
}

float dashes(Beat b_1, float half_size) {
    return max(clamp(((half_size + 0.5) - b_1.mark), 0.0, 1.0), clamp((((half_size + 0.5) * b_1.grow) - b_1.half_), 0.0, 1.0));
}

float stripe(float x, float half_size_1) {
    return clamp(((half_size_1 + 0.5) - abs(x)), 0.0, 1.0);
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5, _vs2fs_location6, _vs2fs_location7);
    bool local_1 = false;
    float alpha = 0.0;
    vec3 c = vec3(0.0);
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    float _e2 = ground_share(i.world);
    if (!((_e2 <= 0.0))) {
        bool _e9 = world_in_part(i.world);
        local_1 = !(_e9);
    } else {
        local_1 = true;
    }
    bool _e12 = local_1;
    if (_e12) {
        discard;
    }
    float d_1 = length(vec2(i.cross_, i.cap));
    float _e17 = fwidth(d_1);
    float aa = max(_e17, 0.0001);
    alpha = (clamp((((1.0 - d_1) / aa) + 0.5), 0.0, 1.0) * i.fade);
    float casing = _group_0_binding_1_fs.misc.z;
    float street = _group_0_binding_0_fs.params.w;
    vec4 _e43 = _group_0_binding_0_fs.line_color[i.cls];
    vec3 col_1 = _e43.xyz;
    vec4 cas = _group_0_binding_0_fs.line_casing[i.cls];
    uint profile = uint(cas.w);
    c = col_1;
    if ((casing > 0.5)) {
        c = cas.xyz;
        if ((profile == 1u)) {
            float _e58 = alpha;
            alpha = (_e58 * (0.55 * smoothstep(1.0, 0.75, d_1)));
        }
        if ((profile == 3u)) {
            alpha = 0.0;
        }
        if ((profile >= 4u)) {
            local_2 = (street > 0.0);
        } else {
            local_2 = false;
        }
        bool _e75 = local_2;
        if (_e75) {
            float _e79 = _group_0_binding_0_fs.params.x;
            Beat _e89 = beat(i, (4.0 * exp2((0.5 * (_e79 - 17.0)))), 0.0, false);
            float _e92 = stripe(_e89.mark, 0.1);
            float _e95 = stripe(_e89.half_, 0.1);
            float joint = max(_e92, (_e95 * _e89.grow));
            vec3 _e99 = c;
            float _e112 = stripe(((d_1 - 1.0) * i.half_width), 1.0);
            c = (_e99 * (1.0 - (street * (((joint * 0.07) * smoothstep(8.0, 14.0, i.half_width)) + (0.16 * _e112)))));
        }
    } else {
        if (!((profile == 0u))) {
            local_3 = (profile == 4u);
        } else {
            local_3 = true;
        }
        bool _e128 = local_3;
        if (!(_e128)) {
            local_4 = (profile == 5u);
        } else {
            local_4 = true;
        }
        bool _e135 = local_4;
        if (!(_e135)) {
            local_5 = (profile == 6u);
        } else {
            local_5 = true;
        }
        bool _e142 = local_5;
        if (_e142) {
            vec4 _e150 = _group_0_binding_0_fs.sun_dir;
            float lit = (dot(normalize((i.normal + vec2(1e-5))), normalize(_e150.xy)) * i.cross_);
            vec3 _e156 = c;
            c = (_e156 * (1.0 + (((lit * 0.1) * smoothstep(0.55, 1.0, abs(i.cross_))) * (1.0 - street))));
            if ((profile >= 4u)) {
                local_6 = (street > 0.0);
            } else {
                local_6 = false;
            }
            bool _e178 = local_6;
            if (_e178) {
                float x_1 = (i.cross_ * i.half_width);
                float s = clamp((i.half_width / 16.0), 0.55, 2.4);
                float paint = ((street * smoothstep(5.0, 8.0, i.half_width)) * (1.0 - smoothstep(0.4, 0.9, abs(i.cap))));
                vec3 _e201 = c;
                c = (_e201 * (1.0 - ((0.1 * street) * smoothstep(0.72, 1.0, abs(i.cross_)))));
                vec3 _e213 = c;
                float _e224 = stripe((abs(x_1) - i.half_width), ((0.5 * s) + 0.4));
                c = mix(_e213, (cas.xyz * 0.8), (((street * _e224) * 0.85) * step(i.cap, 0.02)));
                float _e236 = _group_0_binding_0_fs.env.y;
                if ((_e236 > 0.0)) {
                    float _e242 = _group_0_binding_0_fs.params.x;
                    Beat _e253 = beat(i, (36.0 * exp2((0.5 * (_e242 - 16.0)))), 0.0, (x_1 > 0.0));
                    float off = (abs(x_1) - (i.half_width * 0.8));
                    float wide = ((90.0 * s) * s);
                    float pool = (exp(((-(_e253.mark) * _e253.mark) / wide)) + (_e253.grow * exp(((-(_e253.half_) * _e253.half_) / wide))));
                    vec3 _e277 = c;
                    vec4 _e280 = _group_0_binding_0_fs.street;
                    float _e285 = _group_0_binding_0_fs.street.w;
                    float _e290 = _group_0_binding_0_fs.env.y;
                    c = (_e277 + ((((((_e280.xyz * _e285) * _e290) * street) * pool) * exp(((-(off) * off) / wide))) * step(i.cap, 0.02)));
                }
                float _e307 = _group_0_binding_0_fs.params.x;
                Beat _e317 = beat(i, (16.0 * exp2((0.5 * (_e307 - 16.0)))), 0.0, false);
                float _e320 = dashes(_e317, (5.0 * s));
                if ((profile == 5u)) {
                    vec3 _e323 = c;
                    float _e331 = _group_0_binding_0_fs.env.y;
                    float _e342 = stripe((abs(x_1) - (1.5 * s)), (0.45 * s));
                    c = mix(_e323, (vec3(0.93, 0.73, 0.25) * mix(1.0, 0.5, _e331)), ((paint * _e342) * 0.9));
                }
                if ((profile == 6u)) {
                    vec3 _e349 = c;
                    float _e357 = _group_0_binding_0_fs.env.y;
                    float _e370 = stripe((abs(x_1) - (i.half_width * 0.34)), (0.5 * s));
                    c = mix(_e349, (vec3(0.95, 0.94, 0.9) * mix(1.0, 0.5, _e357)), (((paint * _e320) * _e370) * 0.8));
                }
            }
        } else {
            if ((profile == 1u)) {
                float nz = sqrt(max(0.0, (1.0 - (d_1 * d_1))));
                vec3 n_1 = vec3((normalize((i.normal + vec2(1e-5))) * i.cross_), nz);
                vec4 _e399 = _group_0_binding_0_fs.sun_dir;
                float l = dot(normalize((n_1 + vec3(0.0, 0.0, 0.25))), _e399.xyz);
                vec3 _e402 = c;
                c = ((_e402 * (0.62 + (0.48 * max(l, 0.0)))) + (vec3(0.22) * pow(max(l, 0.0), 14.0)));
                vec3 _e418 = c;
                float _e422 = _group_0_binding_0_fs.signs.y;
                float _e426 = _group_0_binding_0_fs.env.y;
                c = (_e418 * (1.0 + (_e422 * _e426)));
            } else {
                if ((profile == 2u)) {
                    float near = smoothstep(1.35, 2.3, i.half_width);
                    if ((near > 0.0)) {
                        Beat _e444 = beat(i, (i.half_width * 1.2), 0.0, false);
                        float _e448 = dashes(_e444, (i.half_width * 0.3));
                        float rail = smoothstep(0.12, 0.06, abs((abs(i.cross_) - 0.5)));
                        vec3 track = mix(mix(vec3(0.8, 0.72, 0.63), vec3(0.5, 0.38, 0.3), _e448), vec3(0.45, 0.43, 0.45), rail);
                        vec3 _e471 = c;
                        c = mix(_e471, track, near);
                    }
                } else {
                    if ((profile == 7u)) {
                        float n_2 = max(2.0, roundEven((i.half_width / 3.4)));
                        float bar = abs((fract((((i.cross_ * n_2) * 0.5) + (0.25 * n_2))) - 0.5));
                        float _e492 = alpha;
                        alpha = (_e492 * (smoothstep(0.3, 0.22, bar) * 0.85));
                    } else {
                        float _e499 = alpha;
                        float _e504 = _group_0_binding_0_fs.env.x;
                        float _e510 = _group_0_binding_0_fs.params.x;
                        Beat _e516 = beat(i, 9.0, ((_e504 * 2.0) * exp2((_e510 - 14.0))), false);
                        float _e518 = dashes(_e516, 2.6);
                        alpha = (_e499 * (_e518 * 0.5));
                    }
                }
            }
        }
    }
    float _e525 = _group_0_binding_0_fs.sky.w;
    if ((_e525 > 0.0)) {
        vec3 _e528 = c;
        vec3 g = vec3(dot(_e528, vec3(0.3, 0.59, 0.11)));
        vec3 _e535 = c;
        float _e547 = _group_0_binding_0_fs.sky.w;
        c = mix(_e535, ((profile == 1u) ? ((g * 0.45) + vec3(0.42)) : g), (_e547 * ((profile == 1u) ? 0.85 : 0.55)));
    }
    vec3 _e555 = c;
    float _e556 = alpha;
    float _e558 = alpha;
    _fs2p_location0 = (vec4((_e555 * _e556), _e558) * _e2);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec4 spot;
    vec4 kit;
    vec4 plot;
};
struct Roof {
    vec3 base;
    vec3 n;
    float sun;
    float ao;
    float glow;
    float gloss;
};
const float BUILDING_BASE = 10.0;
const bool DETAIL = true;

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
smooth out vec4 _vs2fs_location9;
flat out vec4 _vs2fs_location10;
flat out vec4 _vs2fs_location11;

float since_front(vec2 p_1) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d_1 = (p_1 - _e3.xy);
    float wander = ((13.0 * sin(((d_1.x * 0.021) + (1.3 * sin((d_1.y * 0.013)))))) + (11.0 * sin(((d_1.y * 0.027) - (d_1.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d_1)) - wander) * _e40);
}

float ground_share(vec2 p_2) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_2);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_3) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_3.x * _e9)), (_e15 - (p_3.y * _e20)));
}

bool in_part(vec2 p_4) {
    bool local_42 = false;
    bool local_43 = false;
    bool local_44 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q_1 = ((p_4 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q_1.x >= 0.0)) {
        local_42 = (q_1.y >= 0.0);
    } else {
        local_42 = false;
    }
    bool _e35 = local_42;
    if (_e35) {
        local_43 = (q_1.x < 1.0);
    } else {
        local_43 = false;
    }
    bool _e42 = local_43;
    if (_e42) {
        local_44 = (q_1.y < 1.0);
    } else {
        local_44 = false;
    }
    bool _e49 = local_44;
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

vec2 standing(VIn v_1) {
    bool local_45 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_45 = (v_1.ipos.w <= 0.0);
    } else {
        local_45 = true;
    }
    bool _e15 = local_45;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_vs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_1 = (1.0 - u_2);
    return vec2((1.0 - ((w_1 * w_1) * w_1)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_1)));
}

float snug_fit(VIn v_2) {
    bool local_46 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_46 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_46 = true;
    }
    bool _e31 = local_46;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_vs.size.z;
    float _e22 = _group_0_binding_1_vs.size.y;
    float _e27 = _group_0_binding_1_vs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_47 = false;
    vec3 p_6 = vec3(0.0);
    vec2 xy_3 = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_47 = (_e1.x <= 0.0);
    } else {
        local_47 = true;
    }
    bool _e13 = local_47;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_vs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_vs.rise.x;
    p_6 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_6;
    p_6 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r_1 = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_2 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_6.x;
        float _e106 = p_6.y;
        float _e108 = p_6.z;
        float _e112 = p_6.z;
        float _e114 = p_6.y;
        float _e118 = p_6.x;
        p_6 = vec3(_e104, (_e106 - (_e108 * r_1)), (((_e112 + (_e114 * r_1)) + (_e118 * q_2)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_6.z;
            float _e137 = p_6.y;
            p_6.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_6;
                float _e162 = p_6.z;
                p_6 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_2 = (float(v_4.offset.w) / 256.0);
                    float s_1 = ((sin(ph) * 0.62) * d_2);
                    vec3 _e175 = p_6;
                    float _e184 = _group_0_binding_1_vs.size.x;
                    p_6 = (_e175 + (((vec3(s_1, 0.0, (abs(s_1) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_2))));
                }
            }
        }
    }
    float _e195 = p_6.z;
    p_6.z = (_e195 + v_4.iextra.x);
    float c_2 = cos(v_4.ipos.z);
    float s_2 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_6.x;
    float _e212 = p_6.y;
    float _e216 = p_6.x;
    float _e219 = p_6.y;
    xy_3 = (_e207 + vec2(((_e209 * c_2) - (_e212 * s_2)), ((_e216 * s_2) + (_e219 * c_2))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy_3;
        float _e240 = p_6.z;
        float _e247 = _group_0_binding_0_vs.sky.z;
        xy_3 = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy_3;
    float _e252 = p_6.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_48 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_48 = (v_5.idims.z <= 0.0);
    } else {
        local_48 = true;
    }
    bool _e15 = local_48;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_49 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_49 = (v_6.idims.z <= 0.0);
    } else {
        local_49 = true;
    }
    bool _e15 = local_49;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_vs.size.z;
    float _e33 = _group_0_binding_1_vs.size.y;
    float _e38 = _group_0_binding_1_vs.size.w;
    float _e43 = _group_0_binding_1_vs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_3 = cos(v_8.ipos.z);
    float s_3 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_3) - (v_8.normal.y * s_3)), ((v_8.normal.x * s_3) + (v_8.normal.y * c_3)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_50 = false;
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    vec3 c_4 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_51 = (v_9.anchor.w < 0.004);
        } else {
            local_51 = false;
        }
        bool _e22 = local_51;
        if (_e22) {
            local_52 = (v_9.color.w < 0.5);
        } else {
            local_52 = false;
        }
        bool _e30 = local_52;
        if (_e30) {
            local_53 = (c_4.y > (c_4.x * 1.12));
        } else {
            local_53 = false;
        }
        bool _e39 = local_53;
        if (_e39) {
            local_54 = (c_4.y > (c_4.z * 1.35));
        } else {
            local_54 = false;
        }
        bool _e48 = local_54;
        local_50 = _e48;
    } else {
        local_50 = true;
    }
    bool _e50 = local_50;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_5 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_5 * c_5) * ((c_5 * 0.305306) + vec3(0.682171))) + (c_5 * 0.012523));
}

float height_at(vec2 p_7) {
    float _e4 = _group_0_binding_0_vs.grain_b.w;
    if ((_e4 == 0.0)) {
        return 0.0;
    }
    float _e11 = _group_0_binding_0_vs.eye.w;
    float _e15 = _group_0_binding_0_vs.sun_color.w;
    float _e20 = _group_0_binding_0_vs.sky_color.w;
    vec2 uv_1 = (vec2(_e11, _e15) + ((p_7 * _e20) * vec2(1.0, -1.3333334)));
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

float hash(vec2 p_8) {
    return fract((sin(dot(p_8, vec2(12.9898, 78.233))) * 43758.547));
}

float pane(vec2 q, vec2 half_size_1, float r) {
    vec2 e = ((abs(q) - half_size_1) + vec2(r));
    return ((length(max(e, vec2(0.0))) + min(max(e.x, e.y), 0.0)) - r);
}

vec2 through(vec2 p_9, vec2 d, vec2 half_size_2) {
    vec2 k_1 = (vec2(1.0) / mix(d, vec2(0.001), lessThan(abs(d), vec2(0.001))));
    vec2 a = (-(p_9) * k_1);
    vec2 b = (abs(k_1) * half_size_2);
    return vec2(max((a.x - b.x), (a.y - b.y)), min((a.x + b.x), (a.y + b.y)));
}

Roof roof(vec2 p_10, vec2 ext, float px, vec3 v_11, vec3 l, float seed, vec3 wall_1, vec4 g) {
    Roof o_2 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec3 skin = vec3(0.44, 0.36, 0.27);
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_58 = false;
    vec3 n_2 = vec3(0.0);
    o_2.n = vec3(0.0, 0.0, 1.0);
    o_2.sun = 1.0;
    o_2.ao = 1.0;
    o_2.glow = 0.0;
    o_2.gloss = 0.0;
    float h = fract((seed * 0.618034));
    float near = (1.0 - smoothstep(0.16, 0.7, px));
    if ((h > 0.18)) {
        skin = vec3(0.27, 0.19, 0.15);
    }
    if ((h > 0.34)) {
        skin = vec3(0.7, 0.6, 0.46);
    }
    if ((h > 0.46)) {
        skin = mix(wall_1, vec3(0.52, 0.25, 0.13), 0.22);
    }
    vec3 _e56 = skin;
    o_2.base = mix(wall_1, _e56, (0.7 * near));
    float fade = (1.0 - smoothstep(0.2, 0.42, px));
    if ((fade <= 0.0)) {
        Roof _e67 = o_2;
        return _e67;
    }
    vec3 far_out = o_2.base;
    vec2 inner = (ext - vec2(0.25));
    vec2 look = (-(v_11.xy) / vec2(max(v_11.z, 0.3)));
    vec2 sun_1 = (l.xy / vec2(max(l.z, 0.3)));
    vec2 q_3 = (p_10 + (look * 0.7));
    float rim = max((abs(p_10.x) - inner.x), (abs(p_10.y) - inner.y));
    float past = max((abs(q_3.x) - inner.x), (abs(q_3.y) - inner.y));
    float along = step(ext.x, ext.y);
    vec2 u_3 = ((along > 0.5) ? q_3.yx : q_3);
    vec2 eu = ((along > 0.5) ? inner.yx : inner);
    float strips = max(1.0, roundEven((eu.y / 1.1)));
    float w_2 = ((((u_3.y / eu.y) * 0.5) + 0.5) * strips);
    float seam = (((abs((fract((w_2 + 0.5)) - 0.5)) * 2.0) * eu.y) / strips);
    float lap = floor(((u_3.x / 4.5) + (fract(((floor(w_2) * 0.618) + (h * 7.0))) * 3.0)));
    vec3 _e158 = o_2.base;
    float _e162 = hash(vec2((lap + seed), floor(w_2)));
    o_2.base = (_e158 * ((0.93 + (0.13 * _e162)) + ((g.x - 0.5) * 0.35)));
    vec3 _e175 = o_2.base;
    o_2.base = (_e175 * (1.0 - ((0.22 * (1.0 - smoothstep(0.03, (0.05 + px), seam))) * clamp((0.12 / px), 0.0, 1.0))));
    vec2 thrown = (q_3 + (sun_1 * 0.7));
    o_2.sun = (1.0 - smoothstep(-(px), px, max((abs(thrown.x) - inner.x), (abs(thrown.y) - inner.y))));
    o_2.ao = mix(0.66, 1.0, smoothstep(0.0, 1.1, -(past)));
    vec2 zones = max(vec2(1.0), floor((eu / vec2(4.2, 3.6))));
    vec2 size = ((eu * 2.0) / zones);
    vec2 m = ((along > 0.5) ? (p_10 + ((look * 0.7) * 0.5)).yx : (p_10 + ((look * 0.7) * 0.5)));
    vec2 zone = clamp(floor(((((m / eu) * 0.5) + vec2(0.5)) * zones)), vec2(0.0), (zones - vec2(1.0)));
    float _e260 = hash(((zone * 1.7) + vec2((seed * 0.61))));
    bool wide_1 = ((zones.x * zones.y) > 5.0);
    if ((_e260 > (wide_1 ? 0.56 : 0.3))) {
        local_55 = (size.y > 3.2);
    } else {
        local_55 = false;
    }
    bool _e276 = local_55;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_56 = (min(size.x, size.y) > 5.5);
        } else {
            local_56 = false;
        }
        bool block = local_56;
        if (!(block)) {
            local_57 = (k3_ > 0.35);
        } else {
            local_57 = false;
        }
        bool skylight = local_57;
        hs = (skylight ? vec2(0.62, 1.0) : vec2((0.42 + (0.2 * k2_)), 0.42));
        if (block) {
            hs = vec2((1.5 + (0.8 * k3_)), 1.3);
        }
        float tall_1 = (block ? 0.7 : (skylight ? 0.28 : 0.62));
        float _e325 = hs.x;
        float pitch = ((_e325 * 2.0) + 0.75);
        float row_1 = (block ? 1.0 : min((1.0 + floor((k2_ * 5.0))), floor(((size.x - 1.4) / pitch))));
        float _e362 = hs.y;
        vec2 mid = ((((((zone + vec2(0.5)) / zones) * 2.0) - vec2(1.0)) * eu) + ((vec2(k3_, fract((_e260 * 911.0))) - vec2(0.5)) * max(((size - vec2((row_1 * pitch), (_e362 * 2.0))) - vec2(1.6)), vec2(0.0))));
        float _e381 = hs.y;
        vec2 off = (abs((m - mid)) - vec2(((row_1 * pitch) * 0.5), _e381));
        if ((max(off.x, off.y) < 1.3)) {
            float one = (clamp(roundEven((((m.x - mid.x) / pitch) + ((row_1 - 1.0) * 0.5))), 0.0, (row_1 - 1.0)) - ((row_1 - 1.0) * 0.5));
            vec2 au = (mid + vec2((one * pitch), 0.0));
            vec2 at_1 = ((along > 0.5) ? au.yx : au);
            vec2 _e416 = hs;
            vec2 _e417 = hs;
            hs = ((along > 0.5) ? _e417.yx : _e416);
            vec2 _e423 = hs;
            vec2 _e424 = through((q_3 - at_1), sun_1, _e423);
            float _e426 = o_2.sun;
            o_2.sun = (_e426 * (1.0 - clamp(((min(_e424.y, tall_1) - max(_e424.x, 0.0)) / (0.08 + px)), 0.0, 1.0)));
            float _e443 = o_2.ao;
            float _e449 = hs.x;
            float _e456 = hs.y;
            o_2.ao = (_e443 * mix(0.72, 1.0, smoothstep(0.0, 0.5, max((abs((q_3.x - at_1.x)) - _e449), (abs((q_3.y - at_1.y)) - _e456)))));
            vec2 _e467 = hs;
            vec2 _e468 = through((p_10 - at_1), look, _e467);
            float into = max(_e468.x, (0.7 - tall_1));
            float cover = clamp(((min(_e468.y, 0.7) - into) / (px * 1.4)), 0.0, 1.0);
            if ((cover > 0.0)) {
                vec2 t_2 = ((p_10 - at_1) + (look * into));
                bool top = (_e468.x < (0.7 - tall_1));
                c_1 = mix(vec3(0.62, 0.6, 0.56), vec3(0.5, 0.4, 0.32), step(0.6, k3_));
                if (top) {
                    float _e509 = hs.x;
                    float _e514 = hs.y;
                    float edge = max((abs(t_2.x) - _e509), (abs(t_2.y) - _e514));
                    if (skylight) {
                        float glass_1 = (smoothstep(0.0, px, (-(edge) - 0.1)) * smoothstep(0.0, px, (((along > 0.5) ? abs(t_2.x) : abs(t_2.y)) - 0.04)));
                        c_1 = mix(vec3(0.72, 0.68, 0.6), vec3(0.16, 0.27, 0.34), glass_1);
                        o_2.glow = ((glass_1 * step(0.45, fract(((k2_ * 7.0) + (one * 0.37))))) * cover);
                        o_2.gloss = ((glass_1 * 0.5) * cover);
                    } else {
                        float _e560 = hs.x;
                        float _e562 = hs.y;
                        float fan = (length(t_2) - (min(_e560, _e562) * 0.68));
                        vec3 _e567 = c_1;
                        c_1 = (_e567 * (1.0 - ((0.55 * smoothstep(px, -(px), fan)) * smoothstep(-(px), px, (abs((fan + 0.13)) - 0.03)))));
                    }
                } else {
                    vec2 _e584 = hs;
                    vec2 gap = abs((abs(t_2) - _e584));
                    if ((gap.x < gap.y)) {
                        n_1 = vec3(sign(t_2.x), 0.0, 0.0);
                    } else {
                        n_1 = vec3(0.0, sign(t_2.y), 0.0);
                    }
                    vec3 _e600 = c_1;
                    c_1 = (_e600 * 0.85);
                }
                vec3 _e605 = o_2.base;
                vec3 _e606 = c_1;
                o_2.base = mix(_e605, _e606, cover);
                vec3 _e610 = o_2.n;
                vec3 _e611 = n_1;
                o_2.n = mix(_e610, _e611, cover);
                float _e615 = o_2.sun;
                o_2.sun = mix(_e615, 1.0, cover);
                float _e620 = o_2.ao;
                o_2.ao = mix(_e620, 0.95, cover);
            }
        }
    }
    float inside = smoothstep(-(px), px, past);
    if ((past > -(px))) {
        local_58 = (rim < px);
    } else {
        local_58 = false;
    }
    bool _e631 = local_58;
    if (_e631) {
        n_2 = vec3(0.0, -(sign(q_3.y)), 0.0);
        if (((abs(q_3.x) - inner.x) > (abs(q_3.y) - inner.y))) {
            n_2 = vec3(-(sign(q_3.x)), 0.0, 0.0);
        }
        vec3 _e656 = o_2.base;
        o_2.base = mix(_e656, (wall_1 * 0.9), inside);
        vec3 _e662 = o_2.n;
        vec3 _e663 = n_2;
        o_2.n = mix(_e662, _e663, inside);
        float _e667 = o_2.sun;
        o_2.sun = mix(_e667, 1.0, inside);
        float _e672 = o_2.ao;
        o_2.ao = mix(_e672, 0.8, inside);
        float _e676 = o_2.glow;
        o_2.glow = (_e676 * (1.0 - inside));
    }
    float coping = smoothstep(-(px), px, rim);
    vec3 _e684 = o_2.base;
    o_2.base = mix(mix(_e684, mix(wall_1, vec3(0.8, 0.7, 0.56), 0.35), coping), far_out, (1.0 - fade));
    vec3 _e697 = o_2.n;
    o_2.n = mix(_e697, vec3(0.0, 0.0, 1.0), max(coping, (1.0 - fade)));
    float _e708 = o_2.sun;
    o_2.sun = mix(_e708, 1.0, max(coping, (1.0 - fade)));
    float _e716 = o_2.ao;
    o_2.ao = mix(_e716, 1.0, max(coping, (1.0 - fade)));
    float _e723 = o_2.glow;
    o_2.glow = (_e723 * ((1.0 - coping) * fade));
    Roof _e728 = o_2;
    return _e728;
}

float wall_at(float i_2, float many, float seed_1) {
    bool local_59 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_59 = (i_2 > (many - 0.5));
    } else {
        local_59 = true;
    }
    bool _e20 = local_59;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_60 = false;
    float many_1 = max(1.0, roundEven(((reach * 2.0) / wide)));
    float x_1 = clamp(((((at / reach) * 0.5) + 0.5) * many_1), 0.0, (many_1 - 0.001));
    i_3 = floor(x_1);
    float _e22 = i_3;
    float _e23 = wall_at(_e22, many_1, seed_2);
    if ((x_1 < _e23)) {
        float _e25 = i_3;
        i_3 = (_e25 - 1.0);
    } else {
        float _e28 = i_3;
        float _e31 = wall_at((_e28 + 1.0), many_1, seed_2);
        if ((x_1 >= _e31)) {
            float _e33 = i_3;
            i_3 = (_e33 + 1.0);
        }
    }
    float _e36 = i_3;
    last = (_e36 + 1.0);
    float _e40 = i_3;
    float pair = (floor((_e40 * 0.5)) * 2.0);
    if (((pair + 2.0) <= many_1)) {
        float _e54 = hash(vec2(pair, (seed_2 * 1.3)));
        local_60 = (_e54 > 0.55);
    } else {
        local_60 = false;
    }
    bool _e58 = local_60;
    if (_e58) {
        i_3 = pair;
        last = (pair + 2.0);
    }
    float _e61 = i_3;
    float _e62 = wall_at(_e61, many_1, seed_2);
    float _e63 = last;
    float _e64 = wall_at(_e63, many_1, seed_2);
    float _e65 = i_3;
    return vec3(_e65, ((((_e62 + _e64) / many_1) - 1.0) * reach), (((_e64 - _e62) / many_1) * reach));
}

Roof rooms(vec2 p_11, vec2 ext_1, float px_1, vec3 v_12, vec3 l_1, float seed_3, vec3 clay) {
    Roof o_3 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec2 middle = vec2(0.0);
    vec2 half_room = vec2(0.0);
    vec2 cell = vec2(0.0);
    bool office = false;
    bool local_61 = false;
    float open = 0.0;
    float side = 0.0;
    vec3 n_3 = vec3(0.0);
    float shade = 0.0;
    float corner = 0.0;
    vec3 boards = vec3(0.0);
    float lamp = 0.0;
    o_3.n = vec3(0.0, 0.0, 1.0);
    o_3.sun = 1.0;
    o_3.ao = 1.0;
    o_3.glow = 0.0;
    o_3.gloss = 0.0;
    o_3.base = clay;
    bool turn = (ext_1.y > ext_1.x);
    vec2 e_1 = (turn ? ext_1.yx : ext_1);
    vec2 m_1 = (turn ? p_11.yx : p_11);
    half_room = e_1;
    bool big = (e_1.y > 9.0);
    vec2 floor_half = (e_1 - vec2(5.2));
    vec2 core = (big ? clamp((floor_half * vec2(0.5, 0.42)), vec2(1.6), vec2(11.0, 5.0)) : vec2(0.0));
    if (big) {
        if ((abs(m_1.y) > floor_half.y)) {
            float side_1 = sign(m_1.y);
            vec3 _e67 = room_along(m_1.x, e_1.x, 5.4, (seed_3 + side_1));
            middle = vec2(_e67.y, (side_1 * (e_1.y - (5.2 * 0.5))));
            half_room = vec2(_e67.z, (5.2 * 0.5));
            cell = vec2(_e67.x, side_1);
        } else {
            if ((abs(m_1.x) > floor_half.x)) {
                float side_2 = sign(m_1.x);
                vec3 _e93 = room_along(m_1.y, floor_half.y, 5.4, (seed_3 + (side_2 * 3.0)));
                middle = vec2((side_2 * (e_1.x - (5.2 * 0.5))), _e93.y);
                half_room = vec2((5.2 * 0.5), _e93.z);
                cell = vec2(_e93.x, (side_2 * 3.0));
            } else {
                half_room = floor_half;
                cell = vec2(7.0);
                office = true;
            }
        }
    } else {
        float hall = ((e_1.y > 3.4) ? 0.8 : 0.0);
        float _e120 = hash(vec2(seed_3, 8.1));
        float off_1 = ((hall > 0.0) ? (((_e120 - 0.5) * e_1.y) * 0.5) : 0.0);
        float y_1 = (m_1.y - off_1);
        if ((hall > 0.0)) {
            local_61 = (abs(y_1) < hall);
        } else {
            local_61 = false;
        }
        bool _e140 = local_61;
        if (_e140) {
            middle.y = off_1;
            half_room = vec2(e_1.x, hall);
        } else {
            float side_3 = ((hall > 0.0) ? sign(y_1) : 1.0);
            vec3 _e153 = room_along(m_1.x, e_1.x, 4.6, (seed_3 + side_3));
            float a_1 = ((hall > 0.0) ? (off_1 + (side_3 * hall)) : -(e_1.y));
            float b_1 = ((hall > 0.0) ? (side_3 * e_1.y) : e_1.y);
            middle = vec2(_e153.y, ((a_1 + b_1) * 0.5));
            half_room = vec2(_e153.z, (abs((b_1 - a_1)) * 0.5));
            cell = vec2(_e153.x, side_3);
        }
    }
    vec2 _e180 = middle;
    vec2 _e182 = middle;
    vec2 at_2 = (turn ? (m_1 - _e182).yx : (m_1 - _e180));
    vec2 _e186 = half_room;
    vec2 _e187 = half_room;
    vec2 hs_1 = max(((turn ? _e187.yx : _e186) - vec2(0.18)), vec2(0.1));
    vec2 shaft = (turn ? core.yx : core);
    vec2 look_1 = (-(v_12.xy) / vec2(max(v_12.z, 0.3)));
    vec2 sun_2 = (l_1.xy / vec2(max(l_1.z, 0.3)));
    vec2 q_4 = (at_2 + (look_1 * 1.9));
    vec2 _e214 = cell;
    float _e219 = hash((_e214 + vec2((seed_3 * 0.73))));
    float k2_1 = fract((_e219 * 53.0));
    float past_1 = max((abs(q_4.x) - hs_1.x), (abs(q_4.y) - hs_1.y));
    open = smoothstep(px_1, -(px_1), max((abs(at_2.x) - hs_1.x), (abs(at_2.y) - hs_1.y)));
    side = smoothstep(-(px_1), px_1, past_1);
    n_3 = vec3(0.0, -(sign(q_4.y)), 0.0);
    if (((abs(q_4.x) - hs_1.x) > (abs(q_4.y) - hs_1.y))) {
        n_3 = vec3(-(sign(q_4.x)), 0.0, 0.0);
    }
    vec2 thrown_1 = (q_4 + (sun_2 * 1.9));
    shade = smoothstep((-0.05 - px_1), (0.05 + px_1), max((abs(thrown_1.x) - hs_1.x), (abs(thrown_1.y) - hs_1.y)));
    corner = -(past_1);
    boards = mix((clay * 0.72), vec3(0.5, 0.33, 0.2), (0.35 + (0.45 * k2_1)));
    float _e301 = hash(vec2(seed_3, _e219));
    if ((_e301 > 0.86)) {
        boards = vec3(0.42, 0.47, 0.44);
    }
    float _e311 = _group_0_binding_0_vs.lamp_a.w;
    float awake = (1.0 - (_e311 * 0.55));
    lamp = (step(awake, fract((_e219 * 29.0))) * mix(1.0, 0.5, smoothstep(0.5, 3.6, length(q_4))));
    bool _e329 = office;
    if (_e329) {
        boards = mix(vec3(0.4, 0.25, 0.155), vec3(0.34, 0.235, 0.165), k2_1);
        vec2 pitch_1 = vec2(7.6, 5.4);
        vec2 u_4 = (turn ? q_4.yx : q_4);
        vec2 g_1 = floor((u_4 / pitch_1));
        float _e348 = hash((g_1 + vec2(seed_3)));
        bool rug = (_e348 > 0.72);
        vec2 d_3 = (abs((u_4 - ((g_1 + vec2(0.5)) * pitch_1))) - (rug ? vec2(2.2, 1.5) : vec2(2.5, 0.95)));
        float _e368 = _group_0_binding_0_vs.lamp_a.w;
        float _e377 = corner;
        lamp = ((step((1.0 - (_e368 * 0.32)), fract((_e219 * 29.0))) * mix(0.3, 0.75, smoothstep(0.0, 7.0, _e377))) * (0.8 + ((0.2 * sin(((u_4.x * 0.21) + seed_3))) * cos(((u_4.y * 0.27) + (seed_3 * 1.7))))));
        float _e411 = corner;
        float there = (((smoothstep(px_1, -(px_1), max(d_3.x, d_3.y)) * step(0.32, _e348)) * step(0.8, _e411)) * mix(0.35, 0.9, smoothstep(0.35, 0.12, px_1)));
        vec3 wood = mix(vec3(0.74, 0.55, 0.36), vec3(0.6, 0.4, 0.24), step(0.52, _e348));
        vec3 _e433 = boards;
        boards = mix(_e433, (rug ? mix(vec3(0.44, 0.13, 0.09), vec3(0.17, 0.26, 0.29), step(0.86, _e348)) : wood), there);
        float within = max((abs(at_2.x) - shaft.x), (abs(at_2.y) - shaft.y));
        float behind = max((abs(q_4.x) - shaft.x), (abs(q_4.y) - shaft.y));
        float wall_2 = smoothstep(px_1, -(px_1), behind);
        if ((wall_2 > 0.0)) {
            n_3 = vec3(0.0, sign(at_2.y), 0.0);
            if (((abs(at_2.x) - shaft.x) > (abs(at_2.y) - shaft.y))) {
                n_3 = vec3(sign(at_2.x), 0.0, 0.0);
            }
        }
        float _e488 = side;
        side = max(_e488, wall_2);
        float _e490 = corner;
        corner = min(_e490, behind);
        float _e492 = shade;
        shade = max(_e492, smoothstep((0.05 + px_1), (-0.05 - px_1), max((abs(thrown_1.x) - shaft.x), (abs(thrown_1.y) - shaft.y))));
        vec2 w_3 = (turn ? at_2.yx : at_2);
        float lifts = max(1.0, floor(((core.x * 2.0) / 2.6)));
        float c_6 = ((((w_3.x / core.x) * 0.5) + 0.5) * lifts);
        float hole = max(((((abs((fract(c_6) - 0.5)) * core.x) * 2.0) / lifts) - 0.95), (abs((abs(w_3.y) - (core.y * 0.5))) - min(0.95, ((core.y * 0.5) - 0.3))));
        float solid = smoothstep(px_1, -(px_1), within);
        float _e555 = open;
        open = (_e555 * (1.0 - solid));
        o_3.base = mix(mix(clay, vec3(0.8, 0.7, 0.56), (solid * 0.5)), vec3(0.1, 0.08, 0.08), ((solid * smoothstep(px_1, -(px_1), hole)) * 0.85));
    } else {
        float rug_1 = (step(0.72, fract((_e219 * 7.0))) * step(1.7, min(hs_1.x, hs_1.y)));
        vec3 _e588 = boards;
        boards = mix(_e588, mix(vec3(0.6, 0.24, 0.17), vec3(0.24, 0.36, 0.42), step(0.5, k2_1)), ((0.7 * rug_1) * smoothstep(px_1, -(px_1), max((abs(q_4.x) - (hs_1.x * 0.6)), (abs(q_4.y) - (hs_1.y * 0.55))))));
    }
    vec3 _e621 = o_3.base;
    vec3 _e622 = boards;
    float _e629 = side;
    float _e631 = open;
    o_3.base = mix(_e621, mix(_e622, mix(clay, vec3(0.85, 0.74, 0.6), 0.5), _e629), _e631);
    vec3 _e635 = o_3.n;
    vec3 _e636 = n_3;
    float _e637 = side;
    float _e638 = open;
    o_3.n = mix(_e635, _e636, (_e637 * _e638));
    float _e642 = shade;
    float _e645 = side;
    float _e648 = open;
    o_3.sun = mix(1.0, mix((1.0 - _e642), 0.75, _e645), _e648);
    float _e652 = corner;
    float _e659 = side;
    float _e662 = open;
    o_3.ao = mix(1.0, mix(mix(0.6, 0.95, smoothstep(0.0, 1.2, _e652)), 0.8, _e659), _e662);
    float _e666 = open;
    float _e667 = lamp;
    float _e669 = corner;
    float _e677 = side;
    o_3.glow = ((_e666 * _e667) * mix((0.6 + (0.4 * smoothstep(0.0, 1.6, _e669))), 0.8, _e677));
    Roof _e681 = o_3;
    return _e681;
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec2(0.0), 0u, 0.0, vec4(0.0), 0.0, vec2(0.0), vec4(0.0), vec4(0.0), vec4(0.0));
    vec2 uv = vec2(0.0);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    vec3 _e2 = model_whole(v);
    float _e6 = grow_factor(v.ipos.w);
    float _e13 = _group_0_binding_0_vs.rise.x;
    o.opacity = mix(1.0, smoothstep(0.0, 0.85, _e6), _e13);
    float _e16 = cut_height(v);
    o.world = vec3(_e2.xy, min(_e2.z, _e16));
    float _e30 = o.world.z;
    o.cut = vec2(((_e2.z > _e16) ? 1.0 : 0.0), (_e16 - _e30));
    float _e35 = o.world.z;
    float _e36 = sunk(v);
    o.world.z = (_e35 - _e36);
    vec2 _e40 = tile_to_world(v.ipos.xy);
    float _e41 = height_at(_e40);
    vec3 _e43 = o.world;
    float _e45 = height_at(_e43.xy);
    float _e54 = o.world.z;
    float lift = mix(_e45, _e41, smoothstep(0.0, max(3.0, (abs((_e45 - _e41)) * 2.0)), _e54));
    vec3 _e59 = o.world;
    vec3 raised = (_e59 + vec3(0.0, 0.0, lift));
    mat4x4 _e67 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e67 * vec4(raised, 1.0));
    vec3 _e72 = model_normal(v);
    o.normal = _e72;
    vec3 _e74 = model_color(v);
    o.color = vec4(_e74, v.normal.w);
    o.material = uint(((v.anchor.w * 127.0) + 0.5));
    uv = (vec2(v.uv) / vec2(256.0));
    float _e94 = o.cut.x;
    if ((_e94 > 0.0)) {
        float _e98 = uv.y;
        uv.y = (_e98 * (_e16 / _e2.z));
    }
    uint _e103 = o.material;
    if (!((_e103 == 1u))) {
        uint _e110 = o.material;
        local = (_e110 == 5u);
    } else {
        local = true;
    }
    bool _e114 = local;
    if (_e114) {
        vec2 _e115 = uv;
        uv = (_e115 * vec2(float(v.iparams.x), float(v.iparams.z)));
    }
    uint _e125 = o.material;
    if (!((_e125 == 2u))) {
        uint _e132 = o.material;
        local_1 = (_e132 == 6u);
    } else {
        local_1 = true;
    }
    bool _e136 = local_1;
    if (_e136) {
        vec2 _e137 = uv;
        uv = (_e137 * vec2(float(v.iparams.y), float(v.iparams.z)));
    }
    uint _e147 = o.material;
    if (!((_e147 == 5u))) {
        uint _e154 = o.material;
        local_2 = (_e154 == 6u);
    } else {
        local_2 = true;
    }
    bool _e158 = local_2;
    if (_e158) {
        o.material = 4u;
    }
    uint _e162 = o.material;
    if ((_e162 == 0u)) {
        bool _e167 = is_leafy(v);
        local_3 = _e167;
    } else {
        local_3 = false;
    }
    bool _e169 = local_3;
    if (_e169) {
        o.material = 9u;
    }
    o.mark = vec4(v.itint.xyz, (1.0 - v.itint.w));
    vec2 spot = (((v.anchor.xy * v.idims.xy) * 0.5) + ((vec2(v.offset.xy) / vec2(256.0)) * v.idims.w));
    o.spot = vec4(spot, abs(spot));
    uint _e201 = o.material;
    if ((_e201 == 0u)) {
        local_4 = (v.idims.z > 0.0);
    } else {
        local_4 = false;
    }
    bool _e211 = local_4;
    if (_e211) {
        local_5 = (v.anchor.z > 0.99);
    } else {
        local_5 = false;
    }
    bool _e219 = local_5;
    if (_e219) {
        local_6 = (v.color.w > 0.12);
    } else {
        local_6 = false;
    }
    bool _e227 = local_6;
    if (_e227) {
        local_7 = (v.iparams.x < 253u);
    } else {
        local_7 = false;
    }
    bool flat_top = local_7;
    if (!((v.color.w > 0.8))) {
        if ((v.color.w < 0.45)) {
            if (!((v.offset.z == 51))) {
                local_10 = (v.offset.z == 77);
            } else {
                local_10 = true;
            }
            bool _e261 = local_10;
            local_9 = _e261;
        } else {
            local_9 = false;
        }
        bool _e263 = local_9;
        local_8 = _e263;
    } else {
        local_8 = true;
    }
    bool _e265 = local_8;
    if (!(_e265)) {
        local_11 = (v.offset.z == 102);
    } else {
        local_11 = true;
    }
    bool deck = local_11;
    if ((v.idims.z > 0.0)) {
        local_12 = (v.iparams.x < 253u);
    } else {
        local_12 = false;
    }
    bool _e289 = local_12;
    float storeys = (_e289 ? float(v.iparams.z) : 0.0);
    float _e307 = _group_0_binding_1_vs.size.x;
    o.kit = vec4((flat_top ? (deck ? 1.0 : 0.5) : -(storeys)), cos(v.ipos.z), sin(v.ipos.z), (_e307 * v.idims.w));
    vec3 _e312 = model_dims(v);
    vec2 half_plot = _e312.xy;
    o.plot = vec4((_e40 + (vec2(-(sin(v.ipos.z)), cos(v.ipos.z)) * half_plot.y)), half_plot);
    vec2 _e328 = uv;
    o.uv = _e328;
    o.seed = float(v.iparams.w);
    if ((v.iparams.x >= 253u)) {
        if ((v.iparams.x == 255u)) {
            o.seed = -1.0;
        } else {
            float _e344 = o.seed;
            o.seed = (_e344 + 1000.0);
        }
        mat4x4 _e349 = _group_0_binding_0_vs.view_proj;
        vec4 _e352 = _group_0_binding_0_vs.eye;
        vec4 toward = (_e349 * vec4((raised + (normalize((_e352.xyz - raised)) * ((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0)))), 1.0));
        float _e381 = o.pos.w;
        o.pos.z = ((toward.z / toward.w) * _e381);
    }
    VOut _e383 = o;
    gl_Position = _e383.pos;
    _vs2fs_location0 = _e383.world;
    _vs2fs_location1 = _e383.normal;
    _vs2fs_location2 = _e383.color;
    _vs2fs_location3 = _e383.uv;
    _vs2fs_location4 = _e383.material;
    _vs2fs_location5 = _e383.seed;
    _vs2fs_location6 = _e383.mark;
    _vs2fs_location8 = _e383.opacity;
    _vs2fs_location7 = _e383.cut;
    _vs2fs_location9 = _e383.spot;
    _vs2fs_location10 = _e383.kit;
    _vs2fs_location11 = _e383.plot;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec4 spot;
    vec4 kit;
    vec4 plot;
};
struct Roof {
    vec3 base;
    vec3 n;
    float sun;
    float ao;
    float glow;
    float gloss;
};
const float BUILDING_BASE = 10.0;
const bool DETAIL = true;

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
smooth in vec4 _vs2fs_location9;
flat in vec4 _vs2fs_location10;
flat in vec4 _vs2fs_location11;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p_1) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d_1 = (p_1 - _e3.xy);
    float wander = ((13.0 * sin(((d_1.x * 0.021) + (1.3 * sin((d_1.y * 0.013)))))) + (11.0 * sin(((d_1.y * 0.027) - (d_1.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d_1)) - wander) * _e40);
}

float ground_share(vec2 p_2) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_2);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

float shadow_tap(vec3 p_5, vec2 o_1) {
    float _e8 = _group_0_binding_0_fs.sun_dir.w;
    float _e12 = textureLod(_group_1_binding_0_fs, vec3((p_5.xy + (o_1 * _e8)), p_5.z), 0.0);
    return _e12;
}

float shadow_narrow(vec3 world) {
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    mat4x4 _e10 = _group_0_binding_0_fs.light_uv;
    vec3 p_12 = (_e10 * vec4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_12, vec2(-1.4, -0.5));
    float _e22 = shadow_tap(p_12, vec2(0.5, -1.4));
    float _e27 = shadow_tap(p_12, vec2(1.4, 0.5));
    float _e32 = shadow_tap(p_12, vec2(-0.5, 1.4));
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
    vec3 p_13 = (_e17 * vec4(world_1, 1.0)).xyz;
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
                    float _e48 = shadow_tap(p_13, (vec2((_e35 + (_e36 * 0.35)), (_e40 - (_e41 * 0.35))) * 3.6));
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
    float n_4 = mix(a, b, _e48);
    float _e56 = _group_0_binding_0_fs.sky.x;
    float _e63 = _group_0_binding_0_fs.env.y;
    return (1.0 - (((smoothstep(0.46, 0.72, n_4) * _e56) * 0.13) * (1.0 - _e63)));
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

float snug_fit(VIn v_2) {
    bool local_46 = false;
    bool late = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late)) {
        local_46 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_46 = true;
    }
    bool _e31 = local_46;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e18)) : 1.0);
}

float cut_height(VIn v_5) {
    bool local_48 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_48 = (v_5.idims.z <= 0.0);
    } else {
        local_48 = true;
    }
    bool _e15 = local_48;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_fs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

vec3 model_normal(VIn v_8) {
    float c_2 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_2) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_2)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_50 = false;
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_51 = (v_9.anchor.w < 0.004);
        } else {
            local_51 = false;
        }
        bool _e22 = local_51;
        if (_e22) {
            local_52 = (v_9.color.w < 0.5);
        } else {
            local_52 = false;
        }
        bool _e30 = local_52;
        if (_e30) {
            local_53 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_53 = false;
        }
        bool _e39 = local_53;
        if (_e39) {
            local_54 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_54 = false;
        }
        bool _e48 = local_54;
        local_50 = _e48;
    } else {
        local_50 = true;
    }
    bool _e50 = local_50;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_4 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_4 * c_4) * ((c_4 * 0.305306) + vec3(0.682171))) + (c_4 * 0.012523));
}

float hash(vec2 p_8) {
    return fract((sin(dot(p_8, vec2(12.9898, 78.233))) * 43758.547));
}

float pane(vec2 q, vec2 half_size_1, float r) {
    vec2 e = ((abs(q) - half_size_1) + vec2(r));
    return ((length(max(e, vec2(0.0))) + min(max(e.x, e.y), 0.0)) - r);
}

vec2 through(vec2 p_9, vec2 d, vec2 half_size_2) {
    vec2 k = (vec2(1.0) / mix(d, vec2(0.001), lessThan(abs(d), vec2(0.001))));
    vec2 a_2 = (-(p_9) * k);
    vec2 b_2 = (abs(k) * half_size_2);
    return vec2(max((a_2.x - b_2.x), (a_2.y - b_2.y)), min((a_2.x + b_2.x), (a_2.y + b_2.y)));
}

Roof roof(vec2 p_10, vec2 ext, float px, vec3 v_11, vec3 l, float seed, vec3 wall_1, vec4 g) {
    Roof o_2 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec3 skin = vec3(0.44, 0.36, 0.27);
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_58 = false;
    vec3 n_2 = vec3(0.0);
    o_2.n = vec3(0.0, 0.0, 1.0);
    o_2.sun = 1.0;
    o_2.ao = 1.0;
    o_2.glow = 0.0;
    o_2.gloss = 0.0;
    float h = fract((seed * 0.618034));
    float near = (1.0 - smoothstep(0.16, 0.7, px));
    if ((h > 0.18)) {
        skin = vec3(0.27, 0.19, 0.15);
    }
    if ((h > 0.34)) {
        skin = vec3(0.7, 0.6, 0.46);
    }
    if ((h > 0.46)) {
        skin = mix(wall_1, vec3(0.52, 0.25, 0.13), 0.22);
    }
    vec3 _e56 = skin;
    o_2.base = mix(wall_1, _e56, (0.7 * near));
    float fade = (1.0 - smoothstep(0.2, 0.42, px));
    if ((fade <= 0.0)) {
        Roof _e67 = o_2;
        return _e67;
    }
    vec3 far_out = o_2.base;
    vec2 inner = (ext - vec2(0.25));
    vec2 look = (-(v_11.xy) / vec2(max(v_11.z, 0.3)));
    vec2 sun_1 = (l.xy / vec2(max(l.z, 0.3)));
    vec2 q_1 = (p_10 + (look * 0.7));
    float rim = max((abs(p_10.x) - inner.x), (abs(p_10.y) - inner.y));
    float past = max((abs(q_1.x) - inner.x), (abs(q_1.y) - inner.y));
    float along = step(ext.x, ext.y);
    vec2 u = ((along > 0.5) ? q_1.yx : q_1);
    vec2 eu = ((along > 0.5) ? inner.yx : inner);
    float strips = max(1.0, roundEven((eu.y / 1.1)));
    float w_1 = ((((u.y / eu.y) * 0.5) + 0.5) * strips);
    float seam = (((abs((fract((w_1 + 0.5)) - 0.5)) * 2.0) * eu.y) / strips);
    float lap = floor(((u.x / 4.5) + (fract(((floor(w_1) * 0.618) + (h * 7.0))) * 3.0)));
    vec3 _e158 = o_2.base;
    float _e162 = hash(vec2((lap + seed), floor(w_1)));
    o_2.base = (_e158 * ((0.93 + (0.13 * _e162)) + ((g.x - 0.5) * 0.35)));
    vec3 _e175 = o_2.base;
    o_2.base = (_e175 * (1.0 - ((0.22 * (1.0 - smoothstep(0.03, (0.05 + px), seam))) * clamp((0.12 / px), 0.0, 1.0))));
    vec2 thrown = (q_1 + (sun_1 * 0.7));
    o_2.sun = (1.0 - smoothstep(-(px), px, max((abs(thrown.x) - inner.x), (abs(thrown.y) - inner.y))));
    o_2.ao = mix(0.66, 1.0, smoothstep(0.0, 1.1, -(past)));
    vec2 zones = max(vec2(1.0), floor((eu / vec2(4.2, 3.6))));
    vec2 size = ((eu * 2.0) / zones);
    vec2 m = ((along > 0.5) ? (p_10 + ((look * 0.7) * 0.5)).yx : (p_10 + ((look * 0.7) * 0.5)));
    vec2 zone = clamp(floor(((((m / eu) * 0.5) + vec2(0.5)) * zones)), vec2(0.0), (zones - vec2(1.0)));
    float _e260 = hash(((zone * 1.7) + vec2((seed * 0.61))));
    bool wide_1 = ((zones.x * zones.y) > 5.0);
    if ((_e260 > (wide_1 ? 0.56 : 0.3))) {
        local_55 = (size.y > 3.2);
    } else {
        local_55 = false;
    }
    bool _e276 = local_55;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_56 = (min(size.x, size.y) > 5.5);
        } else {
            local_56 = false;
        }
        bool block = local_56;
        if (!(block)) {
            local_57 = (k3_ > 0.35);
        } else {
            local_57 = false;
        }
        bool skylight = local_57;
        hs = (skylight ? vec2(0.62, 1.0) : vec2((0.42 + (0.2 * k2_)), 0.42));
        if (block) {
            hs = vec2((1.5 + (0.8 * k3_)), 1.3);
        }
        float tall = (block ? 0.7 : (skylight ? 0.28 : 0.62));
        float _e325 = hs.x;
        float pitch = ((_e325 * 2.0) + 0.75);
        float row = (block ? 1.0 : min((1.0 + floor((k2_ * 5.0))), floor(((size.x - 1.4) / pitch))));
        float _e362 = hs.y;
        vec2 mid = ((((((zone + vec2(0.5)) / zones) * 2.0) - vec2(1.0)) * eu) + ((vec2(k3_, fract((_e260 * 911.0))) - vec2(0.5)) * max(((size - vec2((row * pitch), (_e362 * 2.0))) - vec2(1.6)), vec2(0.0))));
        float _e381 = hs.y;
        vec2 off = (abs((m - mid)) - vec2(((row * pitch) * 0.5), _e381));
        if ((max(off.x, off.y) < 1.3)) {
            float one = (clamp(roundEven((((m.x - mid.x) / pitch) + ((row - 1.0) * 0.5))), 0.0, (row - 1.0)) - ((row - 1.0) * 0.5));
            vec2 au = (mid + vec2((one * pitch), 0.0));
            vec2 at_1 = ((along > 0.5) ? au.yx : au);
            vec2 _e416 = hs;
            vec2 _e417 = hs;
            hs = ((along > 0.5) ? _e417.yx : _e416);
            vec2 _e423 = hs;
            vec2 _e424 = through((q_1 - at_1), sun_1, _e423);
            float _e426 = o_2.sun;
            o_2.sun = (_e426 * (1.0 - clamp(((min(_e424.y, tall) - max(_e424.x, 0.0)) / (0.08 + px)), 0.0, 1.0)));
            float _e443 = o_2.ao;
            float _e449 = hs.x;
            float _e456 = hs.y;
            o_2.ao = (_e443 * mix(0.72, 1.0, smoothstep(0.0, 0.5, max((abs((q_1.x - at_1.x)) - _e449), (abs((q_1.y - at_1.y)) - _e456)))));
            vec2 _e467 = hs;
            vec2 _e468 = through((p_10 - at_1), look, _e467);
            float into = max(_e468.x, (0.7 - tall));
            float cover = clamp(((min(_e468.y, 0.7) - into) / (px * 1.4)), 0.0, 1.0);
            if ((cover > 0.0)) {
                vec2 t = ((p_10 - at_1) + (look * into));
                bool top = (_e468.x < (0.7 - tall));
                c_1 = mix(vec3(0.62, 0.6, 0.56), vec3(0.5, 0.4, 0.32), step(0.6, k3_));
                if (top) {
                    float _e509 = hs.x;
                    float _e514 = hs.y;
                    float edge = max((abs(t.x) - _e509), (abs(t.y) - _e514));
                    if (skylight) {
                        float glass_1 = (smoothstep(0.0, px, (-(edge) - 0.1)) * smoothstep(0.0, px, (((along > 0.5) ? abs(t.x) : abs(t.y)) - 0.04)));
                        c_1 = mix(vec3(0.72, 0.68, 0.6), vec3(0.16, 0.27, 0.34), glass_1);
                        o_2.glow = ((glass_1 * step(0.45, fract(((k2_ * 7.0) + (one * 0.37))))) * cover);
                        o_2.gloss = ((glass_1 * 0.5) * cover);
                    } else {
                        float _e560 = hs.x;
                        float _e562 = hs.y;
                        float fan = (length(t) - (min(_e560, _e562) * 0.68));
                        vec3 _e567 = c_1;
                        c_1 = (_e567 * (1.0 - ((0.55 * smoothstep(px, -(px), fan)) * smoothstep(-(px), px, (abs((fan + 0.13)) - 0.03)))));
                    }
                } else {
                    vec2 _e584 = hs;
                    vec2 gap = abs((abs(t) - _e584));
                    if ((gap.x < gap.y)) {
                        n_1 = vec3(sign(t.x), 0.0, 0.0);
                    } else {
                        n_1 = vec3(0.0, sign(t.y), 0.0);
                    }
                    vec3 _e600 = c_1;
                    c_1 = (_e600 * 0.85);
                }
                vec3 _e605 = o_2.base;
                vec3 _e606 = c_1;
                o_2.base = mix(_e605, _e606, cover);
                vec3 _e610 = o_2.n;
                vec3 _e611 = n_1;
                o_2.n = mix(_e610, _e611, cover);
                float _e615 = o_2.sun;
                o_2.sun = mix(_e615, 1.0, cover);
                float _e620 = o_2.ao;
                o_2.ao = mix(_e620, 0.95, cover);
            }
        }
    }
    float inside = smoothstep(-(px), px, past);
    if ((past > -(px))) {
        local_58 = (rim < px);
    } else {
        local_58 = false;
    }
    bool _e631 = local_58;
    if (_e631) {
        n_2 = vec3(0.0, -(sign(q_1.y)), 0.0);
        if (((abs(q_1.x) - inner.x) > (abs(q_1.y) - inner.y))) {
            n_2 = vec3(-(sign(q_1.x)), 0.0, 0.0);
        }
        vec3 _e656 = o_2.base;
        o_2.base = mix(_e656, (wall_1 * 0.9), inside);
        vec3 _e662 = o_2.n;
        vec3 _e663 = n_2;
        o_2.n = mix(_e662, _e663, inside);
        float _e667 = o_2.sun;
        o_2.sun = mix(_e667, 1.0, inside);
        float _e672 = o_2.ao;
        o_2.ao = mix(_e672, 0.8, inside);
        float _e676 = o_2.glow;
        o_2.glow = (_e676 * (1.0 - inside));
    }
    float coping = smoothstep(-(px), px, rim);
    vec3 _e684 = o_2.base;
    o_2.base = mix(mix(_e684, mix(wall_1, vec3(0.8, 0.7, 0.56), 0.35), coping), far_out, (1.0 - fade));
    vec3 _e697 = o_2.n;
    o_2.n = mix(_e697, vec3(0.0, 0.0, 1.0), max(coping, (1.0 - fade)));
    float _e708 = o_2.sun;
    o_2.sun = mix(_e708, 1.0, max(coping, (1.0 - fade)));
    float _e716 = o_2.ao;
    o_2.ao = mix(_e716, 1.0, max(coping, (1.0 - fade)));
    float _e723 = o_2.glow;
    o_2.glow = (_e723 * ((1.0 - coping) * fade));
    Roof _e728 = o_2;
    return _e728;
}

float wall_at(float i_2, float many, float seed_1) {
    bool local_59 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_59 = (i_2 > (many - 0.5));
    } else {
        local_59 = true;
    }
    bool _e20 = local_59;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_60 = false;
    float many_1 = max(1.0, roundEven(((reach * 2.0) / wide)));
    float x_1 = clamp(((((at / reach) * 0.5) + 0.5) * many_1), 0.0, (many_1 - 0.001));
    i_3 = floor(x_1);
    float _e22 = i_3;
    float _e23 = wall_at(_e22, many_1, seed_2);
    if ((x_1 < _e23)) {
        float _e25 = i_3;
        i_3 = (_e25 - 1.0);
    } else {
        float _e28 = i_3;
        float _e31 = wall_at((_e28 + 1.0), many_1, seed_2);
        if ((x_1 >= _e31)) {
            float _e33 = i_3;
            i_3 = (_e33 + 1.0);
        }
    }
    float _e36 = i_3;
    last = (_e36 + 1.0);
    float _e40 = i_3;
    float pair = (floor((_e40 * 0.5)) * 2.0);
    if (((pair + 2.0) <= many_1)) {
        float _e54 = hash(vec2(pair, (seed_2 * 1.3)));
        local_60 = (_e54 > 0.55);
    } else {
        local_60 = false;
    }
    bool _e58 = local_60;
    if (_e58) {
        i_3 = pair;
        last = (pair + 2.0);
    }
    float _e61 = i_3;
    float _e62 = wall_at(_e61, many_1, seed_2);
    float _e63 = last;
    float _e64 = wall_at(_e63, many_1, seed_2);
    float _e65 = i_3;
    return vec3(_e65, ((((_e62 + _e64) / many_1) - 1.0) * reach), (((_e64 - _e62) / many_1) * reach));
}

Roof rooms(vec2 p_11, vec2 ext_1, float px_1, vec3 v_12, vec3 l_1, float seed_3, vec3 clay) {
    Roof o_3 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec2 middle = vec2(0.0);
    vec2 half_room = vec2(0.0);
    vec2 cell = vec2(0.0);
    bool office = false;
    bool local_61 = false;
    float open = 0.0;
    float side = 0.0;
    vec3 n_3 = vec3(0.0);
    float shade = 0.0;
    float corner = 0.0;
    vec3 boards = vec3(0.0);
    float lamp = 0.0;
    o_3.n = vec3(0.0, 0.0, 1.0);
    o_3.sun = 1.0;
    o_3.ao = 1.0;
    o_3.glow = 0.0;
    o_3.gloss = 0.0;
    o_3.base = clay;
    bool turn = (ext_1.y > ext_1.x);
    vec2 e_1 = (turn ? ext_1.yx : ext_1);
    vec2 m_1 = (turn ? p_11.yx : p_11);
    half_room = e_1;
    bool big = (e_1.y > 9.0);
    vec2 floor_half = (e_1 - vec2(5.2));
    vec2 core = (big ? clamp((floor_half * vec2(0.5, 0.42)), vec2(1.6), vec2(11.0, 5.0)) : vec2(0.0));
    if (big) {
        if ((abs(m_1.y) > floor_half.y)) {
            float side_1 = sign(m_1.y);
            vec3 _e67 = room_along(m_1.x, e_1.x, 5.4, (seed_3 + side_1));
            middle = vec2(_e67.y, (side_1 * (e_1.y - (5.2 * 0.5))));
            half_room = vec2(_e67.z, (5.2 * 0.5));
            cell = vec2(_e67.x, side_1);
        } else {
            if ((abs(m_1.x) > floor_half.x)) {
                float side_2 = sign(m_1.x);
                vec3 _e93 = room_along(m_1.y, floor_half.y, 5.4, (seed_3 + (side_2 * 3.0)));
                middle = vec2((side_2 * (e_1.x - (5.2 * 0.5))), _e93.y);
                half_room = vec2((5.2 * 0.5), _e93.z);
                cell = vec2(_e93.x, (side_2 * 3.0));
            } else {
                half_room = floor_half;
                cell = vec2(7.0);
                office = true;
            }
        }
    } else {
        float hall = ((e_1.y > 3.4) ? 0.8 : 0.0);
        float _e120 = hash(vec2(seed_3, 8.1));
        float off_1 = ((hall > 0.0) ? (((_e120 - 0.5) * e_1.y) * 0.5) : 0.0);
        float y_1 = (m_1.y - off_1);
        if ((hall > 0.0)) {
            local_61 = (abs(y_1) < hall);
        } else {
            local_61 = false;
        }
        bool _e140 = local_61;
        if (_e140) {
            middle.y = off_1;
            half_room = vec2(e_1.x, hall);
        } else {
            float side_3 = ((hall > 0.0) ? sign(y_1) : 1.0);
            vec3 _e153 = room_along(m_1.x, e_1.x, 4.6, (seed_3 + side_3));
            float a_3 = ((hall > 0.0) ? (off_1 + (side_3 * hall)) : -(e_1.y));
            float b_3 = ((hall > 0.0) ? (side_3 * e_1.y) : e_1.y);
            middle = vec2(_e153.y, ((a_3 + b_3) * 0.5));
            half_room = vec2(_e153.z, (abs((b_3 - a_3)) * 0.5));
            cell = vec2(_e153.x, side_3);
        }
    }
    vec2 _e180 = middle;
    vec2 _e182 = middle;
    vec2 at_2 = (turn ? (m_1 - _e182).yx : (m_1 - _e180));
    vec2 _e186 = half_room;
    vec2 _e187 = half_room;
    vec2 hs_1 = max(((turn ? _e187.yx : _e186) - vec2(0.18)), vec2(0.1));
    vec2 shaft = (turn ? core.yx : core);
    vec2 look_1 = (-(v_12.xy) / vec2(max(v_12.z, 0.3)));
    vec2 sun_2 = (l_1.xy / vec2(max(l_1.z, 0.3)));
    vec2 q_2 = (at_2 + (look_1 * 1.9));
    vec2 _e214 = cell;
    float _e219 = hash((_e214 + vec2((seed_3 * 0.73))));
    float k2_1 = fract((_e219 * 53.0));
    float past_1 = max((abs(q_2.x) - hs_1.x), (abs(q_2.y) - hs_1.y));
    open = smoothstep(px_1, -(px_1), max((abs(at_2.x) - hs_1.x), (abs(at_2.y) - hs_1.y)));
    side = smoothstep(-(px_1), px_1, past_1);
    n_3 = vec3(0.0, -(sign(q_2.y)), 0.0);
    if (((abs(q_2.x) - hs_1.x) > (abs(q_2.y) - hs_1.y))) {
        n_3 = vec3(-(sign(q_2.x)), 0.0, 0.0);
    }
    vec2 thrown_1 = (q_2 + (sun_2 * 1.9));
    shade = smoothstep((-0.05 - px_1), (0.05 + px_1), max((abs(thrown_1.x) - hs_1.x), (abs(thrown_1.y) - hs_1.y)));
    corner = -(past_1);
    boards = mix((clay * 0.72), vec3(0.5, 0.33, 0.2), (0.35 + (0.45 * k2_1)));
    float _e301 = hash(vec2(seed_3, _e219));
    if ((_e301 > 0.86)) {
        boards = vec3(0.42, 0.47, 0.44);
    }
    float _e311 = _group_0_binding_0_fs.lamp_a.w;
    float awake = (1.0 - (_e311 * 0.55));
    lamp = (step(awake, fract((_e219 * 29.0))) * mix(1.0, 0.5, smoothstep(0.5, 3.6, length(q_2))));
    bool _e329 = office;
    if (_e329) {
        boards = mix(vec3(0.4, 0.25, 0.155), vec3(0.34, 0.235, 0.165), k2_1);
        vec2 pitch_1 = vec2(7.6, 5.4);
        vec2 u_1 = (turn ? q_2.yx : q_2);
        vec2 g_1 = floor((u_1 / pitch_1));
        float _e348 = hash((g_1 + vec2(seed_3)));
        bool rug = (_e348 > 0.72);
        vec2 d_2 = (abs((u_1 - ((g_1 + vec2(0.5)) * pitch_1))) - (rug ? vec2(2.2, 1.5) : vec2(2.5, 0.95)));
        float _e368 = _group_0_binding_0_fs.lamp_a.w;
        float _e377 = corner;
        lamp = ((step((1.0 - (_e368 * 0.32)), fract((_e219 * 29.0))) * mix(0.3, 0.75, smoothstep(0.0, 7.0, _e377))) * (0.8 + ((0.2 * sin(((u_1.x * 0.21) + seed_3))) * cos(((u_1.y * 0.27) + (seed_3 * 1.7))))));
        float _e411 = corner;
        float there = (((smoothstep(px_1, -(px_1), max(d_2.x, d_2.y)) * step(0.32, _e348)) * step(0.8, _e411)) * mix(0.35, 0.9, smoothstep(0.35, 0.12, px_1)));
        vec3 wood = mix(vec3(0.74, 0.55, 0.36), vec3(0.6, 0.4, 0.24), step(0.52, _e348));
        vec3 _e433 = boards;
        boards = mix(_e433, (rug ? mix(vec3(0.44, 0.13, 0.09), vec3(0.17, 0.26, 0.29), step(0.86, _e348)) : wood), there);
        float within = max((abs(at_2.x) - shaft.x), (abs(at_2.y) - shaft.y));
        float behind = max((abs(q_2.x) - shaft.x), (abs(q_2.y) - shaft.y));
        float wall_2 = smoothstep(px_1, -(px_1), behind);
        if ((wall_2 > 0.0)) {
            n_3 = vec3(0.0, sign(at_2.y), 0.0);
            if (((abs(at_2.x) - shaft.x) > (abs(at_2.y) - shaft.y))) {
                n_3 = vec3(sign(at_2.x), 0.0, 0.0);
            }
        }
        float _e488 = side;
        side = max(_e488, wall_2);
        float _e490 = corner;
        corner = min(_e490, behind);
        float _e492 = shade;
        shade = max(_e492, smoothstep((0.05 + px_1), (-0.05 - px_1), max((abs(thrown_1.x) - shaft.x), (abs(thrown_1.y) - shaft.y))));
        vec2 w_2 = (turn ? at_2.yx : at_2);
        float lifts = max(1.0, floor(((core.x * 2.0) / 2.6)));
        float c_5 = ((((w_2.x / core.x) * 0.5) + 0.5) * lifts);
        float hole = max(((((abs((fract(c_5) - 0.5)) * core.x) * 2.0) / lifts) - 0.95), (abs((abs(w_2.y) - (core.y * 0.5))) - min(0.95, ((core.y * 0.5) - 0.3))));
        float solid = smoothstep(px_1, -(px_1), within);
        float _e555 = open;
        open = (_e555 * (1.0 - solid));
        o_3.base = mix(mix(clay, vec3(0.8, 0.7, 0.56), (solid * 0.5)), vec3(0.1, 0.08, 0.08), ((solid * smoothstep(px_1, -(px_1), hole)) * 0.85));
    } else {
        float rug_1 = (step(0.72, fract((_e219 * 7.0))) * step(1.7, min(hs_1.x, hs_1.y)));
        vec3 _e588 = boards;
        boards = mix(_e588, mix(vec3(0.6, 0.24, 0.17), vec3(0.24, 0.36, 0.42), step(0.5, k2_1)), ((0.7 * rug_1) * smoothstep(px_1, -(px_1), max((abs(q_2.x) - (hs_1.x * 0.6)), (abs(q_2.y) - (hs_1.y * 0.55))))));
    }
    vec3 _e621 = o_3.base;
    vec3 _e622 = boards;
    float _e629 = side;
    float _e631 = open;
    o_3.base = mix(_e621, mix(_e622, mix(clay, vec3(0.85, 0.74, 0.6), 0.5), _e629), _e631);
    vec3 _e635 = o_3.n;
    vec3 _e636 = n_3;
    float _e637 = side;
    float _e638 = open;
    o_3.n = mix(_e635, _e636, (_e637 * _e638));
    float _e642 = shade;
    float _e645 = side;
    float _e648 = open;
    o_3.sun = mix(1.0, mix((1.0 - _e642), 0.75, _e645), _e648);
    float _e652 = corner;
    float _e659 = side;
    float _e662 = open;
    o_3.ao = mix(1.0, mix(mix(0.6, 0.95, smoothstep(0.0, 1.2, _e652)), 0.8, _e659), _e662);
    float _e666 = open;
    float _e667 = lamp;
    float _e669 = corner;
    float _e677 = side;
    o_3.glow = ((_e666 * _e667) * mix((0.6 + (0.4 * smoothstep(0.0, 1.6, _e669))), 0.8, _e677));
    Roof _e681 = o_3;
    return _e681;
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5, _vs2fs_location6, _vs2fs_location8, _vs2fs_location7, _vs2fs_location9, _vs2fs_location10, _vs2fs_location11);
    vec3 n = vec3(0.0);
    vec3 base = vec3(0.0);
    bool local_13 = false;
    float gloss = 0.1;
    vec3 glow = vec3(0.0);
    float local_sun = 1.0;
    float local_ao = 1.0;
    bool local_14 = false;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    bool local_20 = false;
    bool local_21 = false;
    bool local_22 = false;
    bool local_23 = false;
    bool local_24 = false;
    bool local_25 = false;
    bool local_26 = false;
    bool local_27 = false;
    vec2 half_size = vec2(0.0);
    float sheen = 0.5;
    bool local_28 = false;
    vec3 glass = vec3(0.0);
    float dusk = 0.0;
    vec3 wall = vec3(0.0);
    bool local_29 = false;
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    vec2 p = vec2(0.0);
    float clear = 0.0;
    float sun = 1.0;
    bool local_34 = false;
    bool local_35 = false;
    bool local_36 = false;
    vec3 cc = vec3(0.0);
    bool local_37 = false;
    bool local_38 = false;
    float sh = 1.0;
    bool local_39 = false;
    vec3 c = vec3(0.0);
    bool local_40 = false;
    bool local_41 = false;
    n = normalize(i.normal);
    vec4 _e6 = _group_0_binding_0_fs.eye;
    vec3 v_13 = normalize((_e6.xyz - i.world));
    base = i.color.xyz;
    if ((i.cut.x > 0.999)) {
        local_13 = (i.cut.y < 0.02);
    } else {
        local_13 = false;
    }
    bool sliced = local_13;
    if (sliced) {
        n = vec3(0.0, 0.0, 1.0);
        base = mix((i.mark.xyz * i.mark.xyz), vec3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = (sliced ? 1.0 : i.color.w);
    float night = _group_0_binding_0_fs.env.y;
    vec2 fw = fwidth(i.uv);
    vec4 _e70 = grain(((i.world.xy * 1.6) + vec2((i.world.z * 1.1), (i.world.z * 1.7))));
    vec4 _e73 = _group_0_binding_0_fs.sun_dir;
    vec3 l_2 = _e73.xyz;
    vec4 _e82 = fwidth(i.spot);
    vec4 bend = (DETAIL ? _e82 : vec4(0.0));
    bool bent = ((bend.z + bend.w) > (max(bend.x, bend.y) * 0.02));
    if (DETAIL) {
        local_14 = (i.kit.x > 0.0);
    } else {
        local_14 = false;
    }
    bool _e102 = local_14;
    if (_e102) {
        local_15 = !(sliced);
    } else {
        local_15 = false;
    }
    bool _e107 = local_15;
    if (_e107) {
        float _e111 = n.z;
        local_16 = (_e111 > 0.9);
    } else {
        local_16 = false;
    }
    bool _e115 = local_16;
    if (_e115) {
        if (!((i.kit.x > 0.6))) {
            if (!(bent)) {
                local_19 = (min(i.spot.z, i.spot.w) > 2.6);
            } else {
                local_19 = false;
            }
            bool _e136 = local_19;
            local_18 = _e136;
        } else {
            local_18 = true;
        }
        bool _e138 = local_18;
        local_17 = _e138;
    } else {
        local_17 = false;
    }
    bool _e140 = local_17;
    if (_e140) {
        float c_6 = i.kit.y;
        float s_3 = i.kit.z;
        float px_2 = max(max(bend.x, bend.y), 0.001);
        vec2 ext_2 = (bent ? vec2(400.0) : i.spot.zw);
        vec3 _e182 = base;
        Roof _e183 = roof(i.spot.xy, ext_2, px_2, vec3(((v_13.x * c_6) + (v_13.y * s_3)), ((v_13.y * c_6) - (v_13.x * s_3)), v_13.z), vec3(((l_2.x * c_6) + (l_2.y * s_3)), ((l_2.y * c_6) - (l_2.x * s_3)), l_2.z), i.seed, _e182, _e70);
        float _e185 = n.z;
        float top_1 = smoothstep(0.985, 0.999, _e185);
        vec3 _e189 = base;
        base = mix(mix(_e189, vec3(0.8, 0.7, 0.56), 0.3), _e183.base, top_1);
        vec3 _e198 = n;
        n = mix(_e198, vec3(((_e183.n.x * c_6) - (_e183.n.y * s_3)), ((_e183.n.x * s_3) + (_e183.n.y * c_6)), _e183.n.z), top_1);
        local_sun = mix(1.0, _e183.sun, top_1);
        local_ao = mix(1.0, _e183.ao, top_1);
        vec3 _e223 = glow;
        vec4 _e226 = _group_0_binding_0_fs.lamp_a;
        float _e235 = _group_0_binding_0_fs.lamp_b.w;
        glow = (_e223 + (((((_e226.xyz * _e183.glow) * top_1) * night) * _e235) * 0.8));
        float _e240 = gloss;
        gloss = (_e240 + (_e183.gloss * top_1));
    }
    if (DETAIL) {
        local_20 = sliced;
    } else {
        local_20 = false;
    }
    bool _e248 = local_20;
    if (_e248) {
        local_21 = (i.kit.w > 0.0);
    } else {
        local_21 = false;
    }
    bool _e256 = local_21;
    if (_e256) {
        local_22 = (i.plot.z > 0.5);
    } else {
        local_22 = false;
    }
    bool _e264 = local_22;
    if (_e264) {
        float c_7 = i.kit.y;
        float s_4 = i.kit.z;
        vec2 d_3 = (i.world.xy - i.plot.xy);
        float _e300 = _group_0_binding_0_fs.params.z;
        vec3 _e329 = base;
        Roof _e330 = rooms((vec2(((d_3.x * c_7) + (d_3.y * s_4)), ((d_3.y * c_7) - (d_3.x * s_4))) / vec2(i.kit.w)), (i.plot.zw / vec2(i.kit.w)), (0.6 / (i.kit.w * _e300)), vec3(((v_13.x * c_7) + (v_13.y * s_4)), ((v_13.y * c_7) - (v_13.x * s_4)), v_13.z), vec3(((l_2.x * c_7) + (l_2.y * s_4)), ((l_2.y * c_7) - (l_2.x * s_4)), l_2.z), i.seed, _e329);
        base = _e330.base;
        local_sun = _e330.sun;
        local_ao = _e330.ao;
        n = vec3(((_e330.n.x * c_7) - (_e330.n.y * s_4)), ((_e330.n.x * s_4) + (_e330.n.y * c_7)), _e330.n.z);
        vec3 _e351 = glow;
        vec4 _e354 = _group_0_binding_0_fs.lamp_a;
        vec4 _e358 = _group_0_binding_0_fs.lamp_b;
        float _e380 = _group_0_binding_0_fs.lamp_b.w;
        glow = (_e351 + (((((mix(_e354.xyz, _e358.xyz, 0.6) * ((_e330.base * 0.6) + vec3(dot(_e330.base, vec3(0.2, 0.3, 0.1))))) * _e330.glow) * night) * _e380) * 0.8));
    }
    if ((i.material >= 1u)) {
        local_23 = (i.material <= 4u);
    } else {
        local_23 = false;
    }
    bool _e394 = local_23;
    if (_e394) {
        local_24 = !(sliced);
    } else {
        local_24 = false;
    }
    bool _e399 = local_24;
    if (_e399) {
        bool curtain = (i.material == 4u);
        float storeys = -(i.kit.x);
        vec2 cell_1 = floor(i.uv);
        vec2 q_3 = (fract(i.uv) - vec2(0.5, 0.48));
        if (DETAIL) {
            local_25 = (storeys > 3.5);
        } else {
            local_25 = false;
        }
        bool _e420 = local_25;
        if (_e420) {
            local_26 = (cell_1.y < 0.5);
        } else {
            local_26 = false;
        }
        bool _e427 = local_26;
        if (_e427) {
            local_27 = (i.material <= 2u);
        } else {
            local_27 = false;
        }
        bool street = local_27;
        half_size = (street ? vec2(0.37, 0.36) : vec2(0.27, 0.31));
        if (curtain) {
            half_size = vec2(0.44, 0.44);
        }
        float r_1 = (curtain ? 0.03 : 0.07);
        float px_3 = max(max(fw.x, fw.y), 0.0001);
        float sharp = (1.0 - smoothstep(0.35, 0.75, px_3));
        float _e464 = hash((cell_1 + vec2((i.seed * 3.1))));
        float h2_ = fract((_e464 * 91.7));
        float h3_ = fract((_e464 * 37.3));
        if (DETAIL) {
            local_28 = curtain;
        } else {
            local_28 = false;
        }
        bool _e477 = local_28;
        if (_e477) {
            vec3 _e479 = n;
            vec3 back = reflect(-(v_13), _e479);
            vec4 _e498 = textureLod(_group_1_binding_4_fs, vec2((((i.uv * vec2(0.021, 0.027)) + (back.xy * 0.22)) + vec2((i.seed * 0.37)))), 1.0);
            sheen = _e498.x;
        }
        if (curtain) {
            float up = clamp((i.uv.y / max(storeys, 6.0)), 0.0, 1.0);
            float _e524 = sheen;
            glass = mix(vec3(0.1, 0.22, 0.3), vec3(0.42, 0.62, 0.72), clamp((((up * 0.55) + ((_e464 - 0.5) * 0.28)) + (smoothstep(0.4, 0.66, _e524) * 0.55)), 0.0, 1.0));
            vec3 _e535 = glass;
            vec3 _e536 = base;
            glass = mix(_e535, _e536, 0.22);
        } else {
            float _e552 = sheen;
            glass = mix(vec3(0.06, 0.1, 0.14), vec3(0.24, 0.36, 0.44), clamp((((q_3.y * 0.9) + 0.35) + ((_e552 - 0.5) * 1.2)), 0.0, 1.0));
        }
        if (!(curtain)) {
            vec3 _e563 = glass;
            glass = mix(_e563, vec3(0.95, 0.6, 0.2), (step(0.88, _e464) * 0.65));
        }
        if ((night > 0.0)) {
            float _e580 = hash(vec2(i.seed, 4.7));
            float first = ((0.6 * _e580) + (0.15 * h2_));
            dusk = smoothstep(first, (first + 0.25), night);
        }
        float _e592 = _group_0_binding_0_fs.lamp_a.w;
        float _e600 = dusk;
        float lit = (step((1.0 - (_e592 * (curtain ? 0.71 : 1.0))), _e464) * _e600);
        float cover_1 = (curtain ? 0.7 : 0.3);
        vec4 _e607 = _group_0_binding_0_fs.lamp_a;
        vec4 _e611 = _group_0_binding_0_fs.lamp_b;
        vec3 lamp_1 = mix(_e607.xyz, _e611.xyz, fract((_e464 * 7.3)));
        vec3 shell = base;
        vec3 _e618 = glass;
        vec3 average = mix(shell, _e618, cover_1);
        if ((sharp > 0.0)) {
            wall = shell;
            float near_1 = (1.0 - smoothstep(0.02, 0.06, px_3));
            if (DETAIL) {
                local_29 = !(curtain);
            } else {
                local_29 = false;
            }
            bool _e633 = local_29;
            if (_e633) {
                if (street) {
                    vec3 _e634 = wall;
                    wall = mix(_e634, vec3(0.8, 0.7, 0.55), 0.32);
                }
                if ((storeys > 3.5)) {
                    local_30 = (cell_1.y < 1.5);
                } else {
                    local_30 = false;
                }
                bool _e657 = local_30;
                if (_e657) {
                    local_31 = (i.uv.y < 1.5);
                } else {
                    local_31 = false;
                }
                bool _e665 = local_31;
                if (_e665) {
                    local_32 = (i.uv.y > 0.5);
                } else {
                    local_32 = false;
                }
                bool _e673 = local_32;
                float ledge = (abs((fract((i.uv.y + 0.5)) - 0.5)) - (_e673 ? 0.05 : 0.022));
                vec3 _e678 = wall;
                wall = (_e678 * (1.0 + (smoothstep(px_3, -(px_3), ledge) * 0.1)));
                vec2 bpx = vec2((fw.x * 6.0), (fw.y * 9.0));
                float show = (near_1 * (1.0 - smoothstep(0.18, 0.45, max(bpx.x, bpx.y))));
                if ((show > 0.0)) {
                    vec2 brick = (i.uv * vec2(6.0, 9.0));
                    float course = floor(brick.y);
                    float shove = (brick.x + ((0.5 * fract((course * 0.5))) * 2.0));
                    vec2 bond = vec2(fract(shove), fract(brick.y));
                    float joint = max(smoothstep((0.03 + bpx.x), 0.03, min(bond.x, (1.0 - bond.x))), smoothstep((0.06 + bpx.y), 0.06, min(bond.y, (1.0 - bond.y))));
                    vec3 _e745 = wall;
                    float _e748 = hash(vec2(floor(shove), course));
                    wall = (_e745 * (1.0 + (show * ((0.1 * (_e748 - 0.5)) - (0.13 * joint)))));
                }
            }
            vec2 _e760 = half_size;
            float _e761 = pane(q_3, _e760, r_1);
            float inside_1 = smoothstep((px_3 * 0.6), (-(px_3) * 0.6), _e761);
            if (!(curtain)) {
                float trim = (smoothstep((px_3 * 0.6), (-(px_3) * 0.6), (_e761 - 0.07)) - inside_1);
                vec3 _e778 = wall;
                wall = mix(_e778, mix(shell, vec3(0.92, 0.86, 0.76), 0.6), (trim * 0.75));
                if (DETAIL) {
                    float _e793 = half_size.y;
                    local_33 = (q_3.y < (0.05 - _e793));
                } else {
                    local_33 = false;
                }
                bool _e798 = local_33;
                if (_e798) {
                    float _e800 = half_size.y;
                    float _e807 = half_size.x;
                    float _e813 = pane((q_3 + vec2(0.0, (_e800 + 0.055))), vec2((_e807 + 0.07), 0.035), 0.02);
                    vec3 _e814 = wall;
                    wall = mix(_e814, mix(shell, vec3(0.95, 0.88, 0.76), 0.7), smoothstep((px_3 * 0.6), (-(px_3) * 0.6), _e813));
                }
            } else {
                vec3 _e828 = base;
                wall = mix(_e828, vec3(0.86, 0.88, 0.86), 0.35);
            }
            if ((inside_1 > 0.0)) {
                vec3 side_4 = (vec3(-(i.normal.y), i.normal.x, 0.0) * inversesqrt(max(dot(i.normal.xy, i.normal.xy), 1e-6)));
                float sink = ((curtain ? 0.025 : 0.1) * (1.0 - smoothstep(0.1, 0.28, px_3)));
                p = q_3;
                clear = inside_1;
                if (DETAIL) {
                    local_34 = (sink > 0.0);
                } else {
                    local_34 = false;
                }
                bool _e872 = local_34;
                if (_e872) {
                    vec3 _e873 = n;
                    float ln = dot(l_2, _e873);
                    vec2 _e875 = p;
                    vec3 _e881 = n;
                    p = (_e875 - (clamp((vec2(dot(v_13, side_4), (v_13.z * 0.8)) / vec2(max(dot(v_13, _e881), 0.22))), vec2(-1.5), vec2(1.5)) * sink));
                    float _e894 = clear;
                    vec2 _e900 = p;
                    vec2 _e901 = half_size;
                    float _e902 = pane(_e900, _e901, r_1);
                    clear = (_e894 * smoothstep((px_3 * 0.6), (-(px_3) * 0.6), _e902));
                    vec2 _e914 = p;
                    vec2 _e926 = half_size;
                    float _e927 = pane((_e914 + ((vec2(dot(l_2, side_4), (l_2.z * 0.8)) / vec2(max(ln, 0.25))) * sink)), _e926, r_1);
                    sun = (smoothstep(((px_3 * 0.6) + 0.02), ((-(px_3) * 0.6) - 0.02), _e927) * step(0.0, ln));
                }
                if (curtain) {
                    vec3 _e932 = glass;
                    vec3 _e933 = base;
                    float _e938 = p.y;
                    glass = mix(_e932, (_e933 * 0.42), (smoothstep(px_3, -(px_3), (abs((_e938 + 0.36)) - 0.05)) * 0.5));
                    vec3 _e948 = glow;
                    float _e950 = clear;
                    float _e955 = _group_0_binding_0_fs.lamp_b.w;
                    glow = (_e948 + (((((lamp_1 * lit) * _e950) * _e955) * sharp) * (0.8 + (0.4 * h2_))));
                } else {
                    if (DETAIL) {
                        float _e969 = p.y;
                        float _e971 = half_size.y;
                        float _e977 = half_size.y;
                        float blind = ((step(0.42, h2_) * smoothstep(-(px_3), px_3, (_e969 - (_e971 - (((0.08 + (0.5 * h3_)) * _e977) * 2.0))))) * (street ? 0.0 : 1.0));
                        vec3 _e989 = glass;
                        glass = mix(_e989, mix(vec3(0.78, 0.7, 0.58), vec3(0.62, 0.5, 0.42), step(0.7, h3_)), (blind * 0.72));
                        float _e1005 = p.y;
                        float _e1010 = p.x;
                        if (!(street)) {
                            local_35 = (h3_ > 0.5);
                        } else {
                            local_35 = true;
                        }
                        bool _e1018 = local_35;
                        float bar = min(abs((_e1005 - 0.01)), (_e1018 ? abs(_e1010) : 10.0));
                        vec3 _e1022 = glass;
                        glass = mix(_e1022, vec3(0.7, 0.63, 0.53), ((smoothstep((px_3 * 0.6), (-(px_3) * 0.6), (bar - 0.014)) * 0.75) * (1.0 - smoothstep(0.05, 0.12, px_3))));
                        vec3 _e1044 = glow;
                        float _e1046 = clear;
                        float _e1051 = _group_0_binding_0_fs.lamp_b.w;
                        vec2 _e1059 = p;
                        glow = (_e1044 + ((((((lamp_1 * lit) * _e1046) * _e1051) * (1.0 - (0.35 * blind))) * sharp) * (0.85 + (0.7 * (0.5 - clamp((length((_e1059 - vec2(0.0, 0.12))) * 1.6), 0.0, 1.0))))));
                    } else {
                        vec3 _e1078 = glow;
                        float _e1080 = clear;
                        float _e1085 = _group_0_binding_0_fs.lamp_b.w;
                        glow = (_e1078 + ((((lamp_1 * lit) * _e1080) * _e1085) * sharp));
                    }
                }
                float _e1090 = p.y;
                float _e1097 = p.y;
                float _e1099 = half_size.y;
                vec3 reveal = (shell * mix(0.5, 1.0, (smoothstep(0.12, -0.12, (_e1090 - q_3.y)) * step(_e1097, (-(_e1099) + r_1)))));
                vec3 _e1108 = glass;
                float _e1109 = sun;
                glass = (_e1108 * mix(1.0, mix(0.55, 1.0, _e1109), (1.0 - night)));
                vec3 _e1118 = wall;
                vec3 _e1119 = glass;
                float _e1120 = clear;
                wall = mix(_e1118, mix(reveal, _e1119, _e1120), inside_1);
                float _e1123 = gloss;
                float _e1124 = clear;
                gloss = mix(_e1123, 0.6, (_e1124 * sharp));
                vec3 _e1128 = n;
                n = normalize((_e1128 + (((vec3(0.0, 0.0, 0.1) + ((side_4 * (h2_ - 0.5)) * (curtain ? 0.05 : 0.0))) * inside_1) * sharp)));
                vec3 _e1145 = n;
                float fr = pow((1.0 - max(dot(_e1145, v_13), 0.0)), 3.0);
                vec3 _e1153 = glow;
                vec4 _e1156 = _group_0_binding_0_fs.sky_color;
                float _e1158 = clear;
                glow = (_e1153 + (((((_e1156.xyz * _e1158) * sharp) * (1.0 - night)) * fr) * (curtain ? 0.28 : 0.12)));
            }
            vec3 _e1170 = wall;
            base = mix(average, _e1170, sharp);
        } else {
            base = average;
        }
        vec3 _e1172 = glow;
        float _e1173 = dusk;
        float _e1181 = _group_0_binding_0_fs.lamp_b.w;
        glow = (_e1172 + (((((lamp_1 * _e1173) * cover_1) * 0.29) * _e1181) * (1.0 - sharp)));
        if (DETAIL) {
            local_36 = (storeys > 0.0);
        } else {
            local_36 = false;
        }
        bool _e1193 = local_36;
        if (_e1193) {
            vec3 _e1194 = base;
            base = (_e1194 * mix(0.8, 1.0, smoothstep(0.0, (3.2 * i.kit.w), i.world.z)));
        }
    }
    if ((i.material == 8u)) {
        vec3 _e1210 = n;
        vec4 _e1213 = _group_0_binding_0_fs.sun_dir;
        float soft = (0.5 + (0.5 * dot(_e1210, normalize((_e1213.xyz + vec3(0.0, 0.0, 0.25))))));
        vec3 _e1226 = n;
        float rim_1 = pow((1.0 - max(dot(_e1226, v_13), 0.0)), 2.5);
        vec3 lo = mix(vec3(0.7, 0.74, 0.86), vec3(0.16, 0.19, 0.32), night);
        vec3 hi = mix(vec3(1.0, 0.99, 0.965), vec3(0.42, 0.46, 0.62), night);
        vec4 _e1269 = _group_0_binding_0_fs.sun_color;
        cc = (mix(lo, hi, ((smoothstep(0.05, 0.95, soft) * mix(0.62, 1.0, i.color.w)) + (rim_1 * 0.22))) * mix(vec3(1.0), (normalize((_e1269.xyz + vec3(0.6))) * 1.73), 0.3));
        vec3 _e1281 = cc;
        float _e1285 = _group_0_binding_0_fs.fall.x;
        cc = (_e1281 * (1.0 - (_e1285 * 0.18)));
        vec3 _e1291 = cc;
        _fs2p_location0 = (vec4(_e1291, 1.0) * i.opacity);
        return;
    }
    if ((i.cut.x > 0.0)) {
        local_37 = !(sliced);
    } else {
        local_37 = false;
    }
    bool _e1304 = local_37;
    if (_e1304) {
        float _e1310 = _group_0_binding_0_fs.viewport.z;
        float fade_1 = (i.cut.x * smoothstep((_e1310 * 0.45), 0.0, i.cut.y));
        vec3 _e1318 = base;
        base = mix(_e1318, vec3(0.74, 0.6, 0.45), (fade_1 * 0.65));
        vec3 _e1326 = glow;
        glow = (_e1326 * (1.0 - fade_1));
        float _e1330 = gloss;
        gloss = (_e1330 * (1.0 - fade_1));
    }
    vec3 _e1334 = n;
    n = normalize((_e1334 + (vec3((_e70.zw - vec2(0.5)), ((_e70.x - 0.5) * 0.5)) * 0.2)));
    vec3 _e1349 = base;
    base = (_e1349 * (0.95 + (_e70.y * 0.1)));
    if ((i.material == 7u)) {
        vec3 _e1359 = glow;
        vec3 _e1360 = base;
        glow = (_e1359 + (_e1360 * ((night * 1.5) + 0.12)));
    }
    float _e1370 = _group_0_binding_0_fs.env.w;
    float _e1372 = n.z;
    float snow = ((_e1370 * smoothstep(0.35, 0.75, (_e1372 + ((_e70.x - 0.5) * 0.5)))) * step(0.0, i.seed));
    vec3 _e1387 = base;
    base = mix(_e1387, vec3(0.9, 0.93, 0.97), snow);
    vec3 _e1393 = base;
    float _e1397 = _group_0_binding_0_fs.env.z;
    base = (_e1393 * (1.0 - (_e1397 * 0.22)));
    float _e1403 = gloss;
    float _e1407 = _group_0_binding_0_fs.env.z;
    gloss = (_e1403 + (_e1407 * 0.35));
    vec3 _e1411 = base;
    base = mix(_e1411, (i.mark.xyz * i.mark.xyz), (i.mark.w * 0.62));
    vec3 _e1422 = glow;
    glow = (_e1422 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16));
    vec3 _e1434 = n;
    float nl = dot(_e1434, l_2);
    if (!((i.seed < 0.0))) {
        local_38 = (i.seed >= 1000.0);
    } else {
        local_38 = true;
    }
    bool pinned = local_38;
    if (!(pinned)) {
        local_39 = (nl > -0.45);
    } else {
        local_39 = false;
    }
    bool _e1455 = local_39;
    if (_e1455) {
        vec3 _e1457 = n;
        float _e1461 = shadow_narrow((i.world + (_e1457 * 2.4)));
        float _e1465 = _group_0_binding_0_fs.signs.w;
        sh = mix(_e1461, 0.6, _e1465);
    }
    float _e1468 = sh;
    float _e1471 = cloud_shade(i.world.xy);
    float _e1472 = local_sun;
    sh = (_e1468 * (_e1471 * _e1472));
    float wrap = clamp(((nl + 0.3) / 1.3), 0.0, 1.0);
    float _e1483 = sh;
    float key = ((wrap * wrap) * mix(0.3, 1.0, _e1483));
    float _e1493 = sh;
    float term = ((exp(((-(nl) * nl) * 14.0)) * _e1493) * 0.22);
    vec3 _e1499 = n;
    vec4 _e1504 = occlusion((i.world.xy + (_e1499.xy * 7.0)));
    float crowd = (1.0 - ((pinned ? 0.15 : 0.62) * smoothstep(-4.0, 34.0, (_e1504.w - i.world.z))));
    float _e1519 = local_ao;
    float ao = ((baked * crowd) * _e1519);
    vec4 _e1523 = _group_0_binding_0_fs.bounce_color;
    vec4 _e1527 = _group_0_binding_0_fs.sky_color;
    float _e1530 = n.z;
    vec3 sky = mix(_e1523.xyz, _e1527.xyz, ((_e1530 * 0.5) + 0.5));
    vec3 bounce = (((_e1504.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0));
    vec3 _e1552 = base;
    vec4 _e1555 = _group_0_binding_0_fs.sun_color;
    c = (_e1552 * ((_e1555.xyz * (vec3(key) + (term * vec3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao)));
    vec3 hv = normalize((l_2 + v_13));
    vec3 _e1573 = c;
    vec4 _e1576 = _group_0_binding_0_fs.sun_color;
    vec3 _e1578 = n;
    float _e1585 = gloss;
    float _e1587 = sh;
    c = (_e1573 + (((_e1576.xyz * pow(max(dot(_e1578, hv), 0.0), 22.0)) * _e1585) * _e1587));
    vec3 _e1590 = n;
    float fres = pow((1.0 - max(dot(_e1590, v_13), 0.0)), 3.5);
    vec3 _e1598 = c;
    vec4 _e1601 = _group_0_binding_0_fs.sky_color;
    c = (_e1598 + (((_e1601.xyz * fres) * 0.16) * ao));
    bool leafy = (i.material == 9u);
    if ((night > 0.0)) {
        local_40 = !(pinned);
    } else {
        local_40 = false;
    }
    bool _e1617 = local_40;
    if (_e1617) {
        local_41 = !(leafy);
    } else {
        local_41 = false;
    }
    bool _e1622 = local_41;
    if (_e1622) {
        vec3 _e1623 = c;
        vec3 _e1624 = base;
        vec4 _e1627 = _group_0_binding_0_fs.street;
        float _e1639 = _group_0_binding_0_fs.params.w;
        float _e1647 = n.z;
        c = (_e1623 + ((((_e1624 * _e1627.xyz) * night) * exp((-(max(i.world.z, 0.0)) / mix(24.0, 46.0, _e1639)))) * (1.0 - (0.7 * abs(_e1647)))));
    }
    vec3 _e1655 = c;
    vec4 _e1658 = _group_0_binding_0_fs.sun_color;
    float _e1664 = _group_0_binding_0_fs.far.w;
    c = (_e1655 + (((((_e1658.xyz * fres) * _e1664) * night) * baked) * (leafy ? 0.25 : 1.0)));
    if (pinned) {
        vec3 _e1673 = c;
        vec3 _e1674 = base;
        float _e1678 = _group_0_binding_0_fs.signs.x;
        c = (_e1673 + ((_e1674 * _e1678) * night));
    }
    vec3 _e1682 = c;
    vec3 _e1683 = glow;
    c = (_e1682 + _e1683);
    vec3 _e1685 = c;
    vec3 _e1686 = c;
    vec3 _e1693 = c;
    c = ((_e1685 * (vec3(1.0) + (_e1686 * 0.1))) / (vec3(1.0) + (_e1693 * 0.42)));
    vec3 _e1700 = c;
    c = (pow(max(_e1700, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e1709 = c;
    vec3 _e1716 = c;
    float _e1720 = _group_0_binding_0_fs.near.w;
    c = max(mix(vec3(dot(_e1709, vec3(0.3, 0.59, 0.11))), _e1716, _e1720), vec3(0.0));
    vec3 _e1725 = c;
    float grey = dot(_e1725, vec3(0.3, 0.59, 0.11));
    vec3 _e1731 = c;
    float _e1746 = _group_0_binding_0_fs.sky.w;
    c = mix(_e1731, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), ((_e1746 * 0.55) * (1.0 - min(1.0, (i.mark.w * 4.0)))));
    vec3 _e1759 = c;
    _fs2p_location0 = (vec4(_e1759, 1.0) * i.opacity);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_6_vs`,slot:3},{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1},{name:`_group_1_binding_4_fs`,slot:2}]},model_mirror:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec3 color;
    vec2 uv;
    vec2 wall;
    float opacity;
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
smooth out vec3 _vs2fs_location0;
smooth out vec2 _vs2fs_location1;
flat out vec2 _vs2fs_location2;
flat out float _vs2fs_location3;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q.x >= 0.0)) {
        local_3 = (q.y >= 0.0);
    } else {
        local_3 = false;
    }
    bool _e35 = local_3;
    if (_e35) {
        local_4 = (q.x < 1.0);
    } else {
        local_4 = false;
    }
    bool _e42 = local_4;
    if (_e42) {
        local_5 = (q.y < 1.0);
    } else {
        local_5 = false;
    }
    bool _e49 = local_5;
    return _e49;
}

bool world_in_part(vec2 w_1) {
    float _e5 = _group_0_binding_1_vs.origin.x;
    float _e10 = _group_0_binding_1_vs.origin.y;
    float _e17 = _group_0_binding_1_vs.origin.z;
    bool _e20 = in_part((vec2((w_1.x - _e5), (_e10 - w_1.y)) / vec2(_e17)));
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

vec2 standing(VIn v_1) {
    bool local_6 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_6 = (v_1.ipos.w <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e15 = local_6;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_vs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_2 = (1.0 - u_2);
    return vec2((1.0 - ((w_2 * w_2) * w_2)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_2)));
}

float snug_fit(VIn v_2) {
    bool local_7 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_7 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_7 = true;
    }
    bool _e31 = local_7;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_vs.size.z;
    float _e22 = _group_0_binding_1_vs.size.y;
    float _e27 = _group_0_binding_1_vs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_8 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_8 = (_e1.x <= 0.0);
    } else {
        local_8 = true;
    }
    bool _e13 = local_8;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_vs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_4;
    p_4 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_4.x;
        float _e106 = p_4.y;
        float _e108 = p_4.z;
        float _e112 = p_4.z;
        float _e114 = p_4.y;
        float _e118 = p_4.x;
        p_4 = vec3(_e104, (_e106 - (_e108 * r)), (((_e112 + (_e114 * r)) + (_e118 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_4.z;
            float _e137 = p_4.y;
            p_4.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_4;
                float _e162 = p_4.z;
                p_4 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e175 = p_4;
                    float _e184 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e175 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e195 = p_4.z;
    p_4.z = (_e195 + v_4.iextra.x);
    float c_2 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_4.x;
    float _e212 = p_4.y;
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    xy = (_e207 + vec2(((_e209 * c_2) - (_e212 * s_1)), ((_e216 * s_1) + (_e219 * c_2))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy;
        float _e240 = p_4.z;
        float _e247 = _group_0_binding_0_vs.sky.z;
        xy = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy;
    float _e252 = p_4.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_9 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_9 = (v_5.idims.z <= 0.0);
    } else {
        local_9 = true;
    }
    bool _e15 = local_9;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_10 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_10 = (v_6.idims.z <= 0.0);
    } else {
        local_10 = true;
    }
    bool _e15 = local_10;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_vs.size.z;
    float _e33 = _group_0_binding_1_vs.size.y;
    float _e38 = _group_0_binding_1_vs.size.w;
    float _e43 = _group_0_binding_1_vs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_3 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_3) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_3)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    vec3 c_4 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_12 = (v_9.anchor.w < 0.004);
        } else {
            local_12 = false;
        }
        bool _e22 = local_12;
        if (_e22) {
            local_13 = (v_9.color.w < 0.5);
        } else {
            local_13 = false;
        }
        bool _e30 = local_13;
        if (_e30) {
            local_14 = (c_4.y > (c_4.x * 1.12));
        } else {
            local_14 = false;
        }
        bool _e39 = local_14;
        if (_e39) {
            local_15 = (c_4.y > (c_4.z * 1.35));
        } else {
            local_15 = false;
        }
        bool _e48 = local_15;
        local_11 = _e48;
    } else {
        local_11 = true;
    }
    bool _e50 = local_11;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_5 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_5 * c_5) * ((c_5 * 0.305306) + vec3(0.682171))) + (c_5 * 0.012523));
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec2(0.0), vec2(0.0), 0.0);
    vec3 w = vec3(0.0);
    vec3 c = vec3(0.0);
    vec2 uv = vec2(0.0);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    vec3 _e2 = model_world(v);
    w = _e2;
    float _e6 = w.z;
    w.z = max(_e6, 0.0);
    mat4x4 _e12 = _group_0_binding_0_vs.view_proj;
    vec3 _e13 = w;
    float _e16 = w.z;
    float _e21 = _group_0_binding_0_vs.env.y;
    o.pos = (_e12 * vec4(_e13.xy, (-(_e16) * mix(1.35, 2.0, _e21)), 1.0));
    if ((v.iparams.x >= 254u)) {
        o.pos = vec4(2.0, 2.0, 2.0, 1.0);
    }
    vec3 _e39 = model_normal(v);
    uint material = uint(((v.anchor.w * 127.0) + 0.5));
    float night = _group_0_binding_0_vs.env.y;
    vec4 _e53 = _group_0_binding_0_vs.sun_dir;
    float wrap = clamp(((dot(_e39, _e53.xyz) + 0.3) / 1.3), 0.0, 1.0);
    vec4 _e65 = _group_0_binding_0_vs.bounce_color;
    vec4 _e69 = _group_0_binding_0_vs.sky_color;
    vec3 sky = mix(_e65.xyz, _e69.xyz, ((_e39.z * 0.5) + 0.5));
    vec3 _e77 = model_color(v);
    vec4 _e80 = _group_0_binding_0_vs.sun_color;
    c = (_e77 * (((_e80.xyz * wrap) * wrap) + (sky * v.normal.w)));
    bool _e90 = is_leafy(v);
    if (!(_e90)) {
        vec3 _e92 = c;
        vec4 _e95 = _group_0_binding_0_vs.street;
        float _e102 = w.z;
        c = (_e92 + (((((_e77 * _e95.xyz) * night) * 0.35) * exp((-(max(_e102, 0.0)) / 30.0))) * (1.0 - (0.7 * abs(_e39.z)))));
    }
    if ((material == 7u)) {
        vec3 _e120 = c;
        c = (_e120 + (_e77 * ((night * 1.5) + 0.12)));
    }
    vec3 _e128 = c;
    o.color = _e128;
    uv = (vec2(v.uv) / vec2(256.0));
    if (!((material == 1u))) {
        local = (material == 5u);
    } else {
        local = true;
    }
    bool _e143 = local;
    if (_e143) {
        vec2 _e144 = uv;
        uv = (_e144 * vec2(float(v.iparams.x), float(v.iparams.z)));
    }
    if (!((material == 2u))) {
        local_1 = (material == 6u);
    } else {
        local_1 = true;
    }
    bool _e161 = local_1;
    if (_e161) {
        vec2 _e162 = uv;
        uv = (_e162 * vec2(float(v.iparams.y), float(v.iparams.z)));
    }
    vec2 _e172 = uv;
    o.uv = _e172;
    if ((material >= 1u)) {
        local_2 = (material <= 6u);
    } else {
        local_2 = false;
    }
    bool _e181 = local_2;
    o.wall = vec2((_e181 ? 1.0 : 0.0), float(v.iparams.w));
    float _e192 = grow_factor(v.ipos.w);
    float _e199 = _group_0_binding_0_vs.rise.x;
    o.opacity = mix(1.0, smoothstep(0.0, 0.85, _e192), _e199);
    VOut _e202 = o;
    gl_Position = _e202.pos;
    _vs2fs_location0 = _e202.color;
    _vs2fs_location1 = _e202.uv;
    _vs2fs_location2 = _e202.wall;
    _vs2fs_location3 = _e202.opacity;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec3 color;
    vec2 uv;
    vec2 wall;
    float opacity;
};
const float BUILDING_BASE = 10.0;

layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec2 _vs2fs_location1;
flat in vec2 _vs2fs_location2;
flat in float _vs2fs_location3;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

float snug_fit(VIn v_2) {
    bool local_7 = false;
    bool late = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late)) {
        local_7 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_7 = true;
    }
    bool _e31 = local_7;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e18)) : 1.0);
}

float cut_height(VIn v_5) {
    bool local_9 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_9 = (v_5.idims.z <= 0.0);
    } else {
        local_9 = true;
    }
    bool _e15 = local_9;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_fs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

vec3 model_normal(VIn v_8) {
    float c_2 = cos(v_8.ipos.z);
    float s = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_2) - (v_8.normal.y * s)), ((v_8.normal.x * s) + (v_8.normal.y * c_2)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_12 = (v_9.anchor.w < 0.004);
        } else {
            local_12 = false;
        }
        bool _e22 = local_12;
        if (_e22) {
            local_13 = (v_9.color.w < 0.5);
        } else {
            local_13 = false;
        }
        bool _e30 = local_13;
        if (_e30) {
            local_14 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_14 = false;
        }
        bool _e39 = local_14;
        if (_e39) {
            local_15 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_15 = false;
        }
        bool _e48 = local_15;
        local_11 = _e48;
    } else {
        local_11 = true;
    }
    bool _e50 = local_11;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_4 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_4 * c_4) * ((c_4 * 0.305306) + vec3(0.682171))) + (c_4 * 0.012523));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    vec3 c_1 = vec3(0.0);
    c_1 = i.color;
    if ((i.wall.x > 0.5)) {
        vec2 q = abs((fract(i.uv) - vec2(0.5)));
        float _e15 = fwidth(i.uv.x);
        float _e18 = fwidth(i.uv.y);
        float px = max(_e15, _e18);
        float sharp = (1.0 - smoothstep(0.3, 0.8, px));
        float glass = mix(0.3, (step(q.x, 0.3) * step(q.y, 0.33)), sharp);
        float h = fract((sin(dot((floor(i.uv) + vec2((i.wall.y * 3.1))), vec2(12.9898, 78.233))) * 43758.547));
        float _e53 = _group_0_binding_0_fs.lamp_a.w;
        float _e57 = _group_0_binding_0_fs.lamp_a.w;
        float on = mix(_e53, step((1.0 - _e57), h), sharp);
        vec3 _e62 = c_1;
        vec3 _e63 = c_1;
        c_1 = mix(_e62, (_e63 * vec3(0.35, 0.45, 0.55)), (glass * 0.6));
        vec3 _e72 = c_1;
        vec4 _e75 = _group_0_binding_0_fs.lamp_a;
        vec4 _e79 = _group_0_binding_0_fs.lamp_b;
        float _e88 = _group_0_binding_0_fs.lamp_b.w;
        float _e93 = _group_0_binding_0_fs.env.y;
        c_1 = (_e72 + ((((mix(_e75.xyz, _e79.xyz, 0.5) * glass) * on) * _e88) * _e93));
    }
    vec3 _e96 = c_1;
    vec3 _e97 = c_1;
    vec3 _e104 = c_1;
    c_1 = ((_e96 * (vec3(1.0) + (_e97 * 0.1))) / (vec3(1.0) + (_e104 * 0.42)));
    vec3 _e111 = c_1;
    c_1 = pow(max(_e111, vec3(0.0)), vec3(0.45454547));
    vec3 _e118 = c_1;
    _fs2p_location0 = (vec4(_e118, 1.0) * i.opacity);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0}],textures:[]},model_occl:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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

vec2 standing(VIn v_1) {
    bool local_3 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_3 = (v_1.ipos.w <= 0.0);
    } else {
        local_3 = true;
    }
    bool _e15 = local_3;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_vs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_1 = (1.0 - u_2);
    return vec2((1.0 - ((w_1 * w_1) * w_1)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_1)));
}

float snug_fit(VIn v_2) {
    bool local_4 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_4 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_4 = true;
    }
    bool _e31 = local_4;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_vs.size.z;
    float _e22 = _group_0_binding_1_vs.size.y;
    float _e27 = _group_0_binding_1_vs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_5 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_5 = (_e1.x <= 0.0);
    } else {
        local_5 = true;
    }
    bool _e13 = local_5;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_vs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_4;
    p_4 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_4.x;
        float _e106 = p_4.y;
        float _e108 = p_4.z;
        float _e112 = p_4.z;
        float _e114 = p_4.y;
        float _e118 = p_4.x;
        p_4 = vec3(_e104, (_e106 - (_e108 * r)), (((_e112 + (_e114 * r)) + (_e118 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_4.z;
            float _e137 = p_4.y;
            p_4.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_4;
                float _e162 = p_4.z;
                p_4 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e175 = p_4;
                    float _e184 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e175 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e195 = p_4.z;
    p_4.z = (_e195 + v_4.iextra.x);
    float c = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_4.x;
    float _e212 = p_4.y;
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    xy = (_e207 + vec2(((_e209 * c) - (_e212 * s_1)), ((_e216 * s_1) + (_e219 * c))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy;
        float _e240 = p_4.z;
        float _e247 = _group_0_binding_0_vs.sky.z;
        xy = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy;
    float _e252 = p_4.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_6 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_6 = (v_5.idims.z <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e15 = local_6;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_7 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_7 = (v_6.idims.z <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_vs.size.z;
    float _e33 = _group_0_binding_1_vs.size.y;
    float _e38 = _group_0_binding_1_vs.size.w;
    float _e43 = _group_0_binding_1_vs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_1 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_1) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_1)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    vec3 c_2 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_9 = (v_9.anchor.w < 0.004);
        } else {
            local_9 = false;
        }
        bool _e22 = local_9;
        if (_e22) {
            local_10 = (v_9.color.w < 0.5);
        } else {
            local_10 = false;
        }
        bool _e30 = local_10;
        if (_e30) {
            local_11 = (c_2.y > (c_2.x * 1.12));
        } else {
            local_11 = false;
        }
        bool _e39 = local_11;
        if (_e39) {
            local_12 = (c_2.y > (c_2.z * 1.35));
        } else {
            local_12 = false;
        }
        bool _e48 = local_12;
        local_8 = _e48;
    } else {
        local_8 = true;
    }
    bool _e50 = local_8;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_3 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_3 * c_3) * ((c_3 * 0.305306) + vec3(0.682171))) + (c_3 * 0.012523));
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
    bool _e22 = is_leafy(v);
    if (_e22) {
        float _e25 = o.color.w;
        float _e29 = _group_0_binding_0_vs.env.y;
        o.color.w = (_e25 * (1.0 - _e29));
        float _e36 = _group_0_binding_0_vs.env.y;
        if ((_e36 > 0.95)) {
            o.pos = vec4(2.0, 2.0, 2.0, 1.0);
        }
    }
    VOut _e45 = o;
    gl_Position = _e45.pos;
    _vs2fs_location0 = _e45.color;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

vec3 model_normal(VIn v_8) {
    float c = cos(v_8.ipos.z);
    float s = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c) - (v_8.normal.y * s)), ((v_8.normal.x * s) + (v_8.normal.y * c)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    vec3 c_1 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_9 = (v_9.anchor.w < 0.004);
        } else {
            local_9 = false;
        }
        bool _e22 = local_9;
        if (_e22) {
            local_10 = (v_9.color.w < 0.5);
        } else {
            local_10 = false;
        }
        bool _e30 = local_10;
        if (_e30) {
            local_11 = (c_1.y > (c_1.x * 1.12));
        } else {
            local_11 = false;
        }
        bool _e39 = local_11;
        if (_e39) {
            local_12 = (c_1.y > (c_1.z * 1.35));
        } else {
            local_12 = false;
        }
        bool _e48 = local_12;
        local_8 = _e48;
    } else {
        local_8 = true;
    }
    bool _e50 = local_8;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_2 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_2 * c_2) * ((c_2 * 0.305306) + vec3(0.682171))) + (c_2 * 0.012523));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0);
    _fs2p_location0 = vec4((i.color.xyz * min(1.0, ((i.color.w * 3.0) + 0.12))), i.color.w);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1}],textures:[]},model_plain:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec4 spot;
    vec4 kit;
    vec4 plot;
};
struct Roof {
    vec3 base;
    vec3 n;
    float sun;
    float ao;
    float glow;
    float gloss;
};
const float BUILDING_BASE = 10.0;
const bool DETAIL = false;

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
smooth out vec4 _vs2fs_location9;
flat out vec4 _vs2fs_location10;
flat out vec4 _vs2fs_location11;

float since_front(vec2 p_1) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d_1 = (p_1 - _e3.xy);
    float wander = ((13.0 * sin(((d_1.x * 0.021) + (1.3 * sin((d_1.y * 0.013)))))) + (11.0 * sin(((d_1.y * 0.027) - (d_1.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d_1)) - wander) * _e40);
}

float ground_share(vec2 p_2) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_2);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_3) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_3.x * _e9)), (_e15 - (p_3.y * _e20)));
}

bool in_part(vec2 p_4) {
    bool local_42 = false;
    bool local_43 = false;
    bool local_44 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q_1 = ((p_4 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q_1.x >= 0.0)) {
        local_42 = (q_1.y >= 0.0);
    } else {
        local_42 = false;
    }
    bool _e35 = local_42;
    if (_e35) {
        local_43 = (q_1.x < 1.0);
    } else {
        local_43 = false;
    }
    bool _e42 = local_43;
    if (_e42) {
        local_44 = (q_1.y < 1.0);
    } else {
        local_44 = false;
    }
    bool _e49 = local_44;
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

vec2 standing(VIn v_1) {
    bool local_45 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_45 = (v_1.ipos.w <= 0.0);
    } else {
        local_45 = true;
    }
    bool _e15 = local_45;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_vs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_1 = (1.0 - u_2);
    return vec2((1.0 - ((w_1 * w_1) * w_1)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_1)));
}

float snug_fit(VIn v_2) {
    bool local_46 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_46 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_46 = true;
    }
    bool _e31 = local_46;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_vs.size.z;
    float _e22 = _group_0_binding_1_vs.size.y;
    float _e27 = _group_0_binding_1_vs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_47 = false;
    vec3 p_6 = vec3(0.0);
    vec2 xy_3 = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_47 = (_e1.x <= 0.0);
    } else {
        local_47 = true;
    }
    bool _e13 = local_47;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_vs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_vs.rise.x;
    p_6 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_6;
    p_6 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r_1 = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_2 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_6.x;
        float _e106 = p_6.y;
        float _e108 = p_6.z;
        float _e112 = p_6.z;
        float _e114 = p_6.y;
        float _e118 = p_6.x;
        p_6 = vec3(_e104, (_e106 - (_e108 * r_1)), (((_e112 + (_e114 * r_1)) + (_e118 * q_2)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_6.z;
            float _e137 = p_6.y;
            p_6.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_6;
                float _e162 = p_6.z;
                p_6 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_2 = (float(v_4.offset.w) / 256.0);
                    float s_1 = ((sin(ph) * 0.62) * d_2);
                    vec3 _e175 = p_6;
                    float _e184 = _group_0_binding_1_vs.size.x;
                    p_6 = (_e175 + (((vec3(s_1, 0.0, (abs(s_1) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_2))));
                }
            }
        }
    }
    float _e195 = p_6.z;
    p_6.z = (_e195 + v_4.iextra.x);
    float c_2 = cos(v_4.ipos.z);
    float s_2 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_6.x;
    float _e212 = p_6.y;
    float _e216 = p_6.x;
    float _e219 = p_6.y;
    xy_3 = (_e207 + vec2(((_e209 * c_2) - (_e212 * s_2)), ((_e216 * s_2) + (_e219 * c_2))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy_3;
        float _e240 = p_6.z;
        float _e247 = _group_0_binding_0_vs.sky.z;
        xy_3 = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy_3;
    float _e252 = p_6.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_48 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_48 = (v_5.idims.z <= 0.0);
    } else {
        local_48 = true;
    }
    bool _e15 = local_48;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_49 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_49 = (v_6.idims.z <= 0.0);
    } else {
        local_49 = true;
    }
    bool _e15 = local_49;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_vs.size.z;
    float _e33 = _group_0_binding_1_vs.size.y;
    float _e38 = _group_0_binding_1_vs.size.w;
    float _e43 = _group_0_binding_1_vs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_3 = cos(v_8.ipos.z);
    float s_3 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_3) - (v_8.normal.y * s_3)), ((v_8.normal.x * s_3) + (v_8.normal.y * c_3)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_50 = false;
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    vec3 c_4 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_51 = (v_9.anchor.w < 0.004);
        } else {
            local_51 = false;
        }
        bool _e22 = local_51;
        if (_e22) {
            local_52 = (v_9.color.w < 0.5);
        } else {
            local_52 = false;
        }
        bool _e30 = local_52;
        if (_e30) {
            local_53 = (c_4.y > (c_4.x * 1.12));
        } else {
            local_53 = false;
        }
        bool _e39 = local_53;
        if (_e39) {
            local_54 = (c_4.y > (c_4.z * 1.35));
        } else {
            local_54 = false;
        }
        bool _e48 = local_54;
        local_50 = _e48;
    } else {
        local_50 = true;
    }
    bool _e50 = local_50;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_5 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_5 * c_5) * ((c_5 * 0.305306) + vec3(0.682171))) + (c_5 * 0.012523));
}

float height_at(vec2 p_7) {
    float _e4 = _group_0_binding_0_vs.grain_b.w;
    if ((_e4 == 0.0)) {
        return 0.0;
    }
    float _e11 = _group_0_binding_0_vs.eye.w;
    float _e15 = _group_0_binding_0_vs.sun_color.w;
    float _e20 = _group_0_binding_0_vs.sky_color.w;
    vec2 uv_1 = (vec2(_e11, _e15) + ((p_7 * _e20) * vec2(1.0, -1.3333334)));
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

float hash(vec2 p_8) {
    return fract((sin(dot(p_8, vec2(12.9898, 78.233))) * 43758.547));
}

float pane(vec2 q, vec2 half_size_1, float r) {
    vec2 e = ((abs(q) - half_size_1) + vec2(r));
    return ((length(max(e, vec2(0.0))) + min(max(e.x, e.y), 0.0)) - r);
}

vec2 through(vec2 p_9, vec2 d, vec2 half_size_2) {
    vec2 k_1 = (vec2(1.0) / mix(d, vec2(0.001), lessThan(abs(d), vec2(0.001))));
    vec2 a = (-(p_9) * k_1);
    vec2 b = (abs(k_1) * half_size_2);
    return vec2(max((a.x - b.x), (a.y - b.y)), min((a.x + b.x), (a.y + b.y)));
}

Roof roof(vec2 p_10, vec2 ext, float px, vec3 v_11, vec3 l, float seed, vec3 wall_1, vec4 g) {
    Roof o_2 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec3 skin = vec3(0.44, 0.36, 0.27);
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_58 = false;
    vec3 n_2 = vec3(0.0);
    o_2.n = vec3(0.0, 0.0, 1.0);
    o_2.sun = 1.0;
    o_2.ao = 1.0;
    o_2.glow = 0.0;
    o_2.gloss = 0.0;
    float h = fract((seed * 0.618034));
    float near = (1.0 - smoothstep(0.16, 0.7, px));
    if ((h > 0.18)) {
        skin = vec3(0.27, 0.19, 0.15);
    }
    if ((h > 0.34)) {
        skin = vec3(0.7, 0.6, 0.46);
    }
    if ((h > 0.46)) {
        skin = mix(wall_1, vec3(0.52, 0.25, 0.13), 0.22);
    }
    vec3 _e56 = skin;
    o_2.base = mix(wall_1, _e56, (0.7 * near));
    float fade = (1.0 - smoothstep(0.2, 0.42, px));
    if ((fade <= 0.0)) {
        Roof _e67 = o_2;
        return _e67;
    }
    vec3 far_out = o_2.base;
    vec2 inner = (ext - vec2(0.25));
    vec2 look = (-(v_11.xy) / vec2(max(v_11.z, 0.3)));
    vec2 sun_1 = (l.xy / vec2(max(l.z, 0.3)));
    vec2 q_3 = (p_10 + (look * 0.7));
    float rim = max((abs(p_10.x) - inner.x), (abs(p_10.y) - inner.y));
    float past = max((abs(q_3.x) - inner.x), (abs(q_3.y) - inner.y));
    float along = step(ext.x, ext.y);
    vec2 u_3 = ((along > 0.5) ? q_3.yx : q_3);
    vec2 eu = ((along > 0.5) ? inner.yx : inner);
    float strips = max(1.0, roundEven((eu.y / 1.1)));
    float w_2 = ((((u_3.y / eu.y) * 0.5) + 0.5) * strips);
    float seam = (((abs((fract((w_2 + 0.5)) - 0.5)) * 2.0) * eu.y) / strips);
    float lap = floor(((u_3.x / 4.5) + (fract(((floor(w_2) * 0.618) + (h * 7.0))) * 3.0)));
    vec3 _e158 = o_2.base;
    float _e162 = hash(vec2((lap + seed), floor(w_2)));
    o_2.base = (_e158 * ((0.93 + (0.13 * _e162)) + ((g.x - 0.5) * 0.35)));
    vec3 _e175 = o_2.base;
    o_2.base = (_e175 * (1.0 - ((0.22 * (1.0 - smoothstep(0.03, (0.05 + px), seam))) * clamp((0.12 / px), 0.0, 1.0))));
    vec2 thrown = (q_3 + (sun_1 * 0.7));
    o_2.sun = (1.0 - smoothstep(-(px), px, max((abs(thrown.x) - inner.x), (abs(thrown.y) - inner.y))));
    o_2.ao = mix(0.66, 1.0, smoothstep(0.0, 1.1, -(past)));
    vec2 zones = max(vec2(1.0), floor((eu / vec2(4.2, 3.6))));
    vec2 size = ((eu * 2.0) / zones);
    vec2 m = ((along > 0.5) ? (p_10 + ((look * 0.7) * 0.5)).yx : (p_10 + ((look * 0.7) * 0.5)));
    vec2 zone = clamp(floor(((((m / eu) * 0.5) + vec2(0.5)) * zones)), vec2(0.0), (zones - vec2(1.0)));
    float _e260 = hash(((zone * 1.7) + vec2((seed * 0.61))));
    bool wide_1 = ((zones.x * zones.y) > 5.0);
    if ((_e260 > (wide_1 ? 0.56 : 0.3))) {
        local_55 = (size.y > 3.2);
    } else {
        local_55 = false;
    }
    bool _e276 = local_55;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_56 = (min(size.x, size.y) > 5.5);
        } else {
            local_56 = false;
        }
        bool block = local_56;
        if (!(block)) {
            local_57 = (k3_ > 0.35);
        } else {
            local_57 = false;
        }
        bool skylight = local_57;
        hs = (skylight ? vec2(0.62, 1.0) : vec2((0.42 + (0.2 * k2_)), 0.42));
        if (block) {
            hs = vec2((1.5 + (0.8 * k3_)), 1.3);
        }
        float tall_1 = (block ? 0.7 : (skylight ? 0.28 : 0.62));
        float _e325 = hs.x;
        float pitch = ((_e325 * 2.0) + 0.75);
        float row_1 = (block ? 1.0 : min((1.0 + floor((k2_ * 5.0))), floor(((size.x - 1.4) / pitch))));
        float _e362 = hs.y;
        vec2 mid = ((((((zone + vec2(0.5)) / zones) * 2.0) - vec2(1.0)) * eu) + ((vec2(k3_, fract((_e260 * 911.0))) - vec2(0.5)) * max(((size - vec2((row_1 * pitch), (_e362 * 2.0))) - vec2(1.6)), vec2(0.0))));
        float _e381 = hs.y;
        vec2 off = (abs((m - mid)) - vec2(((row_1 * pitch) * 0.5), _e381));
        if ((max(off.x, off.y) < 1.3)) {
            float one = (clamp(roundEven((((m.x - mid.x) / pitch) + ((row_1 - 1.0) * 0.5))), 0.0, (row_1 - 1.0)) - ((row_1 - 1.0) * 0.5));
            vec2 au = (mid + vec2((one * pitch), 0.0));
            vec2 at_1 = ((along > 0.5) ? au.yx : au);
            vec2 _e416 = hs;
            vec2 _e417 = hs;
            hs = ((along > 0.5) ? _e417.yx : _e416);
            vec2 _e423 = hs;
            vec2 _e424 = through((q_3 - at_1), sun_1, _e423);
            float _e426 = o_2.sun;
            o_2.sun = (_e426 * (1.0 - clamp(((min(_e424.y, tall_1) - max(_e424.x, 0.0)) / (0.08 + px)), 0.0, 1.0)));
            float _e443 = o_2.ao;
            float _e449 = hs.x;
            float _e456 = hs.y;
            o_2.ao = (_e443 * mix(0.72, 1.0, smoothstep(0.0, 0.5, max((abs((q_3.x - at_1.x)) - _e449), (abs((q_3.y - at_1.y)) - _e456)))));
            vec2 _e467 = hs;
            vec2 _e468 = through((p_10 - at_1), look, _e467);
            float into = max(_e468.x, (0.7 - tall_1));
            float cover = clamp(((min(_e468.y, 0.7) - into) / (px * 1.4)), 0.0, 1.0);
            if ((cover > 0.0)) {
                vec2 t_2 = ((p_10 - at_1) + (look * into));
                bool top = (_e468.x < (0.7 - tall_1));
                c_1 = mix(vec3(0.62, 0.6, 0.56), vec3(0.5, 0.4, 0.32), step(0.6, k3_));
                if (top) {
                    float _e509 = hs.x;
                    float _e514 = hs.y;
                    float edge = max((abs(t_2.x) - _e509), (abs(t_2.y) - _e514));
                    if (skylight) {
                        float glass_1 = (smoothstep(0.0, px, (-(edge) - 0.1)) * smoothstep(0.0, px, (((along > 0.5) ? abs(t_2.x) : abs(t_2.y)) - 0.04)));
                        c_1 = mix(vec3(0.72, 0.68, 0.6), vec3(0.16, 0.27, 0.34), glass_1);
                        o_2.glow = ((glass_1 * step(0.45, fract(((k2_ * 7.0) + (one * 0.37))))) * cover);
                        o_2.gloss = ((glass_1 * 0.5) * cover);
                    } else {
                        float _e560 = hs.x;
                        float _e562 = hs.y;
                        float fan = (length(t_2) - (min(_e560, _e562) * 0.68));
                        vec3 _e567 = c_1;
                        c_1 = (_e567 * (1.0 - ((0.55 * smoothstep(px, -(px), fan)) * smoothstep(-(px), px, (abs((fan + 0.13)) - 0.03)))));
                    }
                } else {
                    vec2 _e584 = hs;
                    vec2 gap = abs((abs(t_2) - _e584));
                    if ((gap.x < gap.y)) {
                        n_1 = vec3(sign(t_2.x), 0.0, 0.0);
                    } else {
                        n_1 = vec3(0.0, sign(t_2.y), 0.0);
                    }
                    vec3 _e600 = c_1;
                    c_1 = (_e600 * 0.85);
                }
                vec3 _e605 = o_2.base;
                vec3 _e606 = c_1;
                o_2.base = mix(_e605, _e606, cover);
                vec3 _e610 = o_2.n;
                vec3 _e611 = n_1;
                o_2.n = mix(_e610, _e611, cover);
                float _e615 = o_2.sun;
                o_2.sun = mix(_e615, 1.0, cover);
                float _e620 = o_2.ao;
                o_2.ao = mix(_e620, 0.95, cover);
            }
        }
    }
    float inside = smoothstep(-(px), px, past);
    if ((past > -(px))) {
        local_58 = (rim < px);
    } else {
        local_58 = false;
    }
    bool _e631 = local_58;
    if (_e631) {
        n_2 = vec3(0.0, -(sign(q_3.y)), 0.0);
        if (((abs(q_3.x) - inner.x) > (abs(q_3.y) - inner.y))) {
            n_2 = vec3(-(sign(q_3.x)), 0.0, 0.0);
        }
        vec3 _e656 = o_2.base;
        o_2.base = mix(_e656, (wall_1 * 0.9), inside);
        vec3 _e662 = o_2.n;
        vec3 _e663 = n_2;
        o_2.n = mix(_e662, _e663, inside);
        float _e667 = o_2.sun;
        o_2.sun = mix(_e667, 1.0, inside);
        float _e672 = o_2.ao;
        o_2.ao = mix(_e672, 0.8, inside);
        float _e676 = o_2.glow;
        o_2.glow = (_e676 * (1.0 - inside));
    }
    float coping = smoothstep(-(px), px, rim);
    vec3 _e684 = o_2.base;
    o_2.base = mix(mix(_e684, mix(wall_1, vec3(0.8, 0.7, 0.56), 0.35), coping), far_out, (1.0 - fade));
    vec3 _e697 = o_2.n;
    o_2.n = mix(_e697, vec3(0.0, 0.0, 1.0), max(coping, (1.0 - fade)));
    float _e708 = o_2.sun;
    o_2.sun = mix(_e708, 1.0, max(coping, (1.0 - fade)));
    float _e716 = o_2.ao;
    o_2.ao = mix(_e716, 1.0, max(coping, (1.0 - fade)));
    float _e723 = o_2.glow;
    o_2.glow = (_e723 * ((1.0 - coping) * fade));
    Roof _e728 = o_2;
    return _e728;
}

float wall_at(float i_2, float many, float seed_1) {
    bool local_59 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_59 = (i_2 > (many - 0.5));
    } else {
        local_59 = true;
    }
    bool _e20 = local_59;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_60 = false;
    float many_1 = max(1.0, roundEven(((reach * 2.0) / wide)));
    float x_1 = clamp(((((at / reach) * 0.5) + 0.5) * many_1), 0.0, (many_1 - 0.001));
    i_3 = floor(x_1);
    float _e22 = i_3;
    float _e23 = wall_at(_e22, many_1, seed_2);
    if ((x_1 < _e23)) {
        float _e25 = i_3;
        i_3 = (_e25 - 1.0);
    } else {
        float _e28 = i_3;
        float _e31 = wall_at((_e28 + 1.0), many_1, seed_2);
        if ((x_1 >= _e31)) {
            float _e33 = i_3;
            i_3 = (_e33 + 1.0);
        }
    }
    float _e36 = i_3;
    last = (_e36 + 1.0);
    float _e40 = i_3;
    float pair = (floor((_e40 * 0.5)) * 2.0);
    if (((pair + 2.0) <= many_1)) {
        float _e54 = hash(vec2(pair, (seed_2 * 1.3)));
        local_60 = (_e54 > 0.55);
    } else {
        local_60 = false;
    }
    bool _e58 = local_60;
    if (_e58) {
        i_3 = pair;
        last = (pair + 2.0);
    }
    float _e61 = i_3;
    float _e62 = wall_at(_e61, many_1, seed_2);
    float _e63 = last;
    float _e64 = wall_at(_e63, many_1, seed_2);
    float _e65 = i_3;
    return vec3(_e65, ((((_e62 + _e64) / many_1) - 1.0) * reach), (((_e64 - _e62) / many_1) * reach));
}

Roof rooms(vec2 p_11, vec2 ext_1, float px_1, vec3 v_12, vec3 l_1, float seed_3, vec3 clay) {
    Roof o_3 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec2 middle = vec2(0.0);
    vec2 half_room = vec2(0.0);
    vec2 cell = vec2(0.0);
    bool office = false;
    bool local_61 = false;
    float open = 0.0;
    float side = 0.0;
    vec3 n_3 = vec3(0.0);
    float shade = 0.0;
    float corner = 0.0;
    vec3 boards = vec3(0.0);
    float lamp = 0.0;
    o_3.n = vec3(0.0, 0.0, 1.0);
    o_3.sun = 1.0;
    o_3.ao = 1.0;
    o_3.glow = 0.0;
    o_3.gloss = 0.0;
    o_3.base = clay;
    bool turn = (ext_1.y > ext_1.x);
    vec2 e_1 = (turn ? ext_1.yx : ext_1);
    vec2 m_1 = (turn ? p_11.yx : p_11);
    half_room = e_1;
    bool big = (e_1.y > 9.0);
    vec2 floor_half = (e_1 - vec2(5.2));
    vec2 core = (big ? clamp((floor_half * vec2(0.5, 0.42)), vec2(1.6), vec2(11.0, 5.0)) : vec2(0.0));
    if (big) {
        if ((abs(m_1.y) > floor_half.y)) {
            float side_1 = sign(m_1.y);
            vec3 _e67 = room_along(m_1.x, e_1.x, 5.4, (seed_3 + side_1));
            middle = vec2(_e67.y, (side_1 * (e_1.y - (5.2 * 0.5))));
            half_room = vec2(_e67.z, (5.2 * 0.5));
            cell = vec2(_e67.x, side_1);
        } else {
            if ((abs(m_1.x) > floor_half.x)) {
                float side_2 = sign(m_1.x);
                vec3 _e93 = room_along(m_1.y, floor_half.y, 5.4, (seed_3 + (side_2 * 3.0)));
                middle = vec2((side_2 * (e_1.x - (5.2 * 0.5))), _e93.y);
                half_room = vec2((5.2 * 0.5), _e93.z);
                cell = vec2(_e93.x, (side_2 * 3.0));
            } else {
                half_room = floor_half;
                cell = vec2(7.0);
                office = true;
            }
        }
    } else {
        float hall = ((e_1.y > 3.4) ? 0.8 : 0.0);
        float _e120 = hash(vec2(seed_3, 8.1));
        float off_1 = ((hall > 0.0) ? (((_e120 - 0.5) * e_1.y) * 0.5) : 0.0);
        float y_1 = (m_1.y - off_1);
        if ((hall > 0.0)) {
            local_61 = (abs(y_1) < hall);
        } else {
            local_61 = false;
        }
        bool _e140 = local_61;
        if (_e140) {
            middle.y = off_1;
            half_room = vec2(e_1.x, hall);
        } else {
            float side_3 = ((hall > 0.0) ? sign(y_1) : 1.0);
            vec3 _e153 = room_along(m_1.x, e_1.x, 4.6, (seed_3 + side_3));
            float a_1 = ((hall > 0.0) ? (off_1 + (side_3 * hall)) : -(e_1.y));
            float b_1 = ((hall > 0.0) ? (side_3 * e_1.y) : e_1.y);
            middle = vec2(_e153.y, ((a_1 + b_1) * 0.5));
            half_room = vec2(_e153.z, (abs((b_1 - a_1)) * 0.5));
            cell = vec2(_e153.x, side_3);
        }
    }
    vec2 _e180 = middle;
    vec2 _e182 = middle;
    vec2 at_2 = (turn ? (m_1 - _e182).yx : (m_1 - _e180));
    vec2 _e186 = half_room;
    vec2 _e187 = half_room;
    vec2 hs_1 = max(((turn ? _e187.yx : _e186) - vec2(0.18)), vec2(0.1));
    vec2 shaft = (turn ? core.yx : core);
    vec2 look_1 = (-(v_12.xy) / vec2(max(v_12.z, 0.3)));
    vec2 sun_2 = (l_1.xy / vec2(max(l_1.z, 0.3)));
    vec2 q_4 = (at_2 + (look_1 * 1.9));
    vec2 _e214 = cell;
    float _e219 = hash((_e214 + vec2((seed_3 * 0.73))));
    float k2_1 = fract((_e219 * 53.0));
    float past_1 = max((abs(q_4.x) - hs_1.x), (abs(q_4.y) - hs_1.y));
    open = smoothstep(px_1, -(px_1), max((abs(at_2.x) - hs_1.x), (abs(at_2.y) - hs_1.y)));
    side = smoothstep(-(px_1), px_1, past_1);
    n_3 = vec3(0.0, -(sign(q_4.y)), 0.0);
    if (((abs(q_4.x) - hs_1.x) > (abs(q_4.y) - hs_1.y))) {
        n_3 = vec3(-(sign(q_4.x)), 0.0, 0.0);
    }
    vec2 thrown_1 = (q_4 + (sun_2 * 1.9));
    shade = smoothstep((-0.05 - px_1), (0.05 + px_1), max((abs(thrown_1.x) - hs_1.x), (abs(thrown_1.y) - hs_1.y)));
    corner = -(past_1);
    boards = mix((clay * 0.72), vec3(0.5, 0.33, 0.2), (0.35 + (0.45 * k2_1)));
    float _e301 = hash(vec2(seed_3, _e219));
    if ((_e301 > 0.86)) {
        boards = vec3(0.42, 0.47, 0.44);
    }
    float _e311 = _group_0_binding_0_vs.lamp_a.w;
    float awake = (1.0 - (_e311 * 0.55));
    lamp = (step(awake, fract((_e219 * 29.0))) * mix(1.0, 0.5, smoothstep(0.5, 3.6, length(q_4))));
    bool _e329 = office;
    if (_e329) {
        boards = mix(vec3(0.4, 0.25, 0.155), vec3(0.34, 0.235, 0.165), k2_1);
        vec2 pitch_1 = vec2(7.6, 5.4);
        vec2 u_4 = (turn ? q_4.yx : q_4);
        vec2 g_1 = floor((u_4 / pitch_1));
        float _e348 = hash((g_1 + vec2(seed_3)));
        bool rug = (_e348 > 0.72);
        vec2 d_3 = (abs((u_4 - ((g_1 + vec2(0.5)) * pitch_1))) - (rug ? vec2(2.2, 1.5) : vec2(2.5, 0.95)));
        float _e368 = _group_0_binding_0_vs.lamp_a.w;
        float _e377 = corner;
        lamp = ((step((1.0 - (_e368 * 0.32)), fract((_e219 * 29.0))) * mix(0.3, 0.75, smoothstep(0.0, 7.0, _e377))) * (0.8 + ((0.2 * sin(((u_4.x * 0.21) + seed_3))) * cos(((u_4.y * 0.27) + (seed_3 * 1.7))))));
        float _e411 = corner;
        float there = (((smoothstep(px_1, -(px_1), max(d_3.x, d_3.y)) * step(0.32, _e348)) * step(0.8, _e411)) * mix(0.35, 0.9, smoothstep(0.35, 0.12, px_1)));
        vec3 wood = mix(vec3(0.74, 0.55, 0.36), vec3(0.6, 0.4, 0.24), step(0.52, _e348));
        vec3 _e433 = boards;
        boards = mix(_e433, (rug ? mix(vec3(0.44, 0.13, 0.09), vec3(0.17, 0.26, 0.29), step(0.86, _e348)) : wood), there);
        float within = max((abs(at_2.x) - shaft.x), (abs(at_2.y) - shaft.y));
        float behind = max((abs(q_4.x) - shaft.x), (abs(q_4.y) - shaft.y));
        float wall_2 = smoothstep(px_1, -(px_1), behind);
        if ((wall_2 > 0.0)) {
            n_3 = vec3(0.0, sign(at_2.y), 0.0);
            if (((abs(at_2.x) - shaft.x) > (abs(at_2.y) - shaft.y))) {
                n_3 = vec3(sign(at_2.x), 0.0, 0.0);
            }
        }
        float _e488 = side;
        side = max(_e488, wall_2);
        float _e490 = corner;
        corner = min(_e490, behind);
        float _e492 = shade;
        shade = max(_e492, smoothstep((0.05 + px_1), (-0.05 - px_1), max((abs(thrown_1.x) - shaft.x), (abs(thrown_1.y) - shaft.y))));
        vec2 w_3 = (turn ? at_2.yx : at_2);
        float lifts = max(1.0, floor(((core.x * 2.0) / 2.6)));
        float c_6 = ((((w_3.x / core.x) * 0.5) + 0.5) * lifts);
        float hole = max(((((abs((fract(c_6) - 0.5)) * core.x) * 2.0) / lifts) - 0.95), (abs((abs(w_3.y) - (core.y * 0.5))) - min(0.95, ((core.y * 0.5) - 0.3))));
        float solid = smoothstep(px_1, -(px_1), within);
        float _e555 = open;
        open = (_e555 * (1.0 - solid));
        o_3.base = mix(mix(clay, vec3(0.8, 0.7, 0.56), (solid * 0.5)), vec3(0.1, 0.08, 0.08), ((solid * smoothstep(px_1, -(px_1), hole)) * 0.85));
    } else {
        float rug_1 = (step(0.72, fract((_e219 * 7.0))) * step(1.7, min(hs_1.x, hs_1.y)));
        vec3 _e588 = boards;
        boards = mix(_e588, mix(vec3(0.6, 0.24, 0.17), vec3(0.24, 0.36, 0.42), step(0.5, k2_1)), ((0.7 * rug_1) * smoothstep(px_1, -(px_1), max((abs(q_4.x) - (hs_1.x * 0.6)), (abs(q_4.y) - (hs_1.y * 0.55))))));
    }
    vec3 _e621 = o_3.base;
    vec3 _e622 = boards;
    float _e629 = side;
    float _e631 = open;
    o_3.base = mix(_e621, mix(_e622, mix(clay, vec3(0.85, 0.74, 0.6), 0.5), _e629), _e631);
    vec3 _e635 = o_3.n;
    vec3 _e636 = n_3;
    float _e637 = side;
    float _e638 = open;
    o_3.n = mix(_e635, _e636, (_e637 * _e638));
    float _e642 = shade;
    float _e645 = side;
    float _e648 = open;
    o_3.sun = mix(1.0, mix((1.0 - _e642), 0.75, _e645), _e648);
    float _e652 = corner;
    float _e659 = side;
    float _e662 = open;
    o_3.ao = mix(1.0, mix(mix(0.6, 0.95, smoothstep(0.0, 1.2, _e652)), 0.8, _e659), _e662);
    float _e666 = open;
    float _e667 = lamp;
    float _e669 = corner;
    float _e677 = side;
    o_3.glow = ((_e666 * _e667) * mix((0.6 + (0.4 * smoothstep(0.0, 1.6, _e669))), 0.8, _e677));
    Roof _e681 = o_3;
    return _e681;
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6, _p2vs_location7, _p2vs_location8, _p2vs_location9);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec2(0.0), 0u, 0.0, vec4(0.0), 0.0, vec2(0.0), vec4(0.0), vec4(0.0), vec4(0.0));
    vec2 uv = vec2(0.0);
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    bool local_4 = false;
    bool local_5 = false;
    bool local_6 = false;
    bool local_7 = false;
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    vec3 _e2 = model_whole(v);
    float _e6 = grow_factor(v.ipos.w);
    float _e13 = _group_0_binding_0_vs.rise.x;
    o.opacity = mix(1.0, smoothstep(0.0, 0.85, _e6), _e13);
    float _e16 = cut_height(v);
    o.world = vec3(_e2.xy, min(_e2.z, _e16));
    float _e30 = o.world.z;
    o.cut = vec2(((_e2.z > _e16) ? 1.0 : 0.0), (_e16 - _e30));
    float _e35 = o.world.z;
    float _e36 = sunk(v);
    o.world.z = (_e35 - _e36);
    vec2 _e40 = tile_to_world(v.ipos.xy);
    float _e41 = height_at(_e40);
    vec3 _e43 = o.world;
    float _e45 = height_at(_e43.xy);
    float _e54 = o.world.z;
    float lift = mix(_e45, _e41, smoothstep(0.0, max(3.0, (abs((_e45 - _e41)) * 2.0)), _e54));
    vec3 _e59 = o.world;
    vec3 raised = (_e59 + vec3(0.0, 0.0, lift));
    mat4x4 _e67 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e67 * vec4(raised, 1.0));
    vec3 _e72 = model_normal(v);
    o.normal = _e72;
    vec3 _e74 = model_color(v);
    o.color = vec4(_e74, v.normal.w);
    o.material = uint(((v.anchor.w * 127.0) + 0.5));
    uv = (vec2(v.uv) / vec2(256.0));
    float _e94 = o.cut.x;
    if ((_e94 > 0.0)) {
        float _e98 = uv.y;
        uv.y = (_e98 * (_e16 / _e2.z));
    }
    uint _e103 = o.material;
    if (!((_e103 == 1u))) {
        uint _e110 = o.material;
        local = (_e110 == 5u);
    } else {
        local = true;
    }
    bool _e114 = local;
    if (_e114) {
        vec2 _e115 = uv;
        uv = (_e115 * vec2(float(v.iparams.x), float(v.iparams.z)));
    }
    uint _e125 = o.material;
    if (!((_e125 == 2u))) {
        uint _e132 = o.material;
        local_1 = (_e132 == 6u);
    } else {
        local_1 = true;
    }
    bool _e136 = local_1;
    if (_e136) {
        vec2 _e137 = uv;
        uv = (_e137 * vec2(float(v.iparams.y), float(v.iparams.z)));
    }
    uint _e147 = o.material;
    if (!((_e147 == 5u))) {
        uint _e154 = o.material;
        local_2 = (_e154 == 6u);
    } else {
        local_2 = true;
    }
    bool _e158 = local_2;
    if (_e158) {
        o.material = 4u;
    }
    uint _e162 = o.material;
    if ((_e162 == 0u)) {
        bool _e167 = is_leafy(v);
        local_3 = _e167;
    } else {
        local_3 = false;
    }
    bool _e169 = local_3;
    if (_e169) {
        o.material = 9u;
    }
    o.mark = vec4(v.itint.xyz, (1.0 - v.itint.w));
    vec2 spot = (((v.anchor.xy * v.idims.xy) * 0.5) + ((vec2(v.offset.xy) / vec2(256.0)) * v.idims.w));
    o.spot = vec4(spot, abs(spot));
    uint _e201 = o.material;
    if ((_e201 == 0u)) {
        local_4 = (v.idims.z > 0.0);
    } else {
        local_4 = false;
    }
    bool _e211 = local_4;
    if (_e211) {
        local_5 = (v.anchor.z > 0.99);
    } else {
        local_5 = false;
    }
    bool _e219 = local_5;
    if (_e219) {
        local_6 = (v.color.w > 0.12);
    } else {
        local_6 = false;
    }
    bool _e227 = local_6;
    if (_e227) {
        local_7 = (v.iparams.x < 253u);
    } else {
        local_7 = false;
    }
    bool flat_top = local_7;
    if (!((v.color.w > 0.8))) {
        if ((v.color.w < 0.45)) {
            if (!((v.offset.z == 51))) {
                local_10 = (v.offset.z == 77);
            } else {
                local_10 = true;
            }
            bool _e261 = local_10;
            local_9 = _e261;
        } else {
            local_9 = false;
        }
        bool _e263 = local_9;
        local_8 = _e263;
    } else {
        local_8 = true;
    }
    bool _e265 = local_8;
    if (!(_e265)) {
        local_11 = (v.offset.z == 102);
    } else {
        local_11 = true;
    }
    bool deck = local_11;
    if ((v.idims.z > 0.0)) {
        local_12 = (v.iparams.x < 253u);
    } else {
        local_12 = false;
    }
    bool _e289 = local_12;
    float storeys = (_e289 ? float(v.iparams.z) : 0.0);
    float _e307 = _group_0_binding_1_vs.size.x;
    o.kit = vec4((flat_top ? (deck ? 1.0 : 0.5) : -(storeys)), cos(v.ipos.z), sin(v.ipos.z), (_e307 * v.idims.w));
    vec3 _e312 = model_dims(v);
    vec2 half_plot = _e312.xy;
    o.plot = vec4((_e40 + (vec2(-(sin(v.ipos.z)), cos(v.ipos.z)) * half_plot.y)), half_plot);
    vec2 _e328 = uv;
    o.uv = _e328;
    o.seed = float(v.iparams.w);
    if ((v.iparams.x >= 253u)) {
        if ((v.iparams.x == 255u)) {
            o.seed = -1.0;
        } else {
            float _e344 = o.seed;
            o.seed = (_e344 + 1000.0);
        }
        mat4x4 _e349 = _group_0_binding_0_vs.view_proj;
        vec4 _e352 = _group_0_binding_0_vs.eye;
        vec4 toward = (_e349 * vec4((raised + (normalize((_e352.xyz - raised)) * ((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0)))), 1.0));
        float _e381 = o.pos.w;
        o.pos.z = ((toward.z / toward.w) * _e381);
    }
    VOut _e383 = o;
    gl_Position = _e383.pos;
    _vs2fs_location0 = _e383.world;
    _vs2fs_location1 = _e383.normal;
    _vs2fs_location2 = _e383.color;
    _vs2fs_location3 = _e383.uv;
    _vs2fs_location4 = _e383.material;
    _vs2fs_location5 = _e383.seed;
    _vs2fs_location6 = _e383.mark;
    _vs2fs_location8 = _e383.opacity;
    _vs2fs_location7 = _e383.cut;
    _vs2fs_location9 = _e383.spot;
    _vs2fs_location10 = _e383.kit;
    _vs2fs_location11 = _e383.plot;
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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
    vec4 spot;
    vec4 kit;
    vec4 plot;
};
struct Roof {
    vec3 base;
    vec3 n;
    float sun;
    float ao;
    float glow;
    float gloss;
};
const float BUILDING_BASE = 10.0;
const bool DETAIL = false;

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
smooth in vec4 _vs2fs_location9;
flat in vec4 _vs2fs_location10;
flat in vec4 _vs2fs_location11;
layout(location = 0) out vec4 _fs2p_location0;

float since_front(vec2 p_1) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d_1 = (p_1 - _e3.xy);
    float wander = ((13.0 * sin(((d_1.x * 0.021) + (1.3 * sin((d_1.y * 0.013)))))) + (11.0 * sin(((d_1.y * 0.027) - (d_1.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d_1)) - wander) * _e40);
}

float ground_share(vec2 p_2) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_2);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

float shadow_tap(vec3 p_5, vec2 o_1) {
    float _e8 = _group_0_binding_0_fs.sun_dir.w;
    float _e12 = textureLod(_group_1_binding_0_fs, vec3((p_5.xy + (o_1 * _e8)), p_5.z), 0.0);
    return _e12;
}

float shadow_narrow(vec3 world) {
    float _e4 = _group_0_binding_0_fs.fall.z;
    if ((_e4 < 0.5)) {
        return 1.0;
    }
    mat4x4 _e10 = _group_0_binding_0_fs.light_uv;
    vec3 p_12 = (_e10 * vec4(world, 1.0)).xyz;
    float _e18 = shadow_tap(p_12, vec2(-1.4, -0.5));
    float _e22 = shadow_tap(p_12, vec2(0.5, -1.4));
    float _e27 = shadow_tap(p_12, vec2(1.4, 0.5));
    float _e32 = shadow_tap(p_12, vec2(-0.5, 1.4));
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
    vec3 p_13 = (_e17 * vec4(world_1, 1.0)).xyz;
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
                    float _e48 = shadow_tap(p_13, (vec2((_e35 + (_e36 * 0.35)), (_e40 - (_e41 * 0.35))) * 3.6));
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
    float n_4 = mix(a, b, _e48);
    float _e56 = _group_0_binding_0_fs.sky.x;
    float _e63 = _group_0_binding_0_fs.env.y;
    return (1.0 - (((smoothstep(0.46, 0.72, n_4) * _e56) * 0.13) * (1.0 - _e63)));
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

float snug_fit(VIn v_2) {
    bool local_46 = false;
    bool late = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late)) {
        local_46 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_46 = true;
    }
    bool _e31 = local_46;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e18)) : 1.0);
}

float cut_height(VIn v_5) {
    bool local_48 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_48 = (v_5.idims.z <= 0.0);
    } else {
        local_48 = true;
    }
    bool _e15 = local_48;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_fs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

vec3 model_normal(VIn v_8) {
    float c_2 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_2) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_2)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_50 = false;
    bool local_51 = false;
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_51 = (v_9.anchor.w < 0.004);
        } else {
            local_51 = false;
        }
        bool _e22 = local_51;
        if (_e22) {
            local_52 = (v_9.color.w < 0.5);
        } else {
            local_52 = false;
        }
        bool _e30 = local_52;
        if (_e30) {
            local_53 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_53 = false;
        }
        bool _e39 = local_53;
        if (_e39) {
            local_54 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_54 = false;
        }
        bool _e48 = local_54;
        local_50 = _e48;
    } else {
        local_50 = true;
    }
    bool _e50 = local_50;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_4 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_4 * c_4) * ((c_4 * 0.305306) + vec3(0.682171))) + (c_4 * 0.012523));
}

float hash(vec2 p_8) {
    return fract((sin(dot(p_8, vec2(12.9898, 78.233))) * 43758.547));
}

float pane(vec2 q, vec2 half_size_1, float r) {
    vec2 e = ((abs(q) - half_size_1) + vec2(r));
    return ((length(max(e, vec2(0.0))) + min(max(e.x, e.y), 0.0)) - r);
}

vec2 through(vec2 p_9, vec2 d, vec2 half_size_2) {
    vec2 k = (vec2(1.0) / mix(d, vec2(0.001), lessThan(abs(d), vec2(0.001))));
    vec2 a_2 = (-(p_9) * k);
    vec2 b_2 = (abs(k) * half_size_2);
    return vec2(max((a_2.x - b_2.x), (a_2.y - b_2.y)), min((a_2.x + b_2.x), (a_2.y + b_2.y)));
}

Roof roof(vec2 p_10, vec2 ext, float px, vec3 v_11, vec3 l, float seed, vec3 wall_1, vec4 g) {
    Roof o_2 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec3 skin = vec3(0.44, 0.36, 0.27);
    bool local_55 = false;
    bool local_56 = false;
    bool local_57 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_58 = false;
    vec3 n_2 = vec3(0.0);
    o_2.n = vec3(0.0, 0.0, 1.0);
    o_2.sun = 1.0;
    o_2.ao = 1.0;
    o_2.glow = 0.0;
    o_2.gloss = 0.0;
    float h = fract((seed * 0.618034));
    float near = (1.0 - smoothstep(0.16, 0.7, px));
    if ((h > 0.18)) {
        skin = vec3(0.27, 0.19, 0.15);
    }
    if ((h > 0.34)) {
        skin = vec3(0.7, 0.6, 0.46);
    }
    if ((h > 0.46)) {
        skin = mix(wall_1, vec3(0.52, 0.25, 0.13), 0.22);
    }
    vec3 _e56 = skin;
    o_2.base = mix(wall_1, _e56, (0.7 * near));
    float fade = (1.0 - smoothstep(0.2, 0.42, px));
    if ((fade <= 0.0)) {
        Roof _e67 = o_2;
        return _e67;
    }
    vec3 far_out = o_2.base;
    vec2 inner = (ext - vec2(0.25));
    vec2 look = (-(v_11.xy) / vec2(max(v_11.z, 0.3)));
    vec2 sun_1 = (l.xy / vec2(max(l.z, 0.3)));
    vec2 q_1 = (p_10 + (look * 0.7));
    float rim = max((abs(p_10.x) - inner.x), (abs(p_10.y) - inner.y));
    float past = max((abs(q_1.x) - inner.x), (abs(q_1.y) - inner.y));
    float along = step(ext.x, ext.y);
    vec2 u = ((along > 0.5) ? q_1.yx : q_1);
    vec2 eu = ((along > 0.5) ? inner.yx : inner);
    float strips = max(1.0, roundEven((eu.y / 1.1)));
    float w_1 = ((((u.y / eu.y) * 0.5) + 0.5) * strips);
    float seam = (((abs((fract((w_1 + 0.5)) - 0.5)) * 2.0) * eu.y) / strips);
    float lap = floor(((u.x / 4.5) + (fract(((floor(w_1) * 0.618) + (h * 7.0))) * 3.0)));
    vec3 _e158 = o_2.base;
    float _e162 = hash(vec2((lap + seed), floor(w_1)));
    o_2.base = (_e158 * ((0.93 + (0.13 * _e162)) + ((g.x - 0.5) * 0.35)));
    vec3 _e175 = o_2.base;
    o_2.base = (_e175 * (1.0 - ((0.22 * (1.0 - smoothstep(0.03, (0.05 + px), seam))) * clamp((0.12 / px), 0.0, 1.0))));
    vec2 thrown = (q_1 + (sun_1 * 0.7));
    o_2.sun = (1.0 - smoothstep(-(px), px, max((abs(thrown.x) - inner.x), (abs(thrown.y) - inner.y))));
    o_2.ao = mix(0.66, 1.0, smoothstep(0.0, 1.1, -(past)));
    vec2 zones = max(vec2(1.0), floor((eu / vec2(4.2, 3.6))));
    vec2 size = ((eu * 2.0) / zones);
    vec2 m = ((along > 0.5) ? (p_10 + ((look * 0.7) * 0.5)).yx : (p_10 + ((look * 0.7) * 0.5)));
    vec2 zone = clamp(floor(((((m / eu) * 0.5) + vec2(0.5)) * zones)), vec2(0.0), (zones - vec2(1.0)));
    float _e260 = hash(((zone * 1.7) + vec2((seed * 0.61))));
    bool wide_1 = ((zones.x * zones.y) > 5.0);
    if ((_e260 > (wide_1 ? 0.56 : 0.3))) {
        local_55 = (size.y > 3.2);
    } else {
        local_55 = false;
    }
    bool _e276 = local_55;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_56 = (min(size.x, size.y) > 5.5);
        } else {
            local_56 = false;
        }
        bool block = local_56;
        if (!(block)) {
            local_57 = (k3_ > 0.35);
        } else {
            local_57 = false;
        }
        bool skylight = local_57;
        hs = (skylight ? vec2(0.62, 1.0) : vec2((0.42 + (0.2 * k2_)), 0.42));
        if (block) {
            hs = vec2((1.5 + (0.8 * k3_)), 1.3);
        }
        float tall = (block ? 0.7 : (skylight ? 0.28 : 0.62));
        float _e325 = hs.x;
        float pitch = ((_e325 * 2.0) + 0.75);
        float row = (block ? 1.0 : min((1.0 + floor((k2_ * 5.0))), floor(((size.x - 1.4) / pitch))));
        float _e362 = hs.y;
        vec2 mid = ((((((zone + vec2(0.5)) / zones) * 2.0) - vec2(1.0)) * eu) + ((vec2(k3_, fract((_e260 * 911.0))) - vec2(0.5)) * max(((size - vec2((row * pitch), (_e362 * 2.0))) - vec2(1.6)), vec2(0.0))));
        float _e381 = hs.y;
        vec2 off = (abs((m - mid)) - vec2(((row * pitch) * 0.5), _e381));
        if ((max(off.x, off.y) < 1.3)) {
            float one = (clamp(roundEven((((m.x - mid.x) / pitch) + ((row - 1.0) * 0.5))), 0.0, (row - 1.0)) - ((row - 1.0) * 0.5));
            vec2 au = (mid + vec2((one * pitch), 0.0));
            vec2 at_1 = ((along > 0.5) ? au.yx : au);
            vec2 _e416 = hs;
            vec2 _e417 = hs;
            hs = ((along > 0.5) ? _e417.yx : _e416);
            vec2 _e423 = hs;
            vec2 _e424 = through((q_1 - at_1), sun_1, _e423);
            float _e426 = o_2.sun;
            o_2.sun = (_e426 * (1.0 - clamp(((min(_e424.y, tall) - max(_e424.x, 0.0)) / (0.08 + px)), 0.0, 1.0)));
            float _e443 = o_2.ao;
            float _e449 = hs.x;
            float _e456 = hs.y;
            o_2.ao = (_e443 * mix(0.72, 1.0, smoothstep(0.0, 0.5, max((abs((q_1.x - at_1.x)) - _e449), (abs((q_1.y - at_1.y)) - _e456)))));
            vec2 _e467 = hs;
            vec2 _e468 = through((p_10 - at_1), look, _e467);
            float into = max(_e468.x, (0.7 - tall));
            float cover = clamp(((min(_e468.y, 0.7) - into) / (px * 1.4)), 0.0, 1.0);
            if ((cover > 0.0)) {
                vec2 t = ((p_10 - at_1) + (look * into));
                bool top = (_e468.x < (0.7 - tall));
                c_1 = mix(vec3(0.62, 0.6, 0.56), vec3(0.5, 0.4, 0.32), step(0.6, k3_));
                if (top) {
                    float _e509 = hs.x;
                    float _e514 = hs.y;
                    float edge = max((abs(t.x) - _e509), (abs(t.y) - _e514));
                    if (skylight) {
                        float glass_1 = (smoothstep(0.0, px, (-(edge) - 0.1)) * smoothstep(0.0, px, (((along > 0.5) ? abs(t.x) : abs(t.y)) - 0.04)));
                        c_1 = mix(vec3(0.72, 0.68, 0.6), vec3(0.16, 0.27, 0.34), glass_1);
                        o_2.glow = ((glass_1 * step(0.45, fract(((k2_ * 7.0) + (one * 0.37))))) * cover);
                        o_2.gloss = ((glass_1 * 0.5) * cover);
                    } else {
                        float _e560 = hs.x;
                        float _e562 = hs.y;
                        float fan = (length(t) - (min(_e560, _e562) * 0.68));
                        vec3 _e567 = c_1;
                        c_1 = (_e567 * (1.0 - ((0.55 * smoothstep(px, -(px), fan)) * smoothstep(-(px), px, (abs((fan + 0.13)) - 0.03)))));
                    }
                } else {
                    vec2 _e584 = hs;
                    vec2 gap = abs((abs(t) - _e584));
                    if ((gap.x < gap.y)) {
                        n_1 = vec3(sign(t.x), 0.0, 0.0);
                    } else {
                        n_1 = vec3(0.0, sign(t.y), 0.0);
                    }
                    vec3 _e600 = c_1;
                    c_1 = (_e600 * 0.85);
                }
                vec3 _e605 = o_2.base;
                vec3 _e606 = c_1;
                o_2.base = mix(_e605, _e606, cover);
                vec3 _e610 = o_2.n;
                vec3 _e611 = n_1;
                o_2.n = mix(_e610, _e611, cover);
                float _e615 = o_2.sun;
                o_2.sun = mix(_e615, 1.0, cover);
                float _e620 = o_2.ao;
                o_2.ao = mix(_e620, 0.95, cover);
            }
        }
    }
    float inside = smoothstep(-(px), px, past);
    if ((past > -(px))) {
        local_58 = (rim < px);
    } else {
        local_58 = false;
    }
    bool _e631 = local_58;
    if (_e631) {
        n_2 = vec3(0.0, -(sign(q_1.y)), 0.0);
        if (((abs(q_1.x) - inner.x) > (abs(q_1.y) - inner.y))) {
            n_2 = vec3(-(sign(q_1.x)), 0.0, 0.0);
        }
        vec3 _e656 = o_2.base;
        o_2.base = mix(_e656, (wall_1 * 0.9), inside);
        vec3 _e662 = o_2.n;
        vec3 _e663 = n_2;
        o_2.n = mix(_e662, _e663, inside);
        float _e667 = o_2.sun;
        o_2.sun = mix(_e667, 1.0, inside);
        float _e672 = o_2.ao;
        o_2.ao = mix(_e672, 0.8, inside);
        float _e676 = o_2.glow;
        o_2.glow = (_e676 * (1.0 - inside));
    }
    float coping = smoothstep(-(px), px, rim);
    vec3 _e684 = o_2.base;
    o_2.base = mix(mix(_e684, mix(wall_1, vec3(0.8, 0.7, 0.56), 0.35), coping), far_out, (1.0 - fade));
    vec3 _e697 = o_2.n;
    o_2.n = mix(_e697, vec3(0.0, 0.0, 1.0), max(coping, (1.0 - fade)));
    float _e708 = o_2.sun;
    o_2.sun = mix(_e708, 1.0, max(coping, (1.0 - fade)));
    float _e716 = o_2.ao;
    o_2.ao = mix(_e716, 1.0, max(coping, (1.0 - fade)));
    float _e723 = o_2.glow;
    o_2.glow = (_e723 * ((1.0 - coping) * fade));
    Roof _e728 = o_2;
    return _e728;
}

float wall_at(float i_2, float many, float seed_1) {
    bool local_59 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_59 = (i_2 > (many - 0.5));
    } else {
        local_59 = true;
    }
    bool _e20 = local_59;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_60 = false;
    float many_1 = max(1.0, roundEven(((reach * 2.0) / wide)));
    float x_1 = clamp(((((at / reach) * 0.5) + 0.5) * many_1), 0.0, (many_1 - 0.001));
    i_3 = floor(x_1);
    float _e22 = i_3;
    float _e23 = wall_at(_e22, many_1, seed_2);
    if ((x_1 < _e23)) {
        float _e25 = i_3;
        i_3 = (_e25 - 1.0);
    } else {
        float _e28 = i_3;
        float _e31 = wall_at((_e28 + 1.0), many_1, seed_2);
        if ((x_1 >= _e31)) {
            float _e33 = i_3;
            i_3 = (_e33 + 1.0);
        }
    }
    float _e36 = i_3;
    last = (_e36 + 1.0);
    float _e40 = i_3;
    float pair = (floor((_e40 * 0.5)) * 2.0);
    if (((pair + 2.0) <= many_1)) {
        float _e54 = hash(vec2(pair, (seed_2 * 1.3)));
        local_60 = (_e54 > 0.55);
    } else {
        local_60 = false;
    }
    bool _e58 = local_60;
    if (_e58) {
        i_3 = pair;
        last = (pair + 2.0);
    }
    float _e61 = i_3;
    float _e62 = wall_at(_e61, many_1, seed_2);
    float _e63 = last;
    float _e64 = wall_at(_e63, many_1, seed_2);
    float _e65 = i_3;
    return vec3(_e65, ((((_e62 + _e64) / many_1) - 1.0) * reach), (((_e64 - _e62) / many_1) * reach));
}

Roof rooms(vec2 p_11, vec2 ext_1, float px_1, vec3 v_12, vec3 l_1, float seed_3, vec3 clay) {
    Roof o_3 = Roof(vec3(0.0), vec3(0.0), 0.0, 0.0, 0.0, 0.0);
    vec2 middle = vec2(0.0);
    vec2 half_room = vec2(0.0);
    vec2 cell = vec2(0.0);
    bool office = false;
    bool local_61 = false;
    float open = 0.0;
    float side = 0.0;
    vec3 n_3 = vec3(0.0);
    float shade = 0.0;
    float corner = 0.0;
    vec3 boards = vec3(0.0);
    float lamp = 0.0;
    o_3.n = vec3(0.0, 0.0, 1.0);
    o_3.sun = 1.0;
    o_3.ao = 1.0;
    o_3.glow = 0.0;
    o_3.gloss = 0.0;
    o_3.base = clay;
    bool turn = (ext_1.y > ext_1.x);
    vec2 e_1 = (turn ? ext_1.yx : ext_1);
    vec2 m_1 = (turn ? p_11.yx : p_11);
    half_room = e_1;
    bool big = (e_1.y > 9.0);
    vec2 floor_half = (e_1 - vec2(5.2));
    vec2 core = (big ? clamp((floor_half * vec2(0.5, 0.42)), vec2(1.6), vec2(11.0, 5.0)) : vec2(0.0));
    if (big) {
        if ((abs(m_1.y) > floor_half.y)) {
            float side_1 = sign(m_1.y);
            vec3 _e67 = room_along(m_1.x, e_1.x, 5.4, (seed_3 + side_1));
            middle = vec2(_e67.y, (side_1 * (e_1.y - (5.2 * 0.5))));
            half_room = vec2(_e67.z, (5.2 * 0.5));
            cell = vec2(_e67.x, side_1);
        } else {
            if ((abs(m_1.x) > floor_half.x)) {
                float side_2 = sign(m_1.x);
                vec3 _e93 = room_along(m_1.y, floor_half.y, 5.4, (seed_3 + (side_2 * 3.0)));
                middle = vec2((side_2 * (e_1.x - (5.2 * 0.5))), _e93.y);
                half_room = vec2((5.2 * 0.5), _e93.z);
                cell = vec2(_e93.x, (side_2 * 3.0));
            } else {
                half_room = floor_half;
                cell = vec2(7.0);
                office = true;
            }
        }
    } else {
        float hall = ((e_1.y > 3.4) ? 0.8 : 0.0);
        float _e120 = hash(vec2(seed_3, 8.1));
        float off_1 = ((hall > 0.0) ? (((_e120 - 0.5) * e_1.y) * 0.5) : 0.0);
        float y_1 = (m_1.y - off_1);
        if ((hall > 0.0)) {
            local_61 = (abs(y_1) < hall);
        } else {
            local_61 = false;
        }
        bool _e140 = local_61;
        if (_e140) {
            middle.y = off_1;
            half_room = vec2(e_1.x, hall);
        } else {
            float side_3 = ((hall > 0.0) ? sign(y_1) : 1.0);
            vec3 _e153 = room_along(m_1.x, e_1.x, 4.6, (seed_3 + side_3));
            float a_3 = ((hall > 0.0) ? (off_1 + (side_3 * hall)) : -(e_1.y));
            float b_3 = ((hall > 0.0) ? (side_3 * e_1.y) : e_1.y);
            middle = vec2(_e153.y, ((a_3 + b_3) * 0.5));
            half_room = vec2(_e153.z, (abs((b_3 - a_3)) * 0.5));
            cell = vec2(_e153.x, side_3);
        }
    }
    vec2 _e180 = middle;
    vec2 _e182 = middle;
    vec2 at_2 = (turn ? (m_1 - _e182).yx : (m_1 - _e180));
    vec2 _e186 = half_room;
    vec2 _e187 = half_room;
    vec2 hs_1 = max(((turn ? _e187.yx : _e186) - vec2(0.18)), vec2(0.1));
    vec2 shaft = (turn ? core.yx : core);
    vec2 look_1 = (-(v_12.xy) / vec2(max(v_12.z, 0.3)));
    vec2 sun_2 = (l_1.xy / vec2(max(l_1.z, 0.3)));
    vec2 q_2 = (at_2 + (look_1 * 1.9));
    vec2 _e214 = cell;
    float _e219 = hash((_e214 + vec2((seed_3 * 0.73))));
    float k2_1 = fract((_e219 * 53.0));
    float past_1 = max((abs(q_2.x) - hs_1.x), (abs(q_2.y) - hs_1.y));
    open = smoothstep(px_1, -(px_1), max((abs(at_2.x) - hs_1.x), (abs(at_2.y) - hs_1.y)));
    side = smoothstep(-(px_1), px_1, past_1);
    n_3 = vec3(0.0, -(sign(q_2.y)), 0.0);
    if (((abs(q_2.x) - hs_1.x) > (abs(q_2.y) - hs_1.y))) {
        n_3 = vec3(-(sign(q_2.x)), 0.0, 0.0);
    }
    vec2 thrown_1 = (q_2 + (sun_2 * 1.9));
    shade = smoothstep((-0.05 - px_1), (0.05 + px_1), max((abs(thrown_1.x) - hs_1.x), (abs(thrown_1.y) - hs_1.y)));
    corner = -(past_1);
    boards = mix((clay * 0.72), vec3(0.5, 0.33, 0.2), (0.35 + (0.45 * k2_1)));
    float _e301 = hash(vec2(seed_3, _e219));
    if ((_e301 > 0.86)) {
        boards = vec3(0.42, 0.47, 0.44);
    }
    float _e311 = _group_0_binding_0_fs.lamp_a.w;
    float awake = (1.0 - (_e311 * 0.55));
    lamp = (step(awake, fract((_e219 * 29.0))) * mix(1.0, 0.5, smoothstep(0.5, 3.6, length(q_2))));
    bool _e329 = office;
    if (_e329) {
        boards = mix(vec3(0.4, 0.25, 0.155), vec3(0.34, 0.235, 0.165), k2_1);
        vec2 pitch_1 = vec2(7.6, 5.4);
        vec2 u_1 = (turn ? q_2.yx : q_2);
        vec2 g_1 = floor((u_1 / pitch_1));
        float _e348 = hash((g_1 + vec2(seed_3)));
        bool rug = (_e348 > 0.72);
        vec2 d_2 = (abs((u_1 - ((g_1 + vec2(0.5)) * pitch_1))) - (rug ? vec2(2.2, 1.5) : vec2(2.5, 0.95)));
        float _e368 = _group_0_binding_0_fs.lamp_a.w;
        float _e377 = corner;
        lamp = ((step((1.0 - (_e368 * 0.32)), fract((_e219 * 29.0))) * mix(0.3, 0.75, smoothstep(0.0, 7.0, _e377))) * (0.8 + ((0.2 * sin(((u_1.x * 0.21) + seed_3))) * cos(((u_1.y * 0.27) + (seed_3 * 1.7))))));
        float _e411 = corner;
        float there = (((smoothstep(px_1, -(px_1), max(d_2.x, d_2.y)) * step(0.32, _e348)) * step(0.8, _e411)) * mix(0.35, 0.9, smoothstep(0.35, 0.12, px_1)));
        vec3 wood = mix(vec3(0.74, 0.55, 0.36), vec3(0.6, 0.4, 0.24), step(0.52, _e348));
        vec3 _e433 = boards;
        boards = mix(_e433, (rug ? mix(vec3(0.44, 0.13, 0.09), vec3(0.17, 0.26, 0.29), step(0.86, _e348)) : wood), there);
        float within = max((abs(at_2.x) - shaft.x), (abs(at_2.y) - shaft.y));
        float behind = max((abs(q_2.x) - shaft.x), (abs(q_2.y) - shaft.y));
        float wall_2 = smoothstep(px_1, -(px_1), behind);
        if ((wall_2 > 0.0)) {
            n_3 = vec3(0.0, sign(at_2.y), 0.0);
            if (((abs(at_2.x) - shaft.x) > (abs(at_2.y) - shaft.y))) {
                n_3 = vec3(sign(at_2.x), 0.0, 0.0);
            }
        }
        float _e488 = side;
        side = max(_e488, wall_2);
        float _e490 = corner;
        corner = min(_e490, behind);
        float _e492 = shade;
        shade = max(_e492, smoothstep((0.05 + px_1), (-0.05 - px_1), max((abs(thrown_1.x) - shaft.x), (abs(thrown_1.y) - shaft.y))));
        vec2 w_2 = (turn ? at_2.yx : at_2);
        float lifts = max(1.0, floor(((core.x * 2.0) / 2.6)));
        float c_5 = ((((w_2.x / core.x) * 0.5) + 0.5) * lifts);
        float hole = max(((((abs((fract(c_5) - 0.5)) * core.x) * 2.0) / lifts) - 0.95), (abs((abs(w_2.y) - (core.y * 0.5))) - min(0.95, ((core.y * 0.5) - 0.3))));
        float solid = smoothstep(px_1, -(px_1), within);
        float _e555 = open;
        open = (_e555 * (1.0 - solid));
        o_3.base = mix(mix(clay, vec3(0.8, 0.7, 0.56), (solid * 0.5)), vec3(0.1, 0.08, 0.08), ((solid * smoothstep(px_1, -(px_1), hole)) * 0.85));
    } else {
        float rug_1 = (step(0.72, fract((_e219 * 7.0))) * step(1.7, min(hs_1.x, hs_1.y)));
        vec3 _e588 = boards;
        boards = mix(_e588, mix(vec3(0.6, 0.24, 0.17), vec3(0.24, 0.36, 0.42), step(0.5, k2_1)), ((0.7 * rug_1) * smoothstep(px_1, -(px_1), max((abs(q_2.x) - (hs_1.x * 0.6)), (abs(q_2.y) - (hs_1.y * 0.55))))));
    }
    vec3 _e621 = o_3.base;
    vec3 _e622 = boards;
    float _e629 = side;
    float _e631 = open;
    o_3.base = mix(_e621, mix(_e622, mix(clay, vec3(0.85, 0.74, 0.6), 0.5), _e629), _e631);
    vec3 _e635 = o_3.n;
    vec3 _e636 = n_3;
    float _e637 = side;
    float _e638 = open;
    o_3.n = mix(_e635, _e636, (_e637 * _e638));
    float _e642 = shade;
    float _e645 = side;
    float _e648 = open;
    o_3.sun = mix(1.0, mix((1.0 - _e642), 0.75, _e645), _e648);
    float _e652 = corner;
    float _e659 = side;
    float _e662 = open;
    o_3.ao = mix(1.0, mix(mix(0.6, 0.95, smoothstep(0.0, 1.2, _e652)), 0.8, _e659), _e662);
    float _e666 = open;
    float _e667 = lamp;
    float _e669 = corner;
    float _e677 = side;
    o_3.glow = ((_e666 * _e667) * mix((0.6 + (0.4 * smoothstep(0.0, 1.6, _e669))), 0.8, _e677));
    Roof _e681 = o_3;
    return _e681;
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5, _vs2fs_location6, _vs2fs_location8, _vs2fs_location7, _vs2fs_location9, _vs2fs_location10, _vs2fs_location11);
    vec3 n = vec3(0.0);
    vec3 base = vec3(0.0);
    bool local_13 = false;
    float gloss = 0.1;
    vec3 glow = vec3(0.0);
    float local_sun = 1.0;
    float local_ao = 1.0;
    bool local_14 = false;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    bool local_18 = false;
    bool local_19 = false;
    bool local_20 = false;
    bool local_21 = false;
    bool local_22 = false;
    bool local_23 = false;
    bool local_24 = false;
    bool local_25 = false;
    bool local_26 = false;
    bool local_27 = false;
    vec2 half_size = vec2(0.0);
    float sheen = 0.5;
    bool local_28 = false;
    vec3 glass = vec3(0.0);
    float dusk = 0.0;
    vec3 wall = vec3(0.0);
    bool local_29 = false;
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    vec2 p = vec2(0.0);
    float clear = 0.0;
    float sun = 1.0;
    bool local_34 = false;
    bool local_35 = false;
    bool local_36 = false;
    vec3 cc = vec3(0.0);
    bool local_37 = false;
    bool local_38 = false;
    float sh = 1.0;
    bool local_39 = false;
    vec3 c = vec3(0.0);
    bool local_40 = false;
    bool local_41 = false;
    n = normalize(i.normal);
    vec4 _e6 = _group_0_binding_0_fs.eye;
    vec3 v_13 = normalize((_e6.xyz - i.world));
    base = i.color.xyz;
    if ((i.cut.x > 0.999)) {
        local_13 = (i.cut.y < 0.02);
    } else {
        local_13 = false;
    }
    bool sliced = local_13;
    if (sliced) {
        n = vec3(0.0, 0.0, 1.0);
        base = mix((i.mark.xyz * i.mark.xyz), vec3(0.66, 0.52, 0.38), 0.62);
    }
    float baked = (sliced ? 1.0 : i.color.w);
    float night = _group_0_binding_0_fs.env.y;
    vec2 fw = fwidth(i.uv);
    vec4 _e70 = grain(((i.world.xy * 1.6) + vec2((i.world.z * 1.1), (i.world.z * 1.7))));
    vec4 _e73 = _group_0_binding_0_fs.sun_dir;
    vec3 l_2 = _e73.xyz;
    vec4 _e82 = fwidth(i.spot);
    vec4 bend = (DETAIL ? _e82 : vec4(0.0));
    bool bent = ((bend.z + bend.w) > (max(bend.x, bend.y) * 0.02));
    if (DETAIL) {
        local_14 = (i.kit.x > 0.0);
    } else {
        local_14 = false;
    }
    bool _e102 = local_14;
    if (_e102) {
        local_15 = !(sliced);
    } else {
        local_15 = false;
    }
    bool _e107 = local_15;
    if (_e107) {
        float _e111 = n.z;
        local_16 = (_e111 > 0.9);
    } else {
        local_16 = false;
    }
    bool _e115 = local_16;
    if (_e115) {
        if (!((i.kit.x > 0.6))) {
            if (!(bent)) {
                local_19 = (min(i.spot.z, i.spot.w) > 2.6);
            } else {
                local_19 = false;
            }
            bool _e136 = local_19;
            local_18 = _e136;
        } else {
            local_18 = true;
        }
        bool _e138 = local_18;
        local_17 = _e138;
    } else {
        local_17 = false;
    }
    bool _e140 = local_17;
    if (_e140) {
        float c_6 = i.kit.y;
        float s_3 = i.kit.z;
        float px_2 = max(max(bend.x, bend.y), 0.001);
        vec2 ext_2 = (bent ? vec2(400.0) : i.spot.zw);
        vec3 _e182 = base;
        Roof _e183 = roof(i.spot.xy, ext_2, px_2, vec3(((v_13.x * c_6) + (v_13.y * s_3)), ((v_13.y * c_6) - (v_13.x * s_3)), v_13.z), vec3(((l_2.x * c_6) + (l_2.y * s_3)), ((l_2.y * c_6) - (l_2.x * s_3)), l_2.z), i.seed, _e182, _e70);
        float _e185 = n.z;
        float top_1 = smoothstep(0.985, 0.999, _e185);
        vec3 _e189 = base;
        base = mix(mix(_e189, vec3(0.8, 0.7, 0.56), 0.3), _e183.base, top_1);
        vec3 _e198 = n;
        n = mix(_e198, vec3(((_e183.n.x * c_6) - (_e183.n.y * s_3)), ((_e183.n.x * s_3) + (_e183.n.y * c_6)), _e183.n.z), top_1);
        local_sun = mix(1.0, _e183.sun, top_1);
        local_ao = mix(1.0, _e183.ao, top_1);
        vec3 _e223 = glow;
        vec4 _e226 = _group_0_binding_0_fs.lamp_a;
        float _e235 = _group_0_binding_0_fs.lamp_b.w;
        glow = (_e223 + (((((_e226.xyz * _e183.glow) * top_1) * night) * _e235) * 0.8));
        float _e240 = gloss;
        gloss = (_e240 + (_e183.gloss * top_1));
    }
    if (DETAIL) {
        local_20 = sliced;
    } else {
        local_20 = false;
    }
    bool _e248 = local_20;
    if (_e248) {
        local_21 = (i.kit.w > 0.0);
    } else {
        local_21 = false;
    }
    bool _e256 = local_21;
    if (_e256) {
        local_22 = (i.plot.z > 0.5);
    } else {
        local_22 = false;
    }
    bool _e264 = local_22;
    if (_e264) {
        float c_7 = i.kit.y;
        float s_4 = i.kit.z;
        vec2 d_3 = (i.world.xy - i.plot.xy);
        float _e300 = _group_0_binding_0_fs.params.z;
        vec3 _e329 = base;
        Roof _e330 = rooms((vec2(((d_3.x * c_7) + (d_3.y * s_4)), ((d_3.y * c_7) - (d_3.x * s_4))) / vec2(i.kit.w)), (i.plot.zw / vec2(i.kit.w)), (0.6 / (i.kit.w * _e300)), vec3(((v_13.x * c_7) + (v_13.y * s_4)), ((v_13.y * c_7) - (v_13.x * s_4)), v_13.z), vec3(((l_2.x * c_7) + (l_2.y * s_4)), ((l_2.y * c_7) - (l_2.x * s_4)), l_2.z), i.seed, _e329);
        base = _e330.base;
        local_sun = _e330.sun;
        local_ao = _e330.ao;
        n = vec3(((_e330.n.x * c_7) - (_e330.n.y * s_4)), ((_e330.n.x * s_4) + (_e330.n.y * c_7)), _e330.n.z);
        vec3 _e351 = glow;
        vec4 _e354 = _group_0_binding_0_fs.lamp_a;
        vec4 _e358 = _group_0_binding_0_fs.lamp_b;
        float _e380 = _group_0_binding_0_fs.lamp_b.w;
        glow = (_e351 + (((((mix(_e354.xyz, _e358.xyz, 0.6) * ((_e330.base * 0.6) + vec3(dot(_e330.base, vec3(0.2, 0.3, 0.1))))) * _e330.glow) * night) * _e380) * 0.8));
    }
    if ((i.material >= 1u)) {
        local_23 = (i.material <= 4u);
    } else {
        local_23 = false;
    }
    bool _e394 = local_23;
    if (_e394) {
        local_24 = !(sliced);
    } else {
        local_24 = false;
    }
    bool _e399 = local_24;
    if (_e399) {
        bool curtain = (i.material == 4u);
        float storeys = -(i.kit.x);
        vec2 cell_1 = floor(i.uv);
        vec2 q_3 = (fract(i.uv) - vec2(0.5, 0.48));
        if (DETAIL) {
            local_25 = (storeys > 3.5);
        } else {
            local_25 = false;
        }
        bool _e420 = local_25;
        if (_e420) {
            local_26 = (cell_1.y < 0.5);
        } else {
            local_26 = false;
        }
        bool _e427 = local_26;
        if (_e427) {
            local_27 = (i.material <= 2u);
        } else {
            local_27 = false;
        }
        bool street = local_27;
        half_size = (street ? vec2(0.37, 0.36) : vec2(0.27, 0.31));
        if (curtain) {
            half_size = vec2(0.44, 0.44);
        }
        float r_1 = (curtain ? 0.03 : 0.07);
        float px_3 = max(max(fw.x, fw.y), 0.0001);
        float sharp = (1.0 - smoothstep(0.35, 0.75, px_3));
        float _e464 = hash((cell_1 + vec2((i.seed * 3.1))));
        float h2_ = fract((_e464 * 91.7));
        float h3_ = fract((_e464 * 37.3));
        if (DETAIL) {
            local_28 = curtain;
        } else {
            local_28 = false;
        }
        bool _e477 = local_28;
        if (_e477) {
            vec3 _e479 = n;
            vec3 back = reflect(-(v_13), _e479);
            vec4 _e498 = textureLod(_group_1_binding_4_fs, vec2((((i.uv * vec2(0.021, 0.027)) + (back.xy * 0.22)) + vec2((i.seed * 0.37)))), 1.0);
            sheen = _e498.x;
        }
        if (curtain) {
            float up = clamp((i.uv.y / max(storeys, 6.0)), 0.0, 1.0);
            float _e524 = sheen;
            glass = mix(vec3(0.1, 0.22, 0.3), vec3(0.42, 0.62, 0.72), clamp((((up * 0.55) + ((_e464 - 0.5) * 0.28)) + (smoothstep(0.4, 0.66, _e524) * 0.55)), 0.0, 1.0));
            vec3 _e535 = glass;
            vec3 _e536 = base;
            glass = mix(_e535, _e536, 0.22);
        } else {
            float _e552 = sheen;
            glass = mix(vec3(0.06, 0.1, 0.14), vec3(0.24, 0.36, 0.44), clamp((((q_3.y * 0.9) + 0.35) + ((_e552 - 0.5) * 1.2)), 0.0, 1.0));
        }
        if (!(curtain)) {
            vec3 _e563 = glass;
            glass = mix(_e563, vec3(0.95, 0.6, 0.2), (step(0.88, _e464) * 0.65));
        }
        if ((night > 0.0)) {
            float _e580 = hash(vec2(i.seed, 4.7));
            float first = ((0.6 * _e580) + (0.15 * h2_));
            dusk = smoothstep(first, (first + 0.25), night);
        }
        float _e592 = _group_0_binding_0_fs.lamp_a.w;
        float _e600 = dusk;
        float lit = (step((1.0 - (_e592 * (curtain ? 0.71 : 1.0))), _e464) * _e600);
        float cover_1 = (curtain ? 0.7 : 0.3);
        vec4 _e607 = _group_0_binding_0_fs.lamp_a;
        vec4 _e611 = _group_0_binding_0_fs.lamp_b;
        vec3 lamp_1 = mix(_e607.xyz, _e611.xyz, fract((_e464 * 7.3)));
        vec3 shell = base;
        vec3 _e618 = glass;
        vec3 average = mix(shell, _e618, cover_1);
        if ((sharp > 0.0)) {
            wall = shell;
            float near_1 = (1.0 - smoothstep(0.02, 0.06, px_3));
            if (DETAIL) {
                local_29 = !(curtain);
            } else {
                local_29 = false;
            }
            bool _e633 = local_29;
            if (_e633) {
                if (street) {
                    vec3 _e634 = wall;
                    wall = mix(_e634, vec3(0.8, 0.7, 0.55), 0.32);
                }
                if ((storeys > 3.5)) {
                    local_30 = (cell_1.y < 1.5);
                } else {
                    local_30 = false;
                }
                bool _e657 = local_30;
                if (_e657) {
                    local_31 = (i.uv.y < 1.5);
                } else {
                    local_31 = false;
                }
                bool _e665 = local_31;
                if (_e665) {
                    local_32 = (i.uv.y > 0.5);
                } else {
                    local_32 = false;
                }
                bool _e673 = local_32;
                float ledge = (abs((fract((i.uv.y + 0.5)) - 0.5)) - (_e673 ? 0.05 : 0.022));
                vec3 _e678 = wall;
                wall = (_e678 * (1.0 + (smoothstep(px_3, -(px_3), ledge) * 0.1)));
                vec2 bpx = vec2((fw.x * 6.0), (fw.y * 9.0));
                float show = (near_1 * (1.0 - smoothstep(0.18, 0.45, max(bpx.x, bpx.y))));
                if ((show > 0.0)) {
                    vec2 brick = (i.uv * vec2(6.0, 9.0));
                    float course = floor(brick.y);
                    float shove = (brick.x + ((0.5 * fract((course * 0.5))) * 2.0));
                    vec2 bond = vec2(fract(shove), fract(brick.y));
                    float joint = max(smoothstep((0.03 + bpx.x), 0.03, min(bond.x, (1.0 - bond.x))), smoothstep((0.06 + bpx.y), 0.06, min(bond.y, (1.0 - bond.y))));
                    vec3 _e745 = wall;
                    float _e748 = hash(vec2(floor(shove), course));
                    wall = (_e745 * (1.0 + (show * ((0.1 * (_e748 - 0.5)) - (0.13 * joint)))));
                }
            }
            vec2 _e760 = half_size;
            float _e761 = pane(q_3, _e760, r_1);
            float inside_1 = smoothstep((px_3 * 0.6), (-(px_3) * 0.6), _e761);
            if (!(curtain)) {
                float trim = (smoothstep((px_3 * 0.6), (-(px_3) * 0.6), (_e761 - 0.07)) - inside_1);
                vec3 _e778 = wall;
                wall = mix(_e778, mix(shell, vec3(0.92, 0.86, 0.76), 0.6), (trim * 0.75));
                if (DETAIL) {
                    float _e793 = half_size.y;
                    local_33 = (q_3.y < (0.05 - _e793));
                } else {
                    local_33 = false;
                }
                bool _e798 = local_33;
                if (_e798) {
                    float _e800 = half_size.y;
                    float _e807 = half_size.x;
                    float _e813 = pane((q_3 + vec2(0.0, (_e800 + 0.055))), vec2((_e807 + 0.07), 0.035), 0.02);
                    vec3 _e814 = wall;
                    wall = mix(_e814, mix(shell, vec3(0.95, 0.88, 0.76), 0.7), smoothstep((px_3 * 0.6), (-(px_3) * 0.6), _e813));
                }
            } else {
                vec3 _e828 = base;
                wall = mix(_e828, vec3(0.86, 0.88, 0.86), 0.35);
            }
            if ((inside_1 > 0.0)) {
                vec3 side_4 = (vec3(-(i.normal.y), i.normal.x, 0.0) * inversesqrt(max(dot(i.normal.xy, i.normal.xy), 1e-6)));
                float sink = ((curtain ? 0.025 : 0.1) * (1.0 - smoothstep(0.1, 0.28, px_3)));
                p = q_3;
                clear = inside_1;
                if (DETAIL) {
                    local_34 = (sink > 0.0);
                } else {
                    local_34 = false;
                }
                bool _e872 = local_34;
                if (_e872) {
                    vec3 _e873 = n;
                    float ln = dot(l_2, _e873);
                    vec2 _e875 = p;
                    vec3 _e881 = n;
                    p = (_e875 - (clamp((vec2(dot(v_13, side_4), (v_13.z * 0.8)) / vec2(max(dot(v_13, _e881), 0.22))), vec2(-1.5), vec2(1.5)) * sink));
                    float _e894 = clear;
                    vec2 _e900 = p;
                    vec2 _e901 = half_size;
                    float _e902 = pane(_e900, _e901, r_1);
                    clear = (_e894 * smoothstep((px_3 * 0.6), (-(px_3) * 0.6), _e902));
                    vec2 _e914 = p;
                    vec2 _e926 = half_size;
                    float _e927 = pane((_e914 + ((vec2(dot(l_2, side_4), (l_2.z * 0.8)) / vec2(max(ln, 0.25))) * sink)), _e926, r_1);
                    sun = (smoothstep(((px_3 * 0.6) + 0.02), ((-(px_3) * 0.6) - 0.02), _e927) * step(0.0, ln));
                }
                if (curtain) {
                    vec3 _e932 = glass;
                    vec3 _e933 = base;
                    float _e938 = p.y;
                    glass = mix(_e932, (_e933 * 0.42), (smoothstep(px_3, -(px_3), (abs((_e938 + 0.36)) - 0.05)) * 0.5));
                    vec3 _e948 = glow;
                    float _e950 = clear;
                    float _e955 = _group_0_binding_0_fs.lamp_b.w;
                    glow = (_e948 + (((((lamp_1 * lit) * _e950) * _e955) * sharp) * (0.8 + (0.4 * h2_))));
                } else {
                    if (DETAIL) {
                        float _e969 = p.y;
                        float _e971 = half_size.y;
                        float _e977 = half_size.y;
                        float blind = ((step(0.42, h2_) * smoothstep(-(px_3), px_3, (_e969 - (_e971 - (((0.08 + (0.5 * h3_)) * _e977) * 2.0))))) * (street ? 0.0 : 1.0));
                        vec3 _e989 = glass;
                        glass = mix(_e989, mix(vec3(0.78, 0.7, 0.58), vec3(0.62, 0.5, 0.42), step(0.7, h3_)), (blind * 0.72));
                        float _e1005 = p.y;
                        float _e1010 = p.x;
                        if (!(street)) {
                            local_35 = (h3_ > 0.5);
                        } else {
                            local_35 = true;
                        }
                        bool _e1018 = local_35;
                        float bar = min(abs((_e1005 - 0.01)), (_e1018 ? abs(_e1010) : 10.0));
                        vec3 _e1022 = glass;
                        glass = mix(_e1022, vec3(0.7, 0.63, 0.53), ((smoothstep((px_3 * 0.6), (-(px_3) * 0.6), (bar - 0.014)) * 0.75) * (1.0 - smoothstep(0.05, 0.12, px_3))));
                        vec3 _e1044 = glow;
                        float _e1046 = clear;
                        float _e1051 = _group_0_binding_0_fs.lamp_b.w;
                        vec2 _e1059 = p;
                        glow = (_e1044 + ((((((lamp_1 * lit) * _e1046) * _e1051) * (1.0 - (0.35 * blind))) * sharp) * (0.85 + (0.7 * (0.5 - clamp((length((_e1059 - vec2(0.0, 0.12))) * 1.6), 0.0, 1.0))))));
                    } else {
                        vec3 _e1078 = glow;
                        float _e1080 = clear;
                        float _e1085 = _group_0_binding_0_fs.lamp_b.w;
                        glow = (_e1078 + ((((lamp_1 * lit) * _e1080) * _e1085) * sharp));
                    }
                }
                float _e1090 = p.y;
                float _e1097 = p.y;
                float _e1099 = half_size.y;
                vec3 reveal = (shell * mix(0.5, 1.0, (smoothstep(0.12, -0.12, (_e1090 - q_3.y)) * step(_e1097, (-(_e1099) + r_1)))));
                vec3 _e1108 = glass;
                float _e1109 = sun;
                glass = (_e1108 * mix(1.0, mix(0.55, 1.0, _e1109), (1.0 - night)));
                vec3 _e1118 = wall;
                vec3 _e1119 = glass;
                float _e1120 = clear;
                wall = mix(_e1118, mix(reveal, _e1119, _e1120), inside_1);
                float _e1123 = gloss;
                float _e1124 = clear;
                gloss = mix(_e1123, 0.6, (_e1124 * sharp));
                vec3 _e1128 = n;
                n = normalize((_e1128 + (((vec3(0.0, 0.0, 0.1) + ((side_4 * (h2_ - 0.5)) * (curtain ? 0.05 : 0.0))) * inside_1) * sharp)));
                vec3 _e1145 = n;
                float fr = pow((1.0 - max(dot(_e1145, v_13), 0.0)), 3.0);
                vec3 _e1153 = glow;
                vec4 _e1156 = _group_0_binding_0_fs.sky_color;
                float _e1158 = clear;
                glow = (_e1153 + (((((_e1156.xyz * _e1158) * sharp) * (1.0 - night)) * fr) * (curtain ? 0.28 : 0.12)));
            }
            vec3 _e1170 = wall;
            base = mix(average, _e1170, sharp);
        } else {
            base = average;
        }
        vec3 _e1172 = glow;
        float _e1173 = dusk;
        float _e1181 = _group_0_binding_0_fs.lamp_b.w;
        glow = (_e1172 + (((((lamp_1 * _e1173) * cover_1) * 0.29) * _e1181) * (1.0 - sharp)));
        if (DETAIL) {
            local_36 = (storeys > 0.0);
        } else {
            local_36 = false;
        }
        bool _e1193 = local_36;
        if (_e1193) {
            vec3 _e1194 = base;
            base = (_e1194 * mix(0.8, 1.0, smoothstep(0.0, (3.2 * i.kit.w), i.world.z)));
        }
    }
    if ((i.material == 8u)) {
        vec3 _e1210 = n;
        vec4 _e1213 = _group_0_binding_0_fs.sun_dir;
        float soft = (0.5 + (0.5 * dot(_e1210, normalize((_e1213.xyz + vec3(0.0, 0.0, 0.25))))));
        vec3 _e1226 = n;
        float rim_1 = pow((1.0 - max(dot(_e1226, v_13), 0.0)), 2.5);
        vec3 lo = mix(vec3(0.7, 0.74, 0.86), vec3(0.16, 0.19, 0.32), night);
        vec3 hi = mix(vec3(1.0, 0.99, 0.965), vec3(0.42, 0.46, 0.62), night);
        vec4 _e1269 = _group_0_binding_0_fs.sun_color;
        cc = (mix(lo, hi, ((smoothstep(0.05, 0.95, soft) * mix(0.62, 1.0, i.color.w)) + (rim_1 * 0.22))) * mix(vec3(1.0), (normalize((_e1269.xyz + vec3(0.6))) * 1.73), 0.3));
        vec3 _e1281 = cc;
        float _e1285 = _group_0_binding_0_fs.fall.x;
        cc = (_e1281 * (1.0 - (_e1285 * 0.18)));
        vec3 _e1291 = cc;
        _fs2p_location0 = (vec4(_e1291, 1.0) * i.opacity);
        return;
    }
    if ((i.cut.x > 0.0)) {
        local_37 = !(sliced);
    } else {
        local_37 = false;
    }
    bool _e1304 = local_37;
    if (_e1304) {
        float _e1310 = _group_0_binding_0_fs.viewport.z;
        float fade_1 = (i.cut.x * smoothstep((_e1310 * 0.45), 0.0, i.cut.y));
        vec3 _e1318 = base;
        base = mix(_e1318, vec3(0.74, 0.6, 0.45), (fade_1 * 0.65));
        vec3 _e1326 = glow;
        glow = (_e1326 * (1.0 - fade_1));
        float _e1330 = gloss;
        gloss = (_e1330 * (1.0 - fade_1));
    }
    vec3 _e1334 = n;
    n = normalize((_e1334 + (vec3((_e70.zw - vec2(0.5)), ((_e70.x - 0.5) * 0.5)) * 0.2)));
    vec3 _e1349 = base;
    base = (_e1349 * (0.95 + (_e70.y * 0.1)));
    if ((i.material == 7u)) {
        vec3 _e1359 = glow;
        vec3 _e1360 = base;
        glow = (_e1359 + (_e1360 * ((night * 1.5) + 0.12)));
    }
    float _e1370 = _group_0_binding_0_fs.env.w;
    float _e1372 = n.z;
    float snow = ((_e1370 * smoothstep(0.35, 0.75, (_e1372 + ((_e70.x - 0.5) * 0.5)))) * step(0.0, i.seed));
    vec3 _e1387 = base;
    base = mix(_e1387, vec3(0.9, 0.93, 0.97), snow);
    vec3 _e1393 = base;
    float _e1397 = _group_0_binding_0_fs.env.z;
    base = (_e1393 * (1.0 - (_e1397 * 0.22)));
    float _e1403 = gloss;
    float _e1407 = _group_0_binding_0_fs.env.z;
    gloss = (_e1403 + (_e1407 * 0.35));
    vec3 _e1411 = base;
    base = mix(_e1411, (i.mark.xyz * i.mark.xyz), (i.mark.w * 0.62));
    vec3 _e1422 = glow;
    glow = (_e1422 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16));
    vec3 _e1434 = n;
    float nl = dot(_e1434, l_2);
    if (!((i.seed < 0.0))) {
        local_38 = (i.seed >= 1000.0);
    } else {
        local_38 = true;
    }
    bool pinned = local_38;
    if (!(pinned)) {
        local_39 = (nl > -0.45);
    } else {
        local_39 = false;
    }
    bool _e1455 = local_39;
    if (_e1455) {
        vec3 _e1457 = n;
        float _e1461 = shadow_narrow((i.world + (_e1457 * 2.4)));
        float _e1465 = _group_0_binding_0_fs.signs.w;
        sh = mix(_e1461, 0.6, _e1465);
    }
    float _e1468 = sh;
    float _e1471 = cloud_shade(i.world.xy);
    float _e1472 = local_sun;
    sh = (_e1468 * (_e1471 * _e1472));
    float wrap = clamp(((nl + 0.3) / 1.3), 0.0, 1.0);
    float _e1483 = sh;
    float key = ((wrap * wrap) * mix(0.3, 1.0, _e1483));
    float _e1493 = sh;
    float term = ((exp(((-(nl) * nl) * 14.0)) * _e1493) * 0.22);
    vec3 _e1499 = n;
    vec4 _e1504 = occlusion((i.world.xy + (_e1499.xy * 7.0)));
    float crowd = (1.0 - ((pinned ? 0.15 : 0.62) * smoothstep(-4.0, 34.0, (_e1504.w - i.world.z))));
    float _e1519 = local_ao;
    float ao = ((baked * crowd) * _e1519);
    vec4 _e1523 = _group_0_binding_0_fs.bounce_color;
    vec4 _e1527 = _group_0_binding_0_fs.sky_color;
    float _e1530 = n.z;
    vec3 sky = mix(_e1523.xyz, _e1527.xyz, ((_e1530 * 0.5) + 0.5));
    vec3 bounce = (((_e1504.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0));
    vec3 _e1552 = base;
    vec4 _e1555 = _group_0_binding_0_fs.sun_color;
    c = (_e1552 * ((_e1555.xyz * (vec3(key) + (term * vec3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao)));
    vec3 hv = normalize((l_2 + v_13));
    vec3 _e1573 = c;
    vec4 _e1576 = _group_0_binding_0_fs.sun_color;
    vec3 _e1578 = n;
    float _e1585 = gloss;
    float _e1587 = sh;
    c = (_e1573 + (((_e1576.xyz * pow(max(dot(_e1578, hv), 0.0), 22.0)) * _e1585) * _e1587));
    vec3 _e1590 = n;
    float fres = pow((1.0 - max(dot(_e1590, v_13), 0.0)), 3.5);
    vec3 _e1598 = c;
    vec4 _e1601 = _group_0_binding_0_fs.sky_color;
    c = (_e1598 + (((_e1601.xyz * fres) * 0.16) * ao));
    bool leafy = (i.material == 9u);
    if ((night > 0.0)) {
        local_40 = !(pinned);
    } else {
        local_40 = false;
    }
    bool _e1617 = local_40;
    if (_e1617) {
        local_41 = !(leafy);
    } else {
        local_41 = false;
    }
    bool _e1622 = local_41;
    if (_e1622) {
        vec3 _e1623 = c;
        vec3 _e1624 = base;
        vec4 _e1627 = _group_0_binding_0_fs.street;
        float _e1639 = _group_0_binding_0_fs.params.w;
        float _e1647 = n.z;
        c = (_e1623 + ((((_e1624 * _e1627.xyz) * night) * exp((-(max(i.world.z, 0.0)) / mix(24.0, 46.0, _e1639)))) * (1.0 - (0.7 * abs(_e1647)))));
    }
    vec3 _e1655 = c;
    vec4 _e1658 = _group_0_binding_0_fs.sun_color;
    float _e1664 = _group_0_binding_0_fs.far.w;
    c = (_e1655 + (((((_e1658.xyz * fres) * _e1664) * night) * baked) * (leafy ? 0.25 : 1.0)));
    if (pinned) {
        vec3 _e1673 = c;
        vec3 _e1674 = base;
        float _e1678 = _group_0_binding_0_fs.signs.x;
        c = (_e1673 + ((_e1674 * _e1678) * night));
    }
    vec3 _e1682 = c;
    vec3 _e1683 = glow;
    c = (_e1682 + _e1683);
    vec3 _e1685 = c;
    vec3 _e1686 = c;
    vec3 _e1693 = c;
    c = ((_e1685 * (vec3(1.0) + (_e1686 * 0.1))) / (vec3(1.0) + (_e1693 * 0.42)));
    vec3 _e1700 = c;
    c = (pow(max(_e1700, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e1709 = c;
    vec3 _e1716 = c;
    float _e1720 = _group_0_binding_0_fs.near.w;
    c = max(mix(vec3(dot(_e1709, vec3(0.3, 0.59, 0.11))), _e1716, _e1720), vec3(0.0));
    vec3 _e1725 = c;
    float grey = dot(_e1725, vec3(0.3, 0.59, 0.11));
    vec3 _e1731 = c;
    float _e1746 = _group_0_binding_0_fs.sky.w;
    c = mix(_e1731, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), ((_e1746 * 0.55) * (1.0 - min(1.0, (i.mark.w * 4.0)))));
    vec3 _e1759 = c;
    _fs2p_location0 = (vec4(_e1759, 1.0) * i.opacity);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_6_vs`,slot:3},{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1},{name:`_group_1_binding_4_fs`,slot:2}]},model_shadow:{glsl:{vs:`#version 300 es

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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

vec2 standing(VIn v_1) {
    bool local_3 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_3 = (v_1.ipos.w <= 0.0);
    } else {
        local_3 = true;
    }
    bool _e15 = local_3;
    if (_e15) {
        return vec2(1.0);
    }
    float late = fract(((float(v_1.iparams.w) * 0.618034) + (v_1.ipos.z * 3.7)));
    vec2 _e31 = tile_to_world(v_1.ipos.xy);
    float _e32 = since_front(_e31);
    float _e36 = _group_0_binding_0_vs.tide.x;
    if ((_e36 == 1.0)) {
        float u_1 = clamp((((_e32 + 1.35) - (0.7 * late)) / 0.85), 0.0, 1.0);
        return vec2((1.0 - (u_1 * u_1)), (1.0 - (0.1 * sin((u_1 * 3.14159)))));
    }
    float u_2 = clamp((((_e32 + 0.3) - (0.75 * late)) / 1.25), 0.0, 1.0);
    float w_1 = (1.0 - u_2);
    return vec2((1.0 - ((w_1 * w_1) * w_1)), (1.0 + ((0.26 * sin((u_2 * 9.42478))) * w_1)));
}

float snug_fit(VIn v_2) {
    bool local_4 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_4 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_4 = true;
    }
    bool _e31 = local_4;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late_1 ? 17.0 : 14.0), (late_1 ? 18.0 : 15.6), _e18)) : 1.0);
}

vec3 model_dims(VIn v_3) {
    vec3 safe = max(v_3.idims.xyz, vec3(0.001));
    float _e6 = snug_fit(v_3);
    float _e15 = _group_0_binding_1_vs.size.z;
    float _e22 = _group_0_binding_1_vs.size.y;
    float _e27 = _group_0_binding_1_vs.size.w;
    return (((((_e6 * BUILDING_BASE) * pow((safe / vec3(10.0)), vec3(_e15))) * _e22) * vec3(0.5, 0.5, _e27)) * step(vec3(0.002), v_3.idims.xyz));
}

vec3 model_whole(VIn v_4) {
    bool local_5 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    bool _e4 = in_part(v_4.ipos.xy);
    if (!(!(_e4))) {
        local_5 = (_e1.x <= 0.0);
    } else {
        local_5 = true;
    }
    bool _e13 = local_5;
    if (_e13) {
        return vec3(0.0);
    }
    vec3 _e16 = model_dims(v_4);
    float _e26 = _group_0_binding_1_vs.size.x;
    float _e31 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e26) * v_4.idims.w) * _e31);
    float _e35 = grow_factor(v_4.ipos.w);
    float _e52 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e16) + detail) + vec3(0.0, _e16.y, 0.0)) * vec3(vec2(mix(_e35, (0.76 + (0.24 * _e35)), _e52)), _e35));
    vec3 _e58 = p_4;
    p_4 = (_e58 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e104 = p_4.x;
        float _e106 = p_4.y;
        float _e108 = p_4.z;
        float _e112 = p_4.z;
        float _e114 = p_4.y;
        float _e118 = p_4.x;
        p_4 = vec3(_e104, (_e106 - (_e108 * r)), (((_e112 + (_e114 * r)) + (_e118 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e135 = p_4.z;
            float _e137 = p_4.y;
            p_4.z = (_e135 + (abs(_e137) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e158 = p_4;
                float _e162 = p_4.z;
                p_4 = vec3((_e158.xy * k), _e162);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e175 = p_4;
                    float _e184 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e175 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e184) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e195 = p_4.z;
    p_4.z = (_e195 + v_4.iextra.x);
    float c = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e207 = tile_to_world(v_4.ipos.xy);
    float _e209 = p_4.x;
    float _e212 = p_4.y;
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    xy = (_e207 + vec2(((_e209 * c) - (_e212 * s_1)), ((_e216 * s_1) + (_e219 * c))));
    if ((kind == 1.0)) {
        vec2 _e227 = xy;
        float _e240 = p_4.z;
        float _e247 = _group_0_binding_0_vs.sky.z;
        xy = (_e227 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e240) * 0.035) * _e247));
    }
    vec2 _e250 = xy;
    float _e252 = p_4.z;
    return vec3(_e250, _e252);
}

float cut_height(VIn v_5) {
    bool local_6 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_6 = (v_5.idims.z <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e15 = local_6;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_7 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_7 = (v_6.idims.z <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
    if (_e15) {
        return 0.0;
    }
    float _e17 = snug_fit(v_6);
    float _e27 = _group_0_binding_1_vs.size.z;
    float _e33 = _group_0_binding_1_vs.size.y;
    float _e38 = _group_0_binding_1_vs.size.w;
    float _e43 = _group_0_binding_1_vs.size.x;
    float _e49 = snug_fit(v_6);
    float tall = (((((_e17 * BUILDING_BASE) * pow((v_6.idims.z / BUILDING_BASE), _e27)) * _e33) * _e38) + (((4.0 * _e43) * v_6.idims.w) * _e49));
    vec2 _e52 = standing(v_6);
    float _e56 = cut_height(v_6);
    return ((1.0 - _e52.x) * min(tall, _e56));
}

vec3 model_world(VIn v_7) {
    vec3 _e1 = model_whole(v_7);
    float _e4 = cut_height(v_7);
    float _e6 = sunk(v_7);
    return vec3(_e1.xy, (min(_e1.z, _e4) - _e6));
}

vec3 model_normal(VIn v_8) {
    float c_1 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_1) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_1)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    vec3 c_2 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_9 = (v_9.anchor.w < 0.004);
        } else {
            local_9 = false;
        }
        bool _e22 = local_9;
        if (_e22) {
            local_10 = (v_9.color.w < 0.5);
        } else {
            local_10 = false;
        }
        bool _e30 = local_10;
        if (_e30) {
            local_11 = (c_2.y > (c_2.x * 1.12));
        } else {
            local_11 = false;
        }
        bool _e39 = local_11;
        if (_e39) {
            local_12 = (c_2.y > (c_2.z * 1.35));
        } else {
            local_12 = false;
        }
        bool _e48 = local_12;
        local_8 = _e48;
    } else {
        local_8 = true;
    }
    bool _e50 = local_8;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_3 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_3 * c_3) * ((c_3 * 0.305306) + vec3(0.682171))) + (c_3 * 0.012523));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

vec3 model_normal(VIn v_8) {
    float c = cos(v_8.ipos.z);
    float s = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c) - (v_8.normal.y * s)), ((v_8.normal.x * s) + (v_8.normal.y * c)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_8 = false;
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    vec3 c_1 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_9 = (v_9.anchor.w < 0.004);
        } else {
            local_9 = false;
        }
        bool _e22 = local_9;
        if (_e22) {
            local_10 = (v_9.color.w < 0.5);
        } else {
            local_10 = false;
        }
        bool _e30 = local_10;
        if (_e30) {
            local_11 = (c_1.y > (c_1.x * 1.12));
        } else {
            local_11 = false;
        }
        bool _e39 = local_11;
        if (_e39) {
            local_12 = (c_1.y > (c_1.z * 1.35));
        } else {
            local_12 = false;
        }
        bool _e48 = local_12;
        local_8 = _e48;
    } else {
        local_8 = true;
    }
    bool _e50 = local_8;
    return _e50;
}

vec3 model_color(VIn v_10) {
    vec3 c_2 = (v_10.color.xyz * mix(vec3(1.0), v_10.itint.xyz, v_10.color.w));
    return (((c_2 * c_2) * ((c_2 * 0.305306) + vec3(0.682171))) + (c_2 * 0.012523));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_fs.origin.x;
    float _e9 = _group_0_binding_1_fs.origin.z;
    float _e15 = _group_0_binding_1_fs.origin.y;
    float _e20 = _group_0_binding_1_fs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_fs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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
    float _e4 = _group_0_binding_0_fs.tide.y;
    float share = (1.0 - _e4);
    float d_1 = abs(i.cross_);
    float _e12 = _group_0_binding_1_fs.misc.z;
    if ((_e12 > 0.5)) {
        float a = ((((1.0 - d_1) * (1.0 - d_1)) * i.strength) * 0.55);
        _fs2p_location0 = ((vec4((i.color * a), (a * 0.75)) * smoothstep(0.3, 0.6, i.strength)) * share);
        return;
    }
    float aa = fwidth(d_1);
    float alpha = ((1.0 - smoothstep((1.0 - aa), 1.0, d_1)) * mix(0.34, 1.0, i.strength));
    float nz = sqrt(max(0.0, (1.0 - (d_1 * d_1))));
    c = (mix(((i.color * 0.7) + vec3(0.16)), ((i.color * 1.12) + vec3(0.06)), i.strength) * (0.75 + (0.3 * nz)));
    float _e77 = _group_0_binding_0_fs.env.x;
    float wave = fract(((i.along - (_e77 * 46.0)) / 92.0));
    vec3 _e84 = c;
    c = (_e84 + ((((vec3(0.55) * smoothstep(0.8, 0.97, wave)) * smoothstep(1.0, 0.985, wave)) * smoothstep(0.75, 0.3, d_1)) * i.strength));
    vec3 _e102 = c;
    _fs2p_location0 = (vec4((_e102 * alpha), alpha) * share);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

vec2 tile_to_world(vec2 p_2) {
    float _e4 = _group_0_binding_1_vs.origin.x;
    float _e9 = _group_0_binding_1_vs.origin.z;
    float _e15 = _group_0_binding_1_vs.origin.y;
    float _e20 = _group_0_binding_1_vs.origin.z;
    return vec2((_e4 + (p_2.x * _e9)), (_e15 - (p_2.y * _e20)));
}

bool in_part(vec2 p_3) {
    bool local = false;
    bool local_1 = false;
    bool local_2 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q = ((p_3 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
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

float height_at(vec2 p_4) {
    float _e4 = _group_0_binding_0_vs.grain_b.w;
    if ((_e4 == 0.0)) {
        return 0.0;
    }
    float _e11 = _group_0_binding_0_vs.eye.w;
    float _e15 = _group_0_binding_0_vs.sun_color.w;
    float _e20 = _group_0_binding_0_vs.sky_color.w;
    vec2 uv = (vec2(_e11, _e15) + ((p_4 * _e20) * vec2(1.0, -1.3333334)));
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
    vec2 p_5 = (_e37.xy + (ray.xy * w_1));
    mat4x4 _e46 = _group_0_binding_0_vs.view_proj;
    float _e47 = height_at(p_5);
    o.pos = (_e46 * vec4(p_5, _e47, 1.0));
    float _e56 = height_at((p_5 + vec2(6.0, 0.0)));
    float _e60 = height_at((p_5 - vec2(6.0, 0.0)));
    float _e65 = height_at((p_5 + vec2(0.0, 6.0)));
    float _e69 = height_at((p_5 - vec2(0.0, 6.0)));
    o.slope = (vec2((_e56 - _e60), (_e65 - _e69)) / vec2((2.0 * 6.0)));
    vec3 on = vec3(p_5, 1.0);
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_vs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_vs.wave.z;
    float _e40 = _group_0_binding_0_vs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_vs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_vs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

float rnd(vec2 p_4) {
    return fract((sin(dot(p_4, vec2(127.1, 311.7))) * 43758.547));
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
    vec4 lamp_a;
    vec4 lamp_b;
    vec4 street;
    vec4 near;
    vec4 far;
    vec4 signs;
    vec4 wave;
    vec4 tide;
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

float since_front(vec2 p) {
    vec4 _e3 = _group_0_binding_0_fs.wave;
    vec2 d = (p - _e3.xy);
    float wander = ((13.0 * sin(((d.x * 0.021) + (1.3 * sin((d.y * 0.013)))))) + (11.0 * sin(((d.y * 0.027) - (d.x * 0.011)))));
    float _e33 = _group_0_binding_0_fs.wave.z;
    float _e40 = _group_0_binding_0_fs.wave.w;
    return (((_e33 - length(d)) - wander) * _e40);
}

float ground_share(vec2 p_1) {
    float _e4 = _group_0_binding_0_fs.tide.x;
    if ((_e4 == 0.0)) {
        return 1.0;
    }
    float _e8 = since_front(p_1);
    float _e12 = _group_0_binding_0_fs.tide.x;
    if ((_e12 == 1.0)) {
        return ((_e8 > 0.35) ? 0.0 : 1.0);
    }
    return smoothstep(-0.35, 0.35, _e8);
}

float rnd(vec2 p_4) {
    return fract((sin(dot(p_4, vec2(127.1, 311.7))) * 43758.547));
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

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_4_fs`,slot:2}]}},tr={float32:{size:1,type:5126,norm:!1,int:!1},float32x2:{size:2,type:5126,norm:!1,int:!1},float32x3:{size:3,type:5126,norm:!1,int:!1},float32x4:{size:4,type:5126,norm:!1,int:!1},sint16x2:{size:2,type:5122,norm:!1,int:!0},sint16x4:{size:4,type:5122,norm:!1,int:!0},uint16x2:{size:2,type:5123,norm:!1,int:!0},snorm8x4:{size:4,type:5120,norm:!0,int:!1},unorm8x4:{size:4,type:5121,norm:!0,int:!1},uint8x4:{size:4,type:5121,norm:!1,int:!0}},nr=1,rr=class{gl;target;size;dynamic;onDestroy;id=nr++;handle;constructor(e,t,n,r,i){this.gl=e,this.target=t,this.size=n,this.dynamic=r,this.onDestroy=i,this.handle=e.createBuffer()}destroy(){this.onDestroy(this),this.gl.deleteBuffer(this.handle)}},ir=class{gl;width;height;format;release;id=nr++;handle;constructor(e,t,n,r,i){this.gl=e,this.width=t,this.height=n,this.format=r,this.release=i,this.handle=e.createTexture()}destroy(){this.release(this.id),this.gl.deleteTexture(this.handle)}},ar=class{desc;program;label;constructor(e,t){this.desc=e,this.program=t,this.label=e.label}},or=class{canvas;backend=`webgl2`;clipZ=`neg-one-to-one`;uniformAlignment;flatFirst;stats={draws:0,triangles:0};gl;fbos=new Map;vaos=new Map;vaosByBuffer=new Map;onLost=()=>{};timing=!1;gpuMs=null;timer;queries=[];measuring=!1;constructor(e,t=!0){this.canvas=e;let n=e.getContext(`webgl2`,{antialias:t,alpha:!1,depth:!0,powerPreference:`high-performance`,desynchronized:!1});if(!n)throw Error(`WebGL2 is not available`);this.gl=n,e.addEventListener(`webglcontextlost`,()=>this.onLost());let r=n.getExtension(`WEBGL_provoking_vertex`);r?.provokingVertexWEBGL(r.FIRST_VERTEX_CONVENTION_WEBGL),this.flatFirst=!!r,this.timer=n.getExtension(`EXT_disjoint_timer_query_webgl2`),this.uniformAlignment=Math.max(256,n.getParameter(n.UNIFORM_BUFFER_OFFSET_ALIGNMENT))}createBuffer(e,t){let n=this.gl,r=e===`vertex`?n.ARRAY_BUFFER:e===`index`?n.ELEMENT_ARRAY_BUFFER:n.UNIFORM_BUFFER,i=new rr(n,r,typeof t==`number`?t:t.byteLength,typeof t==`number`,e=>this.dropVaos(e.id));return n.bindVertexArray(null),n.bindBuffer(r,i.handle),typeof t==`number`?n.bufferData(r,t,n.DYNAMIC_DRAW):n.bufferData(r,t,e===`uniform`?n.DYNAMIC_DRAW:n.STATIC_DRAW),i}lead(e){if(this.flatFirst)for(let t=0;t<e.length;t+=3){let n=e[t+2];e[t+2]=e[t+1],e[t+1]=e[t],e[t]=n}return e}writeBuffer(e,t,n){let r=e;this.gl.bindVertexArray(null),this.gl.bindBuffer(r.target,r.handle),this.gl.bufferSubData(r.target,t,n)}createTexture(e,t,n,r,i){let a=this.gl,o=new ir(a,e,t,n,e=>{for(let[t,n]of this.fbos)if(t.split(`/`).includes(String(e))){a.deleteFramebuffer(n),this.fbos.delete(t);for(let e of this.smooth.get(t)?.buffers??[])a.deleteRenderbuffer(e);this.smooth.has(t)&&a.deleteFramebuffer(this.smooth.get(t).fbo),this.smooth.delete(t)}});a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,o.handle);let s=n===`rgba8`?a.RGBA8:n===`depth24`?a.DEPTH_COMPONENT24:a.DEPTH_COMPONENT32F,c=i?.mipmaps?Math.floor(Math.log2(Math.max(e,t)))+1:1;a.texStorage2D(a.TEXTURE_2D,c,s,e,t);let l=r===`linear-repeat`?a.REPEAT:a.CLAMP_TO_EDGE,u=n===`rgba8`||r===`compare`;return a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,u?a.LINEAR:a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,c>1?a.LINEAR_MIPMAP_LINEAR:u?a.LINEAR:a.NEAREST),r===`compare`&&(a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_FUNC,a.LEQUAL)),o}writeTexture(e,t,n,r,i,a){let o=this.gl;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,e.handle),o.texSubImage2D(o.TEXTURE_2D,0,t,n,r,i,o.RGBA,o.UNSIGNED_BYTE,a)}generateMipmaps(e){this.gl.activeTexture(this.gl.TEXTURE0),this.gl.bindTexture(this.gl.TEXTURE_2D,e.handle),this.gl.generateMipmap(this.gl.TEXTURE_2D)}programs=new Map;createPipeline(e){let t=this.gl,n=this.programs.get(e.shader);if(n)return new ar(e,n);let r=er[e.shader];if(!r)throw Error(`Unknown shader ${e.shader}`);let i=t.createProgram(),a=(e,n)=>{let r=t.createShader(e);return t.shaderSource(r,n),t.compileShader(r),t.attachShader(i,r),r},o=a(t.VERTEX_SHADER,r.glsl.vs),s=a(t.FRAGMENT_SHADER,r.glsl.fs);if(t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(`${e.label}: ${t.getProgramInfoLog(i)}\n${t.getShaderInfoLog(o)}\n${t.getShaderInfoLog(s)}`);t.useProgram(i);for(let e of r.uniforms){let n=t.getUniformBlockIndex(i,e.name);n!==t.INVALID_INDEX&&t.uniformBlockBinding(i,n,e.slot)}for(let e of r.textures){let n=t.getUniformLocation(i,e.name);n&&t.uniform1i(n,e.slot)}return this.programs.set(e.shader,i),new ar(e,i)}resize(e,t){(this.canvas.width!==e||this.canvas.height!==t)&&(this.canvas.width=e,this.canvas.height=t)}beginFrame(){let e=this.gl;if(this.stats={draws:0,triangles:0},!this.timer)return;for(;this.queries.length&&e.getQueryParameter(this.queries[0],e.QUERY_RESULT_AVAILABLE);){let t=this.queries.shift(),n=e.getQueryParameter(t,e.QUERY_RESULT);e.getParameter(this.timer.GPU_DISJOINT_EXT)||(this.gpuMs=this.gpuMs===null?n/1e6:this.gpuMs*.8+n/1e6*.2),e.deleteQuery(t)}if(!this.timing){this.gpuMs=null;return}if(this.queries.length>4)return;let t=e.createQuery();e.beginQuery(this.timer.TIME_ELAPSED_EXT,t),this.queries.push(t),this.measuring=!0}endFrame(){this.gl.bindVertexArray(null),this.measuring&&=(this.gl.endQuery(this.timer.TIME_ELAPSED_EXT),!1)}pass(e,t){let n=this.gl,r=e.target?.color,i=e.target?.depth,a=r&&i&&e.target.samples>1,o=this.canvas.width,s=this.canvas.height;if(e.target){let t=r??i;o=t.width,s=t.height,n.bindFramebuffer(n.FRAMEBUFFER,a?this.smoothed(r,i,e.target.samples):this.framebuffer(r,i))}else n.bindFramebuffer(n.FRAMEBUFFER,null);n.viewport(0,0,o,s);let c=0;e.clearColor&&(n.clearColor(...e.clearColor),c|=n.COLOR_BUFFER_BIT),e.clearDepth&&(n.depthMask(!0),n.clearDepth(1),c|=n.DEPTH_BUFFER_BIT),c&&n.clear(c),t(new sr(this)),a?(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,this.framebuffer(r,i)),n.blitFramebuffer(0,0,o,s,0,0,o,s,n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT,n.NEAREST),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[n.COLOR_ATTACHMENT0,n.DEPTH_ATTACHMENT])):(!e.target||e.target.color)&&e.target?.depth&&e.target.color&&n.invalidateFramebuffer(n.FRAMEBUFFER,[n.DEPTH_ATTACHMENT])}framebuffer(e,t){let n=this.gl,r=`${e?.id??0}/${t?.id??0}`,i=this.fbos.get(r);return i||(i=n.createFramebuffer(),n.bindFramebuffer(n.FRAMEBUFFER,i),e?n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,e.handle,0):(n.drawBuffers([n.NONE]),n.readBuffer(n.NONE)),t&&n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,t.handle,0),this.fbos.set(r,i),i)}smooth=new Map;smoothed(e,t,n){let r=this.gl,i=`${e.id}/${t.id}`,a=this.smooth.get(i);if(a)return a.fbo;this.framebuffer(e,t);let o=r.createFramebuffer(),s=r.getParameter(r.MAX_SAMPLES);r.bindFramebuffer(r.FRAMEBUFFER,o);let c=[[r.RGBA8,r.COLOR_ATTACHMENT0],[r.DEPTH_COMPONENT24,r.DEPTH_ATTACHMENT]].map(([t,i])=>{let a=r.createRenderbuffer();return r.bindRenderbuffer(r.RENDERBUFFER,a),r.renderbufferStorageMultisample(r.RENDERBUFFER,Math.min(n,s),t,e.width,e.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,i,r.RENDERBUFFER,a),a});return this.smooth.set(i,{fbo:o,buffers:c}),o}bindVao(e,t,n,r){let i=this.gl,a=`${r?.id??0}`;for(let r=0;r<e.length;r++)a+=`|${t[r].id}@${t[r].dynamic?``:n[r]}:${e[r].stride}:${e[r].attributes.length}`;let o=r=>{let a=e[r];i.bindBuffer(i.ARRAY_BUFFER,t[r].handle);for(let e of a.attributes){let t=tr[e.format];t.int?i.vertexAttribIPointer(e.location,t.size,t.type,a.stride,n[r]+e.offset):i.vertexAttribPointer(e.location,t.size,t.type,t.norm,a.stride,n[r]+e.offset)}},s=this.vaos.get(a);if(s){i.bindVertexArray(s.vao);for(let t=0;t<e.length;t++)s.at[t]!==n[t]&&(o(t),s.at[t]=n[t]);return}let c=i.createVertexArray();i.bindVertexArray(c),e.forEach((e,t)=>{o(t);for(let t of e.attributes)i.enableVertexAttribArray(t.location),i.vertexAttribDivisor(t.location,+(e.step===`instance`))}),r&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,r.handle),this.vaos.set(a,{vao:c,at:n.slice(0,e.length)});for(let e of[...t,r])if(e){let t=this.vaosByBuffer.get(e.id);t||this.vaosByBuffer.set(e.id,t=new Set),t.add(a)}}dropVaos(e){for(let t of this.vaosByBuffer.get(e)??[]){let e=this.vaos.get(t);e&&(this.gl.deleteVertexArray(e.vao),this.vaos.delete(t))}this.vaosByBuffer.delete(e)}},sr=class{dev;pipeline=null;buffers=[];offsets=[];index;indexType=0;indexSize=2;dirty=!0;constructor(e){this.dev=e}setPipeline(e){if(e===this.pipeline)return;let t=this.dev.gl,n=e.desc;this.pipeline=e,this.dirty=!0,t.useProgram(this.pipeline.program),n.blend===`none`?t.disable(t.BLEND):(t.enable(t.BLEND),n.blend===`alpha`?t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA):n.blend===`keep`?t.blendFunc(t.ZERO,t.ONE):t.blendFunc(t.ZERO,t.SRC_COLOR)),n.depth===`off`?t.disable(t.DEPTH_TEST):(t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL)),t.depthMask(n.depth===`test-write`),n.cull===`none`?t.disable(t.CULL_FACE):(t.enable(t.CULL_FACE),t.cullFace(n.cull===`back`?t.BACK:t.FRONT)),n.depthBias?(t.enable(t.POLYGON_OFFSET_FILL),t.polygonOffset(n.depthBias.slope,n.depthBias.constant)):t.disable(t.POLYGON_OFFSET_FILL)}uniforms=[];setUniforms(e,t,n,r){let i=this.uniforms[e];i&&i.buffer===t&&i.offset===n||(this.uniforms[e]={buffer:t,offset:n},this.dev.gl.bindBufferRange(this.dev.gl.UNIFORM_BUFFER,e,t.handle,n,r))}setTexture(e,t){let n=this.dev.gl;n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t.handle)}setVertexBuffer(e,t,n=0){(this.buffers[e]!==t||this.offsets[e]!==n)&&(this.buffers[e]=t,this.offsets[e]=n,this.dirty=!0)}setIndexBuffer(e,t){this.index!==e&&(this.dirty=!0),this.index=e,this.indexType=t===`uint16`?5123:5125,this.indexSize=t===`uint16`?2:4}bind(){this.dirty&&=(this.dev.bindVao(this.pipeline.desc.buffers,this.buffers,this.offsets,this.index),!1)}drawIndexed(e,t=0,n=1){e&&n&&(this.bind(),this.dev.gl.drawElementsInstanced(4,e,this.indexType,t*this.indexSize,n),this.dev.stats.draws++,this.dev.stats.triangles+=e/3*n)}draw(e){this.bind(),this.dev.gl.drawArrays(4,0,e),this.dev.stats.draws++,this.dev.stats.triangles+=e/3}},cr={nyc:{id:`nyc`,name:`New York`,path:``,listed:!0,center:{lon:-73.9795,lat:40.6695},opens:{lon:-73.9905,lat:40.7071,zoom:[13,13]},detail:{west:-74.265,south:40.49,east:-73.69,north:40.925},blurb:`New York as a little clay model, with its real trains, buses, ferries, planes and weather.`,timeZone:`America/New_York`,credits:[`MTA`,`NYC Ferry`,[`adsb.lol`,`https://www.adsb.lol`]],stations:{under:`Subway station`,elevated:`Elevated station`,cut:`Open-cut station`,ferry:`Ferry landing`},live:!0,hills:!1,rise:!0,runway:[[-74.18,40.6777],[-74.1665,40.705]],locality:(e,t,n)=>/jersey/i.test(e)||t<-74.03&&n>40.66?`NJ`:`${/manhattan/i.test(e)?`New York`:e}, NY`},sf:{id:`sf`,name:`San Francisco`,path:`sf`,listed:!1,center:{lon:-122.422,lat:37.776},opens:{lon:-122.422,lat:37.776,zoom:[12.7,13]},detail:{west:-122.525,south:37.702,east:-122.35,north:37.838},blurb:`San Francisco as a little clay model, with its real hills, Muni and BART lines, and weather.`,timeZone:`America/Los_Angeles`,credits:[`SFMTA`,`BART`,`AWS Terrain Tiles`],stations:{under:`Underground station`,elevated:`Elevated station`,cut:`Street stop`,ferry:`Ferry landing`},live:!1,hills:!0,rise:!0,runway:[[-122.39,37.613],[-122.355,37.628]],locality:()=>`San Francisco, CA`}},lr=e=>cr[/\/sf(\/|$)/.test(e)?`sf`:`nyc`],ur={road:`#e3c391`,casing:`#a67d4b`,paved:`#c29b69`,pavement:`#d3b27f`},dr=[{id:`1609`,year:1609,title:`Lenapehoking`,blurb:`Forest, salt marsh and Lenape villages, in the September Henry Hudson sailed in.`,opens:{lon:-73.9985,lat:40.7185,zoom:13.6},look:{key:[1,1.02,1],sky:[.96,1.04,1.02],bounce:[.86,1.05,.8],vivid:1.12,...ur,road:`#d9bd8c`,casing:`#8f7a4c`,fills:{water:`#4aa7ad`,land:`#c9cf8a`,grass:`#c3cf7c`,wood:`#6f9e52`,wetland:`#a9b873`,park:`#93b862`,sand:`#f0dca2`,farm:`#c9b765`,crop:`#b7bd62`,residential:`#cfc58a`}}},{id:`1660`,year:1660,title:`New Amsterdam`,blurb:`A Dutch trading town of some 1,500 people behind a wooden wall.`,opens:{lon:-74.0118,lat:40.7052,zoom:15.7},look:{key:[1.02,.99,.9],sky:[.98,1,.98],bounce:[1.05,.98,.85],vivid:1.02,...ur,fills:{water:`#4f9fa3`,land:`#d3ca8e`,grass:`#c2c97a`,wood:`#7a9f55`,wetland:`#aab475`,park:`#9cb765`,farm:`#d3b660`,crop:`#b9bb64`,residential:`#dcc796`,pier:`#b98f5c`}}},{id:`1776`,year:1776,title:`Revolution`,blurb:`July 1776: a British colonial port in open revolt, with a war fleet in the harbor.`,opens:{lon:-74.007,lat:40.709,zoom:14.7},look:{key:[1.03,1,.93],sky:[1,1,.98],bounce:[1.05,.98,.88],vivid:1,...ur,road:`#eed5a8`,casing:`#ab8555`,fills:{water:`#5aa3ad`,land:`#dcd39b`,grass:`#c9cf87`,wood:`#86a562`,wetland:`#afb880`,park:`#a4bc70`,farm:`#dcbd6b`,crop:`#bfc270`,residential:`#e6d2a6`,pier:`#bd9766`}}},{id:`1865`,year:1865,title:`Civil War city`,blurb:`Brownstone rows push north past 42nd Street; beyond them, farms and a half-planted Central Park.`,opens:{lon:-73.9925,lat:40.716,zoom:13.5},look:{key:[1.04,.98,.88],sky:[1.02,.98,.92],bounce:[1.05,.96,.86],vivid:.86,road:`#f3e3c4`,casing:`#b39068`,paved:`#a08d78`,pavement:`#cdb898`,fills:{water:`#6a9fa3`,land:`#ddd1a4`,grass:`#c6c78c`,wood:`#8ca068`,wetland:`#afb189`,park:`#a5b878`,farm:`#d7bd7c`,crop:`#bfbd7d`,residential:`#e8d6b2`,cemetery:`#a9b98a`,pier:`#b89a72`}}},{id:`1911`,year:1911,title:`Age of iron`,blurb:`Elevated trains, ocean liners, a new Penn Station, and Coney Island lit by a million bulbs.`,opens:{lon:-73.989,lat:40.742,zoom:13.9},look:{key:[1.04,.97,.86],sky:[1.02,.97,.9],bounce:[1.06,.95,.84],vivid:.78,road:`#f1e2c8`,casing:`#ab8a68`,paved:`#968a7e`,pavement:`#cbbba3`,fills:{water:`#7199a0`,land:`#e6d5b4`,residential:`#e7d3af`,industrial:`#d5c1ae`,commercial:`#e8cba6`,park:`#a5b57b`,grass:`#bcc58d`,wood:`#8a9f6b`,cemetery:`#a8b48c`,wetland:`#a6b392`,pier:`#b99f7c`}}},{id:`1955`,year:1955,title:`Subway Series`,blurb:`The Dodgers finally win, the Third Avenue El stops running, and the first Penn Station still stands.`,opens:{lon:-73.978,lat:40.748,zoom:13.6},look:{key:[1.06,.99,.9],sky:[.94,1.02,1.08],bounce:[1.08,.94,.86],vivid:1.2,road:`#fff3dc`,casing:`#c39a74`,paved:`#8b8785`,pavement:`#dcd0bd`,fills:{water:`#3fa9b5`,land:`#f0dcbc`,residential:`#f1d8b4`,industrial:`#dcc4b4`,commercial:`#f5cba6`,park:`#97c574`,grass:`#b2d183`,wood:`#7bad63`,pier:`#c9a57a`}}}],fr=e=>dr.find(t=>t.id===e)??null,pr=[0,15,15.3,15.7,16.1],mr=40,hr=60,gr=1.1,_r=class{device;set;nodes;v;i;at;data;out=[];draw=0;line=0;constructor(e,t,n,r){this.device=e,this.set=t,this.v=e.createBuffer(`vertex`,new Uint8Array(n,r,t.vertexBytes)),this.i=e.createBuffer(`index`,new Uint16Array(n,r+t.vertexBytes)),this.data=new ArrayBuffer(t.ghosts.length*48),this.at=e.createBuffer(`vertex`,this.data.byteLength),this.nodes=t.ghosts.map(e=>{let n=t.models[e.model],r=pr[e.rank],i=new Pt({id:e.id,kind:`ghost`,name:e.name,model:e.model,x:e.x,y:e.y,rot:e.rot,birth:r,rank:e.rank,height:n.height,radius:n.radius,scale:e.scale,unitMeters:e.unitMeters,span:e.span});return i.labels=[{text:`${e.name}\n${e.years}`,x:e.x,y:e.y,kind:`ghost`,min:r+.15,max:24,rank:mr+e.rank}],i})}of(e){return this.set.ghosts.find(t=>t.id===e)}before(e,t){let n=e.kind===`landmark`&&!e.span?e.radius*e.unitMeters:0;return this.nodes.flatMap(({data:r},i)=>{let a=(e.x-r.x)*t,o=(e.y-r.y)*t,s=Math.max(12,r.radius*r.unitMeters),c=Math.hypot(a,o),l=r.span?Math.abs(a*Math.cos(r.rot)-o*Math.sin(r.rot))<r.span/2&&Math.abs(a*Math.sin(r.rot)+o*Math.cos(r.rot))<15:c<Math.max(s,n)*.85;return l||e.kind===`station`&&!r.span&&c<Math.max(s+hr,s*2.05)?[{ghost:this.set.ghosts[i],beside:!l,far:c}]:[]}).sort((e,t)=>e.far-t.far).slice(0,2)}dispose(){for(let e of[this.v,this.i,this.at])e.destroy()}collect(e,t,n,r,i,a,o,s){let c=b(e.zoom,i),l=new DataView(this.data),u=e.width,d=e.height,f=null;this.out.length=0;for(let o of this.nodes){let s=o.data;if(o.seen=!1,e.zoom<s.birth-.5||a<=.01||!n.ghosts&&o.show<=.01)continue;let p=n.unit(o,r,i),[h,g]=e.toWorld(s.x,s.y),_=Math.max(s.span*c*.6,s.radius*p)+s.height*p+60,y=e.heightAt(h,g),[b,x]=v(t,h,g,y,u,d);if(b<-_||x<-_||b>u+_||x>d+_)continue;o.sx=b,o.sy=x,o.top=v(t,h,g,y+s.height*p,u,d)[1],o.half=s.span?Math.max(24,s.span*c*.22):Math.max(10,Math.min(s.radius,9)*p*.7),f??=n.nodes.filter(e=>e.seen&&e.show>.5&&!e.local&&(e.data.kind===`station`||e.data.kind===`venue`));let S=o.hidden?0:7,C=o.half*.85-S,w=o.top+S,T=x+o.half*.35-S;if(o.hidden=!s.span&&f.some(e=>Math.abs(e.sx-b)<C&&(e.sy+e.top)/2>w&&(e.sy+e.top)/2<T),o.show<=.01)continue;let E=this.out.length,D=E*48,O=m(0,1,o.show);[h,-g,s.rot,-O,s.span,0,0,p].forEach((e,t)=>l.setFloat32(D+t*4,e,!0)),l.setUint8(D+32,255*O*a),l.setUint8(D+33,0),l.setUint8(D+34,0),l.setUint8(D+35,255*(1-Math.min(1,o.pop))),l.setUint8(D+36,1),l.setUint8(D+37,1),l.setUint8(D+38,1),l.setUint8(D+39,0),l.setFloat32(D+40,0,!0),l.setFloat32(D+44,0,!0),o.seen=!0,this.out.push({model:s.model,coarse:p<1.4,slot:E})}this.out.length&&(this.device.writeBuffer(this.at,0,new Uint8Array(this.data,0,this.out.length*48)),this.draw=s([0,0,1,0,1,c,1,1,0,0,o,0]),this.line=s([0,0,1,0,1,c,1,1,gr,0,o,0]))}get any(){return this.out.length>0}draws(e,t,n){n(e,t?this.line:this.draw),e.setIndexBuffer(this.i,`uint16`);for(let t of this.out){let n=this.set.models[t.model],r=t.coarse?n.lo:n.hi;e.setVertexBuffer(0,this.v,r.vertexOffset),e.setVertexBuffer(1,this.at,t.slot*48),e.drawIndexed(r.indexCount,r.indexOffset,1)}}},vr=class{device;url;then;set=null;asked=null;constructor(e,t,n){this.device=e,this.url=t,this.then=n}look(e,t){this.set?e.haunt(this.set):t>=14.5&&this.fetch()}fetch(){return this.asked??=(async()=>{let e=await en(this.url),t=new DataView(e).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t)));this.set=new _r(this.device,n,e,Math.ceil((4+t)/4)*4),this.then()})().catch(e=>console.warn(`no ghosts`,e))}};async function yr(){let e=document.createElement(`canvas`);e.width=z,e.height=Ge;let t=e.getContext(`2d`);await Promise.all(Ue.flatMap((e,n)=>We.map(async(r,i)=>{let a=new Image;a.src=`/terrain/${e}-${r}.png`,await a.decode(),t.drawImage(a,n*256,i*256)})));let n=t.getImageData(0,0,z,Ge).data;return new Ye(Float32Array.from({length:z*Ge},(e,t)=>Math.max(0,n[t*4]*256+n[t*4+1]+n[t*4+2]/256-32768)))}var br=20,xr=100,Sr=class{el;cam;dirty;pointers=new Map;grab=null;targetZoom=null;zoomAt={x:0,y:0};vel={x:0,y:0,z:0};trail=[];fling=!1;pinch=null;orbit=null;lastTap={t:0,x:0,y:0};tapZoom=null;pressed={t:0,x:0,y:0,moved:!1,button:0};flight=null;gesture=null;turning=!1;edge=null;onTap=()=>{};onDoubleTap=()=>{};onHover=()=>{};constructor(e,t,n){this.el=e,this.cam=t,this.dirty=n,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),e.addEventListener(`wheel`,this.wheel,{passive:!1}),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`dblclick`,e=>{this.onDoubleTap(),e.pointerType!==`touch`&&this.zoomTo(this.cam.zoom+(e.shiftKey?-1:1),e.clientX,e.clientY)}),e.addEventListener(`gesturestart`,e=>{e.preventDefault(),this.pointers.size||(this.stop(),this.gesture={zoom:this.cam.zoom,bearing:this.cam.bearing,rotating:!1})}),e.addEventListener(`gesturechange`,e=>{e.preventDefault();let t=this.gesture,n=e;if(!t)return;let r=this.cam.toMercator(n.clientX,n.clientY);this.cam.zoom=f(t.zoom+Math.log2(n.scale),this.cam.minZoom,this.cam.maxZoom),this.turning&&Math.abs(n.rotation)>10&&(t.rotating=!0),t.rotating&&(this.cam.bearing=t.bearing-n.rotation),this.cam.anchor(r,n.clientX,n.clientY),this.dirty()}),e.addEventListener(`gestureend`,e=>{e.preventDefault(),this.gesture=null}),addEventListener(`keydown`,this.key)}zoomTo(e,t,n){this.targetZoom=f(e,this.cam.minZoom,this.cam.maxZoom),this.zoomAt={x:t,y:n},this.dirty()}flyTo(e,t,n){this.stop();let r=this.cam,i=Math.hypot(e-r.x,t-r.y)*r.worldSize;this.flight={x:e,y:t,z:f(n,r.minZoom,r.maxZoom),x0:r.x,y0:r.y,z0:r.zoom,t:0,ms:380+Math.min(700,i*.35+Math.abs(n-r.zoom)*110)},this.dirty()}get flying(){return this.flight!==null}stop(){this.fling=!1,this.targetZoom=null,this.flight=null}down=e=>{if(this.el.setPointerCapture(e.pointerId),this.stop(),this.pressed={t:performance.now(),x:e.clientX,y:e.clientY,moved:this.pointers.size>0,button:e.button},this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.pointers.size===1){if(this.turning&&(e.button===2||e.ctrlKey||e.button===0&&e.altKey)){this.orbit={x:e.clientX,y:e.clientY,bearing:this.cam.bearing,tilt:this.cam.tilt};return}let t=performance.now();this.edge=e.button===0&&e.clientX>=this.cam.width-br?{y:e.clientY,zoom:this.cam.zoom,zooming:!1}:null,e.pointerType===`touch`&&t-this.lastTap.t<300&&Math.hypot(e.clientX-this.lastTap.x,e.clientY-this.lastTap.y)<40&&(this.tapZoom={y:e.clientY,zoom:this.cam.zoom,x0:e.clientX,y0:e.clientY,moved:!1}),this.grab=this.cam.toMercator(e.clientX,e.clientY),this.trail=[{t,x:e.clientX,y:e.clientY}]}else this.pointers.size===2&&(this.tapZoom=this.edge=null,this.startPinch())};two(){let[e,t]=[...this.pointers.values()];return{cx:(e.x+t.x)/2,cy:(e.y+t.y)/2,dist:Math.hypot(e.x-t.x,e.y-t.y),angle:Math.atan2(t.y-e.y,t.x-e.x)*180/Math.PI}}startPinch(){let e=this.two();this.pinch={dist:e.dist,angle:e.angle,zoom:this.cam.zoom,bearing:this.cam.bearing,rotating:!1,m:this.cam.toMercator(e.cx,e.cy)},this.trail=[]}move=e=>{let t=this.pointers.get(e.pointerId);if(!t){this.onHover(e.clientX,e.clientY,e.pointerType);return}Math.hypot(e.clientX-this.pressed.x,e.clientY-this.pressed.y)>(e.pointerType===`touch`?9:4)&&(this.pressed.moved=!0),t.x=e.clientX,t.y=e.clientY;let n=this.cam;if(this.orbit)n.bearing=this.orbit.bearing+(e.clientX-this.orbit.x)*.35,n.tilt=f(this.orbit.tilt+(this.orbit.y-e.clientY)*.2,-40,20);else if(this.pinch&&this.pointers.size>=2){let e=this.two(),t=this.pinch,r=(e.angle-t.angle+540)%360-180;this.turning&&!t.rotating&&Math.abs(r)>12&&(t.rotating=!0,t.angle+=Math.sign(r)*12,r-=Math.sign(r)*12),n.zoom=f(t.zoom+Math.log2(e.dist/t.dist),n.minZoom,n.maxZoom),t.rotating&&(n.bearing=t.bearing-r),n.anchor(t.m,e.cx,e.cy)}else if(this.edge?.zooming||this.edge&&this.pressed.moved&&Math.abs(e.clientY-this.edge.y)>Math.abs(e.clientX-this.pressed.x)){let t=this.edge;t.zooming||(t.zooming=!0,t.y=e.clientY,this.tapZoom=null),n.zoom=f(t.zoom+(t.y-e.clientY)/xr,n.minZoom,n.maxZoom)}else if(this.tapZoom){let t=this.tapZoom;Math.abs(e.clientY-t.y)>6&&(t.moved=!0),t.moved&&n.zoomAt(t.zoom+(e.clientY-t.y)/110,t.x0,t.y0)}else if(this.grab&&this.pressed.moved){this.edge=null,n.anchor(this.grab,e.clientX,e.clientY);let t=performance.now();for(this.trail.push({t,x:e.clientX,y:e.clientY});this.trail.length>2&&t-this.trail[0].t>90;)this.trail.shift()}this.dirty()};up=e=>{if(!this.pointers.delete(e.pointerId))return;this.orbit=null;let t=e.type===`pointerup`&&!this.pressed.moved&&!this.pointers.size&&this.pressed.button===0&&performance.now()-this.pressed.t<450;if(this.pinch){if(this.pinch=null,this.pointers.size===1){let[e]=[...this.pointers.values()];this.grab=this.cam.toMercator(e.x,e.y),this.trail=[]}else this.grab=null;return}if(this.tapZoom){this.onDoubleTap(),this.tapZoom.moved||this.zoomTo(this.cam.zoom+1,e.clientX,e.clientY),this.tapZoom=null,this.grab=null,this.lastTap.t=0;return}if(this.edge?.zooming){this.edge=null,this.grab=null,this.lastTap.t=0;return}this.edge=null;let n=performance.now(),r=this.trail[0],i=this.trail[this.trail.length-1];this.grab&&r&&i&&n-i.t<50&&i.t-r.t>12&&(this.vel.x=(i.x-r.x)/(i.t-r.t),this.vel.y=(i.y-r.y)/(i.t-r.t),this.fling=Math.hypot(this.vel.x,this.vel.y)>.12,this.fling&&this.dirty()),r&&i&&Math.hypot(i.x-r.x,i.y-r.y)<8&&(this.lastTap={t:n,x:e.clientX,y:e.clientY}),this.grab=null,t&&this.onTap(e.clientX,e.clientY)};wheel=e=>{e.preventDefault(),this.fling=!1,this.flight=null;let t=e.deltaMode===1?18:e.deltaMode===2?400:1;if(e.ctrlKey)this.targetZoom=null,this.cam.zoomAt(this.cam.zoom-f(e.deltaY*t,-60,60)*.0125,e.clientX,e.clientY),this.dirty();else if(Cr(e))this.zoomTo((this.targetZoom??this.cam.zoom)-f(e.deltaY*t,-240,240)*.0032,e.clientX,e.clientY);else{this.targetZoom=null;let n=this.cam.toMercator(e.clientX,e.clientY);this.cam.anchor(n,e.clientX-e.deltaX*t,e.clientY-e.deltaY*t),this.dirty()}};key=e=>{if(e.target.closest?.(`input, textarea`))return;let{cam:t}=this,n=t.width/2,r=t.height/2,i=(e,i)=>{t.anchor(t.toMercator(n,r),n-e,r-i),this.dirty()};e.key===`+`||e.key===`=`?this.zoomTo((this.targetZoom??t.zoom)+.5,n,r):e.key===`-`?this.zoomTo((this.targetZoom??t.zoom)-.5,n,r):e.key===`ArrowLeft`?i(-90,0):e.key===`ArrowRight`?i(90,0):e.key===`ArrowUp`?i(0,-90):e.key===`ArrowDown`?i(0,90):e.key===`n`&&(t.bearing=0,t.tilt=0,this.dirty())};step(e){let t=this.cam,n=!1;if(this.flight){let r=this.flight;r.t=Math.min(1,r.t+e/r.ms);let i=r.t<.5?4*r.t**3:1-(-2*r.t+2)**3/2;t.zoom=r.z0+(r.z-r.z0)*i,t.x=r.x0+(r.x-r.x0)*i,t.y=r.y0+(r.y-r.y0)*i,t.clampCenter(),r.t>=1?this.flight=null:n=!0}if(this.targetZoom!==null){let r=this.targetZoom-t.zoom,i=1-Math.exp(-e/55);Math.abs(r)<.0015?(t.zoomAt(this.targetZoom,this.zoomAt.x,this.zoomAt.y),this.targetZoom=null):(t.zoomAt(t.zoom+r*i,this.zoomAt.x,this.zoomAt.y),n=!0)}if(this.fling){let r=t.width/2,i=t.height/2;t.anchor(t.toMercator(r,i),r+this.vel.x*e,i+this.vel.y*e);let a=Math.exp(-e/280);this.vel.x*=a,this.vel.y*=a,this.fling=Math.hypot(this.vel.x,this.vel.y)>.02,n||=this.fling}return n}};function Cr(e){if(e.deltaMode!==0)return!0;let t=e.wheelDeltaY;return e.deltaX!==0||t===void 0||t===0?!1:Math.abs(t)%120==0&&Math.abs(t+e.deltaY*3)>1}var wr=class{el=document.querySelector(`#loading`);bar=this.el?.querySelector(`[role=progressbar]`);part=0;most=0;constructor(){this.at(.1),addEventListener(`error`,this.fail),addEventListener(`unhandledrejection`,this.fail)}at(e){!this.bar||e<=this.part||(this.part=e,this.bar.style.setProperty(`--part`,`${(e*100).toFixed(1)}%`),this.bar.setAttribute(`aria-valuenow`,String(Math.round(e*100))))}tiles(e){this.el&&(this.most=Math.max(this.most,e),e?this.at(.7+.3*(1-e/this.most)):(this.el.remove(),this.el=null,delete document.documentElement.dataset.loading,removeEventListener(`error`,this.fail),removeEventListener(`unhandledrejection`,this.fail)))}fail=()=>{if(!this.el)return;this.el.querySelector(`p`).textContent=`The map didn’t load`,this.bar.hidden=!0;let e=this.el.querySelector(`button`);e.hidden=!1,e.onclick=()=>location.reload()}},Tr=`clay-map-lost`,Er=3e5,Dr=3,Or=()=>{try{let e=JSON.parse(sessionStorage.getItem(Tr)??``);return Date.now()-e.at<Er?e:null}catch{return null}},kr=e=>{try{return sessionStorage.setItem(Tr,JSON.stringify(e)),!0}catch{return!1}},Ar=Or();Ar&&kr({...Ar,used:!0});var jr=Ar&&!Ar.used?{time:Ar.time,weather:Ar.weather}:{},Mr=Math.min(2,Math.max(0,(Ar?.times??0)-1));async function Nr(){if(Ar){if(Ar.times>Dr)throw kr({...Ar,times:Dr,used:void 0}),Error(`lost the graphics again and again`);for(let e of[Ar.soon?2e3:0,500,1e3,2e3,4e3]){await new Promise(t=>setTimeout(t,e));let t=document.createElement(`canvas`).getContext(`webgl2`);if(!t||t.isContextLost())continue;t.clear(t.COLOR_BUFFER_BIT);let n=t.getError()===0;if(t.getExtension(`WEBGL_lose_context`)?.loseContext(),n)return}}}var Pr=document.hidden?1/0:-1/0;document.addEventListener(`visibilitychange`,()=>{Pr=document.hidden?1/0:performance.now()});function Fr(e){let t=jr;try{t=e()}catch{}let n=performance.now()-Pr<3e3;if(!kr({times:(Or()?.times??0)+ +!n,at:Date.now(),soon:performance.now()<5e3,...t}))return;let r=()=>{document.hidden||location.reload()};document.addEventListener(`visibilitychange`,r),r()}var Ir=`clay-map-perf`,V=(e,t,n)=>({key:e,label:t,options:[[!0,`On`],[!1,`Off`]],note:n}),Lr=[[`Frame`,[{key:`resolution`,label:`Resolution`,options:[[0,`Screen`],[3,`3×`],[2,`2×`],[1.5,`1.5×`],[1.25,`1.25×`],[1,`1×`],[.75,`0.75×`]]},V(`auto`,`Lower it in motion if slow`),{key:`idle`,label:`Idle frame rate`,options:[[60,`60 fps`],[30,`30 fps`],[15,`15 fps`],[8,`8 fps`],[0,`1 fps`]]},V(`msaa`,`Smooth edges`,`reloads the page`)]],[`Light`,[{key:`shadow`,label:`Shadow detail`,options:[[4096,`4096`],[2048,`2048`],[1536,`1536`],[1024,`1024`],[512,`512`],[0,`No shadows`]]},{key:`shadowSoft`,label:`Shadow softness`,options:[[2,`Soft`],[1,`Fast`]]},{key:`shadeEvery`,label:`Idle shadows`,options:[[1,`Every frame`],[2,`Every 2nd`],[4,`Every 4th`],[15,`Every 15th`]]},V(`occlusion`,`Contact shading`),V(`grain`,`Clay texture`),V(`mirror`,`Reflections on water`)]],[`Objects`,[{key:`hold`,label:`Building and tree density`,options:[[0,`Full`],[.25,`A little less`],[.5,`Less`],[1,`Sparse`]]},{key:`mesh`,label:`Model detail`,options:[[4,`Always fine`],[1.5,`Finer`],[1,`Normal`],[.7,`Coarser`],[.1,`Always coarse`]]},V(`detail`,`Roof and window detail`),V(`trees`,`Trees and plants`),V(`streets`,`Street names`)]],[`Motion`,[V(`vehicles`,`Trains, buses, ferries`),V(`wildlife`,`Sailboats, gulls, planes`),V(`clouds`,`Clouds`),V(`weather`,`Rain, snow and fog`)]]],Rr=class{native;changed;open=!1;s;chosen={};base;presets;el=document.querySelector(`#perf`);last=0;frames=0;cpu=0;active=0;slowest=0;constructor(e,t,n,r=0){this.native=t,this.changed=n,this.base={...e,resolution:0,auto:!0,idle:30},this.presets={Fast:{...this.base,resolution:1,shadow:1024,shadowSoft:1,shadeEvery:4,hold:.5,mesh:.7,detail:!1,grain:!1,mirror:!1,idle:15},Balanced:{...this.base,resolution:1.5,shadow:Math.min(1536,e.shadow),shadowSoft:1,shadeEvery:4,mesh:.7},Full:{...this.base}},this.s={...this.base};try{let e=JSON.parse(localStorage.getItem(Ir)??`{}`);for(let[,t]of Lr)for(let n of t)n.options.some(([t])=>t===e[n.key])&&(this.chosen[n.key]=e[n.key])}catch{}if(Object.assign(this.s,this.chosen),r){let e=this.presets[r>1?`Fast`:`Balanced`],{s:t}=this;for(let n of[`shadow`,`mesh`,`idle`])t[n]=Math.min(t[n],e[n]);for(let n of[`shadeEvery`,`hold`])t[n]=Math.max(t[n],e[n]);for(let n of[`detail`,`grain`,`mirror`])t[n]&&=e[n];t.shadowSoft=e.shadowSoft,t.resolution=Math.min(this.ratio,e.resolution)}this.build()}get ratio(){return this.s.resolution||Math.min(this.native,3)}toggle(e=!this.open){this.open=e,this.el.hidden=!e,document.querySelector(`#debug`).setAttribute(`aria-expanded`,String(e)),this.last=this.frames=this.cpu=this.active=this.slowest=0,e&&this.paint()}set(e){let t=this.s.msaa;Object.assign(this.s,e),Object.assign(this.chosen,e);try{localStorage.setItem(Ir,JSON.stringify(this.chosen))}catch{}this.paint(),this.s.msaa===t?this.changed():location.reload()}build(){this.el.innerHTML=`<h3>Performance<button class="reset">Reset</button></h3>
      <div class="nums"><div><b data-n="fps">–</b><span data-n="what">fps</span></div><div><b data-n="cpu">–</b><span>CPU ms</span></div><div><b data-n="gpu">–</b><span>GPU ms</span></div></div><pre></pre>
      <div class="seg"><div>${Object.keys(this.presets).map(e=>`<button data-p="${e}">${e}</button>`).join(``)}</div></div>`+Lr.map(([e,t])=>`<h4>${e}</h4>${t.map(e=>`<div class="row"><label for="pf-${e.key}">${e.label}${e.note?` <small>${e.note}</small>`:``}</label>${typeof e.options[0][0]==`boolean`?`<label class="mark"><input type="checkbox" id="pf-${e.key}" data-k="${e.key}"><span></span></label>`:`<select id="pf-${e.key}" data-k="${e.key}">${e.options.map(([e,t])=>`<option value="${e}">${t}</option>`).join(``)}</select>`}</div>`).join(``)}`).join(``),this.el.onchange=e=>{let t=e.target,n=t.dataset.k;n&&this.set({[n]:t instanceof HTMLInputElement?t.checked:+t.value})},this.el.onclick=e=>{let t=e.target;t.closest(`.reset`)&&this.set(this.base);let n=t.closest(`[data-p]`);n&&this.set(this.presets[n.dataset.p])}}paint(){this.el.querySelectorAll(`[data-k]`).forEach(e=>{let t=this.s[e.dataset.k];e instanceof HTMLInputElement?e.checked=!!t:e.value=String(t)}),this.el.querySelectorAll(`[data-p]`).forEach(e=>{let t=this.presets[e.dataset.p];e.setAttribute(`aria-pressed`,String(Object.entries(t).every(([e,t])=>this.s[e]===t)))})}frame(e){if(!this.open)return;if(this.frames++,this.cpu+=e.cpu,this.active+=+!!e.acting,this.slowest=Math.max(this.slowest,e.gap),!this.last){this.last=e.t,this.frames=0,this.cpu=0;return}let t=e.t-this.last;if(t<500||!this.frames)return;let n=(e,t)=>{this.el.querySelector(`[data-n="${e}"]`).textContent=t};n(`fps`,(this.frames*1e3/t).toFixed(0)),n(`what`,`fps, ${this.active>this.frames/2?`moving`:`idle`}`),n(`cpu`,(this.cpu/this.frames).toFixed(1)),n(`gpu`,e.gpu===null?`n/a`:e.gpu.toFixed(1)),this.el.querySelector(`pre`).textContent=`${e.text()}\nslowest frame ${this.slowest.toFixed(0)} ms`,this.last=e.t,this.frames=this.cpu=this.active=this.slowest=0}},zr=class{full;auto;moving;gaps=[];before=0;settled=!1;constructor(e,t){this.full=e,this.auto=t,this.moving=e}next(e,t,n){if(t&&e<100&&this.gaps.push(e),this.auto&&!this.settled&&this.gaps.length>=24){let e=this.gaps.sort((e,t)=>e-t)[this.gaps.length>>1];this.gaps=[],e>20&&(this.before||=e,this.moving>2?this.moving=2:this.moving>1.5?this.moving=1.5:(this.settled=!0,e>this.before*.85&&(this.moving=this.full)))}return n>180?this.full:this.moving}},Br=4294967296,Vr=12,Hr=32,Ur=new TextDecoder,Wr=0,Gr=1,Kr=2,qr=5,Jr=class{constructor(e){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer,this.buf.byteOffset,this.buf.byteLength),this.pos=0,this.type=0,this._valueStart=-1,this.length=this.buf.length}readFields(e,t,n=this.length){let r;for(;r=this.nextField(n);)e(r,t,this);return t}readMessage(e,t){return this.readFields(e,t,this.readVarint()+this.pos)}readFixed32(){let e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){let e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*Br;return this.pos+=8,e}readSFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*Br;return this.pos+=8,e}readFloat(){let e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){let e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){let t=this.buf,n=t[this.pos++];if(n<128)return n;let r=n&127,i;return i=t[this.pos++],r|=(i&127)<<7,i<128||(i=t[this.pos++],r|=(i&127)<<14,i<128)||(i=t[this.pos++],r|=(i&127)<<21,i<128)?r:(i=t[this.pos],r|=(i&15)<<28,Yr(r,e,this))}readSVarint(){let e=this.readVarint();return e<4294967296?e>>>1^-(e&1):e%2==1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){let e=this.readVarint()+this.pos,t=this.pos;return this.pos=e,e-t>=(this.buf[t]<128?Vr:Hr)?Ur.decode(this.buf.subarray(t,e)):Zr(this.buf,t,e)}readBytes(){let e=this.readVarint()+this.pos,t=this.buf.subarray(this.pos,e);return this.pos=e,t}readPackedVarint(e=[],t){let n=this.readPackedEnd(),r=this.buf,i=this.pos;for(;i<n;){let n=r[i];if(n<128){e.push(n),i++;continue}let a=r[i+1];a<128?(e.push(n&127|a<<7),i+=2):(this.pos=i,e.push(this.readVarint(t)),i=this.pos)}return this.pos=i,e}readPackedSVarint(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFloat());return e}readPackedDouble(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===Kr?this.readVarint()+this.pos:this.pos+1}nextField(e=this.length){if(this.pos===this._valueStart&&this.skip(this.type),this.pos>=e)return 0;let t=this.readVarint();return this.type=t&7,this._valueStart=this.pos,t>>>3}skip(e){let t=e&7;if(t===Wr)for(;this.buf[this.pos++]>127;);else if(t===Kr)this.pos=this.readVarint()+this.pos;else if(t===qr)this.pos+=4;else if(t===Gr)this.pos+=8;else throw Error(`Unimplemented type: ${t}`)}};function Yr(e,t,n){let r=n.buf,i,a;if(a=r[n.pos++],i=(a&112)>>4,a<128||(a=r[n.pos++],i|=(a&127)<<3,a<128)||(a=r[n.pos++],i|=(a&127)<<10,a<128)||(a=r[n.pos++],i|=(a&127)<<17,a<128)||(a=r[n.pos++],i|=(a&127)<<24,a<128)||(a=r[n.pos++],i|=(a&1)<<31,a<128))return Xr(e,i,t);throw Error(`Expected varint not more than 10 bytes`)}function Xr(e,t,n){return n?t*4294967296+(e>>>0):(t>>>0)*4294967296+(e>>>0)}function Zr(e,t,n){let r=``;for(let i=t;i<n;i++){let a=e[i];if(a>127){let r=e[i+1]^128,o=e[i+2]^128;if(a>=194&&a<224&&r<64&&i+1<n)a=(a&31)<<6|r,i++;else if((a&240)==224&&r<64&&o<64&&i+2<n&&(a=(a&15)<<12|r<<6|o)>=2048&&(a<55296||a>57343))i+=2;else return Ur.decode(e.subarray(t,n))}r+=String.fromCharCode(a)}return r}var Qr=[``,`-ace`,`-bdfm`,`-g`,`-jz`,`-nqrw`,`-l`,`-si`].map(e=>`https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs${e}`);function $r(e,t,n){for(;e.pos<t;){let t=e.readVarint(),r=t>>3,i=t&7,a=e.pos;n[r]?.(e,i),e.pos===a&&e.skip(t)}}var H=(e,t)=>{$r(e,e.readVarint()+e.pos,t)};function ei(e,t){let n=t?t.stops.findIndex(t=>t.id===e.stops[0].id):-1;return n>0&&(e.stops=[...t.stops.slice(0,n).map(t=>t.dep>e.seen?{...t,arr:Math.min(t.arr,e.seen),dep:e.seen}:t),...e.stops]),e}var ti={AAL:`American`,DAL:`Delta`,UAL:`United`,JBU:`JetBlue`,SWA:`Southwest`,ASA:`Alaska`,NKS:`Spirit`,FFT:`Frontier`,RPA:`Republic`,EDV:`Endeavor`,ENY:`Envoy`,JIA:`PSA`,GJS:`GoJet`,FDX:`FedEx`,UPS:`UPS`,BAW:`British Airways`,VIR:`Virgin Atlantic`,AFR:`Air France`,DLH:`Lufthansa`,KLM:`KLM`,EIN:`Aer Lingus`,IBE:`Iberia`,TAP:`TAP`,SWR:`Swiss`,ACA:`Air Canada`,UAE:`Emirates`,QTR:`Qatar Airways`,THY:`Turkish`,ELY:`El Al`,SIA:`Singapore Airlines`,JAL:`Japan Airlines`,ANA:`ANA`,KAL:`Korean Air`,AVA:`Avianca`,CMP:`Copa`,EJA:`NetJets`},ni=6371,U=e=>e*Math.PI/180,ri=(e,t)=>{let n=Math.sin(U(t.lat-e.lat)/2)**2+Math.cos(U(e.lat))*Math.cos(U(t.lat))*Math.sin(U(t.lon-e.lon)/2)**2;return 2*ni*Math.asin(Math.min(1,Math.sqrt(n)))},ii=(e,t)=>{let n=Math.sin(U(t.lon-e.lon))*Math.cos(U(t.lat)),r=Math.cos(U(e.lat))*Math.sin(U(t.lat))-Math.sin(U(e.lat))*Math.cos(U(t.lat))*Math.cos(U(t.lon-e.lon));return(Math.atan2(n,r)*180/Math.PI+360)%360},ai=(e,t)=>Math.abs((e-t+540)%360-180);function oi(e,t){let{from:n,to:r}=e,i=ri(n,r),a=ri(n,t),o=ri(r,t);if(!i||!Number.isFinite(i))return!1;let s=a/ni,c=U(ii(n,t)),l=U(ii(n,r)),u=Math.abs(Math.asin(Math.max(-1,Math.min(1,Math.sin(s)*Math.sin(c-l)))))*ni,d=Math.acos(Math.max(-1,Math.min(1,Math.cos(s)/Math.cos(u/ni))))*ni*Math.sign(Math.cos(c-l));if((d<0?a:d>i?o:u)>Math.max(120,i*.15))return!1;let f=t.up<12e3;return!(f&&a>80&&o>80||t.up>0&&t.climb!==null&&(f&&a<80&&o>80&&t.climb<-300||f&&o<80&&a>80&&t.climb>300)||t.up>0&&a>60&&o>60&&ai(t.track,ii(t,r))>100)}var si=e=>{let t=/^([A-Z]{3})(\d.*)$/.exec(e);return t&&ti[t[1]]?`${ti[t[1]]} ${t[2]}`:e},ci={B737:`Boeing 737-700`,B738:`Boeing 737-800`,B739:`Boeing 737-900`,B38M:`Boeing 737 MAX 8`,B39M:`Boeing 737 MAX 9`,B752:`Boeing 757-200`,B753:`Boeing 757-300`,B763:`Boeing 767-300`,B764:`Boeing 767-400`,B772:`Boeing 777-200`,B77W:`Boeing 777-300ER`,B77L:`Boeing 777-200LR`,B788:`Boeing 787-8`,B789:`Boeing 787-9`,B78X:`Boeing 787-10`,B748:`Boeing 747-8`,B744:`Boeing 747-400`,A319:`Airbus A319`,A320:`Airbus A320`,A321:`Airbus A321`,A20N:`Airbus A320neo`,A21N:`Airbus A321neo`,A332:`Airbus A330-200`,A333:`Airbus A330-300`,A339:`Airbus A330-900`,A343:`Airbus A340-300`,A346:`Airbus A340-600`,A359:`Airbus A350-900`,A35K:`Airbus A350-1000`,A388:`Airbus A380`,BCS1:`Airbus A220-100`,BCS3:`Airbus A220-300`,E170:`Embraer 170`,E75L:`Embraer 175`,E75S:`Embraer 175`,E190:`Embraer 190`,CRJ2:`CRJ200`,CRJ7:`CRJ700`,CRJ9:`CRJ900`,C172:`Cessna 172`,PC12:`Pilatus PC-12`},li=`https://map-feeds.nateparrott.com`,ui=class{city;tiles;onUpdate;data={trips:[],vehicles:new Map,planes:0,now:()=>Date.now()/1e3};updated={subway:0,bus:0,ferry:0};perFeed=new Map;timers=[];constructor(e,t,n){this.city=e,this.tiles=t,this.onUpdate=n}stop(){for(let e of this.timers)clearInterval(e);this.timers=[]}start(){let e=(e,t)=>{let n=()=>{document.hidden||t().then(this.onUpdate).catch(e=>console.info(`feed`,e.message))};n(),this.timers.push(window.setInterval(n,e))};e(2e4,async()=>{await Promise.allSettled(Qr.map(e=>this.subway(e))),this.data.trips=[...this.perFeed.values()].flatMap(e=>[...e.values()])}),e(3e4,()=>this.vehicles(`bus`,`${li}/bus`)),e(15e3,()=>this.vehicles(`ferry`,`${li}/ferry`)),this.data.planes=this.data.now(),e(3e4,()=>this.planes())}async get(e){let t=await fetch(e);if(!t.ok)throw Error(`${e}: ${t.status}`);return new Jr(new Uint8Array(await t.arrayBuffer()))}async subway(e){let t=await this.get(e),n=[],r=this.data.now();$r(t,t.length,{2:t=>H(t,{3:t=>{let i=``,a=``,o=!1,s=[];H(t,{1:e=>H(e,{1:e=>{i=e.readString()},5:e=>{a=e.readString()},1001:e=>H(e,{2:e=>{o=!!e.readVarint()}})}),2:e=>{let t={id:``,arr:0,dep:0};H(e,{2:e=>H(e,{2:e=>{t.arr=e.readVarint(!0)}}),3:e=>H(e,{2:e=>{t.dep=e.readVarint(!0)}}),4:e=>{t.id=e.readString()}}),t.arr||=t.dep,t.dep||=t.arr,t.id&&s.push(t)}}),o&&s.length&&s[0].arr<r+600&&n.push(ei({id:i,route:a===`SS`?`SI`:a,stops:s,seen:r},this.perFeed.get(e)?.get(i)))}})});let i=new Map(n.map(e=>[e.id,e]));for(let[t,n]of this.perFeed.get(e)??[])!i.has(t)&&r-n.seen<75&&n.stops[n.stops.length-1].arr>r&&i.set(t,n);this.perFeed.set(e,i),this.updated.subway=r}async vehicles(e,r){let i=await this.get(r),a=this.data.now(),o=new Set,s=e===`bus`?34:18;$r(i,i.length,{2:r=>{let i=``,c=``,l=``,u=``,d=0,f=0,p=-1,m=``;if(H(r,{1:e=>{i=e.readString()},4:e=>H(e,{1:e=>H(e,{1:e=>{l=e.readString()},5:e=>{c=e.readString()}}),7:e=>{u=e.readString()},2:e=>H(e,{1:e=>{d=e.readFloat()},2:e=>{f=e.readFloat()},3:e=>{p=e.readFloat()}}),8:e=>H(e,{2:e=>{m=e.readString()}})})}),!d||!f)return;let h=`${e}:${i}`,g=t(f),_=n(d),v=this.data.vehicles.get(h);o.add(h);let y=e===`bus`?`${c} bus`:`NYC Ferry ${m}`.trim();if(!v){let t=(p<0?90:p)*Math.PI/180;this.data.vehicles.set(h,{id:h,kind:e,label:y,route:e===`ferry`?`ferry-${c}`:c,trip:l,stop:u,x:g,y:_,fx:g,fy:_,t0:a-1,t1:a,hx:Math.sin(t),hy:-Math.cos(t)});return}let b=Math.max(0,Math.min(1.15,(a-v.t0)/(v.t1-v.t0)));v.fx+=(v.x-v.fx)*b,v.fy+=(v.y-v.fy)*b;let x=g-v.fx,S=_-v.fy,C=Math.hypot(x,S);C>3e-7&&(v.hx=x/C,v.hy=S/C),C>4e-5&&(v.fx=g,v.fy=_),v.x=g,v.y=_,v.t0=a,v.t1=a+s,v.label=y,v.trip=l,v.stop=u,v.route=e===`ferry`?`ferry-${c}`:c}});for(let[t,n]of this.data.vehicles)n.kind===e&&!o.has(t)&&this.data.vehicles.delete(t);this.updated[e]=a}planeInfo=new Map;async planes(){let e=await fetch(`${li}/planes`);if(!e.ok)throw Error(`planes: ${e.status}`);let{ac:r,age:i}=await e.json(),o=this.data.now(),s=new Set;for(let e of r){if(e.lat===void 0||e.lon===void 0||(e.seen_pos??0)>40||e.category===`A7`||e.category?.startsWith(`C`))continue;let r=`plane:${e.hex}`,c=typeof e.alt_baro==`number`?Math.max(1,e.alt_baro):0,l=e.track??e.true_heading??45,u=l*Math.PI/180,d=Math.sin(u),f=-Math.cos(u),p=c||(e.gs??0)>45?(e.gs??0)*.5144/a(n(e.lat)):0,m=p*((e.seen_pos??0)+i),h=t(e.lon)+d*m,g=n(e.lat)+f*m,_=h+d*p*32,v=g+f*p*32,y=si(e.flight?.trim()||e.r||e.hex),b=this.data.vehicles.get(r),x=d*p,S=f*p,C=b&&xt(b,o),w=C&&Math.hypot(C.x-h,C.y-g)<15e-5?C:{x:h,y:g,vx:x,vy:S,up:c};this.data.vehicles.set(r,{id:r,kind:`plane`,label:y,route:``,trip:``,stop:``,up:c,x:_,y:v,fx:w.x,fy:w.y,t0:o,t1:o+32,hx:d,hy:f,course:{vx0:w.vx,vy0:w.vy,vx1:x,vy1:S,up0:w.up}});let T=this.planeInfo.get(r);this.planeInfo.set(r,{type:(e.desc??ci[e.t??``]??e.t??``).replace(/[A-Z]{4,}/g,e=>e[0]+e.slice(1).toLowerCase()),knots:e.gs??0,track:l,call:e.flight?.trim().toUpperCase()??``,at:{lat:e.lat,lon:e.lon,up:c,track:l,climb:T&&T.at.up>0&&c>0?c-T.at.up:null}}),s.add(r)}for(let[e,t]of this.data.vehicles)t.kind===`plane`&&!s.has(e)&&(this.data.vehicles.delete(e),this.planeInfo.delete(e));this.data.planes=o}routes=new Map;route(e){if(!/^[A-Z]{3}\d[A-Z0-9]{0,4}$/.test(e))return Promise.resolve(null);let t=this.routes.get(e);return t||(t=fetch(`https://api.adsbdb.com/v0/callsign/${e}`).then(async e=>{if(e.status===404)return null;if(!e.ok)throw Error(`route: ${e.status}`);let t=(await e.json()).response?.flightroute;if(!t?.origin||!t.destination)return null;let n=e=>({place:e.municipality||e.name||e.iata_code||e.icao_code||``,code:e.iata_code||e.icao_code||``,lat:Number(e.latitude),lon:Number(e.longitude)}),r=n(t.origin),i=n(t.destination);return[r.lat,r.lon,i.lat,i.lon].every(Number.isFinite)?{from:r,to:i,airline:t.airline?.name??``}:null}),t.catch(()=>this.routes.delete(e)),this.routes.set(e,t)),t}once=new Map;json(e){let t=this.once.get(e);return t||(t=fetch(e).then(t=>{if(!t.ok)throw Error(`${e}: ${t.status}`);return t.json()}),t.catch(()=>this.once.delete(e)),this.once.set(e,t)),t}predictions=new Map;tripFeed(e){let t=this.predictions.get(e);if(t&&this.data.now()-t.at<25)return t.trips;let n=this.get(e).then(e=>{let t=new Map;return $r(e,e.length,{2:e=>H(e,{3:e=>{let n=``,r=[];H(e,{1:e=>H(e,{1:e=>{n=e.readString()}}),2:e=>{let t={id:``,arr:0,dep:0};H(e,{2:e=>H(e,{2:e=>{t.arr=e.readVarint(!0)}}),3:e=>H(e,{2:e=>{t.dep=e.readVarint(!0)}}),4:e=>{t.id=e.readString()}}),t.arr||=t.dep,t.id&&t.arr&&r.push(t)}}),n&&t.set(n,r)}})}),t});return n.catch(()=>this.predictions.delete(e)),this.predictions.set(e,{at:this.data.now(),trips:n}),n}async busCalls(e){let[t,n]=await Promise.all([this.tripFeed(`${li}/bus-trips`),this.json(`${this.tiles}/busstops.json`)]);return(t.get(e.trip)??[]).map(e=>({name:n[e.id]??`Stop ${e.id}`,t:e.arr}))}async ferryCalls(e,t){let n=await this.tripFeed(`${li}/ferry-trips`).then(t=>t.get(e.trip)).catch(()=>void 0);if(n?.length)return{scheduled:!1,calls:n.map(e=>({name:t(`f${e.id}`),t:e.arr,stop:`f${e.id}`}))};let r=(await this.json(`${this.tiles}/ferry.json`))[e.trip]??[],i=new Date(this.data.now()*1e3),[a,o,s]=new Intl.DateTimeFormat(`en-US`,{timeZone:this.city.timeZone,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`}).format(i).split(`:`).map(Number),c=this.data.now()-(a*3600+o*60+s);return{scheduled:!0,calls:r.map(([e,n])=>({name:t(e),t:c+n,stop:e}))}}},di=`rgba(255,248,232,.95)`,fi=`rgba(16,20,36,.9)`,pi={hood:{size:12.5,weight:600,day:{color:`#7a4c38`,halo:`rgba(255,247,229,.92)`},night:{color:`#dcbfa8`,halo:fi},haloWidth:4,upper:!0,spacing:1.6},street:{size:13,weight:600,day:{color:`#fbf7ee`,halo:`rgba(84,78,80,.5)`},night:{color:`#d8d3cc`,halo:`rgba(20,20,28,.5)`},haloWidth:2.5},track:{size:13,weight:600,day:{color:`#5a3f36`,halo:`rgba(255,248,232,.94)`},night:{color:`#e4cdb8`,halo:fi},haloWidth:4},stop:{size:11,weight:600,day:{color:`#54433c`,halo:`rgba(255,250,238,.95)`},night:{color:`#d9c8b8`,halo:fi},haloWidth:3.5},city:{size:25,weight:600,day:{color:`#5b3a2a`,halo:di},night:{color:`#f4e3c4`,halo:fi},haloWidth:5},park:{size:13,weight:500,day:{color:`#2f6a35`,halo:`rgba(246,252,226,.92)`},night:{color:`#a5d29a`,halo:fi},haloWidth:4},landmark:{size:13.5,weight:600,day:{color:`#8a2f26`,halo:`rgba(255,250,238,.97)`},night:{color:`#ffc59a`,halo:fi},haloWidth:4.5},ghost:{size:12,weight:550,day:{color:`#46557a`,halo:`rgba(250,251,253,.97)`},night:{color:`#b9c8e6`,halo:fi},haloWidth:4},venue:{size:12,weight:500,day:{color:`#4d3a52`,halo:`rgba(255,251,240,.96)`},night:{color:`#e9d8f2`,halo:fi},haloWidth:4},pin:{size:13.5,weight:600,day:{color:`#b02a22`,halo:`rgba(255,251,240,.97)`},night:{color:`#ff9c8c`,halo:fi},haloWidth:4.5}},mi=new Map;function hi(e){mi=e}var gi=document.createElement(`canvas`),W=gi.getContext(`2d`,{willReadFrequently:!0});function _i(e,t){let n=W.getImageData(0,0,e,t).data;for(let e=0;e<n.length;e+=4){let t=n[e+3]/255;n[e]*=t,n[e+1]*=t,n[e+2]*=t}return{width:e,height:t,data:n}}var vi=(e,t)=>{let n=e.split(` `),r=[e];if(e.length>t&&n.length>1){let e=1e9;for(let t=1;t<n.length;t++){let i=n.slice(0,t).join(` `),a=n.slice(t).join(` `),o=Math.max(i.length,a.length);o<e&&(e=o,r=[i,a])}}return r},yi=(e,t)=>{W.font=e,W.textAlign=`center`,W.textBaseline=`middle`,W.lineJoin=`round`,`letterSpacing`in W&&(W.letterSpacing=`${t}px`)},bi=`"Fredoka Variable", ui-rounded, system-ui, sans-serif`,xi=1,Si=0;function Ci(e,t,n){bi=e,xi=t,Si=n,ki.clear()}var wi=e=>Math.max(200,Math.min(900,e+Si)),Ti=(e,t,n)=>{let r=t*xi;if(e.kind===`sign`||e.kind===`bullets`)return Ni(e,r,n);if(e.kind===`train`)return Mi(e,r);let i=pi[e.kind],a=i[n];return Ei(e.kind===`ghost`?e.text.split(`
`):e.kind===`street`||e.kind===`track`?[e.text]:vi(i.upper?e.text.toUpperCase():e.text,16),`${wi(i.weight)} ${i.size*r}px ${bi}`,i.size*r,(i.spacing??0)*r,a,i.haloWidth*r)};function Ei(e,t,n,r,i,a){yi(t,r);let o=Math.ceil(a),s=n*1.12,c=Math.ceil(Math.max(...e.map(e=>W.measureText(e).width)))+o*2,l=Math.ceil(s*e.length)+o*2;return gi.width=c,gi.height=l,yi(t,r),e.forEach((e,t)=>{W.strokeStyle=i.halo,W.lineWidth=a,W.strokeText(e,c/2,o+s*(t+.52))}),e.forEach((e,t)=>{W.fillStyle=i.color,W.fillText(e,c/2,o+s*(t+.52))}),_i(c,l)}function Di(e,t,n,r,i){let a=mi.get(e),o=a?.mode===`ferry`,s=o?{"si-ferry":`SI`}[e]??e.replace(`ferry-`,``):a?.name??e,c=o||s.length>1?r*(s.length>2?2.9:2.5):r*2;if(i){W.fillStyle=a?.color??`#888`,W.beginPath(),W.roundRect(t,n-r,c,r*2,o?r*.6:r),W.fill();let e=parseInt((a?.color??`#888888`).slice(1),16);W.fillStyle=(e>>16&255)*.3+(e>>8&255)*.59+(e&255)*.11>178?`#26252c`:`#fff`,W.font=`${wi(700)} ${r*(s.length>1?1.05:1.42)}px ${bi}`,W.textAlign=`left`,W.textBaseline=`alphabetic`,`letterSpacing`in W&&(W.letterSpacing=`0px`);let i=Ai(s);W.fillText(s,t+c/2-i.x,n-i.y)}return c}var Oi=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0}),ki=new Map;function Ai(e){let t=`${W.font}|${e}`,n=ki.get(t);if(n)return n;let r=W.measureText(e),i=-r.actualBoundingBoxLeft,a=r.actualBoundingBoxRight,o=-r.actualBoundingBoxAscent,s=r.actualBoundingBoxDescent;n={x:(i+a)/2,y:(o+s)/2};let c=Math.ceil(a-i)+4,l=Math.ceil(s-o)+4;if(c>4&&l>4&&c<400&&l<400){Oi.canvas.width=c,Oi.canvas.height=l,Oi.font=W.font,Oi.textAlign=`left`,Oi.textBaseline=`alphabetic`,Oi.fillStyle=`#000`,`letterSpacing`in Oi&&(Oi.letterSpacing=`0px`),Oi.fillText(e,2-i,2-o);let t=Oi.getImageData(0,0,c,l).data,r=0,a=0;for(let e=3,n=0;e<t.length;e+=4,n++)r+=t[e],a+=t[e]*(n%c);r>0&&(n.x+=(a/r+.5-2+i-n.x)*ji)}return ki.set(t,n),n}var ji=.3;function Mi(e,t){let n=7.2*t,r=2.5*t,i=Di(e.routes[0],0,0,n,!1);return gi.width=Math.ceil(i+r*2),gi.height=Math.ceil(n*2+r*2),W.shadowColor=`rgba(20,14,10,.5)`,W.shadowBlur=2*t,W.fillStyle=`#fff`,W.beginPath(),W.roundRect(r-1.3*t,r-1.3*t,i+2.6*t,n*2+2.6*t,n+1.3*t),W.fill(),W.shadowBlur=0,Di(e.routes[0],r,r+n,n,!0),_i(gi.width,gi.height)}function Ni(e,t,n){let r=e.routes??[],i=e.kind===`sign`,a=(i?8.2:7.4)*t,o=2.2*t,s=i?r.length>7?Math.ceil(r.length/2):7:r.length>6?Math.ceil(r.length/2):6,c=[];for(let e=0;e<r.length;e+=s)c.push(r.slice(e,e+s));let l=e=>e.reduce((e,t)=>e+Di(t,0,0,a,!1)+o,-o),u=`${wi(600)} ${12*t}px ${bi}`,d=i?vi(e.text,20):[];yi(u,0);let f=d.length?Math.max(...d.map(e=>W.measureText(e).width)):0,p=(i?8:3.5)*t,m=14*t,h=Math.max(f,...c.map(l)),g=3*t,_=Math.ceil(h+p*2+g*2),v=d.length*m+(i?5*t:0),y=Math.ceil(g*2+(i?5*t:p)+v+c.length*(a*2+o)-o+(i?7*t:p));gi.width=_,gi.height=y,yi(u,0),W.shadowColor=`rgba(20,14,10,.45)`,W.shadowBlur=3*t,W.shadowOffsetY=t,W.fillStyle=i?`#222128`:n===`night`?`rgba(24,26,40,.92)`:`rgba(255,251,240,.95)`,W.beginPath(),W.roundRect(g,g,_-g*2,y-g*2,(i?4:10)*t),W.fill(),W.shadowBlur=0,W.shadowOffsetY=0;let b=g+(i?5*t:p);if(i){W.fillStyle=`rgba(255,255,255,.92)`,W.fillRect(g+4*t,g+3*t,_-g*2-8*t,1.1*t),W.fillStyle=`#fff`,b+=2*t;for(let e of d)W.fillText(e,_/2,b+m*.52),b+=m;b+=3*t}for(let e of c){let t=(_-l(e))/2;for(let n of e)t+=Di(n,t,b+a,a,!0)+o;b+=a*2+o}return _i(_,y)}var Pi={face:`Fredoka`,size:100,weight:0,spacing:0,onMap:!0,mapSize:100},Fi={Fredoka:`"Fredoka Variable", ui-rounded, system-ui, sans-serif`,Nunito:`"Nunito Variable", ui-rounded, system-ui, sans-serif`,Quicksand:`"Quicksand Variable", ui-rounded, system-ui, sans-serif`,Figtree:`"Figtree Variable", system-ui, sans-serif`,Bricolage:`"Bricolage Grotesque Variable", system-ui, sans-serif`,System:`system-ui, sans-serif`,Rounded:`ui-rounded, "SF Pro Rounded", system-ui, sans-serif`,Serif:`ui-serif, "New York", Georgia, serif`},Ii={turning:!1,miniature:!0,ghosts:!0},Li=`clay-map-type`,Ri=`clay-map-view-2`,zi=e=>e>0?`+${e}`:String(e),Bi=[{key:`size`,label:`Size`,min:80,max:140,step:5,show:e=>`${e}%`},{key:`weight`,label:`Weight`,min:-200,max:100,step:20,show:zi},{key:`spacing`,label:`Spacing`,min:-4,max:8,step:1,show:zi}],Vi=[{key:`mapSize`,label:`Size`,min:70,max:150,step:5,show:e=>`${e}%`}],Hi=class{relabel;onView;t={...Pi};view={...Ii};el=document.querySelector(`#settings`);constructor(e,t){this.relabel=e,this.onView=t;try{let e=JSON.parse(localStorage.getItem(Ri)??`{}`);for(let t of Object.keys(Ii))typeof e[t]==`boolean`&&(this.view[t]=e[t]);let t=JSON.parse(localStorage.getItem(Li)??`{}`);t.face in Fi&&(this.t.face=t.face),typeof t.onMap==`boolean`&&(this.t.onMap=t.onMap);for(let e of[...Bi,...Vi])t[e.key]>=e.min&&t[e.key]<=e.max&&(this.t[e.key]=t[e.key])}catch{}let n=e=>`<div class="row"><label for="ty-${e.key}">${e.label}</label><input type="range" id="ty-${e.key}" data-k="${e.key}" min="${e.min}" max="${e.max}" step="${e.step}"><output></output></div>`,r=(e,t)=>`<div class="row"><label for="vw-${e}">${t}</label><label class="mark"><input type="checkbox" id="vw-${e}" data-v="${e}"><span></span></label></div>`;this.el.innerHTML=`<h3>Settings<button class="reset">Reset</button></h3><h4>View</h4>${r(`miniature`,`Miniature blur up close`)}${r(`ghosts`,`Ghosts of what stood here`)}${r(`turning`,`Turn and tilt the map`)}<h4>Interface font</h4><div class="faces">${Object.entries(Fi).map(([e,t])=>`<button data-face="${e}" style="font-family:${t.replace(/"/g,`'`)}">${e}</button>`).join(``)}</div>${Bi.map(n).join(``)}
      <h4>Map labels</h4><div class="row"><label for="ty-onMap">Use the interface font</label><label class="mark"><input type="checkbox" id="ty-onMap"><span></span></label></div>${Vi.map(n).join(``)}`,this.el.oninput=e=>{let t=e.target,n=t.dataset.k,r=t.dataset.v;r?this.see({[r]:t.checked}):n?this.set({[n]:+t.value}):t.id===`ty-onMap`&&this.set({onMap:t.checked})},this.el.onclick=e=>{let t=e.target,n=t.closest(`[data-face]`);n&&this.set({face:n.dataset.face}),t.closest(`.reset`)&&(this.set(Pi),this.see(Ii))},this.paint(),t(this.view)}set(e){Object.assign(this.t,e);try{localStorage.setItem(Li,JSON.stringify(this.t))}catch{}this.paint(),this.apply()}see(e){Object.assign(this.view,e);try{localStorage.setItem(Ri,JSON.stringify(this.view))}catch{}this.paint(),this.onView(this.view)}paint(){let e=this.t;this.el.querySelectorAll(`[data-face]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.face===e.face)));for(let t of[...Bi,...Vi]){let n=this.el.querySelector(`#ty-${t.key}`);n.value=String(e[t.key]),n.nextElementSibling.textContent=t.show(e[t.key])}this.el.querySelectorAll(`[data-v]`).forEach(e=>{e.checked=this.view[e.dataset.v]}),this.el.querySelector(`#ty-onMap`).checked=e.onMap}async apply(){let e=this.t,t=document.documentElement.style;t.setProperty(`--font`,Fi[e.face]),t.setProperty(`--fs`,String(e.size/100)),t.setProperty(`--dw`,String(e.weight)),t.setProperty(`--track`,`${e.spacing/100}em`);let n=e.onMap?Fi[e.face]:Fi.Fredoka;await Promise.all([500,600,700].map(e=>document.fonts.load(`${e} 16px ${n}`))).catch(()=>{}),Ci(n,e.mapSize/100,e.onMap?e.weight:0),this.relabel()}},Ui={clear:{cloud:.08,rain:0,snow:0,ground:0,fog:0,wet:0,wind:.4},cloudy:{cloud:.9,rain:0,snow:0,ground:0,fog:.04,wet:0,wind:.7},rain:{cloud:1,rain:.9,snow:0,ground:0,fog:.16,wet:1,wind:1},snow:{cloud:.85,rain:0,snow:.9,ground:.9,fog:.1,wet:.1,wind:.6},fog:{cloud:.6,rain:0,snow:0,ground:0,fog:.9,wet:.3,wind:.2}};function Wi(e,t=new Date){let n=Math.PI/180,r=t.getTime()/864e5+2440587.5-2451545,i=(357.529+.98560028*r)*n,a=(280.459+.98564736*r+1.915*Math.sin(i)+.02*Math.sin(2*i))*n,o=23.439*n,s=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),l=(280.46062+360.98564737*r+e.lon)*n-c,u=e.lat*n;return Math.sin(u)*Math.sin(s)+Math.cos(u)*Math.cos(s)*Math.cos(l)}var Gi=[[0,.8],[.12,.42],[.3,.11],[.37,.06],[.93,-.14],[1,-.5]],Ki=(e,t)=>{let n=1-t,r=Gi.findIndex(n=>t?e>=n[t]:e<=n[t]),i=r<0?Gi.length-1:Math.max(1,r),[a,o]=[Gi[i-1],Gi[i]];return a[n]+(o[n]-a[n])*f((e-a[t])/(o[t]-a[t]),0,1)},qi=Math.PI*2,Ji=class{at;onChange;still=!1;time=`auto`;weather=`auto`;real=Ui.clear;realName=`Clear`;run=null;last=``;constructor(e,t){this.at=e,this.onChange=t;let n=()=>{document.hidden||this.fetch().catch(e=>console.info(`weather`,e.message))};n(),setInterval(n,6e5)}async fetch(){let e=(await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${this.at.lat.toFixed(2)}&longitude=${this.at.lon.toFixed(2)}&current=weather_code,cloud_cover,wind_speed_10m,snow_depth`)).json()).current,t=e.weather_code,n=Math.min(1,e.wind_speed_10m/35),r=(...e)=>e.includes(t),i=r(45,48)?`fog`:r(71,73,75,77,85,86)?`snow`:t>=51?`rain`:e.cloud_cover>60?`cloudy`:`clear`,a=r(51,53,56,61,66,71,80,85),o=Ui[i];this.real={...o,wind:Math.max(.15,n),cloud:i===`clear`||i===`cloudy`?e.cloud_cover/100:o.cloud,rain:o.rain*(a?.5:1),snow:o.snow*(a?.55:1),ground:Math.max(o.ground,Math.min(1,(e.snow_depth??0)*12))},this.realName={clear:`Clear`,cloudy:`Cloudy`,rain:`Rain`,snow:`Snow`,fog:`Fog`}[i],this.onChange()}target(){return this.still?{sun:.8,...Ui.clear}:{sun:{auto:Wi(this.at),day:.8,golden:.11,night:-.5}[this.time],...this.weather===`auto`?this.real:Ui[this.weather]}}race(e,t,n=0){let r=Ki(e.sun,1),i=Ki(this.target().sun,1),a=Math.max(r,i)>.6&&Math.abs(r-i)>.2,o=n||+!!a,s=o?o*Math.ceil(o*e.turn/qi+.4):Math.round(e.turn/qi);this.run={t:0,lasts:t,from:r,turn:e.turn,to:s*qi,dim:e.dim,dusk:a}}step(e,t,n=!1){let r=this.target(),i=1-Math.exp(-t/420),a=`${this.time}`;this.last&&a!==this.last&&!this.still&&!n&&this.race(e,Math.abs(Ki(e.sun,1)-Ki(r.sun,1))>.5?2600:1500),this.last=a;let o=!1,{run:s}=this;if(s){s.t+=t;let n=Math.min(1,s.t/s.lasts),i=.4*n+.6*n*n*(3-2*n),a=Ki(r.sun,1),c=s.from+(a-s.from)*i;e.sun=n<1?Ki(c,0):r.sun;let l=s.dusk?a>s.from?i**1.8:1-(1-i)**1.8:i;e.turn=n<1?s.turn+(s.to-s.turn)*l:0,e.dim=s.dim*(1-i)+(s.dusk?m(.3,.56,c)*(1-m(.68,.97,c)):0),n>=1&&(this.run=null,e.dim=0),o=!0}for(let t of[`sun`,`cloud`,`rain`,`snow`,`ground`,`fog`,`wet`,`wind`]){if(t===`sun`&&s)continue;let n=r[t]-e[t];Math.abs(n)<.002?e[t]=r[t]:(e[t]+=n*i,o=!0)}return o}},Yi=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),Xi=new Map(Object.entries({bodega:`convenience`,liquor:`alcohol wine beverages`,florist:`florist garden_centre`,icecream:`ice_cream`,clothes:`clothes shoes boutique fashion_accessories second_hand charity bag tailor fabric leather bridal shoe_repair`,jewelry:`jewelry jewellery watches`,optician:`optician`,hardware:`hardware doityourself paint trade locksmith electrical plumber tool_hire tiles glaziery`,phones:`mobile_phone electronics computer electronics_repair telecommunication`,bikes:`bicycle e-bike`,pets:`pet veterinary pet_grooming animal_boarding`,salon:`hairdresser beauty nails cosmetics massage perfumery tanning hairdresser_supply beauty_supply wigs`,gym:`fitness_centre sports_centre dance`,laundry:`laundry dry_cleaning`,bank:`bank`,hotel:`hotel`,pharmacy:`pharmacy chemist medical_supply`,doctor:`doctors clinic hospital`,dentist:`dentist`,garage:`car_repair tyres car_parts motorcycle`,gas:`fuel`,carwash:`car_wash`}).flatMap(([e,t])=>t.split(` `).map(t=>[t,e]))),Zi=[[/pizza/,`pizza`],[/bubble tea/,`boba`],[/donut/,`donut`],[/coffee|cafe/,`coffee`],[/bagel/,`bagel`],[/bakery|pastry|dessert|confectionery|chocolate/,`bakery`],[/ice cream|frozen yogurt|gelato/,`icecream`],[/deli|sandwich/,`deli`],[/mexican|taco|burrito|latin|tex mex/,`taco`],[/ramen|noodle|pho|vietnamese|japanese|udon/,`noodles`],[/dumpling|chinese|dim sum|korean/,`dumpling`],[/burger|american/,`burger`],[/seafood|fish|sushi|oyster/,`seafood`],[/steak|barbecue|bbq|grill|kebab|chicken|turkish/,`grill`],[/indian|thai|curry|pakistani|bangladeshi|caribbean|jamaican|ethiopian/,`curry`],[/beer|brewery|pub|biergarten/,`beer`],[/\bbar\b|nightclub|cocktail|distillery/,`bar`],[/book|library/,`books`],[/museum|attraction|aquarium|zoo/,`museum`],[/gallery|arts centre|artwork|\bart\b/,`gallery`],[/theatre|theater/,`theater`],[/music|events venue|record/,`music`],[/cinema/,`cinema`],[/supermarket|greengrocer|market|butcher|cheese|grocery/,`market`],[/garden|park|playground/,`garden`],[/restaurant|fast food/,`restaurant`]],Qi=/restaurant|fast_food|cafe|bar|pub|food|bakery|deli|ice_cream/;function $i(e,t,n=``){let r=Xi.get(e);if(r===`salon`&&/barber|\bcuts?\b|\bfades?\b/i.test(n))return`barber`;if(r)return r;if(e===`deli`&&/grocer|gourmet|market|mart\b|corner|convenience|\bfarm/i.test(n))return`bodega`;let i=(Qi.test(e)?Zi.find(([e])=>t&&e.test(Yi(t)))?.[1]:void 0)??Zi.find(([t])=>t.test(Yi(e)))?.[1]??`shop`;return i===`pizza`&&(e===`fast_food`||/\bslices?\b|99\s*(¢|c\b)|\$1/i.test(n))?`slice`:i}var ea={art:`Art`,film:`Film location`,photo:`Famous photo`,record:`Music history`,writing:`Literary landmark`,grill:`Grill & barbecue`,curry:`Curry & spice`,icecream:`Ice cream`,deli:`Deli & sandwiches`,taco:`Tacos & Mexican`,slice:`Pizza by the slice`,boba:`Bubble tea`,donut:`Donuts`,liquor:`Wine & liquor`,clothes:`Clothing & shoes`,optician:`Eyeglasses`,phones:`Phones & electronics`,bikes:`Bike shop`,pets:`Pets & vets`,salon:`Hair & beauty`,laundry:`Laundry & dry cleaning`,doctor:`Doctor`,garage:`Auto repair`,gas:`Gas station`,carwash:`Car wash`},ta=e=>ea[e]??e[0].toUpperCase()+e.slice(1),na=e=>e.normalize(`NFD`).replace(/[̀-ͯ]/g,``).replace(/[’'`]/g,``).toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),ra={coffee:[`coffee`,`cafe`],cafe:[`cafe`,`coffee`],bookstore:[`books`],bookstores:[`books`],bookshop:[`books`],books:[`books`],drinks:[`bar`,`pub`],cocktails:[`bar`,`cocktail`],beer:[`beer`,`pub`,`brewery`,`biergarten`],breakfast:[`bagel`,`cafe`,`bakery`,`breakfast`],brunch:[`brunch`,`cafe`],tacos:[`taco`,`mexican`],taco:[`taco`,`mexican`],noodles:[`noodle`,`ramen`,`pho`],ramen:[`ramen`],sushi:[`sushi`,`japanese`],dumplings:[`dumpling`,`dim sum`],bbq:[`barbecue`,`bbq`],movies:[`cinema`],movie:[`cinema`],theater:[`theatre`,`theater`],theatre:[`theatre`,`theater`],art:[`gallery`,`arts centre`,`art`,`museum`],museums:[`museum`],groceries:[`supermarket`,`greengrocer`,`market`,`grocery`],grocery:[`supermarket`,`greengrocer`,`grocery`],music:[`music`,`jazz`,`concert`],icecream:[`ice cream`],bakeries:[`bakery`],bars:[`bar`,`pub`],restaurants:[`restaurant`],pharmacy:[`pharmacy`],hotels:[`hotel`],bagels:[`bagel`],burgers:[`burger`],parks:[`park`],gardens:[`garden`],galleries:[`gallery`],food:[`restaurant`,`fast food`],bodega:[`bodega`,`convenience`],bodegas:[`bodega`,`convenience`],slice:[`slice`,`pizza`],slices:[`slice`,`pizza`],donuts:[`donut`],boba:[`boba`,`bubble tea`],doctor:[`doctor`,`clinic`],doctors:[`doctor`,`clinic`],dentist:[`dentist`],vet:[`veterinary`],drugstore:[`pharmacy`,`chemist`],gas:[`gas`,`fuel`],mechanic:[`garage`,`car repair`],auto:[`garage`,`car repair`,`car parts`],tires:[`tyres`,`garage`],laundromat:[`laundry`],barber:[`barber`],haircut:[`barber`,`hairdresser`],nails:[`nails`,`beauty`],gym:[`gym`,`fitness`],liquor:[`alcohol`,`wine`,`liquor`],wine:[`wine`,`alcohol`],flowers:[`florist`],glasses:[`optician`],shoes:[`shoes`],clothes:[`clothes`],bank:[`bank`]},ia=e=>{let t=e.replace(/_/g,` `).replace(/;\s*/g,`, `);return t?t[0].toUpperCase()+t.slice(1):``},aa=class{scene;net;cards;hoods;mpw;base;version;index=[];gone=[];ready=null;areas;constructor(e,t,n,r,i,a,o){this.scene=e,this.net=t,this.cards=n,this.hoods=r,this.mpw=i,this.base=a,this.version=o,this.areas=[...r,...e.labels.filter(e=>e.kind===`hood`).map(e=>({name:e.text,x:e.x,y:e.y}))]}load(){return this.ready??=(async()=>{let e=await(await fetch(`${this.base}/pois.json?v=${this.version}`)).json();for(let e of this.scene.nodes){let t=e.data,n=this.cards[t.id];if(e.temporary||e.local||t.kind===`ghost`)continue;let r=t.station===void 0?null:this.net.stations[t.station],i=t.kind===`station`?`${r.kind===`ferry`?`Ferry landing`:`Station`} · ${r.routes.map(e=>this.net.routes.get(e)?.name??e).join(` `)}`:t.kind===`landmark`?`Landmark`:t.venue?ta(t.venue):``;this.index.push({hit:{key:t.id,name:t.name,sub:i,x:t.x,y:t.y,score:0,node:e},name:na(t.name),what:na([t.venue??``,...n?.tags??[],n?.hood??``,t.kind===`landmark`?`landmark`:``].join(` `)),boost:t.kind===`station`?.6:1.3})}for(let e of this.hoods)this.index.push({hit:{key:`h-${e.name}`,name:e.name,sub:`${e.town?`Town`:`Neighborhood`} · ${e.borough}`,x:e.x,y:e.y,score:0,hood:e},name:na(e.name),what:``,boost:1.6});e.items.forEach(([t,n,r,i,a],o)=>{let s=e.kinds[n],c=e.details[r],l=$i(s,c,t);this.index.push({hit:{key:e.ids[o],name:t,sub:c?ia(c):l===`shop`||l===`garden`?ia(s):ta(l),x:i,y:a,score:0,poi:{kind:s,detail:c,pin:l,website:e.sites[o]??``,address:e.addresses[o]??``}},name:na(t),what:na(`${s} ${c} ${l} ${ta(l)}`),boost:0})})})()}run(e,t,n,r){let i=na(e);if(i.length<2)return[];this.gone.length||(this.gone=this.scene.nodes.filter(e=>e.data.kind===`ghost`).map(e=>({hit:{key:e.data.id,name:e.data.name,sub:`Gone`,x:e.data.x,y:e.data.y,score:0,node:e},name:na(e.data.name),what:``,boost:-.5})));let a=i.split(` `),o=[],s=a.map(e=>ra[e]??ra[e.replace(/s$/,``)]??[e]);for(let e of this.scene.ghosts?[...this.index,...this.gone]:this.index){let c=e.boost,l=s.every(t=>t.some(t=>` ${e.what} `.includes(` ${t}`)));if(l&&(c+=2.6),e.name===i)c+=l?3:6;else if(`${e.name} `.startsWith(`${i} `))c+=3;else if(` ${e.name} `.includes(` ${i} `))c+=2.2;else if(e.name.startsWith(i))c+=1.4;else if(!l){let t=!0;for(let n=0;n<a.length&&t;n++)` ${e.name}`.includes(` ${a[n]}`)?c+=.9:s[n].some(t=>` ${e.what}`.includes(` ${t}`))?c+=1.1:t=!1;if(!t)continue}let u=Math.hypot(e.hit.x-t,e.hit.y-n)/r;c-=Math.min(4,u*.9),o.push({...e.hit,score:c})}o.sort((e,t)=>t.score-e.score);let c=o.slice(0,48);for(let e of c)e.hood||(e.sub=[e.sub,e.node&&this.cards[e.key]?.hood||this.area(e.x,e.y),e.poi?.address??this.cards[e.key]?.address?.split(`,`)[0]].filter(Boolean).join(` · `));let l=new Map,u=e=>`${na(e.name)}|${e.sub}`;for(let e of c)l.set(u(e),(l.get(u(e))??0)+1);let d=new Set(c.filter(e=>l.get(u(e))>1));for(let e of d)e.sub+=` · ${(Math.hypot(e.x-t,e.y-n)*this.mpw/1609).toFixed(1)} mi away`;return c}area(e,t){let n=``,r=1e-4;for(let i of this.areas){let a=Math.hypot(i.x-e,i.y-t);a<r&&(r=a,n=i.name)}if(n)return n;r=4e-4;for(let i of this.scene.labels)if(i.kind===`city`){let a=Math.hypot(i.x-e,i.y-t);a<r&&(r=a,n=i.text)}return n}},oa=()=>innerWidth<=640,sa=matchMedia(`(prefers-reduced-motion: reduce)`),ca=(e,t,n)=>Math.max(t,Math.min(n,e)),la=class{el;onDismiss=()=>{};at=null;room=null;drag=null;constructor(e){this.el=e,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),addEventListener(`resize`,()=>this.place())}get open(){return!this.el.hidden}hide(){this.el.hidden=!0}box(){let e=this.el;return{left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight,width:e.offsetWidth}}show(e,t,n){let r=!this.open;this.el.innerHTML=`<header>${e}</header><div class="body">${t}</div>`,this.el.hidden=!1,this.place(),this.pop(r,n)}pop(e,t){if(sa.matches)return;let n=this.box(),r=t?ca(t[0]-n.left,-60,n.width+60):n.width/2,i=t?ca(t[1]-n.top,-60,n.bottom-n.top+60):n.bottom-n.top;this.el.style.transformOrigin=`${r}px ${i}px`,this.el.getAnimations().forEach(e=>e.cancel()),e?this.el.animate([{transform:`scale(.62)`,opacity:0},{opacity:1,offset:.3},{transform:`scale(1.035)`,offset:.55},{transform:`scale(.992)`,offset:.78},{transform:`none`,opacity:1}],{duration:420,easing:`cubic-bezier(.25,.8,.4,1)`}):this.el.animate([{transform:`scale(.975)`},{transform:`scale(1.006)`,offset:.55},{transform:`none`}],{duration:240,easing:`ease-out`})}place(){let e=this.el.style;if(oa()||!this.at){e.left=e.top=e.bottom=e.right=e.maxHeight=``;let t=innerHeight*.78;this.el.classList.toggle(`shut`,oa()&&this.room===0),e.setProperty(`--room`,this.room===null?``:`${ca(this.room,0,t)}px`);return}e.right=`auto`;let t=this.el.offsetWidth;this.at.x=ca(this.at.x,8-t*.5,innerWidth-t*.5),this.at.y=ca(this.at.y,8,Math.max(8,innerHeight-70)),e.left=`${this.at.x}px`,e.top=`${this.at.y}px`,e.bottom=`auto`,e.maxHeight=`${Math.min(560,Math.max(180,innerHeight-this.at.y-12))}px`}down=e=>{let t=e.target;if(e.button!==0||!t.closest(`header`)||t.closest(`button, label, a`))return;e.preventDefault(),this.el.setPointerCapture(e.pointerId);let n=this.box(),r=this.el.querySelector(`.body`);this.drag={id:e.pointerId,px:e.clientX,py:e.clientY,x:n.left,y:n.top,room:r.offsetHeight,natural:r.scrollHeight,lastY:e.clientY,lastT:e.timeStamp,v:0},this.el.getAnimations().forEach(e=>e.finish()),this.el.classList.add(`dragging`)};move=e=>{let t=this.drag;if(t&&e.pointerId===t.id){if(oa()){let n=t.room-(e.clientY-t.py),r=Math.max(1,e.timeStamp-t.lastT);t.v=t.v*.6+(e.clientY-t.lastY)/r*.4,t.lastY=e.clientY,t.lastT=e.timeStamp;let i=this.el.querySelector(`.body`);i.style.height=`${ca(n,0,Math.min(t.natural,innerHeight*.78))}px`,i.style.maxHeight=`none`,i.style.padding=`2px 18px 0`,this.el.style.transform=n<0?`translateY(${-n}px)`:``}else this.at={x:t.x+e.clientX-t.px,y:t.y+e.clientY-t.py},this.place()}};up=e=>{let t=this.drag;if(!t||e.pointerId!==t.id||(this.drag=null,this.el.classList.remove(`dragging`),!oa()||Math.abs(e.clientY-t.py)<4&&Math.abs(t.v)<.05))return;let n=this.el.querySelector(`.body`),r=t.room-(e.clientY-t.py),i=n.offsetHeight,a=innerHeight,o=r-t.v*160;if(n.style.height=n.style.maxHeight=n.style.padding=``,this.el.style.transform=``,o<-70||r<40&&t.v>.5){this.onDismiss();return}let s=[0,Math.min(t.natural,a*.34),Math.min(t.natural,a*.78)];this.room=s.reduce((e,t)=>Math.abs(t-o)<Math.abs(e-o)?t:e),this.place();let c=n.offsetHeight;!sa.matches&&i!==c&&n.animate([{height:`${i}px`,maxHeight:`none`},{height:`${c}px`,maxHeight:`none`}],{duration:220,easing:`cubic-bezier(.2,.9,.3,1)`})}},G=e=>document.querySelector(e),K=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),ua={art:`Art`,film:`Film location`,tv:`TV location`,photo:`Famous photo`,record:`Music history`,writing:`Literary landmark`},da=class{city;r;cam;input;live;skies;dirty;travel;searching;sheet=new la(G(`#sheet`));box=G(`#q`);list=G(`#results`);tip=G(`#tip`);selected=null;station=null;reach=null;hovered=null;mouse=null;toasting=0;pending=0;search;hits=[];ticking=null;mpw;focus=0;constructor(e,t,n,r,i,o,s,c,l,u){this.city=e,this.r=n,this.cam=r,this.input=i,this.live=o,this.skies=s,this.dirty=c,this.travel=l,this.searching=u,this.mpw=a(n.manifest.center[1]),this.search=this.enter(n,t),i.onTap=(e,t)=>this.tap(e,t),i.onDoubleTap=()=>clearTimeout(this.pending),i.onHover=(e,t,n)=>{n===`mouse`&&this.hover(e,t)},G(`#map`).addEventListener(`pointerleave`,()=>{this.tip.hidden=!0,this.mouse=null}),this.box.onfocus=()=>{this.search.load().then(()=>this.query()),this.searching().then(()=>{document.activeElement===this.box&&this.query()})},this.box.oninput=()=>this.query(),this.box.onkeydown=e=>{e.key===`Enter`&&this.hits[0]&&(this.open(this.hits[0]),this.box.blur()),e.key===`Escape`&&this.clearSearch()},G(`#clear`).onclick=()=>this.clearSearch(),this.list.onclick=e=>{let t=e.target.closest(`[data-i]`);t&&(this.open(this.hits[+t.dataset.i]),this.box.blur())},addEventListener(`keydown`,e=>{e.key===`Escape`&&this.close(),e.key!==`k`||e.metaKey||e.ctrlKey||e.target.closest?.(`input`)||this.copyId()}),this.sheet.el.onclick=e=>this.sheetClick(e),this.sheet.el.addEventListener(`error`,e=>{e.target instanceof HTMLImageElement&&e.target.remove()},!0),this.sheet.onDismiss=()=>this.close(),setInterval(()=>this.tick(),4e3),this.skyPanel(),this.cityPanel(),this.yearPanel()}enter(e,t){e!==this.r&&(this.close(),this.hovered=null,this.mouse=null,this.hits=[],this.list.hidden=!0,this.box.value=``),this.r=e,this.asked=``;let n=e.manifest;return this.search=new aa(e.scene,e.net,n.cards,n.hoods,this.mpw,t,n.version),this.restoreMarks(),G(`#skybtn`).hidden=!!e.era,this.openPanel(null),this.year(),this.search}tap(e,t){this.tip.hidden=!0,clearTimeout(this.pending),this.openPanel(null),this.list.hidden=!0;let n=this.r.pickLabel(e,t),r=n&&n.kind!==`hood`&&n.kind!==`park`&&n.kind!==`city`?this.r.nodeOf(n):null,i=this.r.scene.pick(e,t),a=this.mover(e,t);if(r)return this.select(r);if(a&&(!i||a.d<9))return this.ride(a.v,e,t);if(i)return this.select(i);let o=this.r.tracks,s=this.cam.toMercator(e,t),c=!i&&o?n?.kind===`stop`?{station:o.station(n),lines:o.lines(o.station(n))}:o.pick(s[0],s[1],1/this.cam.worldSize,this.cam.zoom):null;if(c)return this.showTrack(c.station?.name??null,c.lines);if(n?.kind===`hood`){let e=this.r.manifest.hoods.find(e=>e.name===n.text);return e?this.showHood(e):this.showArea(n)}if(n?.kind===`park`)return this.showArea(n);if(this.selected||this.sheet.open){this.close();return}let[l,u]=this.cam.toMercator(e,t);this.pending=window.setTimeout(()=>this.drop(l,u),280)}hover(e,t){this.mouse=[e,t];let n=this.r.scene.pick(e,t);n!==this.hovered&&(this.hovered&&(this.hovered.hovered=!1),this.hovered=n,n&&(n.hovered=!0),this.dirty());let r=``,i=n?null:this.mover(e,t);if(G(`#map`).style.cursor=n||i?`pointer`:``,n&&this.reach&&n.data.station!==void 0&&n.data.station!==this.station)r=`<b>${K(n.data.name)}</b>${this.trip(this.reach.get(n.data.station))}`;else if(n)r=n.selected?``:`<b>${K(n.data.name)}</b>`;else if(i){let e=i.v.kind===`train`?this.trainCalls(i.v.id):null;r=e?.length?`<b>${K(i.v.label)}</b><span>to ${K(e[e.length-1].name)}</span><span>${K(e[0].name)} ${this.eta(e[0].t)}</span>`:`<b>${K(i.v.label)}</b>`}if(this.tip.hidden=!r,r){this.tip.innerHTML=r;let n=this.tip.offsetWidth;this.tip.style.transform=`translate(${Math.min(e+14,innerWidth-n-8)}px, ${Math.max(8,t-this.tip.offsetHeight-12)}px)`}}idAt(e,t){let n=this.r.scene.pick(e,t),r=n?null:this.mover(e,t)?.v;if(n)return`${n.data.kind}:${n.data.id}`;if(r)return r.id.startsWith(`${r.kind}:`)?r.id:`${r.kind}:${r.id}`;let i=this.r.pickThing(this.cam,e,t);return i?`${i.name}@${i.lat.toFixed(6)},${i.lon.toFixed(6)}`:``}async copyId(){let e=this.mouse&&this.idAt(...this.mouse);e&&this.toast(await navigator.clipboard.writeText(e).then(()=>`Copied ${e}`,()=>`Couldn’t copy ${e}`))}say(e){G(`#say`).textContent=e}toast(e,t=1800){let n=G(`#toast`);n.hidden=!0,n.offsetWidth,n.textContent=e,n.hidden=!1,clearTimeout(this.toasting),this.toasting=window.setTimeout(()=>{n.hidden=!0},t)}mover(e,t){let n=null;for(let r of this.r.life.drawn)for(let i=0;i<r.cars.length;i+=2){let[a,o]=this.screen(r.cars[i],r.cars[i+1],r.up),s=Math.max(0,Math.hypot(a-e,o-r.top*.35-t)-r.reach*.5);s<11&&(!n||s<n.d)&&(n={v:r,d:s})}return n}screen(e,t,n=0){let[r,i]=v(this.cam.viewProj(!1),e,t,this.cam.heightAt(e,t)+n,this.cam.width,this.cam.height);return[r,i]}trip(e){if(!e)return`<span>No connection found</span>`;let t=e.legs.map(e=>this.bullet(e.route)).join(`<i>›</i>`);return`<span>about ${Math.max(1,Math.round(e.minutes))} min · ${e.stops} stop${e.stops===1?``:`s`} · ${e.transfers?`${e.transfers} transfer${e.transfers>1?`s`:``}`:`direct`}</span><span class="bullets">${t}</span>`}bullet(e){let t=this.r.net.routes.get(e);if(!t)return``;let n=parseInt(t.color.slice(1),16),r=(n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11;return`<em class="${t.mode}" style="background:${t.color};color:${r>178?`#26252c`:`#fff`}"><span>${K(t.name)}</span></em>`}deselect(){this.selected&&(this.selected.selected=!1),this.selected=null,this.r.life.selected=null,this.ticking=null,this.station!==null&&(this.station=null,this.reach=null,this.r.focusStation(null),this.focus=0)}close(){this.deselect(),this.sheet.hide(),this.tip.hidden=!0,this.dirty()}select(e){let t=this.reach,n=this.station;this.deselect(),this.selected=e,e.selected=!0;let r=e.data,i=this.r.manifest.cards[r.id],a=``,o=``;if(r.station!==void 0){this.station=r.station,this.reach=this.r.net.reach(r.station),this.r.focusStation(r.station),this.focus=1;let e=this.r.net.stations[r.station];o=this.city.stations[e.kind];let i=[...this.reach].filter(([,e])=>e.transfers===0&&e.stops).length,s=[...this.reach].filter(([,e])=>e.minutes<=30).length-1;if(a+=`<p class="bullets big">${e.routes.map(e=>this.bullet(e)).join(``)}</p>${this.before(r)}`,t&&n!==null&&n!==r.station){let e=t.get(r.station);a+=`<p class="trip">From <b>${K(this.r.net.stations[n].name)}</b> ${this.trip(e)}</p>`}let c=r.station,l=this.city.id===`sf`?e.routes.filter(e=>e.length>2):[];l.length&&(a+=`<p>BART ${K(l.join(`, `))}</p>`),this.city.live&&(this.ticking=()=>this.arrivals(c),a+=`<div class="live">${this.arrivals(c)}</div>`),a+=`<p class="note">${i} stations on a one-seat ride (bright lines), ${s} within 30 minutes. Fainter lines are one change away.${this.city.live?``:` Times come from the timetable.`}<span class="hover"> Point at any stop for travel time.</span></p>`}else o=r.kind===`ghost`?`Gone · ${this.r.gone(r.id).years}`:i?.work?[i.hood,ua[i.work.kind]].filter(Boolean).join(` · `):r.kind===`landmark`?i?.built?`Landmark · ${i.built}`:`Landmark`:r.id.startsWith(`drop-`)?`Dropped pin`:[i?.hood,r.venue?ta(r.venue):``].filter(Boolean).join(` · `);if(i){let e=i.work,t=e&&i.links[0]?.image?i.links[0]:null;t&&(a+=`<a class="still" href="${K(t.url)}" target="_blank" rel="noopener noreferrer"><img src="${K(t.image)}" alt="" referrerpolicy="no-referrer"><span>${K(t.source)}</span></a>`),e&&(a+=`<p class="work"><b>${K(e.title)}</b> ${K(e.by)}, ${K(e.year)}</p>`),a+=`<p>${K(i.blurb)}</p>`,a+=this.before(r),i.address&&(a+=`<p class="note">${K(i.address)}</p>`);let n=r.kind===`ghost`?this.r.gone(r.id):null,o=n&&dr.find(e=>e.id===n.era);o&&(a+=`<p class="away"><button class="then" data-year="${o.id}" data-open="${K(n.as)}">See it in ${o.year}</button></p>`),n||(a+=this.placeLinks(r,i.address??``,i.website??``)),a+=this.lodgers(r),i.links.length&&(a+=`<ul class="links">${i.links.map(e=>`<li><a href="${K(e.url)}" target="_blank" rel="noopener noreferrer">${e.image&&e!==t?`<img src="${K(e.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:``}<b>${K(e.title)}</b><span>${K(e.source)}</span></a></li>`).join(``)}</ul>`)}else r.station===void 0&&(a+=this.before(r),r.id.startsWith(`p-`)?a+=`${r.address?`<p>${K(r.address)}</p>`:``}${this.placeLinks(r,r.address??``,r.website??``)}<p class="note">Listed in OpenStreetMap.</p>`:a+=this.placeLinks(r,``,``),a+=this.lodgers(r)+this.around(r.x,r.y,r.id));this.show(o,r.name,a,r.kind===`ghost`?null:e,e.seen?[e.sx,(e.sy+e.top)/2]:null),requestAnimationFrame(()=>this.reveal(r.x,r.y)),this.dirty()}get showing(){return this.sheet.open}openId(e){let t=this.r.scene.byId.get(e);t&&this.select(t)}before(e){return this.r.before(e).map(({ghost:e,beside:t})=>`<p class="before">${t?`Stood beside it once`:`Stood here before`}: <button class="link" data-node="${K(e.id)}">${K(e.name)}</button>, ${K(e.years)}</p>`).join(``)}lodgers(e){let t=this.r.scene.occupants(e),n=([e,t,n])=>`<li data-node="${K(e)}"><b>${K(t)}</b><i>${K(ta(n))}</i></li>`;return t.length?`<h3>${e.kind===`landmark`?`Inside`:`Also in this building`}</h3><ul class="near">${t.slice(0,8).map(n).join(``)}</ul>${t.length>8?`<details><summary>${t.length-8} more</summary><ul class="near">${t.slice(8).map(n).join(``)}</ul></details>`:``}`:``}placeLinks(e,t,n){let a=`${i(e.y).toFixed(6)},${r(e.x).toFixed(6)}`,o=e.id.startsWith(`drop-`),s=[...this.r.manifest.hoods].sort((t,n)=>Math.hypot(t.x-e.x,t.y-e.y)-Math.hypot(n.x-e.x,n.y-e.y))[0],c=this.city.locality(s?.borough??``,r(e.x),i(e.y)),l=t&&!/,/.test(t)?`${t}, ${c}`:t||c,u=`${e.name}, ${l}`,d=o?a:u,f=o?`ll=${a}&q=Dropped%20pin`:`q=${encodeURIComponent(e.name)}&sll=${a}${t?`&address=${encodeURIComponent(l)}`:``}`,p=``;try{p=new URL(n).host.replace(/^www\./,``)}catch{}let m=(e,t)=>`<a href="${K(e)}" target="_blank" rel="noopener noreferrer">${K(t)}</a>`;return this.r.era?``:`<p class="away">${p?m(n,p):``}${m(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d)}`,`Google Maps`)}${m(`https://maps.apple.com/?${f}`,`Apple Maps`)}</p>`}reveal(e,t){if(this.input.flying||!this.sheet.open)return;let[n,r]=this.cam.toWorld(e,t),[i,a]=this.screen(n,r),o=this.sheet.box(),s=this.cam.width,c=this.cam.height,l=i>o.left-40&&i<o.right+40&&a>o.top-40&&a<o.bottom+40,u=i<40||i>s-40||a<90||a>c-40;(l||u)&&this.go(e,t,this.cam.zoom)}go(e,t,n,r){let i=this.uncovered(),a=Math.max(this.cam.minZoom,Math.min(this.cam.maxZoom,n)),o=i.x1-i.x0,s=i.y1-i.y0,c=r?.data.host,l=r?this.r.scene.hosted(r.data,a):0;if(r&&(c||r.data.base!==void 0)){let n=(l?F:3.1)*this.r.scene.unit(r,a,this.mpw)/(512*2**a);e-=Math.sin(r.data.rot)*n,t-=Math.cos(r.data.rot)*n}let u=c&&l?Math.min(s*.3,(A(c,a,this.mpw).roof+3*this.r.scene.unit(r,a,this.mpw))*Math.sin(this.cam.pitch)):r&&!r.data.span?Math.min(s*.22,r.data.height*this.r.scene.unit(r,a,this.mpw)*Math.sin(this.cam.pitch)/2):0,[d,f]=this.cam.centerFor([e,t],a,i.x0+o/2,i.y0+s/2+u);this.input.flyTo(d,f,a)}uncovered(){let e=this.cam.width,t=this.cam.height,n=[G(`#bar`),this.list].filter(e=>!e.hidden).map(e=>{let t=e.getBoundingClientRect();return{left:t.left,top:t.top,right:t.right,bottom:t.bottom}});this.sheet.open&&n.push(this.sheet.box());let r=[0,e,...n.flatMap(e=>[e.left,e.right])],i=[0,t,...n.flatMap(e=>[e.top,e.bottom])],a={x0:0,y0:0,x1:e,y1:t},o=0;for(let e of r)for(let t of r)for(let r of i)for(let s of i){let i=Math.max(0,t-e)*Math.max(0,s-r);i>o&&!n.some(n=>n.left<t&&n.right>e&&n.top<s&&n.bottom>r)&&(o=i,a={x0:e,y0:r,x1:t,y1:s})}return a}arrivals(e){let t=this.r.net.stations[e],n=this.live.data.now(),r=[],i=new Set(t.stops.flatMap(e=>[`${e}N`,`${e}S`]));for(let t of this.live.data.trips)for(let a of t.stops)if(i.has(a.id)&&a.arr>n-20&&a.arr<n+1800){let i=t.stops[t.stops.length-1].id.replace(/[NS]$/,``),o=this.r.net.stationOf.get(i);r.push({r:t.route===`FX`?`F`:t.route.replace(`X`,``),t:(a.arr-n)/60,to:o===void 0||o===e?`Last stop`:this.r.net.stations[o].name})}return r.sort((e,t)=>e.t-t.t),r.length?`<table>${r.slice(0,6).map(e=>`<tr><td>${this.bullet(e.r)}</td><td>${K(e.to)}</td><td>${e.t<.7?`now`:`${Math.round(e.t)} min`}</td></tr>`).join(``)}</table>`:``}around(e,t,n=``){let r=this.mpw,i=n=>Math.hypot(n.x-e,n.y-t)*r,a=[...this.r.manifest.hoods].sort((e,t)=>i(e)-i(t))[0],o=this.r.scene.labels.filter(e=>e.kind===`park`).sort((e,t)=>i(e)-i(t))[0],s=this.r.net.stations.map(e=>({s:e,d:i(e)})).sort((e,t)=>e.d-t.d).slice(0,3).filter(e=>e.d<1800),c=this.r.scene.nodes.filter(e=>!e.temporary&&!e.local&&e.data.kind!==`station`&&e.data.kind!==`ghost`&&e.data.id!==n).map(e=>({n:e,d:i(e.data)})).sort((e,t)=>e.d-t.d).slice(0,5).filter(e=>e.d<900),l=``;return a&&i(a)<2500&&(l+=`<p>In or near <button class="link" data-hood="${K(a.name)}">${K(a.name)}</button>${o&&i(o)<300?`, by ${K(o.text)}`:``}.</p>`),s.length&&(l+=`<ul class="near">${s.map(e=>`<li data-node="${this.r.manifest.nodes[e.s.node].id}"><b>${K(e.s.name)}</b><span class="bullets">${e.s.routes.slice(0,7).map(e=>this.bullet(e)).join(``)}</span><i>${Math.max(1,Math.round(e.d/80))} min walk</i></li>`).join(``)}</ul>`),c.length&&(l+=`<ul class="near">${c.map(e=>`<li data-node="${K(e.n.data.id)}"><b>${K(e.n.data.name)}</b><i>${Math.max(1,Math.round(e.d/80))} min walk</i></li>`).join(``)}</ul>`),l||`<p class="note">Nothing notable nearby.</p>`}drop(e,t){let n=this.r.scene.add(`drop-${e.toFixed(8)}-${t.toFixed(8)}`,`Dropped pin`,`pin-drop`,e,t);this.select(n)}showHood(e){this.deselect();let t=this.mpw,n=this.r.scene.nodes.filter(e=>!e.temporary&&!e.local&&e.data.kind!==`station`&&e.data.kind!==`ghost`).map(n=>({n,d:Math.hypot(n.data.x-e.x,n.data.y-e.y)*t,named:this.r.manifest.cards[n.data.id]?.hood===e.name})).filter(e=>e.named||e.d<900).sort((e,t)=>Number(t.named)-Number(e.named)||e.n.data.rank-t.n.data.rank||e.d-t.d).slice(0,7),r=`<p>${K(e.blurb)}</p>`;for(let t of e.facts)r+=`<p class="fact">${K(t)}</p>`;n.length&&(r+=`<ul class="near">${n.map(e=>`<li data-node="${K(e.n.data.id)}"><b>${K(e.n.data.name)}</b><i>${K(e.n.data.kind===`landmark`?`Landmark`:e.n.data.venue?ta(e.n.data.venue):``)}</i></li>`).join(``)}</ul>`),e.links?.length&&(r+=`<ul class="links">${e.links.map(e=>`<li><a href="${K(e.url)}" target="_blank" rel="noopener noreferrer"><b>${K(e.title)}</b><span>${K(e.source)}</span></a></li>`).join(``)}</ul>`),this.show(`${e.town?`Town`:`Neighborhood`} · ${e.borough}`,e.name,r,null,null),this.dirty()}showTrack(e,t){let n=this.r.era?.year??``,r={subway:`Subway`,el:`Elevated railway`,rail:`Railroad`,street:+n<1900?`Horsecar line`:+n<1930?`Streetcar line`:`Trolley line`,road:`Road`}[t[0].kind];this.deselect(),this.show(e?`Station · ${n}`:`${r} · ${n}`,e??t[0].name,t.map(t=>`<p class="status">${e?`<b>${K(t.name)}</b><br>`:``}${K(t.note)}</p>`).join(``),null,null),this.dirty()}showArea(e){this.deselect(),this.show(e.kind===`park`?`Park`:`Neighborhood`,e.text,this.around(e.x,e.y),null,null),this.dirty()}show(e,t,n,r,i){this.sheet.show(`<div class="titles"><small>${K(e)}</small><h2>${K(t)}</h2></div><button class="x" aria-label="Close">×</button>`,`${r?`<label class="mark"><input type="checkbox" ${r.marked?`checked`:``}><span></span>Mark</label>`:``}${n}`,i);let a=this.sheet.el.querySelector(`.mark input`);a&&r&&(a.onchange=()=>{r.marked=a.checked,this.saveMarks(),this.dirty()})}tick(){let e=this.sheet.el.querySelector(`.live`);if(!this.ticking||!e||!this.sheet.open||document.hidden)return;let t=this.ticking();e.innerHTML!==t&&(e.innerHTML=t)}eta(e){let t=(e-this.live.data.now())/60;return t<.7?`now`:`${Math.round(t)} min`}clock(e){return new Date(e*1e3).toLocaleTimeString([],{hour:`numeric`,minute:`2-digit`,timeZone:this.city.timeZone})}stopName(e){let t=this.r.net.stationAt(e);return t===void 0?``:this.r.net.stations[t].name}trainCalls(e){let t=this.live.data.trips.find(t=>t.id===e),n=this.live.data.now();return t?t.stops.filter(e=>Math.max(e.arr,e.dep)>n).map(e=>({name:this.stopName(e.id),t:Math.max(e.arr,0),stop:e.id})).filter(e=>e.name):[]}calls(e,t,n=40){return`<ol class="calls">${e.slice(0,n).map((e,n)=>{let r=e.stop?this.r.net.stationAt(e.stop):void 0,i=r===void 0?null:this.r.net.stations[r],a=i?i.routes.filter(e=>e!==t).slice(0,6).map(e=>this.bullet(e)).join(``):``;return`<li${i?` data-node="${K(this.r.manifest.nodes[i.node].id)}"`:``}${n===0?` class="next"`:``}><b>${K(e.name)}</b><span class="bullets">${a}</span><i>${this.eta(e.t)}</i><time>${this.clock(e.t)}</time></li>`}).join(``)}</ol>${e.length>n?`<p class="note">and ${e.length-n} more stops, ending at ${K(e[e.length-1].name)}</p>`:``}`}ride(e,t,n){this.deselect(),this.r.life.selected=e.id;let r=this.r.net.routes.get(e.route)?.color??`#2464b0`,i=(e,i,a)=>this.show(e,i,`<div class="live" style="--route:${r}">${a}</div>`,null,[t,n]),a=t=>{let n=()=>t().then(t=>{this.r.life.selected===e.id&&(r=t,this.tick())}).catch(()=>{this.r.life.selected===e.id&&(r=`<p class="note">Couldn’t reach the live feed just now.</p>`,this.tick())}),r=`<p class="note">Looking up its stops…</p>`,i=performance.now();return this.ticking=()=>(performance.now()-i>2e4&&(i=performance.now(),n()),r),n(),r};if(e.kind===`bygone`)i(`${this.r.era?.year??``}`,e.label,`<p class="status">${K(e.note??``)}</p>`);else if(e.kind===`plane`){let t=null,n=this.live.planeInfo.get(e.id)?.call??``;this.live.route(n).then(n=>{n&&this.r.life.selected===e.id&&(t=n,this.tick())}).catch(()=>{}),this.ticking=()=>{let n=this.live.data.vehicles.get(e.id),r=this.live.planeInfo.get(e.id);if(!n||!r)return`<p class="note">This plane has flown out of range.</p>`;let i=e=>`<b>${K(e.place)}</b>${e.code&&e.code!==e.place?` (${K(e.code)})`:``}`,a=t&&oi(t,r.at)?`<p class="status">From ${i(t.from)} to ${i(t.to)}</p>`:``,o=[`north`,`northeast`,`east`,`southeast`,`south`,`southwest`,`west`,`northwest`][Math.round(r.track/45)%8];return`${a}<p class="status">${n.up?`<b>${(Math.round(n.up/100)*100).toLocaleString(`en-US`)} ft</b> up, heading ${o} at ${Math.round(r.knots*1.15078)} mph`:`On the ground`}</p>${r.type?`<p>${K(r.type)}</p>`:``}<p class="note">Live from <a href="https://www.adsb.lol" target="_blank" rel="noopener">adsb.lol</a>, <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>${a?`. Route is the usual one for this flight number, from <a href="https://www.adsbdb.com" target="_blank" rel="noopener">adsbdb</a>`:``}</p>`},i(`Plane`,e.label,this.ticking())}else if(e.kind===`train`){let t=this.trainCalls(e.id),n=this.r.net.routes.get(e.route),r=t[t.length-1]?.name;this.ticking=()=>{let t=this.trainCalls(e.id);if(!t.length)return`<p class="note">This train has finished its run.</p>`;let n=this.live.data.trips.find(t=>t.id===e.id),r=this.live.data.now(),i=n.stops.findIndex(e=>Math.max(e.arr,e.dep)>r),a=i>=0&&n.stops[i].arr<=r;return`<p class="bullets big">${this.bullet(e.route)}</p><p class="status">${a?`At`:`Next`} <b>${K(t[0].name)}</b>${a?``:`, ${this.eta(t[0].t)===`now`?`arriving now`:`in ${this.eta(t[0].t)}`}`}</p>${this.calls(t,e.route)}`},i(`Subway train`,`${n?.name??e.route} train${r?` to ${r}`:``}`,this.ticking())}else if(e.id.startsWith(`si:`)){let t=e.id.slice(3);this.ticking=()=>{let n=this.live.data.now(),r=n/60%30,i=n+(25-r)*60,a=n+(30-r)*60,o=this.stopName(t),s=this.stopName(t===`fStGeorge`?`fWhitehall`:`fStGeorge`),c=r<25?[{name:o,t:i,stop:t}]:[];return`<p class="status">${r<25?`Crossing to <b>${K(o)}</b>`:`Docked at <b>${K(o)}</b>, leaving in ${this.eta(a)}`}</p>${this.calls([...c,{name:s,t:a+1500,stop:t===`fStGeorge`?`fWhitehall`:`fStGeorge`}],e.route)}<p class="note">There is no live feed for this boat. Times assume a departure every half hour.</p>`},i(`Ferry`,`Staten Island Ferry`,this.ticking())}else{let t=e.kind===`bus`,n=this.live.data.vehicles.get(e.id),r=this.r.net.routes.get(e.route),o=n?a(async()=>{let r=this.live.data.now();if(t){let e=(await this.live.busCalls(n)).filter(e=>e.t>r-20);return e.length?`<p class="status">Next <b>${K(e[0].name)}</b></p>${this.calls(e,``,14)}`:`<p class="note">No stops are predicted for this bus right now.</p>`}let{calls:i,scheduled:a}=await this.live.ferryCalls(n,e=>this.stopName(e)),o=i.filter(e=>e.t>r-60&&e.name);if(o.length)return`<p class="status">Next <b>${K(o[0].name)}</b></p>${this.calls(o,e.route)}${a?`<p class="note">Timetable times; live predictions aren’t available for this trip.</p>`:``}`;let s=this.r.net.stations.filter(t=>t.routes.includes(e.route));return s.length?`<p class="note">No stop times are published for this boat right now. Its route calls at:</p><ul class="near">${s.map(e=>`<li data-node="${K(this.r.manifest.nodes[e.node].id)}"><b>${K(e.name)}</b></li>`).join(``)}</ul>`:`<p class="note">This boat isn’t running a listed route right now.</p>`}):``;i(t?`Bus`:`NYC Ferry`,t?e.label:r?.name??e.label,o)}requestAnimationFrame(()=>this.reveal(this.cam.x+e.x/this.cam.worldSize,this.cam.y-e.y/this.cam.worldSize)),this.dirty()}sheetClick(e){let t=e.target;if(t.closest(`.x`))return this.close();let n=t.closest(`[data-year]`);if(n)return this.close(),this.travel(dr.find(e=>e.id===n.dataset.year)??null,n.dataset.open);let r=t.closest(`[data-hood]`);if(r){let e=this.r.manifest.hoods.find(e=>e.name===r.dataset.hood);e&&this.showHood(e);return}let i=t.closest(`[data-node]`);if(i){let e=i.dataset.node,t=this.selected?.data,n=t&&!this.r.scene.byId.has(e)?this.r.scene.occupants(t).find(t=>t[0]===e):void 0,r=n?this.r.scene.occupant(n,t):this.r.scene.byId.get(e);r&&(this.select(r),this.go(r.data.x,r.data.y,Math.max(this.cam.zoom,15.6),r))}}get marks(){return`clay-map-marks${this.city.id===`nyc`?``:`-${this.city.id}`}${this.r.era?`-${this.r.era.id}`:``}`}saveMarks(){let e=this.r.scene.nodes.filter(e=>e.marked).map(e=>e.temporary||e.local?{id:e.data.id,name:e.data.name,model:this.r.manifest.models[e.data.model].name,x:e.data.x,y:e.data.y,extra:{venue:e.data.venue,base:e.data.base,tint:e.data.tint,rot:e.data.rot,height:e.data.height,scale:e.data.scale,host:e.data.host,along:e.data.along,website:e.data.website,address:e.data.address}}:{id:e.data.id,name:e.data.name});try{localStorage.setItem(this.marks,JSON.stringify(e))}catch{}}restoreMarks(){let e=[];try{e=JSON.parse(localStorage.getItem(this.marks)??`[]`)}catch{}for(let t of e){let e=t.model&&t.x!==void 0?this.r.scene.add(t.id,t.name,t.model,t.x,t.y,t.extra):this.r.scene.byId.get(t.id);e&&(e.marked=!0)}}query(){let e=this.box.value.trim();G(`#clear`).hidden=!e;for(let e of this.r.scene.nodes)e.matched=!1;if(e.length<2)this.hits=[],this.list.hidden=!0,this.r.scene.searching=!1,this.dirty();else{this.hits=this.search.run(e,this.cam.x,this.cam.y,Math.min(this.cam.width,this.cam.height)/this.cam.worldSize*.7);for(let e of this.hits)e.hood||(this.nodeFor(e).matched=!0);this.r.scene.searching=!0,this.openPanel(null),this.list.hidden=!1,this.list.innerHTML=this.hits.length?this.hits.slice(0,24).map((e,t)=>`<li data-i="${t}"><b>${K(e.name)}</b><i>${K(e.sub)}</i></li>`).join(``):`<li class="none">No matches</li>`,this.dirty()}}nodeFor(e){return e.node?e.node:this.r.scene.byId.get(e.key)||this.r.scene.add(e.key,e.name,`pin-${e.poi.pin}`,e.x,e.y,{venue:e.poi.pin,website:e.poi.website,address:e.poi.address,scale:.85,...this.localLook(e.x,e.y)})}localLook(e,t){let n=null,r=1e9;for(let i of this.r.scene.nodes)if(!i.temporary&&i.data.base!==void 0){let a=Math.hypot(i.data.x-e,i.data.y-t);a<r&&(r=a,n=i)}return n?{base:n.data.base,tint:n.data.tint,rot:n.data.rot,height:n.data.height}:{}}open(e){if(this.list.hidden=!0,e.hood){this.showHood(e.hood),this.go(e.x,e.y,14.8);return}let t=this.nodeFor(e);this.select(t),this.go(e.x,e.y,Math.max(this.cam.zoom,15.8,t.data.kind===`ghost`?t.data.birth+.4:0),t)}asked=``;invite(){let{x:e,y:t,zoom:n}=this.cam,r=`${e},${t},${n}`;if(r===this.asked)return;this.asked=r;let i=(n,r)=>{let i=null,a=r/this.mpw;for(let r of n){let n=Math.hypot(r.x-e,r.y-t);n<a&&(a=n,i=r)}return i},a=``;n>=13.8&&(a=i(this.r.scene.labels.filter(e=>e.kind===`hood`),1600)?.text??``),!a&&n>=12.2&&(a=(i(this.r.manifest.hoods,6e3)?.borough??``).replace(/^The /,`the `));let o=a?`Search ${a} and beyond…`:`Search ${this.city.name}…`;this.box.placeholder!==o&&(this.box.placeholder=o)}clearSearch(){this.box.value=``,this.box.blur(),this.query()}skyPanel(){let e=G(`#sky`),t=(t,n,r,i)=>{let a=document.createElement(`div`);a.className=`seg`,a.innerHTML=`<small>${t}</small><div>${n.map(([e,t])=>`<button data-v="${e}">${t}</button>`).join(``)}</div>`;let o=()=>a.querySelectorAll(`button`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.v===r())));a.onclick=e=>{let t=e.target.closest(`button`);t&&(i(t.dataset.v),o(),this.dirty())},o(),e.append(a)};t(`Time`,[[`auto`,`Now`],[`day`,`Day`],[`golden`,`Golden`],[`night`,`Night`]],()=>this.skies.time,e=>{this.skies.time=e}),t(`Weather`,[[`auto`,`Live`],[`clear`,`Clear`],[`cloudy`,`Cloudy`],[`rain`,`Rain`],[`snow`,`Snow`],[`fog`,`Fog`]],()=>this.skies.weather,e=>{this.skies.weather=e}),G(`#skybtn`).onclick=()=>this.openPanel(`sky`),G(`#setbtn`).onclick=()=>this.openPanel(`settings`)}cityPanel(){let e=G(`#citybtn`),t=e=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#city-${e.id}"/></svg><b>${K(e.name)}</b>`,n=Object.values(cr).filter(e=>e.listed||e===this.city);e.hidden=n.length<2,e.innerHTML=`${t(this.city)}<svg class="more" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>`,e.onclick=()=>this.openPanel(`cities`),G(`#cities`).innerHTML=n.map(e=>`<a href="/${e.path}"${e===this.city?` aria-current="page"`:``}>${t(e)}</a>`).join(``),G(`#cities`).onclick=e=>{e.target.closest(`[aria-current]`)&&(e.preventDefault(),this.openPanel(null))},G(`#credits`).innerHTML=this.city.credits.map(e=>` · ${typeof e==`string`?K(e):`<a href="${e[1]}">${K(e[0])}</a>`}`).join(``)}yearPanel(){G(`#yearbtn`).onclick=()=>this.openPanel(`years`),G(`#years`).onclick=e=>{let t=e.target.closest(`[data-era]`);if(!t)return;let n=dr.find(e=>e.id===t.dataset.era)??null;n===this.r.era&&this.openPanel(null),this.travel(n)};let e=e=>`<button data-era="${e?.id??``}"><b>${e?.year??`Today`}</b><span><strong>${K(e?.title??this.city.name)}</strong>${K(e?.blurb??`The city as it is now, with live trains and weather.`)}</span></button>`;G(`#years`).innerHTML=[...dr,null].map(e).join(``)+`<p>An experiment. Shores, streets and buildings of past years are partly guesswork.</p>`}way(e){return document.documentElement.style.setProperty(`--way`,e.toFixed(2)),e}year(e){let t=this.r.era,n=G(`#yearbtn`);n.hidden=this.city.id!==`nyc`,n.setAttribute(`aria-busy`,String(e!==void 0));let r=(e===void 0?t:e)?.year??`Today`;n.title=e===void 0?`Year: ${r}`:`Going to ${r}…`,n.setAttribute(`aria-label`,n.title);for(let n of G(`#years`).querySelectorAll(`[data-era]`)){let r=e=>e!==void 0&&n.dataset.era===(e?.id??``);n.toggleAttribute(`aria-current`,r(t)),r(t)&&n.setAttribute(`aria-current`,`true`),n.setAttribute(`aria-busy`,String(r(e)))}e===void 0?this.say(``):(G(`#toast`).hidden=!0,this.say(`Loading ${e?.year??`today’s city`}`),matchMedia(`(max-width: 640px), (max-height: 500px)`).matches&&!G(`#years`).hidden&&(this.openPanel(null),n.focus({preventScroll:!0}))),G(`#past`).hidden=!t,G(`#credits`).hidden=G(`#sources`).hidden=!!t}openPanel(e){for(let[t,n]of[[`sky`,`skybtn`],[`settings`,`setbtn`],[`cities`,`citybtn`],[`years`,`yearbtn`]]){let r=e===t&&G(`#${t}`).hidden;G(`#${t}`).hidden=!r,G(`#${n}`).setAttribute(`aria-expanded`,String(r))}e&&(this.list.hidden=!0)}},fa=new Date().getFullYear(),pa=e=>e*e*(3-2*e),ma=class{still;el=document.createElement(`div`);wheels;title=document.createElement(`p`);bar=document.createElement(`u`);from=fa;to=fa;year=fa;since=0;timer=0;constructor(e){this.still=e,this.el.id=`when`,this.el.hidden=!0,this.el.setAttribute(`aria-hidden`,`true`),this.el.innerHTML=`<div>${`<span><i>${[...`01234567890`].map(e=>`<b>${e}</b>`).join(``)}</i></span>`.repeat(4)}</div>`,this.el.append(this.title,this.bar),this.wheels=[...this.el.querySelectorAll(`i`)],document.body.append(this.el)}set(e,t){clearTimeout(this.timer),(this.el.hidden||!this.since)&&(this.year=e?.year??fa),this.from=this.year,this.to=t?.year??fa,this.title.textContent=`Loading ${t?.year??`today`}…`,this.el.classList.remove(`there`,`gone`),this.el.classList.add(`wait`),this.still&&(this.year=this.to),this.write(),this.el.hidden=!1,this.since=performance.now(),this.still||this.wait()}wait=()=>{if(!this.since)return;let e=(performance.now()-this.since)/1e3;this.year=this.from+(this.to-this.from)*.22*(1-1/(1+e*e*.25)),this.write(),requestAnimationFrame(this.wait)};at(e){this.since&&(this.since=0,this.from=this.year,this.el.classList.remove(`wait`)),this.year=this.from+(this.to-this.from)*pa(Math.min(1,e/.86)),this.write()}land(e,t,n){this.since=0,this.title.textContent=e?.title??`${t} today`,this.el.classList.remove(`wait`),this.el.classList.add(`there`),this.leave(n?1100:1500,n)}stay(){this.since&&(this.since=0,this.leave(0))}leave(e,t){clearTimeout(this.timer),this.timer=window.setTimeout(()=>{this.el.classList.add(`gone`),t?.(),this.timer=window.setTimeout(()=>{this.el.hidden=!0},350)},e)}write(){let e=this.year;for(let t=3;t>=0;t--){let n=(e%10+10)%10;this.wheels[t].style.translate=`0 ${-n/11*100}%`,e=Math.floor(e/10)+Math.max(0,n-9)}}},q=lr(location.pathname),ha=e=>`/tiles/${q.id}${e?`-${e.id}`:``}`,ga=e=>{document.title=`${q.name}${e?` in ${e.year}`:``} · Clay Map`},_a=document.querySelector(`#map`),va=document.querySelector(`#compass`),ya=document.querySelector(`#debug`),J=new URLSearchParams(location.search),ba=q.id===`nyc`?fr(J.get(`year`)):null;ga(ba);var xa=new wr,Sa=matchMedia(`(pointer: coarse)`).matches,Ca=matchMedia(`(prefers-reduced-motion: reduce)`).matches||J.has(`still`);document.documentElement.dataset.theme=!ba&&(J.has(`time`)?J.get(`time`)===`night`:Wi(q.center)<-.04)?`night`:`day`,await document.fonts.load(`600 16px "Fredoka Variable"`);var wa=devicePixelRatio||1,Y=new Rr({...An,shadow:Sa?1536:2048},wa,()=>ao(),Mr),Ta=Y.ratio,Ea=new zr(Ta,Y.s.auto);await Nr();var Da=new or(_a,Y.s.msaa);Da.onLost=()=>Fr(()=>(po(),{time:Ha.time,weather:Ha.weather}));var Oa=q.hills&&!J.has(`flat`)?yr().catch(e=>{console.warn(`no terrain`,e)}):void 0,ka=(e,t,n)=>Jn.create(Da,ha(e),Ti,Math.min(3,wa),Y.s,q,t,e,n),X=await ka(ba,e=>xa.at(.1+.6*e)),Z=new _;Z.elevation=await Oa,Z.elevation&&X.setElevation(Z.elevation);var Aa=X.tiles.roots,ja=2**X.manifest.minLevel,Ma=1.7;Z.bounds={x0:(Math.min(...Aa.map(e=>e.x))+Ma)/ja,x1:(Math.max(...Aa.map(e=>e.x))+1-Ma)/ja,y0:(Math.min(...Aa.map(e=>e.y))+Ma)/ja,y1:(Math.max(...Aa.map(e=>e.y))+1-Ma)/ja};function Na(){let e=location.hash.slice(1).split(`/`).map(Number);if(e.length>=3&&e.every(Number.isFinite))Z.zoom=e[0],Z.y=n(e[1]),Z.x=t(e[2]),Z.bearing=e[3]??0,Z.tilt=e[4]??0;else{let e=X.era?.opens??{...q.opens,zoom:q.opens.zoom[+!!Sa]};Z.x=t(e.lon),Z.y=n(e.lat),Z.zoom=e.zoom}Z.clampCenter()}Na();var Pa=!1,Fa=0,Ia=0,La=!0,Ra=0;function Q(){La=!0,za()}function za(){Pa||(Pa=!0,requestAnimationFrame(fo))}var Ba=new Sr(_a,Z,Q),Va=new ui(q,ha(null),Q),Ha=new Ji(q.center,Q);(J.has(`time`)||jr.time)&&(Ha.time=jr.time??J.get(`time`)),(J.has(`weather`)||jr.weather)&&(Ha.weather=jr.weather??J.get(`weather`));var Ua=q.id===`nyc`?new vr(Da,`/ghosts/${q.id}.bin`,Q):null,Wa=new Hi(()=>{X.relabel(),Q()},e=>{Ba.turning&&!e.turning&&(Z.bearing=0,Z.tilt=0),Ba.turning=e.turning,X.miniature=J.has(`miniature`)?`always`:e.miniature,X.scene.ghosts=e.ghosts,Q()});await Wa.apply();var $=new da(q,ha(ba),X,Z,Ba,Va,Ha,Q,(e,t)=>void to(e,t),async()=>{Ua&&Wa.view.ghosts&&!X.era&&(await Ua.fetch(),X.era||Ua.look(X,Z.zoom))});Ga();function Ga(e){let{era:t}=X;if(Z.towers=X.towers,X.tiles.onLoad=Q,hi(X.net.routes),Ha.still=!!t,e){let{look:t,...n}=e;Object.assign(X.env,n)}else Object.assign(X.env,Ha.target());Va.stop(),t?X.life.show.cars=t.year>1920:(X.life.live=Va.data,q.live&&!J.has(`nolive`)&&Va.start())}var Ka=0,qa=null,Ja=null,Ya=null,Xa,Za,Qa=!0,$a=new ma(Ca),eo=20;async function to(e,t){if(Ya){Xa=e,Ya.passage.hurry(),$.way(0),$.year(e);return}let n=++Ka,r=qa;if(Ja?.dispose(),Ja=qa=null,r?.abort(),e===X.era){$.year(),$a.stay(),r&&$.say(`Staying in ${e?.year??`today’s city`}`);return}$.year(e);let i=(e?.year??1/0)>(X.era?.year??1/0);$a.set(X.era,e);let a=qa=new AbortController,{signal:o}=a,s,c=0,l=0,u=0,d=e=>{e!==l&&(u=0),l=e,e>c&&n===Ka&&(c=$.way(e))};$.way(0);let f=window.setInterval(()=>{++u>eo&&a.abort(Error(`nothing more arrives`))},1e3);try{let t=ka(e,e=>d(e<=.35?e*.15:.05+(e-.35)),o);t.then(e=>{o.aborted&&e.dispose()},()=>{}),s=await Promise.race([t,new Promise((e,t)=>o.addEventListener(`abort`,()=>t(o.reason)))]),s.setQuality(Y.s),Ja=s,Qa=!0,Q();for(let e=0,t=0;n===Ka&&(s.prepare(Z)||!e||Qa&&t++<60&&!Ca&&!document.hidden);e++){if(s.tiles.lost)throw Error(`${s.tiles.lost} tiles didn’t come`);d(.7+.3*s.tiles.part),await new Promise(e=>setTimeout(e,50)),o.throwIfAborted()}if(s.tiles.lost&&n===Ka)throw Error(`${s.tiles.lost} tiles didn’t come`)}catch(t){if(n!==Ka)return;console.warn(t),Ja?.dispose(),Ja=qa=null,$.year(),$a.stay(),$.toast(navigator.onLine?`${e?.year??`Today`} didn’t load. Try again in a moment.`:`You’re offline. ${e?.year??`Today`} has to be downloaded first.`,4e3);return}finally{clearInterval(f)}if(n!==Ka)return;Ja=qa=null;let p=X;s.miniature=p.miniature,s.scene.ghosts=Wa.view.ghosts,Ca&&io(),X=s,Ga(Ca?void 0:p.env),X.env.time=p.env.time,$.enter(X,ha(e)),Za=t,ga(e),$.say(document.title.split(` · `)[0]),e?J.set(`year`,e.id):J.delete(`year`),history.replaceState(null,``,`${location.pathname}${J.size?`?${J}`:``}${location.hash}`),Ca?(p.dispose(),no(t)):(Ya={was:p,passage:new Ve(p,X,Z.x,Z.y,i)},Ha.race(X.env,2300,i?1:-1)),Q()}function no(e){let t=X,n=()=>{e&&X===t&&!qa&&!$.showing&&$.openId(e)};e&&matchMedia(`(max-width: 640px)`).matches?$a.land(X.era,q.name,n):($a.land(X.era,q.name),n())}function ro(e){let{was:t,passage:n}=Ya,{env:r}=X,{look:i,focus:a}=t.env;Object.assign(t.env,r,{look:i,focus:a*.9}),$a.at(n.part);let o=n.step(Z,e),s=m(0,1,n.part);if(Z.towers=(e,n)=>p(t.towers(e,n),X.towers(e,n),s),o)return!0;if(Z.towers=X.towers,t.dispose(),Ya=null,no(Xa===void 0?Za:void 0),Za=void 0,Xa!==void 0){let e=Xa;Xa=void 0,to(e)}return!1}function io(){X.render(Z,Ta,0);let e=document.createElement(`canvas`);e.width=_a.width,e.height=_a.height,e.className=`was`,e.getContext(`2d`).drawImage(_a,0,0),_a.after(e),e.animate([{opacity:1},{opacity:0}],{duration:300,delay:60,fill:`both`}).onfinish=()=>e.remove()}function ao(){for(let e of[X,Ya?.was,Ja])e?.setQuality(Y.s);Ta=Y.ratio,Ea=new zr(Ta,Y.s.auto),mo()}var oo=``,so=!1,co=0,lo=new Map,uo=(e,t,n)=>{lo.get(e)!==t&&(lo.set(e,t),n(t))};function fo(e){Pa=!1;let t=Fa?e-Fa:16;if(!La&&t<1e3/(Y.s.idle||1)-4){za();return}let n=Math.min(t,50);Fa=e;let r=La;La=!1;let i=X.env;Ca||(i.time+=n/1e3);let a=Ba.step(n);a=Ha.step(i,n,Ca)||a;let o=$.focus-i.focus;Math.abs(o)>.004?(i.focus+=o*(1-Math.exp(-n/90)),a=!0):i.focus=$.focus;let s=`${Z.x},${Z.y},${Z.zoom},${Z.bearing},${Z.tilt}`,c=s!==oo;oo=s,c&&(co=e);let l=Ea.next(t,c&&so,e-co);so=c,l!==Ta&&(Ta=l,mo()),Ua&&Wa.view.ghosts&&!X.era&&Ua.look(X,Z.zoom);let u=performance.now(),d=Ya&&ro(n)?Ya.was:null;if(Ja&&!Ca){let{look:e,...t}=i;Object.assign(Ja.env,t),Ja.miniature=X.miniature,hi(Ja.net.routes),Qa=Ja.warm(Z,Ta),hi(X.net.routes),a=!0}a=X.render(Z,Ta,n,d)||a;let f=performance.now()-u;xa.tiles(X.tiles.missing),uo(`theme`,je(i)>.5?`night`:`day`,e=>{document.documentElement.dataset.theme=e}),uo(`compass`,Math.abs(Z.bearing)>.5||Math.abs(Z.tilt)>.5?`grid`:`none`,e=>{va.style.display=e}),uo(`bearing`,`${-Z.bearing}deg`,e=>va.style.setProperty(`--b`,e)),uo(`zoom`,`z ${Z.zoom.toFixed(2)}`,e=>{ya.textContent=e}),$.invite(),Da.timing=Y.open,Y.frame({t:e,gap:t,cpu:f,gpu:Da.gpuMs,acting:r,text:()=>`${Da.stats.draws} draws · ${(Da.stats.triangles/1e3).toFixed(0)}k triangles · ${_a.width}×${_a.height} (${Ta}×)\n${X.tiles.visible.length} tiles at level ${[...new Set(X.tiles.visible.map(e=>e.z))].sort().join(`, `)} · ${Va.data.trips.length} trains · ${Va.data.vehicles.size} buses and boats · ${Ha.realName.toLowerCase()}`}),clearTimeout(Ia),Ia=window.setTimeout(po,250),a?Q():document.hidden||(clearTimeout(Ra),Ca||!Y.s.idle?Ra=window.setTimeout(Q,1e3):za())}function po(){history.replaceState(null,``,`${location.search}#${Z.zoom.toFixed(2)}/${i(Z.y).toFixed(5)}/${r(Z.x).toFixed(5)}/${Z.bearing.toFixed(0)}/${Z.tilt.toFixed(0)}`)}function mo(){Z.width=innerWidth,Z.height=innerHeight,Da.resize(Math.round(innerWidth*Ta),Math.round(innerHeight*Ta)),Q()}va.onclick=()=>{Z.bearing=0,Z.tilt=0,Q()},ya.onclick=()=>{Y.toggle(),Q()},addEventListener(`keydown`,e=>{e.key===`d`&&!e.target.closest?.(`input`)&&(ya.hidden=!ya.hidden,Y.toggle(!1))}),addEventListener(`resize`,mo),addEventListener(`hashchange`,()=>{Na(),Q()}),document.addEventListener(`visibilitychange`,()=>{document.hidden||(Fa=0,Q())}),ao(),J.has(`debug`)&&Y.toggle(!0),Object.assign(window,{map:{get renderer(){return X},get passing(){return!!Ya},travel:e=>to(fr(e)),cam:Z,invalidate:Q,ui:$,live:Va,skies:Ha,input:Ba,perf:Y}});