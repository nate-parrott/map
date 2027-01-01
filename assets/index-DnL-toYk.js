const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/tours-SIka_eZy.js","assets/eras-COTJ4L94.js","assets/tours-FzWyVWFY.css"])))=>i.map(i=>d[i]);
import{$ as e,A as t,B as n,C as r,D as i,E as a,F as o,G as s,H as c,I as l,K as u,L as d,M as f,N as p,O as m,P as h,Q as g,R as _,S as v,T as y,U as b,V as x,W as S,X as C,Y as w,Z as T,_ as E,a as D,at as O,b as k,d as A,et as j,f as ee,g as M,h as te,i as ne,it as N,j as P,k as re,l as ie,m as ae,n as F,nt as I,o as oe,ot as L,p as se,q as ce,r as le,rt as ue,s as de,st as fe,t as pe,tt as me,u as he,w as ge,x as _e,y as ve,z as ye}from"./eras-COTJ4L94.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var be=2300,xe=.4,Se=1.35;function Ce(e,t,n){let r=t-e.x,i=n-e.y;return(e.r-Math.hypot(r,i)-13*Math.sin(r*.021+1.3*Math.sin(i*.013))-11*Math.sin(i*.027-r*.011))*e.k}function we(e,t,n,r){let i=Ce(e,t,n);if(e.leaving){let e=C((i+Se-.7*r)/.85,0,1);return 1-e*e}let a=C((i+.3-.75*r)/1.25,0,1)-1;return 1+2.3*a*a*a+1.3*a*a}function Te(e,t,n,r){let i=C(e.x,t,t+r),a=C(e.y,n-r,n),o=Math.hypot(i-e.x,a-e.y),s=Math.hypot(Math.max(e.x-t,t+r-e.x),Math.max(n-e.y,e.y-n+r)),c=e.leaving===e.k>0?s+26:o-26,l=(e.r-c)*e.k;return e.leaving?l<.36:l>-.4}var Ee=class{from;to;x;y;forward;t=0;pace=1;odd=!1;r=NaN;constructor(e,t,n,r,i){this.from=e,this.to=t,this.x=n,this.y=r,this.forward=i}get part(){return Math.min(1,this.t/be)}hurry(){this.pace=2.4}step(e,t){this.t+=t*this.pace,this.odd=!this.odd;let{part:n}=this,[r,i]=e.toWorld(this.x,this.y),a=e.width,o=e.height,s=Math.max(...[[0,0],[a,0],[0,o],[a,o]].map(([t,n])=>{let a=e.plane(t,n);return Math.hypot(a[0]-r,a[1]-i)})),c=s*xe,l=this.forward?n-.06*Math.sin(n*Math.PI*2):1-(1-n)**1.3,u=(s+3.05*c)*l,d=this.forward?u-Se*c:s+Se*c-u,f=(this.forward?1:-1)/c,p=d-this.r||0;return this.r=d,this.from.wave={leaving:!0,x:r,y:i,r:d,k:f,part:n,hush:I(0,.14,n),turn:this.odd,ahead:p},this.to.wave={leaving:!1,x:r,y:i,r:d,k:f,part:n,hush:1-I(.84,1,n),turn:!this.odd,ahead:p},n>=1&&(this.to.wave=null),n<1}},De={nyc:{birth:{},at:{"fearless-girl":[-74.0107995,40.7068167],"dumbo-view":[-73.98958,40.7032,.05]},hide:[],fill:{zooms:[11.5,12,12.5,13,13.5],ahead:2,room:95}},sf:{birth:{},at:{},hide:[],fill:{zooms:[],ahead:0,room:95}}},Oe=[653,654,655,656],ke=[1582,1583,1584],R=Oe.length*256,Ae=ke.length*256,je=Oe[0]/4096,Me=ke[0]/4096,Ne=1048576,Pe=class{pixels=new Uint8Array(R*Ae*4);constructor(e){let t=new Float32Array(e.length);for(let n=0;n<4;n++){for(let n=1;n<e.length-1;n++)t[n]=(e[n-1]+2*e[n]+e[n+1])/4;for(let n=R;n<e.length-R;n++)e[n]=(t[n-R]+2*t[n]+t[n+R])/4}for(let t=0;t<e.length;t++){let n=t%R,r=Math.floor(t/R),i=Math.min(1,n/40,r/40,(R-1-n)/40,(Ae-1-r)/40),a=Math.round(4*e[t]*i);this.pixels[t*4]=a>>8,this.pixels[t*4+1]=a&255,this.pixels[t*4+3]=255}}at(e,t){let n=(e-je)*Ne-.5,r=(t-Me)*Ne-.5;if(n<0||r<0||n>=R-1||r>=Ae-1)return 0;let i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=e=>this.pixels[4*e]*64+this.pixels[4*e+1]*.25,l=a*R+i;return(1-s)*((1-o)*c(l)+o*c(l+1))+s*((1-o)*c(l+R)+o*c(l+R+1))}},Fe=2048,Ie=4096,Le=256,Re=128,ze=160,Be=130,Ve=class{device;raster;scale;tex;vb;ib;glyphs=new Map;shelf={x:0,y:0,h:0};shown=new Set;quads=0;ground=0;above=0;budget=0;starved=!1;thrifty=!1;fading=!1;fades=new Map;theme=`day`;boxes=[];verts=new Float32Array(Le*16);groundVerts=new Float32Array(2048);groundBuf;dispose(){for(let e of[this.tex,this.vb,this.ib,this.groundBuf])e.destroy()}constructor(e,t,n){this.device=e,this.raster=t,this.scale=n,this.tex=e.createTexture(Fe,Ie,`rgba8`,`linear-clamp`),this.vb=e.createBuffer(`vertex`,this.verts.byteLength),this.groundBuf=e.createBuffer(`vertex`,this.groundVerts.byteLength);let r=new Uint16Array(Le*6);for(let e=0;e<Le;e++)r.set([0,1,2,2,1,3].map(t=>t+e*4),e*6);this.ib=e.createBuffer(`index`,r)}glyph(e){let t=this.glyphs.get(e);if(t?.theme===this.theme)return t;if((t||this.thrifty||e.kind===`street`||e.kind===`track`)&&this.budget--<=0)return this.starved=!0,t??null;let n=this.raster(e,this.scale,this.theme),r=this.shelf;return t&&t.w===n.width&&t.h===n.height?(this.device.writeTexture(this.tex,t.u,t.v,t.w,t.h,n.data),t.theme=this.theme,t):(r.x+n.width>Fe&&(r.x=0,r.y+=r.h+2,r.h=0),r.y+n.height>Ie?(this.clear(),null):(this.device.writeTexture(this.tex,r.x,r.y,n.width,n.height,n.data),t={u:r.x,v:r.y,w:n.width,h:n.height,theme:this.theme},r.x+=n.width+2,r.h=Math.max(r.h,n.height),this.glyphs.set(e,t),t))}clear(){this.glyphs.clear(),this.shelf={x:0,y:0,h:0}}has(e){return this.fades.has(e)}tall(e){return(this.glyph(e)?.h??0)/this.scale}pick(e,t){return this.boxes.find(n=>e>=n.x0&&e<=n.x1&&t>=n.y0&&t<=n.y1)?.label??null}layoutGround(e){this.ground=this.above=0,this.budget=6,this.starved=!1,this.letter(e)}layoutAbove(e){let t=this.ground;this.letter(e,!0),this.above=this.ground-t}taken(e,t){let n=this.groundVerts;for(let r=0;r<=6;r++){let i=r/6,a=((e[0]+e[4])*(1-i)+(e[2]+e[6])*i)/2,o=((e[1]+e[5])*(1-i)+(e[3]+e[7])*i)/2;for(let e of this.boxes)if(a>e.x0-5&&a<e.x1+5&&o>e.y0-5&&o<e.y1+5)return!0;for(let e=t;e<this.ground;e++)for(let t=0;t<=6;t++){let r=t/6,i=e*16;if(Math.hypot(((n[i]+n[i+8])*(1-r)+(n[i+4]+n[i+12])*r)/2-a,((n[i+1]+n[i+9])*(1-r)+(n[i+5]+n[i+13])*r)/2-o)<17)return!0}}return!1}letter(e,t=!1){let n=this.ground;for(let r of e){if(this.ground>=Re)break;let e=this.glyph(r.label);if(!e)continue;let i=r.place(e.w/this.scale,e.h/this.scale);if(!i||t&&this.taken(i,n))continue;let a=e.u/Fe,o=e.v/Ie,s=(e.u+e.w)/Fe,c=(e.v+e.h)/Ie;this.groundVerts.set([i[0],i[1],a,o,i[2],i[3],s,o,i[4],i[5],a,c,i[6],i[7],s,c],this.ground++*16)}this.ground>n&&this.device.writeBuffer(this.groundBuf,n*64,this.groundVerts.subarray(n*16,this.ground*16))}drawGround(e){this.ground<=this.above||(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.groundBuf),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed((this.ground-this.above)*6))}setTheme(e){this.theme=e}layout(e,t,n,r=[],i=!1,a=16,o=[],s=[],c=[]){e.sort((e,t)=>He(e)-He(t)-(this.shown.has(e.label)?.3:0)+(this.shown.has(t.label)?.3:0));let l=[],u=new Set,d=new Map;for(let e of o)d.set(e.label,e);let f=[];this.boxes=[];let p=e=>t=>i||e?t:Math.round(t*this.scale)/this.scale;for(let i of e){if(d.set(i.label,i),f.length>=Le)continue;let e=this.glyph(i.label);if(!e)continue;let a=e.w/this.scale,o=e.h/this.scale,m=i.label.kind===`train`,h=p(m),g=h(i.x-a/2),_=h(i.y-(i.label.kind===`event`?9:o/2));if(g>t||_>n||g+a<0||_+o<0)continue;let v=this.shown.has(i.label),y=(i.label.kind===`hood`?9:i.label.kind===`bullets`?2:i.label.kind===`ghost`?10:i.label.kind===`planned`?7:5)-(v?8:0),b=v?14:6;!m&&l.some(e=>g-y<e[2]&&g+a+y>e[0]&&_-y*.5<e[3]&&_+o+y*.5>e[1])||i.rank>-2&&c.some(e=>g+8<e[2]&&g+a-8>e[0]&&_+6<e[3]&&_+o-6>e[1])||i.label.kind===`hood`&&r.some(e=>g+b<e[2]&&g+a-b>e[0]&&_+b<e[3]&&_+o-b>e[1])||(i.label.kind===`venue`||i.label.kind===`ghost`||i.label.kind===`planned`||i.label.kind===`park`)&&i.rank>-2&&s.some(e=>g+b/2<e[2]&&g+a-b/2>e[0]&&_+b/2<e[3]&&_+o-b/2>e[1])||(m||l.push([g,_,g+a,_+o]),u.add(i.label),m||this.boxes.push({label:i.label,x0:g,y0:_,x1:g+a,y1:_+o}),f.push({label:i.label,g:e,x:g,y:_}))}let m=a/ze,h=a/Be,g=[];this.fading=!1;for(let e of f){let t=this.fades.get(e.label);t?(t.a=Math.min(1,t.a+m),t.x=e.x,t.y=e.y):this.fades.set(e.label,{a:Math.min(1,m),x:e.x,y:e.y})}for(let[e,t]of this.fades){if(u.has(e)){t.a<1&&(this.fading=!0);continue}t.a-=h;let n=this.glyphs.get(e),r=d.get(e);if(t.a<=0||!n||e.kind===`train`&&!r)this.fades.delete(e);else{if(r){let i=p(e.kind===`train`);t.x=i(r.x-n.w/this.scale/2),t.y=i(r.y-(r.label.kind===`event`?9:n.h/this.scale/2))}this.fading=!0,g.push({label:e,g:n,x:t.x,y:t.y})}}let _=0;for(let e of[...g,...f]){if(_>=Le)break;let{g:t,x:n,y:r}=e,i=t.w/this.scale,a=t.h/this.scale,o=this.fades.get(e.label).a,s=2*Math.round((1-o*o*(3-2*o))*255),c=t.u/Fe+s,l=t.v/Ie,u=(t.u+t.w)/Fe+s,d=(t.v+t.h)/Ie;this.verts.set([n,r,c,l,n+i,r,u,l,n,r+a,c,d,n+i,r+a,u,d],_*16),_++}this.shown=u,this.quads=_,_&&this.device.writeBuffer(this.vb,0,this.verts.subarray(0,_*16))}draw(e){this.above&&(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.groundBuf),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed(this.above*6,(this.ground-this.above)*6)),this.quads&&(e.setTexture(0,this.tex),e.setVertexBuffer(0,this.vb),e.setIndexBuffer(this.ib,`uint16`),e.drawIndexed(this.quads*6))}},He=e=>e.rank+{ghost:0,planned:0,event:0,balloon:0,flag:0,city:0,hood:-.5,park:.6,landmark:-.1,sign:.5,bullets:.7,venue:.9,pin:0,street:0,track:0,stop:.4,train:-9,tour:0,number:0,here:0}[e.label.kind];function Ue(e,t,n){let r=e.kind===`landmark`?f(t,e.unitMeters,e.scale,n):(e.base===void 0?d:u)(t)*e.scale;return Math.min(e.radius,9)*r}var z=(e,t)=>!!e.away&&t>=e.away[0]&&t<=e.away[1];function We(e,t,n,r){let i=e.map(e=>e.birth),a=new Set,o=e=>[e.id,`${e.kind}:${e.id}`],s=new Set(n.hide);if(e.forEach((e,r)=>{let i=o(e).map(e=>n.at[e]).find(e=>e);if(i){e.x=N(i[0]),e.y=ue(i[1]),e.rot=i[2]??e.rot;for(let n of t)n.node===r&&(n.x=e.x,n.y=e.y)}}),e.forEach((e,t)=>{if(o(e).some(e=>s.has(e))){e.birth=99,a.add(t);return}let r=o(e).map(e=>n.birth[e]).find(e=>e!==void 0);r!==void 0&&(e.birth=r,a.add(t))}),n.fill.ahead>0)for(let t of n.fill.zooms){let i=512*2**t,o=e.filter(e=>e.birth<=t&&!z(e,t)&&!e.span),s=o.map(e=>Ue(e,t,r)),c=e.map((e,t)=>t).filter(r=>{let i=e[r];return!a.has(r)&&i.birth>t&&i.birth<=t+n.fill.ahead&&!i.span&&!i.away});c.sort((t,n)=>e[t].rank-e[n].rank||e[t].birth-e[n].birth);for(let a of c){let c=e[a],l=Ue(c,t,r),u=!0;for(let e=0;e<o.length&&u;e++){let t=o[e];Math.hypot(t.x-c.x,t.y-c.y)*i<Math.max(n.fill.room,l+s[e]+12)&&(u=!1)}u&&(c.birth=t,o.push(c),s.push(l))}}let c=0;e.forEach((e,t)=>{e.birth!==i[t]&&(c++,e.birth<i[t]?e.full=Math.max(e.full??i[t],e.birth):e.full!==void 0&&e.full<e.birth&&(e.full=void 0))});for(let n of t)if(n.node!==void 0){let t=e[n.node].birth-i[n.node];t&&n.min<90&&(n.min=Math.min(90,Math.max(e[n.node].birth,n.min+t)))}return c}var Ge=class{data;labels=[];marked=!1;selected=!1;matched=!1;hovered=!1;show=0;pop=0;lift=0;room=1;fits=1;close;closer=0;sx=0;sy=0;top=0;half=0;seen=!1;hidden=!1;aside=!1;home=null;float=null;flag=null;mid=[0,0,0];cloth=[0,0,0,0];temporary=!1;local=!1;drawn=!0;tour;constructor(e){this.data=e}},Ke=(e,t,n)=>{let r=e+(t-e)*n;return Math.abs(r-t)<.004?t:r},qe=class{manifest;rise;nodes;byId=new Map;labels;searching=!1;touring=!1;flying=!1;hush=!1;dropped;ghosts=!0;constructor(e,t,n,r=0){this.manifest=e,this.rise=t,n&&We(e.nodes,e.labels,n,r),this.dropped=this.modelIndex(`pin-drop`),this.nodes=e.nodes.map(e=>new Ge(e));for(let e of this.nodes)this.byId.set(e.data.id,e);this.labels=[];for(let t of e.labels)t.node===void 0?this.labels.push(t):this.nodes[t.node].labels.push(t)}modelIndex(e){return this.manifest.models.findIndex(t=>t.name===e)}add(e,t,n,r,i,a={}){let o=this.byId.get(e);if(o)return o;let s=this.modelIndex(n),c=this.manifest.models[s],l=new Ge({id:e,kind:`venue`,name:t,model:s,x:r,y:i,rot:0,birth:99,rank:2,height:c.height,radius:c.radius,scale:1,unitMeters:0,span:0,...a});return l.temporary=!0,l.labels=[{text:t,x:r,y:i,kind:n===`pin-drop`?`pin`:`venue`,min:0,max:24,rank:0}],this.nodes.push(l),this.byId.set(e,l),l}adopted=new Map;listed=new Map;toldBy=new Map;shops(e,t){let n=new Set(t>16.1?e.filter(e=>e.head?.pois.length).map(e=>e.key):[]);for(let[e,t]of this.adopted)if(!n.has(e)){for(let e of t)e.local=!1,e.temporary=!0,this.forced(e)||this.remove(e);for(let t of this.toldBy.get(e)??[])this.listed.delete(t);this.adopted.delete(e),this.toldBy.delete(e)}for(let t of e){if(!n.has(t.key)||this.adopted.has(t.key))continue;let e=1/2**t.z,r=[],i=t.head.hosts.map(([e,t,n,r,i,a,o])=>({id:e,w:t,h:n,seed:r,fit:i,early:!!a,born:o})),a=[];for(let[n,o,s,c,l,u,d,f,p,m,h,g,_]of t.head.pois){let v=(t.x+c)*e,y=(t.y+l)*e,b=i[m];if(b){let e=[n,o,s,v,y,u,f,p,h],t=this.listed.get(b.id);t?t.push(e):(this.listed.set(b.id,[e]),a.push(b.id))}if(d>=99)continue;let x=this.add(n,o,`pin-${s}`,v,y),S={x:v,y,kind:`venue`,max:24,rank:4};x.temporary=!1,x.local=!0,Object.assign(x.data,{venue:s,x:v,y,rot:u,birth:d,rank:4,scale:b||g>=0?M:.9,host:b,along:h,base:g<0?void 0:g,website:f,address:p}),x.labels=[{...S,text:o,min:d+.35,max:_?E:24}],_&&x.labels.push({...S,text:`${o} +${_}`,min:Math.max(d+.35,E+.001)}),r.push(x)}this.adopted.set(t.key,r),this.toldBy.set(t.key,a)}}occupants(e){let t=e.host?.id??e.id,n=new Map;for(let e of[...this.listed.get(t)??[],...this.manifest.tenants[t]??[]])n.set(e[0],e);if(e.host)for(let{data:e}of this.nodes)e.host?.id===t&&e.venue&&n.set(e.id,[e.id,e.name,e.venue,e.x,e.y,e.rot,e.website??``,e.address??``,e.along??0]);return n.delete(e.id),[...n.values()].sort((e,t)=>e[1].localeCompare(t[1]))}occupant(e,t){let[n,r,i,a,o,s,c,l,u]=e;return this.add(n,r,`pin-${i}`,a,o,{venue:i,rot:s,website:c,address:l,...t.host?{scale:M,host:t.host,along:u}:{scale:.9}})}remove(e){let t=this.nodes.indexOf(e);t>=0&&this.nodes.splice(t,1),this.byId.delete(e.data.id)}unit(e,t,n){return this.size(e.data,t,n)*e.fits*(1+e.pop*(e.home?.3:.42))}size(e,n,r){if(e.flies)return t(n);if(e.kind===`event`||e.kind===`tour`)return i(n,e.full)*e.scale;let a=e.base!==void 0&&this.manifest.bases[e.base].lot,o=e.kind===`landmark`||e.kind===`ghost`?f(n,e.unitMeters,e.scale,r):e.base===void 0||a||this.hosted(e,n)?d(n)*e.scale:Math.max(u(n)*e.scale,_(n,r)*1.45);return this.ease(e,n)*o}hosted(e,t){return e.host?e.base===void 0?1:Math.max(0,Math.min(1,(t-e.host.born)/.15)):0}ease(e,t){return e.full===void 0||t>=e.full?1:.66+.34*Math.max(0,(t-e.birth)/(e.full-e.birth))**2}due(e,t){if(this.rise)return+(t>e.birth&&(!e.away||t<e.away[0]||t>e.away[1]));let n=e=>Math.max(0,Math.min(1,(t-e)/ae));return e.away?Math.max(n(e.birth)*(1-n(e.away[0]-ae)),n(e.away[1])):n(e.birth)}forced(e){return e.marked||e.selected||e.matched}step(e,t){let n=!1,r=1-Math.exp(-e/70),i=this.nodes.filter(e=>e.data.host&&this.forced(e)).map(e=>e.data);for(let a=this.nodes.length-1;a>=0;a--){let o=this.nodes[a],s=o.data,c=this.forced(o)?1:this.due(s,t);c&&s.host&&!this.forced(o)&&i.some(e=>e.host.id===s.host.id&&Math.abs(e.along-s.along)<8)&&(c=0),(o.aside||this.searching&&(s.kind===`venue`||s.kind===`event`||s.kind===`tour`))&&!this.forced(o)&&(c=0),s.kind!==`ghost`&&s.kind!==`planned`||this.ghosts&&(!this.searching&&!o.hidden||this.forced(o))||(c=0),(o.home&&o.hidden||this.touring&&s.kind===`tour`||this.flying&&s.kind===`event`)&&!this.forced(o)&&(c=0);let l=s.model===this.dropped,u=l?0:o.selected?1:o.matched?.5:o.hovered?.35:0,d=l?0:(o.selected?10:0)+(o.marked?11:0)+(o.matched?4:0);this.rise?(o.show+=Math.sign(c-o.show)*Math.min(Math.abs(c-o.show),e/280),n||=o.show!==c):Math.abs(c-o.show)>.02&&o.show!==c?(o.show=Ke(o.show,c,r),n||=o.show!==c):o.show=c,o.pop=Ke(o.pop,u,r),o.lift=Ke(o.lift,d,r),(o.pop!==u||o.lift!==d)&&(n=!0),o.temporary&&c===0&&o.show===0&&this.remove(o)}return n}pick(e,t,n=5){let r=null,i=1e9;for(let a of this.nodes){if(!a.seen||a.show<.3)continue;if(a.float){let o=Math.min(Math.hypot(e-a.mid[0],(t-a.mid[1])*.94),Math.hypot(e-a.sx,t-a.sy)+a.mid[2]*.6);o<a.mid[2]+n&&o/(a.mid[2]+10)<i&&(i=o/(a.mid[2]+10),r=a);continue}if(a.flag){let[n,o,s,c]=a.cloth,l=Math.min(Math.hypot(Math.max(n-e,0,e-s),Math.max(o-t,0,t-c)),Math.hypot(e-a.sx,Math.max(a.top-t,0,t-a.sy)))/10;l<.7&&l<i&&(i=l,r=a);continue}if(a.data.flies){let o=a.top+(a.sy-a.top)*.35,s=Math.max(Math.abs(e-a.sx)/Math.max(24,a.half+n),Math.abs(t-o)/Math.max(24,(a.sy-a.top)*.6));s<1&&s<i&&(i=s,r=a);continue}if(e<a.sx-a.half-n||e>a.sx+a.half+n||t<a.top-n||t>a.sy+a.half*.6+n)continue;let o=Math.hypot(e-a.sx,t-(a.sy+a.top)/2)/(a.half+10)+(a.data.span?1.5:0)+(a.data.kind===`ghost`?2:+(a.data.kind===`planned`));o<i&&(i=o,r=a)}return r}},Je=[{stride:48,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x3`,offset:8},{location:2,format:`float32x3`,offset:20},{location:3,format:`float32x4`,offset:32}]}],Ye=12,Xe=[[10.5,.8],[12,1.25],[13,1.9],[14,2.9],[16,5],[17.5,8.5],[19,15]],Ze=13.1,Qe=34,$e=[11.2,14.4],et=12.2,tt=85,nt=50,rt=1.1,it=25,at=45,ot=190,st=(e=>Array.from({length:9},(t,n)=>{let r=Math.PI*n/e,i=Math.cos(r),a=Math.sin(r);return{off:[i,a],n:[i,a]}}))(8),ct=class{device;plan;center;nodes;names;run=[0];px=[];py=[];v;i;glowV;glowI;moving;movingI;mv=[];mi=[];from=0;to=0;draw={glass:0,behind:0,light:0,moving:0,movingBehind:0};profile;times=[0];top;world;hours=new Map;constructor(e,t,n,r){this.device=e,this.plan=t,this.center=n;let{pts:i}=t;this.world=r,this.profile=st;let a=this.px,o=this.py;a.push(i[0]),o.push(i[1]);for(let e=2;e<i.length;e+=2){let t=a[a.length-1],n=o[o.length-1],s=Math.hypot(i[e]-t,i[e+1]-n)*r,c=Math.max(1,Math.ceil(s/nt)),l=this.run[this.run.length-1];for(let r=1;r<=c;r++)a.push(t+(i[e]-t)*r/c),o.push(n+(i[e+1]-n)*r/c),this.run.push(l+s*r/c)}let s=this.profile.length,c=[],l=[],u=[],d=[];for(let e=0;e<a.length;e++){let{ox:t,oy:n,nx:r,ny:i,k:a}=this.side(e),o=this.strong(this.run[e]);for(let{off:s,n:l}of this.profile)c.push(t,n,r*s[0]*a,i*s[0]*a,s[1],r*l[0],i*l[0],l[1],this.run[e],o,0,s[0]);for(let s of[1,0,-1])u.push(t,n,r*s*a,i*s*a,0,0,0,1,this.run[e],o,0,s);if(e){for(let t=0;t+1<s;t++){let n=(e-1)*s+t,r=n+s;l.push(n,r,n+1,n+1,r,r+1)}for(let t=0;t<2;t++){let n=(e-1)*3+t,r=n+3;d.push(n,r,n+1,n+1,r,r+1)}}}this.v=e.createBuffer(`vertex`,new Float32Array(c)),this.i=e.createBuffer(`index`,new Uint16Array(l)),this.glowV=e.createBuffer(`vertex`,new Float32Array(u)),this.glowI=e.createBuffer(`index`,new Uint16Array(d)),this.moving=e.createBuffer(`vertex`,ut*Ye*4),this.movingI=e.createBuffer(`index`,ut*12),this.nodes=t.stations.map((e,n)=>{let r=new Ge({id:e.id,kind:`planned`,name:e.name,model:-1,x:e.x,y:e.y,rot:0,birth:12.3,rank:3,height:0,radius:1,scale:1,unitMeters:0,span:0});return r.labels=[{text:e.name,x:e.x,y:e.y,kind:`planned`,min:Ze,max:24,rank:Qe+(n===0||n===t.stations.length-1?0:e.subway?1:2)}],r}),this.names=[.27,.56,.84].map(e=>{let t=this.place(e*this.long);return{text:`IBX`,x:t.x,y:t.y,kind:`planned`,min:$e[0],max:$e[1],rank:Qe}});let f=t.stations,p=f.slice(1).map((e,t)=>e.at-f[t].at),m=e=>p.reduce((t,n)=>t+n/e+e/rt,it*(p.length-1)),h=8,g=40;for(let e=0;e<30;e++){let e=(h+g)/2;m(e)>t.minutes*60?h=e:g=e}this.top=g,p.forEach((e,t)=>this.times.push(this.times[t]+(t?it:0)+e/this.top+this.top/rt))}dispose(){for(let e of[this.v,this.i,this.glowV,this.glowI,this.moving,this.movingI])e.destroy()}get long(){return this.run[this.run.length-1]}of(e){return this.plan.stations.find(t=>t.id===e)}strong(e){let t=1;for(let[n,r]of this.plan.under)t=Math.min(t,1-.55*I(-40,40,Math.min(e-n,r-e)));return t}side(e){let t=this.px,n=this.py,r=t.length,i=(e,r)=>{let i=t[r]-t[e],a=n[e]-n[r],o=Math.hypot(i,a)||1;return[-a/o,i/o]},a=i(Math.max(0,e-1),Math.max(1,e)),o=i(Math.min(r-2,e),Math.min(r-1,e+1)),s=a[0]+o[0],c=a[1]+o[1],l=Math.hypot(s,c)||1;return{ox:t[e]-this.center[0],oy:n[e]-this.center[1],nx:s/l,ny:c/l,k:Math.min(1.5,2/l)}}place(e){let t=this.run,n=Math.max(0,Math.min(this.long,e)),r=0,i=t.length-1;for(;i-r>1;){let e=r+i>>1;t[e]<=n?r=e:i=e}let a=(n-t[r])/(t[i]-t[r]||1),o=this.px[i]-this.px[r],s=this.py[i]-this.py[r],c=Math.hypot(o,s)||1,l=(e-n)/this.world;return{x:this.px[r]+o*a+o/c*l,y:this.py[r]+s*a+s/c*l,tx:o/c,ty:-s/c,k:r}}apart(e){let t=Math.floor(e/3600),n=this.hours.get(t);if(n===void 0){let[r,i]=new Date(e*1e3).toLocaleString(`en-US`,{timeZone:`America/New_York`,weekday:`short`,hour:`numeric`,hour12:!1}).split(/,? /),a=i%24;n=a<5?900:!/^S/.test(r)&&(a>=7&&a<10||a>=16&&a<19)?300:600,this.hours.size>60&&this.hours.clear(),this.hours.set(t,n)}return n}leg(e,t){let n=this.top,r=n/rt,i=e/n+r;return t<=0?0:t>=i?e:t<r?.5*rt*t*t:t>i-r?e-.5*rt*(i-t)**2:.5*n*r+n*(t-r)}trips(e){let t=[],n=this.plan.stations,r=this.times.length-1,i=this.times[r];for(let a of[!1,!0]){let o=a?130:0;for(let s=Math.floor((e-o+at)/300);s*300+o>e-i-at;s--){let c=s*300+o;if(s*300%this.apart(c))continue;let l=e-c,u=Math.max(0,Math.min(i,l)),d=e=>a?i-this.times[r-e]:this.times[e],f=e=>n[a?r-e:e].at,p=0;for(;p<r-1&&d(p+1)+it<=u;)p++;let m=d(p)+(p?it:0),h=Math.abs(f(p+1)-f(p)),g=this.leg(h,u-m),_=g===0||g===h,v=f(p)+(a?-g:g),y=g===0?p:p+1;t.push({id:`ibx:${a?`s`:`n`}${s}`,south:a,t:l,at:v,next:a?r-y:y,stands:_,eta:Math.max(0,d(y)-u)})}}return t}trip(e,t){return this.trips(t).find(t=>t.id===e)}bead(e,t,n,r,i,a,o,s){let c=Math.min(t,n),l=[0,.06,.24,.55,1],u=Math.ceil((t-c)/14),d=l.map(e=>-t+e*c),f=[...d,...Array.from({length:Math.max(0,u)},(e,n)=>(-t+c)*(1-2*(n+1)/(u+1))),...d.map(e=>-e).reverse()],p=this.mv.length/Ye,m=st.length,h=this.ws;p+f.length*m>ut||f.forEach((l,u)=>{let d=this.place(e+l/a),f=-d.ty,g=d.tx,_=(t-Math.abs(l))/c,v=Math.max(0,1-_),y=Math.sqrt(Math.max(0,1-v*v)),b=Math.sign(l)*v,x=d.x-this.center[0]+f*i/h,S=d.y-this.center[1]-g*i/h;for(let{off:t}of st){let i=[f*t[0]*y+d.tx*b,g*t[0]*y+d.ty*b,t[1]*y];this.mv.push(x,S,f*t[0]*y*n,g*t[0]*y*n,t[1]*y*r,...i,e+l/a,s,o,t[0])}if(u)for(let e=0;e+1<m;e++){let t=p+(u-1)*m+e,n=t+m;this.mi.push(t,n,t+1,t+1,n,n+1)}})}ws=1;any=!1;collect(e,t,n,r,i,a,o,s){let c=this.ws=e.worldSize,l=e.width,u=e.height,d=e.zoom,f=_(d,this.world),p=x(Xe,d),m=this.px,h=this.py;this.any=!1,this.from=1/0,this.to=-1;for(let e of this.nodes)e.seen=!1;if(r<=.01)return;let g=(n,r,i)=>{if(e.beyond(n,r,i))return null;let a=w(t,n,r,e.heightAt(n,r),l,u);return a[0]>-i&&a[1]>-i&&a[0]<l+i&&a[1]<u+i?a:null},v=nt*f+40;for(let t=0;t<m.length;t++)g(...e.toWorld(m[t],h[t]),v)&&(this.from=Math.min(this.from,t),this.to=Math.max(this.to,t));if(this.to<0)return;this.any=!0,this.mv.length=this.mi.length=0;let y=I(11.6,12.8,d);this.plan.stations.forEach((n,r)=>{let i=this.nodes[r],[a,o]=e.toWorld(n.x,n.y),s=p*(1.75-.25*I(15,17,d)),c=Math.max(s,tt/2*f),m=g(a,o,c+40);m&&(i.sx=m[0],i.sy=m[1],i.top=w(t,a,o,e.heightAt(a,o)+s*.6,l,u)[1],i.half=Math.max(7,Math.min(c,46)),i.seen=!0,y>0&&this.bead(n.at,c*y,s*y,s*.55*y,0,f,1,.5+.5*this.strong(n.at)+Math.min(1,i.pop)))});let b=I(et,12.7,d);if(o&&b>0){let t=S(d)*.94*b,r=d<13.6?2:3,o=lt*t;for(let s of this.trips(n)){let n=this.place(s.at),[c,l]=e.toWorld(n.x,n.y);if(!g(c,l,o*r+30))continue;let u=I(-45,-39,s.t)*(1-I(-6,0,s.t-this.times[this.times.length-1]-at)),d=[],p=(s.south?1:-1)*t*.72,m=this.strong(s.at)*u;for(let n=0;n<r;n++){let i=s.at+(n-(r-1)/2)*o/f,c=this.place(i),[l,u]=e.toWorld(c.x,c.y);d.push(l-c.ty*p,u+c.tx*p),this.bead(i,o*.475,t*1.12,t*2.15,p,f,2,m+ +(a===s.id))}u>.3&&i.push({id:s.id,kind:`planned`,label:`To ${this.plan.stations[s.south?0:this.plan.stations.length-1].name}`,route:``,x:c,y:l,top:t*2.1,reach:o*.6,cars:d})}}this.mi.length&&(this.device.writeBuffer(this.moving,0,new Float32Array(this.mv)),this.device.writeBuffer(this.movingI,0,new Uint16Array(this.mi)));let[C,T]=e.toWorld(this.center[0],this.center[1]),E=ot/f,D=2**Math.floor(Math.log2(E)),O=I(.35,1,E/D-1),k=(e,t)=>s([C,T,c,r,e,D,O,0,t,p*3.1+3.5,f,0]);this.draw={glass:k(p,0),behind:k(p,1),light:k(p,2),moving:k(1,0),movingBehind:k(1,1)}}draws(e,t,n){let r=t===`light`,i=r?12:(this.profile.length-1)*6,a=Math.max(0,this.from-1),o=Math.min(this.px.length-1,this.to+1);n(e,this.draw[t]),e.setVertexBuffer(0,r?this.glowV:this.v),e.setIndexBuffer(r?this.glowI:this.i,`uint16`),e.drawIndexed((o-a)*i,a*i),!r&&this.mi.length&&(n(e,t===`glass`?this.draw.moving:this.draw.movingBehind),e.setVertexBuffer(0,this.moving),e.setIndexBuffer(this.movingI,`uint16`),e.drawIndexed(this.mi.length))}hit(e,t,n,r,i=9){if(!this.any)return!1;let a=null;for(let o=Math.max(0,this.from-1);o<=Math.min(this.px.length-1,this.to+1);o++){let[s,c]=e.toWorld(this.px[o],this.py[o]),l=w(t,s,c,e.heightAt(s,c),e.width,e.height);if(a){let e=l[0]-a[0],t=l[1]-a[1],o=Math.max(0,Math.min(1,((n-a[0])*e+(r-a[1])*t)/(e*e+t*t||1)));if(Math.hypot(a[0]+e*o-n,a[1]+t*o-r)<i)return!0}a=l}return!1}},lt=5.9,ut=24e3,dt=1.04,ft=1.49,pt=40,mt=48,ht=24,gt=24,_t=64,vt=24,yt=[{stride:gt,step:`vertex`,attributes:[{location:0,format:`float32x4`,offset:0},{location:1,format:`snorm8x4`,offset:16}]},{stride:_t,step:`instance`,attributes:[2,3,4,5].map((e,t)=>({location:e,format:`float32x4`,offset:t*16}))}],bt=[{stride:vt,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32`,offset:16},{location:3,format:`unorm8x4`,offset:20}]}],xt=512,St=256,Ct=2,wt=4;function Tt(){let e=[];for(let t=0;t<=15;t++){let n=t/15*(Math.PI/2);e.push([Math.sin(n),Math.cos(n)*dt,0])}for(let t=1;t<=14;t++){let n=t/14,r=Math.PI/2*n,i=Math.cos(r)**.92*(1-.13*n*n),a=-1.4*Math.sin(r)**1.04;e.push([Math.max(i,.075+.02*(1-n)),a,I(.8,1,n)])}return e.push([.066,-1.435,1],[.082,-1.455,1],[.108,-1.475,1],[.112,-1.495,1],[.09,-1.515,1],[.062,-1.53,1],[.085,-1.55,1],[.128,-1.578,1],[.158,-1.6,1],[.13,-1.596,1],[.03,-1.56,1]),e}function Et(){let e=Tt(),t=new DataView(new ArrayBuffer(e.length*41*gt)),n=[];return e.forEach(([r,i,a],o)=>{let s=e[Math.max(0,o-1)],c=e[Math.min(e.length-1,o+1)],l=-(c[1]-s[1]),u=c[0]-s[0];o===0&&(l=0,u=1);let d=Math.hypot(l,u)||1,f=I(-1.54,-1.6,i);for(let s=0;s<41;s++){let c=s/pt*Math.PI*2,p=(o*41+s)*gt,m=1+.1*I(-1.22,-1.4,i)*Math.cos(c*8)*(i>-1.45?1:.4),h=1+.16*f*Math.cos(c*3+.6),g=r*m*h;if(t.setFloat32(p,Math.sin(c)*g,!0),t.setFloat32(p+4,i+.022*f*Math.cos(c*3+1.9),!0),t.setFloat32(p+8,Math.cos(c)*g,!0),t.setFloat32(p+12,a,!0),[l/d*Math.sin(c),u/d,l/d*Math.cos(c)].forEach((e,n)=>t.setInt8(p+16+n,Math.round(e*127))),o<e.length-1&&s<pt){let e=o*41+s;n.push(e,e+41,e+1,e+1,e+41,e+41+1)}}}),{vertices:new Uint8Array(t.buffer),indices:new Uint16Array(n)}}var Dt=class{device;raster;list=[];made=null;inst=new Float32Array(768);lines=new DataView(new ArrayBuffer(2496*vt));drawn=0;strip=0;slots=Array(32).fill(``);constructor(e,t){this.device=e,this.raster=t}dispose(){for(let e of Object.values(this.made??{}))typeof e!=`number`&&e.destroy();this.made=null}relabel(){this.slots.fill(``)}make(){let e=this.device,{vertices:t,indices:n}=Et(),r=new Uint16Array(7200),i=0;for(let e=0;e<mt;e++){let t=e*26*2,n=e=>{r.set([0,1,2,2,1,3].map(t=>t+e),i),i+=6};n(t);for(let e=0;e<23;e++)n(t+4+e*2)}let a=e.createTexture(xt*Ct,St*wt,`rgba8`,`linear-clamp`,{mipmaps:!0});return this.made={v:e.createBuffer(`vertex`,t),i:e.createBuffer(`index`,n),count:n.length,inst:e.createBuffer(`vertex`,this.inst.byteLength),line:e.createBuffer(`vertex`,this.lines.byteLength),lineI:e.createBuffer(`index`,r),tex:a}}letter(e){let t=this.list.filter(e=>e.text),n=new Set(t.map(e=>e.text)),r=new Set;for(let{text:e}of t){if(this.slots.includes(e))continue;let t=this.slots.indexOf(``);t<0&&(t=this.slots.findIndex(e=>!n.has(e))),t<0||(this.slots[t]=e,r.add(t>>2))}for(let t of r){let n=new Uint8Array(xt*St*4);for(let e=0;e<4;e++){let r=this.slots[t*4+e];if(!r)continue;let{data:i}=this.raster({text:r,kind:`balloon`,x:0,y:0,min:0,max:24,rank:0},1,`day`);for(let t=0;t<xt*St;t++)n[t*4+e]=i[t*4+3]}this.device.writeTexture(e,t%Ct*xt,Math.floor(t/Ct)*St,xt,St,n)}r.size&&this.device.generateMipmaps(e)}upload(){if(this.drawn=this.strip=0,!this.list.length)return;let e=this.made??this.make(),t=this.list.sort((e,t)=>t.far-e.far).slice(-48),n=this.inst,r=this.lines;this.letter(e.tex),t.forEach((e,t)=>{let i=this.slots.indexOf(e.text),a=i>>2,o=e.text&&i>=0;n.set([e.mid[0],e.mid[1],e.mid[2],e.radius,...e.up,e.alpha,...e.front,e.mark,a%Ct/Ct,Math.floor(a/Ct)/wt,i&3,o?e.ink:0],_t/4*t);let s=t*26*2,c=(e,t,n,i,a,o,c,l,u)=>{let d=s++*vt;[e,t,n,i,a].forEach((e,t)=>r.setFloat32(d+t*4,e,!0)),[o,c,l,u].forEach((e,t)=>r.setUint8(d+20+t,Math.max(0,Math.min(255,e))))},{foot:l,line:u}=e;for(let t of[-1,1])for(let n of[-1,1])c(l.x+n*l.r,l.y+t*l.r*l.lie,n,t,-1,40,22,30,120*e.alpha);let d=Math.max(.5,Math.min(1.1,e.radius*.02));for(let t=0;t<ht;t++){let[n,r]=u[t],i=u[Math.max(0,t-1)],a=u[Math.min(23,t+1)],o=Math.hypot(a[0]-i[0],a[1]-i[1])||1,s=-(a[1]-i[1])/o,l=(a[0]-i[0])/o,f=d+1;for(let t of[-1,1])c(n+s*f*t,r+l*f*t,f*t,0,d,250,240,222,255*e.alpha)}}),this.drawn=t.length,this.strip=t.length*25*6,this.device.writeBuffer(e.inst,0,n.subarray(0,t.length*_t/4)),this.device.writeBuffer(e.line,0,new Uint8Array(r.buffer,0,t.length*26*2*vt))}get any(){return this.drawn>0}drawStrings(e){let t=this.made;e.setVertexBuffer(0,t.line),e.setIndexBuffer(t.lineI,`uint16`),e.drawIndexed(this.strip)}draw(e){let t=this.made;e.setTexture(0,t.tex),e.setVertexBuffer(0,t.v),e.setVertexBuffer(1,t.inst),e.setIndexBuffer(t.i,`uint16`),e.drawIndexed(t.count,0,this.drawn)}};function Ot(e,t,n,r,i,a){let o=(...e)=>[0,1,2].map(t=>e.reduce((e,[n,r])=>e+n[t]*r,0)),s=me(o([t,Math.cos(r)*Math.cos(a)],[e,Math.sin(r)*Math.cos(a)],[n,Math.sin(a)])),c=me(o([n,Math.cos(i)],[e,Math.sin(i)])),l=me(T(s,c));return{up:s,front:T(l,s)}}var kt=[{stride:8,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0}]},{stride:80,step:`instance`,attributes:[1,2,3,4,5].map((e,t)=>({location:e,format:`float32x4`,offset:t*16}))}],At=class{device;view=null;made=null;constructor(e){this.device=e}dispose(){for(let e of Object.values(this.made??{}))e.destroy();this.made=null}upload(){let{view:e,device:t}=this;e&&(this.made??={v:t.createBuffer(`vertex`,new Float32Array([-1,-1,1,-1,-1,1,1,1])),i:t.createBuffer(`index`,new Uint16Array([0,1,2,2,1,3])),inst:t.createBuffer(`vertex`,80)},t.writeBuffer(this.made.inst,0,new Float32Array([e.x,e.y,e.w,e.h,e.size,e.turn,e.alpha,e.shut,...e.tint,e.rotor,...e.dash,+!!e.wide,...e.clay,0])))}draw(e){let t=this.made;e.setVertexBuffer(0,t.v),e.setVertexBuffer(1,t.inst),e.setIndexBuffer(t.i,`uint16`),e.drawIndexed(6,0,1)}},jt=`America/New_York`,Mt=new Intl.DateTimeFormat(`en-US`,{timeZone:jt,hourCycle:`h23`,year:`numeric`,month:`numeric`,day:`numeric`,hour:`numeric`,minute:`numeric`,second:`numeric`}),Nt=e=>{let t=Object.fromEntries(Mt.formatToParts(new Date(e*1e3)).map(e=>[e.type,+e.value]));return Date.UTC(t.year,t.month-1,t.day,t.hour,t.minute,t.second)/1e3};function Pt(e){let t=/^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?$/.exec(e);if(!t)return NaN;let[n,r,i,a,o]=[+t[1],+t[2],+t[3],+(t[4]??12),+(t[5]??0)],s=Date.UTC(n,r-1,i,a,o)/1e3;if(new Date(s*1e3).getUTCDate()!==i||a>23||o>59)return NaN;let c=s+18e3;for(let e=0;e<2;e++)c+=s-Nt(c);return c}var Ft=e=>Math.floor(Nt(e)/86400),It=e=>{let t=new Intl.DateTimeFormat(`en-US`,{timeZone:jt,...e});return e=>t.format(new Date(e*1e3))},Lt=It({weekday:`short`}),Rt=It({month:`short`,day:`numeric`}),zt=It({weekday:`short`,month:`short`,day:`numeric`}),Bt=It({hour:`numeric`,minute:`2-digit`}),Vt=e=>Bt(e).replace(`:00`,``).replace(/\s/g,` `).toLowerCase(),Ht=(e,t)=>e.find(([,e])=>e>t),Ut=([e,t,n])=>t-e>86400?`Until ${Rt(t)}`:n===2?`Today`:n?`From ${Vt(e)}`:`Now`;function Wt(e,t){let[n]=e,r=Ft(n)-Ft(t);return t>=n?Ut(e):r===0?`Today, ${Vt(n)}`:r===1?`Tomorrow`:r<7?Lt(n):Rt(n)}var Gt=(e,t)=>t>=e[0]?Ut(e):Ft(e[0])===Ft(t)?`Today`:zt(e[0]),Kt=[.33,.39,.3],qt=(e,t=e=>e.length*.54,n=1.32)=>Math.min(Kt[e.length-1],n/Math.max(...e.map(t)));function Jt(e,t=e=>e.length*.54,n=1.32){let r=e.split(` `),i=[e],a=0,o=(e,s)=>{if(e===r.length){let e=qt(s,t,n)+(s.length>2?-.01:0);e>a+.001&&(a=e,i=s)}else if(s.length<Kt.length)for(let t=r.length;t>e;t--)o(t,[...s,r.slice(e,t).join(` `)])};return o(0,[]),i}var Yt=120,Xt=46,Zt=[-24,-18,-12,-6,0,6,12,18,24].flatMap(e=>[5,0,-5,-10,-15,-20,-25,-30].map(t=>[e,t])),Qt=Float64Array.from({length:Zt.length**2},(e,t)=>{let n=Zt[Math.floor(t/Zt.length)],r=Zt[t%Zt.length],i=Math.hypot(n[0]-r[0],n[1]-r[1]);return i+i*i/12}),$t=70,en=45,tn=15.8,nn=[[0,1],[.45,.9],[-.45,.9],[.8,.6],[-.8,.6],[1,0],[-1,0],[.7,-.7],[-.7,-.7],[0,-1]],rn=[[0,-1],[.3,-.95],[-.3,-.95],[.62,-.78],[-.62,-.78]],an=10.6,on=.2,sn=36,cn=26,ln=26,un=[0,0,0],dn=4.2,fn=4.3;function pn(e,t){let n=e.labels.find(e=>t>=e.min&&t<=e.max);return!n||t<13?0:n.kind===`sign`?62:n.kind===`bullets`?26:n.kind===`event`?n.text[0]===`
`?22:n.text.indexOf(`
`)>17?48:34:n.text.length>16?32:18}var mn={city:0,hood:-.5,park:.6};function hn(e){let t=e.text.split(`
`),n=Math.max(...t.map(e=>e.length));return e.kind===`city`?[n*6.1,11]:[n*(e.kind===`hood`?3.7:3.3),6.5*t.length+2.5]}var gn=e=>2+9*C(13.4-e,0,1),_n=class{scene;mpw;spots=new Map;planned=``;constructor(e,t){this.scene=e,this.mpw=t}size(e,t){let n=e.data;return n.kind===`event`&&!b(n,t)?i(t)*n.scale:this.scene.size(n,t,this.mpw)}box(e,t,n,r,i,a,o,s=!1){let c=e.data,l=e.float?this.size(e,r):this.scene.unit(e,r,this.mpw)/(1+e.pop*.3);if(e.float)return[t-fn*l+o,n-14.95*l+o,t+fn*l-o,n-5.49*l-o];if(e.flag)return[t-.5*l+o,n-(de+.5)*l+o,t+e.flag*l-o,n-(ne-le-1)*l];let u=Math.max(8,Math.min(c.radius,9)*l*.82)-o;return[t-u,n-c.height*l*a*.94+o,t+u,n+u*.62*i+(s?pn(e,r):0)]}extent(e,t){let n=e.data,r=this.scene.size(n,t,this.mpw);return[Math.min(n.radius,9)*r*.82,n.height*r,pn(e,t)]}slide(e,t,n){let r=0;for(let i=0;i<12;i++){let i=!1;for(let a of n){let[n,o,s,c]=[e[0]+t[0]*r,e[1]+t[1]*r,e[2]+t[0]*r,e[3]+t[1]*r];if(n>=a[2]||s<=a[0]||o>=a[3]||c<=a[1])continue;let l=t[0]>0?(a[2]-n)/t[0]:t[0]<0?(s-a[0])/-t[0]:1/0,u=t[1]>0?(a[3]-o)/t[1]:t[1]<0?(c-a[1])/-t[1]:1/0;if(r+=Math.min(l,u)+.5,i=!0,r>Yt*1.6)return 1/0}if(!i)return r}return 1/0}plan(e,t,n){let{scene:r}=this,i=r.labels.filter(e=>e.min<13&&(e.kind===`city`||e.kind===`hood`||e.kind===`park`)).sort((e,t)=>e.rank+mn[e.kind]-t.rank-mn[t.kind]),a=r.nodes.filter(e=>e.data.flies),{right:o,fwd2:s}=n.basis(),c=this.spots,l=[],u=new Map;this.spots=new Map;for(let d of e){if(d.flag){this.spots.set(d,{float:!1,at:new Float32Array(72),shut:new Uint8Array(sn),off:[0,0]}),l.push(d);continue}let e=d.home,f=new Map,p=t=>{let r=f.get(t);if(!r){let i=n.elevation?n.pitch:n.leaning(t,e[0],e[1]);f.set(t,r={size:512*2**t,lie:Math.cos(i),rise:Math.sin(i)})}return r},m=(t,n)=>{let{size:r,lie:i}=p(n),a=(t[0]-e[0])*r,c=-(t[1]-e[1])*r;return[a*o[0]+c*o[1],-(a*s[0]+c*s[1])*i]},h=(n,i,a)=>{let o=[],s=[],{size:c,lie:l,rise:d}=p(n),f=360/c;for(let c of t){if(Math.abs(c.data.x-e[0])>f||Math.abs(c.data.y-e[1])>f*1.6)continue;let t=u.get(c);t||u.set(c,t=[]);let[p,h,g]=t[i]??=r.due(c.data,n)>.5?this.extent(c,n):un;if(!p)continue;let[_,v]=m([c.data.x,c.data.y],n),y=gn(n),b=Math.max(8,p)-y;o.push([_-b,v-h*d*.94+y,_+b,v+b*.62*l+(a?g:0)]),Math.abs(_)<b*1.3&&Math.abs(v)<b*1.5&&s.push(o[o.length-1])}return{out:o,under:s}},g=(n,o)=>{let s=[],c=[],{size:l,lie:u,rise:d}=p(n),f=260/l,h=(t,r,i,a,o=!1)=>{if(n<t.min-on*.6||n>t.max+on*.6||Math.abs(r-e[0])>f||Math.abs(i-e[1])>f)return;let[l,u]=m([r,i],n),[d,p]=hn(t);o&&c.some(e=>l-d-10<e[2]&&l+d+10>e[0]&&u-p-5<e[3]&&u+p+5>e[1])||(s.push([l-d,u+a-p,l+d,u+a+p]),o&&n>=t.min&&n<=t.max&&c.push(s[s.length-1]))};if(!o)for(let e of i)h(e,e.x,e.y,0,!0);for(let i of o?t:a){let t=i.data;if(Math.abs(t.x-e[0])>f||Math.abs(t.y-e[1])>f||r.due(t,n)<.5)continue;let a=r.size(t,n,this.mpw),o=t.flies?(3.1*u-t.flies*d)*a:Math.min(t.radius,7)*.72*a*u;if(t.flies){let[e,r]=m([t.x,t.y],n),i=r-t.flies*d*a;s.push([e-4*a,i-4*a,e+4*a,i+3*a])}for(let e of i.labels)e.kind!==`bullets`&&h(e,t.x,t.y,o+11)}return s},_=(e,t)=>{let{lie:n,rise:r}=p(e);return this.box(d,0,0,e,n,r,2,t)},v=Array.from({length:sn},(e,t)=>an+t*on),y=v.map((e,t)=>{if(e<d.data.birth-.2)return null;let{lie:n,rise:r}=p(e),i=[],a=[];for(let o of l){let[s,c]=m(o.home,e),l=this.spots.get(o);if(Math.abs(s)>360||Math.abs(c)>360||e<o.data.birth||l.shut[t])continue;let u=s+l.at[t*2],f=c+l.at[t*2+1],p=this.box(o,u,f,e,n,r,2),h=this.box(o,u,f,e,n,r,2,!0),g=o.float||o.flag?0:(p[2]-p[0])*.17;for(let e of[p,h])e[1]-=g*2.4,e[3]+=g*1.4;if(i.push(p),a.push(h),o.float&&!d.float){let t=2.2*this.size(o,e),n=[s-t,c-2*t,s+t,c+t*.6],r=pn(o,e),l=Math.max(t,44);if(i.push(n),a.push(n),r){let e=[s-l,c,s+l,c+t*.6+r];i.push(e),a.push(e)}}}let o=h(e,t,!1),s=b(d.data,e);return{wee:s,told:s?g(e,!1):[],called:s?g(e,!0):[],near:o.out,kin:i,mine:[...o.under,...i],bare:[...o.out,...i],wide:[...h(e,t,!0).out,...a],own:_(e,!1),all:_(e,!0)}}),x=1/0,S=nn[0],C=new Float32Array(sn),w=new Uint8Array(sn);(d.float?rn:nn).forEach((e,t)=>{let n=new Float32Array(sn),r=new Uint8Array(sn);y.forEach((t,i)=>{if(!t||t.wee)return;let a=this.slide(t.own,e,t.bare),o=a<=Yt&&!d.float?this.slide(t.all,e,t.wide):a,s=o<=Yt&&o<=a+ln?o:a;if(s<=(d.float?Xt:Yt))n[i]=s;else if(d.float){let r=this.slide(t.own,e,t.mine);n[i]=r<=Yt?r:Math.min(Yt,this.slide(t.own,e,t.kin))}else v[i]<=tn&&(r[i]=1)});for(let e=1;e<sn;e++)n[e]=Math.max(n[e],n[e-1]-cn*on);for(let e=34;e>=0;e--)n[e]=Math.max(n[e],n[e+1]-cn*on);let i=-99;for(let e=0;e<sn;e++)r[e]&&(e-i<4&&r.fill(1,i+1,e),i=e);let a=0,o=0,s=0;for(let e=0;e<sn;e++)y[e]&&!y[e].wee&&(a+=n[e],o=Math.max(o,n[e]),s+=r[e]);let c=t*3+o+a/sn+s*12;c<x&&(x=c,S=e,C=n,w=r)});let T=new Float32Array(72);C.forEach((e,t)=>{T[t*2]=S[0]*e,T[t*2+1]=S[1]*e}),d.float&&this.perch(y,T,w);let E={float:!!d.float,at:T,shut:w,off:[0,0]},D=c.get(d);if(D&&D.float===E.float){let e=this.reach(D,n.zoom),t=this.reach(E,n.zoom);E.off=[D.off[0]+e[0]-t[0],D.off[1]+e[1]-t[1]]}this.spots.set(d,E),l.push(d)}}perch(e,t,n){let r=e.reduce((e,t,n)=>t?.wee?n:e,-1),i=Zt.length;if(r<0)return;let a=e.findIndex(e=>e?.wee),o=[],s=(e,t,n,r,i)=>t<e[2]&&r>e[0]&&n<e[3]&&i>e[1],c=new Float64Array(i+1),l=r+1<sn&&!n[r+1]?[t[r*2+2],t[r*2+3]]:[0,0];for(let t=r;t>=a;t--){let n=e[t],a=[...n.told,...n.kin],u=new Float64Array(i+1),d=new Int16Array(i+1),f=Math.min(...c);for(let e=0;e<=i;e++){let o=c[i]+(e<i&&t<r?en:0),p=i;if(t===r)o=e<i?Math.hypot(Zt[e][0]-l[0],Zt[e][1]-l[1])*.5:0;else if(e===i)for(let e=0;e<i;e++)c[e]+en<o&&(o=c[e]+en,p=e);else for(let t=0;t<i;t++){if(c[t]>f+200)continue;let n=c[t]+Qt[e*i+t];n<o&&(o=n,p=t)}if(d[e]=p,e===i){u[e]=o+$t;continue}let[m,h]=Zt[e],g=[n.own[0]+m,n.own[1]+h,n.own[2]+m,n.own[3]+h],_=Math.hypot(m,h)*.7;for(let e of a)s(e,...g)&&(_+=500);for(let e of n.called)s(e,...g)&&(_+=22);for(let e of n.near)s(e,...g)&&(_+=6);for(let e of n.told)[.15,.5,.85].some(t=>s(e,m*t-1,g[3]*t-1,m*t+1,g[3]*t+1))&&(_+=e[3]-e[1]>21&&e[2]-e[0]>60?30:12);u[e]=o+_}c=u,o[t]=d}let u=c.indexOf(Math.min(...c));for(let e=a;e<=r;e++)n[e]=Number(u===i),u<i?(t[e*2]=Zt[u][0],t[e*2+1]=Zt[u][1]):e>a&&(t[e*2]=t[e*2-2],t[e*2+1]=t[e*2-1]),u=o[e][u];for(let e=r;e>=a;e--)n[e]&&e+1<sn&&(t[e*2]=t[e*2+2],t[e*2+1]=t[e*2+3])}reach(e,t){let n=C((t-an)/on,0,35),r=Math.min(34,Math.floor(n))*2,i=n-r/2;return[e.at[r]+(e.at[r+2]-e.at[r])*i,e.at[r+1]+(e.at[r+3]-e.at[r+1])*i]}step(e,t,n){let{scene:r}=this,i=e.worldSize,{right:a,fwd2:o}=e.basis(),s=e.pitch,c=Math.cos(s),l=Math.sin(s),u=r.nodes.filter(e=>e.home&&e.data.birth<99),d=!1;if(!u.length){for(let e of r.nodes)e.aside=!1;return!1}let f=r.nodes.filter(e=>!e.home&&!e.local&&!e.data.span&&(e.data.kind===`landmark`||e.data.kind===`station`)),p=[],m=`${f.length},${Math.round(e.bearing/30)},${Math.round(e.tilt/8)},${u.map(e=>(e.float?`^${e.data.birth.toFixed(2)},`:``)+e.data.id)}`;m!==this.planned&&(this.planned=m,u.sort((e,t)=>Number(!!t.flag)-Number(!!e.flag)||Number(!!t.float)-Number(!!e.float)||e.data.rank-t.data.rank||(e.data.id<t.data.id?-1:1)),this.plan(u,f,e));let h=(e,t,n,r)=>{let i=(e-n[0])*r,s=-(t-n[1])*r;return[i*a[0]+s*a[1],-(i*o[0]+s*o[1])*c]};for(let[s,u]of this.spots){let f=s.home,[m,h]=e.toWorld(f[0],f[1]),g=this.reach(u,t);s.hidden=!!u.shut[C(Math.round((t-an)/on),0,35)];let _=Math.exp(-n/110);u.off=Math.hypot(...u.off)<.3?[0,0]:[u.off[0]*_,u.off[1]*_];let v=g[0]+u.off[0],y=g[1]+u.off[1],x=-y/c;s.float?(s.float=[v,y],s.data.x=f[0],s.data.y=f[1]):(s.data.x=f[0]+(v*a[0]+x*o[0])/i,s.data.y=f[1]-(v*a[1]+x*o[1])/i),Math.abs(m)>e.width*1.4||Math.abs(h)>e.height*2||s.show<=.01&&r.due(s.data,t)<=0||(d||=u.off[0]!==0||u.off[1]!==0,(!s.hidden&&!b(s.data,t)||r.forced(s))&&p.push({n:s,box:this.box(s,v,y,t,c,l,2)}))}for(let n of r.nodes){if(n.data.kind!==`venue`)continue;let[r,a]=e.toWorld(n.data.x,n.data.y);n.aside=Math.abs(r)>e.width||Math.abs(a)>e.height*1.6?!1:p.some(({n:e,box:r})=>{let[a,o]=h(n.data.x,n.data.y,e.home,i);if(Math.abs(a)>240||Math.abs(o)>240)return!1;let s=this.box(n,a,o,t,c,l,n.aside?0:C((r[2]-r[0])*.12,2,6));return s[0]<r[2]&&s[2]>r[0]&&s[1]<r[3]&&s[3]>r[1]})}return d}},vn=1/120,yn=3.7,bn=.8*yn,xn=4.2,Sn=6,Cn=15,wn=5,Tn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],En=class{all=new Map;owed=0;clock=-1;frame=0;was=null;get(e){return this.all.get(e)}step(e,t,n,r,i,a,o,s){let c=t===this.clock,l=this.was;this.clock=t,this.frame++,this.was=[s[0],s[1]];let u=n/1e3,d=[];for(let t of e){let e=this.all.get(t.id),n=Math.hypot(...t.rest);if(!e||e.seen!==this.frame-1||c){let r=e||c?1:.45;this.all.set(t.id,e={p:t.rest.map(e=>e*r),v:[0,0,0],yaw:o,spin:0,roll:0,tip:0,long:n,seen:0})}for(e.seen=this.frame,e.long=n;e.yaw-o>Math.PI;)e.yaw-=2*Math.PI;for(;o-e.yaw>Math.PI;)e.yaw+=2*Math.PI;d.push({q:t,b:e,sx:0,sy:0})}if(c||!d.length)return this.owed=0,!1;let f=l&&u>0?[(s[0]-l[0])*s[2]/u,-(s[1]-l[1])*s[2]/u,0]:[0,0,0],p=Math.hypot(...f);for(this.owed=Math.min(this.owed+u,.06);this.owed>=vn;){this.owed-=vn;for(let e of d){let{q:t,b:n}=e,r=[n.p[0]-t.rest[0],n.p[1]-t.rest[1],n.p[2]-t.rest[2]];e.sx=t.at[0]+Tn(r,i)*t.unit,e.sy=t.at[1]-Tn(r,a)*t.unit}for(let e=0;e<d.length;e++)for(let t=e+1;t<d.length;t++){let n=d[e],r=d[t],o=(n.q.unit+r.q.unit)*fn*1.03,s=r.sx-n.sx,c=r.sy-n.sy,l=Math.hypot(s,c);if(l>=o)continue;l<1?(s=1,c=0):(s/=l,c/=l);let u=(Tn(r.b.v,i)*s-Tn(r.b.v,a)*c)*r.q.unit-(Tn(n.b.v,i)*s-Tn(n.b.v,a)*c)*n.q.unit,f=Math.max(0,(o-l)*Cn*Cn-u*wn)*.5*vn;for(let[e,t]of[[n,-1],[r,1]]){let n=t*f/e.q.unit;for(let t=0;t<3;t++)e.b.v[t]+=(i[t]*s-a[t]*c)*n;e.b.tip+=t*s*f*.012/e.q.unit}}for(let{q:e,b:n}of d){let{rest:s}=e,c=yn*yn,l=n.long,u=t+e.x*.004,d=(.35+r)*l*c*(.03*Math.sin(u*.9+e.y*.003)+.018*Math.sin(u*2.1+e.y*.007)),m=p>1?-Math.min(.055*bn*(p/e.unit),.3*c*l)/p:0;for(let e=0;e<3;e++)n.v[e]+=(s[e]*c+i[e]*d+f[e]*m-n.v[e]*bn)*vn,n.p[e]+=n.v[e]*vn;let h=Math.hypot(...n.p);if(h>l){let e=n.p.map(e=>e/h),t=Tn(n.v,e);for(let r=0;r<3;r++)n.p[r]=e[r]*l,t>0&&(n.v[r]-=e[r]*t*1.15)}n.spin+=((o+.06*Math.sin(u*.41)-n.yaw)*xn*xn-n.spin*2*.42*xn)*vn,n.yaw=C(n.yaw+n.spin*vn,o-.75,o+.75);let g=Tn(n.p,i),_=.4*Math.atan2(g,Math.max(Tn(n.p,a),l*.3))-C(Tn(n.v,i)*.01,-.25,.25);n.tip+=((_-n.roll)*Sn*Sn-n.tip*2*.4*Sn)*vn,n.roll+=n.tip*vn}}return d.some(({q:e,b:t})=>Math.hypot(...t.v)*e.unit>7||Math.abs(t.spin)>.12||Math.abs(t.tip)>.15)}},Dn=[11.2,11.2,12.1,13],On=10.6,kn=.86,An=3,jn=e=>8.6/qt(Jt(e)),Mn=(e,t,n)=>{let r=jn(e),a=On;for(;a<19&&i(a,n)*t*4.3<r;)a+=.05;return a},Nn=class{scene;extras;clock;balloons;nodes;told=-1;said=[];least=[];swaying=new En;inks=[];seen=[];constructor(e,t,n,r,i){this.scene=e,this.extras=t,this.clock=r,this.balloons=i,this.nodes=t.set.events.map(e=>{let t=new Ge({id:e.id,kind:`event`,name:e.name,model:n+e.model,x:e.x,y:e.y,rot:0,birth:99,rank:e.rank,height:dn+2.5*fn,radius:3.4,scale:1,unitMeters:0,span:0});return t.home=[e.x,e.y],t.float=[0,0],t});for(let t of this.nodes)e.nodes.push(t),e.byId.set(t.data.id,t),e.manifest.cards[t.data.id]=this.of(t.data.id).card;this.look()}get now(){return this.clock()}of(e){return this.extras.set.events.find(t=>t.id===e)}coming(){let e=this.now;return this.extras.set.events.flatMap((t,n)=>{let r=Ht(t.runs,e);return r?[{n:this.nodes[n],e:t,run:r}]:[]}).sort((e,t)=>e.run[0]-t.run[0]||e.e.rank-t.e.rank)}look(){let e=this.now,t=Math.floor(e);t!==this.told&&(this.told=t,this.thin(e),this.nodes.forEach((t,n)=>{let r=this.extras.set.events[n],i=Ht(r.runs,e),a=i?Ft(i[0])-Ft(e):1/0,o=t.data,s=i?Wt(i,e):`Over`,c=r.short?Math.max(Mn(r.short,o.scale,o.full),o.birth):24,l=`${s},${o.birth},${c}`;if(this.said[n]===l)return;this.said[n]=l;let u=(e,t,n)=>({text:e,x:o.x,y:o.y,kind:`event`,min:t,max:n,rank:r.rank*.04-(a<=0?1.95:1.8)});t.labels=[...c>o.birth?[u(`${r.name}\n${s}`,99,99)]:[],u(`\n${s}`,c,24)]}))}thin(e){let t=[];this.nodes.forEach((n,r)=>{let i=this.extras.set.events[r],a=Ht(i.runs,e),o=a?Ft(a[0])-Ft(e):1/0,s=n.data;s.birth=99,s.scale=o<=0?1:kn,s.full=Dn[i.rank]+k,a&&o<=i.lead&&t.push({n,rank:i.rank,once:Number(o<=An&&i.runs[i.runs.length-1][1]-i.runs[0][0]<=86400),start:Math.max(a[0],e)})}),t.sort((e,t)=>e.rank-t.rank||t.once-e.once||e.start-t.start||(e.n.data.id<t.n.data.id?-1:1)),t.forEach(({n:{data:e},rank:n},r)=>{let a=Dn[n],o=e=>i(a,e.full)*e.scale*fn,s=()=>t.slice(0,r).some(({n:{data:t}})=>t.birth<=a&&Math.hypot(t.x-e.x,t.y-e.y)*512*2**a<1.4*(o(t)+o(e))+6);for(;a>On&&!s();)a-=.05;e.birth=Math.min(Dn[n],a+.05)})}rest(e,t,n,r){let{right:i,fwd2:a}=r.basis(),o=Math.cos(r.pitch),s=Math.sin(r.pitch),c=e.float[0]*n,l=dn*t-e.float[1]*n+e.lift,u=l*.8,d=(l-u*s)/o;return[(i[0]*c+a[0]*d)/t,(i[1]*c+a[1]*d)/t,u/t]}sway(e,t,n,r,i,a){let{right:o,up:s}=e.basis(),c=[];for(let t of this.nodes){if(t.show<=.01)continue;let n=I(0,1,t.show),r=i(t)*n,[o,l]=e.toWorld(t.data.x,t.data.y);if(r<=0||Math.abs(o)>e.width*1.5||Math.abs(l)>e.height*2.5)continue;let u=this.rest(t,r,n,e),d=e.heightAt(o,l);c.push({id:t.data.id,rest:u,unit:r,at:a([o,l,d].map((e,t)=>e+u[t]*r+s[t]*ft*fn*r)),x:t.data.x*1e6,y:t.data.y*1e6})}return this.swaying.step(c,t,n,r,o,s,e.bearing*Math.PI/180,[e.x,e.y,e.worldSize])}fly(e,t,n,r,i,a,o,s,c){let l=this.swaying.get(e.data.id);if(!l)return null;let u=I(0,1,e.show),d=r*u,f=this.nodes.indexOf(e),{right:p,up:m,fwd2:h}=a.basis(),g=Math.cos(a.pitch),_=fn*d,v=a.bearing*Math.PI/180-l.yaw,y=Math.hypot(...l.p),b=Math.max(0,l.long-y),x=l.v[0]*p[0]+l.v[1]*p[1],S=Math.abs(x)>.5?-Math.sign(x):f%2?1:-1,w=Math.min(Math.sqrt(.375*b*y),.3*y)*S*Math.min(1,Math.abs(x)*.3+.35)-C(x*.02,-.05,.05)*y+(f%2?.012:-.012)*y,E=[],D=e=>{let r=w*d*Math.sin(Math.PI*e**.85),a=e*d;return[t+l.p[0]*a+p[0]*r,n+l.p[1]*a+p[1]*r,i+l.p[2]*a]};for(let e=0;e<24;e++)E.push(c(D(e/23)));let O=D(1),k=a.eye(),A=me([k[0]-O[0],k[1]-O[1],k[2]-O[2]]),j=me(T(m,A)),ee=Ot(j,T(A,j),A,l.roll,v,.32),M=O.map((e,t)=>e+ee.up[t]*ft*_),te=c([t,n,i]),ne=this.extras.set.events[f].short??``,N=_<(this.least[f]??=jn(ne))-.5?0:1,P=C(o-(this.seen[f]??-9),0,9);this.seen[f]=o;let re=this.inks[f]=P>1?N:(this.inks[f]??N)+(N-(this.inks[f]??N))*(1-Math.exp(-P*7));return this.balloons.list.push({id:e.data.id,text:ne,mid:M,radius:_,...ee,alpha:Math.min(1,u*1.6),mark:s,ink:re,far:t*h[0]+n*h[1]-(this.scene.forced(e)?1e6:0),line:E,foot:{x:te[0],y:te[1],r:Math.max(Math.min(3,_*.36),_*.24),lie:g}}),M}},Pn=class{samples=new Float32Array(16);low=1/0;high=-1/0;elapsed=0;cursor=0;advance(e,t){let n=Math.fround(e);for(this.low===1/0&&this.samples.fill(n),this.elapsed+=t;this.elapsed>=18;)this.samples[this.cursor]=n,this.cursor=(this.cursor+1)%this.samples.length,this.elapsed-=18;return this.low=Math.min(n,...this.samples),this.high=Math.max(n,...this.samples),this.low!==this.high}factor(e){if(e<this.low)return 1;if(e>=this.high)return 0;let t=0;for(let n of this.samples)n>e&&t++;return I(0,1,t/this.samples.length)}},Fn=e=>{let t=Math.sin(e*91.7+5.3)*43758.547;return t-Math.floor(t)},In=1.7,Ln=14.3,Rn=1.7,zn=(e,t)=>Math.max(e*2.5,t*2.1),Bn=1.12,Vn={street:0,kerb:0,water:1,rail:2},Hn=class{mpw;runs;pool=[];look={anim:0,tint:[1,1,1],mark:0,front:1};spot=new Float64Array(2);constructor(e,t,n,r){this.mpw=r;let i=0;this.runs=e.lines.map(e=>{let a=new Float64Array(e.pts.length/2),o=[1,1,0,0];for(let t=0;t<a.length;t++){let n=e.pts[t*2],i=e.pts[t*2+1];t&&(a[t]=a[t-1]+Math.hypot(n-e.pts[t*2-2],i-e.pts[t*2-1])*r),o[0]=Math.min(o[0],n),o[1]=Math.min(o[1],i),o[2]=Math.max(o[2],n),o[3]=Math.max(o[3],i)}let s=Math.max(2,Math.round(a[a.length-1]*2/e.gap)),c={...e,id:n[e.model],along:a,box:o,count:s,first:i,r:t[n[e.model]].radius,after:(e.behind??[]).map(([e,t])=>[n[e],t])};return i+=s,c})}at(e,t){let n=e.along,r=1,i=n.length-1;for(;r<i;){let e=r+i>>1;n[e]<t?r=e+1:i=e}let a=Math.max(0,Math.min(1,(t-n[r-1])/(n[r]-n[r-1]||1)));this.spot[0]=e.pts[r*2-2]+(e.pts[r*2]-e.pts[r*2-2])*a,this.spot[1]=e.pts[r*2-1]+(e.pts[r*2+1]-e.pts[r*2-1])*a}room(e,t,n,r,i,a,o,s){let c=1;for(let l=0;l<s&&c>0;l++){let s=this.pool[l],u=(s.x-e)/i,d=(s.y-t)/i,f=a+s.r/i;if(s.on!==o||u*u+d*d>f*f)continue;let p=Math.abs(u*n+d*r),m=Math.abs(u*r-d*n),h=n*s.hx+r*s.hy,g=Math.abs(h)>.7,_=o===2?1.7:o?3.6:h<0?1.5:1.8;c=Math.min(c,Math.max(0,g?Math.max((p-f*.76)/1.4,(m-_)/.3):(Math.hypot(p,m)-f*.42)/1.5))}return c}step(e,t,n,r,i,a,c){let l=e.zoom,u=e.worldSize,d=_(l,this.mpw),f=s(l,0,this.mpw),p=Math.hypot(e.width,e.height)/u,m=0;for(let s of this.runs){let g=s.box,_=s.on??`street`,v=s.from??Ln;if(l<v||g[2]<e.x-p||g[0]>e.x+p||g[3]<e.y-p||g[1]>e.y+p)continue;let y=_===`rail`?zn(d,f):Math.max(d*(s.unit??In),f*(_===`water`?1.15:1.45)),b=3*y/d,x=Vn[_],S=o(s.cls??h.primary,l),C=_===`street`?Math.max(.92*y,Math.min(S/2-y,Math.max(S*.1,1.4*y))):_===`kerb`?Math.max(.85*y,S/2-1.15*y):_===`rail`?Bn*y:s.dock?2.2*y:5*y,w=s.along[s.along.length-1],T=w*2,E=2*Math.max(1,Math.round(w/s.stop)),D=T/E,O=D/s.speed,k=O+s.wait,A=Math.max(1,Math.round(D*d/(1.75*y))),j=Math.min(1,.45*E/s.count);for(let o=0;o<s.count;o++){let f=Math.min(1,(l-v-Rn*(o*.618034%1))/.2);if(f<=0)continue;let p=t/k+o*E/s.count+Fn(s.first)*E+(_===`rail`?o*.618034%1*j:0),h=Math.floor(p),g=Math.min(1,(p-h)*k/O),S=g+Math.sin(g*2*Math.PI)/(2*Math.PI)*-.7,ee=(h%E+S)*D%T,M=ee>w,te=M?T-ee:ee,ne=Math.min(te,w-te);if(this.at(s,te),!r((this.spot[0]-e.x)*u,(e.y-this.spot[1])*u,3*s.r*y))continue;let N=s.dock?C*Math.min(1,ne/150):C,P=this.look;this.lay(s,te,b,M,N,e);let re=f*(s.dock?1:Math.min(1,ne*d/(s.r*3*y))),ie=this.x,ae=this.y,F=this.hx,I=this.hy,oe=y*re*this.room(ie,ae,F,I,y,s.r,x,m);if(oe<=.02*y)continue;let L=this.pool[m]??(this.pool[m]={id:``,kind:`bygone`,label:``,route:``,x:0,y:0,top:0,reach:0,cars:[0,0],hx:0,hy:0,r:0,on:0});m++,L.id=`bygone:${s.first+o}`,L.label=s.label,L.note=s.note,L.x=L.cars[0]=ie,L.y=L.cars[1]=ae,L.hx=F,L.hy=I,L.r=s.r*y,L.on=x,L.top=3*oe,L.reach=s.r*.9*oe;let se=L.id===a;se&&n(c,ie,ae,0,s.r*.94*oe/5,{anim:4,tint:[1,.95,.8],lift:.5}),P.anim=x===1?2+Fn(s.first+o)*.9:x===2?0:7+S*A%1*.999,P.tint=s.tint,P.mark=se?.2:0,P.front=se?255:1,n(s.id,ie,ae,Math.atan2(s.dock&&M?-I:I,s.dock&&M?-F:F),oe,P),i.push(L);for(let[t,r]of s.after){let i=r*y/d,a=M?te+i:te-i;a<0||a>w||(this.lay(s,a,b,M,C,e),n(t,this.x,this.y,Math.atan2(this.hy,this.hx),oe,P))}}}}x=0;y=0;hx=1;hy=0;lay(e,t,n,r,i,a){let o=e.along[e.along.length-1],s=a.worldSize;this.at(e,Math.min(o,t+n));let c=(this.spot[0]-a.x)*s,l=(a.y-this.spot[1])*s;this.at(e,Math.max(0,t-n));let u=(this.spot[0]-a.x)*s,d=(a.y-this.spot[1])*s,f=(Math.hypot(c-u,l-d)||1)*(r?-1:1);this.hx=(c-u)/f,this.hy=(l-d)/f,this.x=(c+u)/2+this.hy*i,this.y=(l+d)/2-this.hx*i}},Un=13,Wn=class{guide;v=null;i=null;count=0;constructor(e,t,n){this.guide=t;let r=t.path,i=r.length/2,a=[],o=[];if(i<2)return;let s=(e,t)=>{let n=r[t*2]-r[e*2],i=r[t*2+1]-r[e*2+1],a=Math.hypot(n,i)||1;return[-i/a,n/a]};for(let e=0,t=0;e<i;e++){let c=s(Math.max(0,e-1),Math.max(1,e)),l=s(Math.min(i-2,e),Math.min(i-1,e+1)),u=c[0]+l[0],d=c[1]+l[1],f=Math.hypot(u,d)||1,p=Math.min(1.6,2/f);e&&(t+=Math.hypot(r[e*2]-r[e*2-2],r[e*2+1]-r[e*2-1]));for(let i of[1,-1])a.push(r[e*2]-n[0],r[e*2+1]-n[1],0,0,u/f*p*i,d/f*p*i,i,t,0,0);if(e){let e=a.length/10-4;o.push(e,e+1,e+2,e+1,e+3,e+2)}}this.v=e.createBuffer(`vertex`,new Float32Array(a)),this.i=e.createBuffer(`index`,new Uint32Array(o)),this.count=o.length}uniforms(e,t,n,r){let i=Math.floor(Math.log2(n/Un)),a=n/2**i;return[e,t,n,0,Math.min(5,Math.max(2.6,2.6+(r-13)*.6)),a,2**i,a/Un-1,this.guide.walked,0,0,0]}get any(){return this.count>0}draw(e){e.setVertexBuffer(0,this.v),e.setIndexBuffer(this.i,`uint32`),e.drawIndexed(this.count)}dispose(){this.v?.destroy(),this.i?.destroy()}},Gn={subway:0,el:1,rail:2,street:3,road:3},Kn=14.9,qn=class{tracks;stations;labels;words;constructor(e,t){this.tracks=e,this.stations=t,this.labels=t.map(e=>({text:e.name,x:e.x,y:e.y,kind:`stop`,min:Kn,max:24,rank:5})),this.words=e.map(e=>({text:e.name,x:0,y:0,kind:`track`,min:0,max:24,rank:9}))}station(e){return this.stations[this.labels.indexOf(e)]??null}lines(e){return e.lines.map(e=>this.tracks[e])}mesh(e){let t=[],n=[],r=[],[i,a]=e;for(let e of this.tracks)for(let o of e.ways){let s=P(e.color).map(e=>Math.round(e*255)),c=o.length/2,l=0;for(let u=0;u<c;u++){let d=(e,t)=>{let n=o[t*2]-o[e*2],r=o[t*2+1]-o[e*2+1],i=Math.hypot(n,r)||1;return[-r/i,n/i]},f=d(Math.max(0,u-1),Math.max(1,u)),p=d(Math.min(c-2,u),Math.min(c-1,u+1)),m=f[0]+p[0],h=f[1]+p[1],g=Math.hypot(m,h)||1,_=Math.min(1.6,2/g);u&&(l+=Math.hypot(o[u*2]-o[u*2-2],o[u*2+1]-o[u*2-1]));for(let n of[1,-1])t.push(o[u*2]-i,o[u*2+1]-a,m/g*(e.aside??0),h/g*(e.aside??0),m/g*_*n,h/g*_*n,n,l,e.under?0:Gn[e.kind],0),r.push(...s);if(u){let e=t.length/10-4;n.push(e,e+1,e+2,e+1,e+3,e+2)}}}for(let e of this.stations){let o=P(this.tracks[e.lines[0]].color).map(e=>Math.round(e*255)),s=t.length/10;for(let[n,s]of[[-1,-1],[1,-1],[-1,1],[1,1]])t.push(e.x-i,e.y-a,0,0,n,s,0,0,4,0),r.push(...o);n.push(s,s+1,s+2,s+1,s+3,s+2)}let o=t.length/10,s=new Float32Array(t),c=new Uint8Array(s.buffer);for(let e=0;e<o;e++)c.set([r[e*3],r[e*3+1],r[e*3+2],255],e*40+36);return{vertices:s,indices:new Uint32Array(n)}}named(e,t){let n=e<13.7;this.tracks.forEach((r,i)=>{if(r.kind===`street`?e<15.4:r.kind===`road`&&e>16.4)return;let a=n?r.far:r.near;for(let e=0;e<a.length;e+=4)t(this.words[i],a[e],a[e+1],a[e+2],a[e+3])})}near(e){let t=new Map,n=(t,n)=>Math.floor(t/e)*2**24+Math.floor(n/e);for(let r of this.tracks)if(Gn[r.kind]<3)for(let i of r.ways)for(let r=2;r<i.length;r+=2){let a=Math.ceil(Math.hypot(i[r]-i[r-2],i[r+1]-i[r-1])/e)||1;for(let e=0;e<=a;e++){let o=i[r-2]+(i[r]-i[r-2])*e/a,s=i[r-1]+(i[r+1]-i[r-1])*e/a,c=n(o,s),l=t.get(c);l?l.push(o,s):t.set(c,[o,s])}}let r=e*e*1.25;return(i,a)=>{for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++){let c=t.get(n(i+o*e,a+s*e));if(c){for(let e=0;e<c.length;e+=2)if((c[e]-i)**2+(c[e+1]-a)**2<r)return!0}}return!1}}pick(e,t,n,r){let i=13*n,a=null;for(let n of this.stations){let r=Math.hypot(n.x-e,n.y-t);r<i&&(i=r,a=n)}if(a)return{station:a,lines:this.lines(a)};let o=null;i=10*n;for(let n of this.tracks)if(Gn[n.kind]<3||r>13.6)for(let r of n.ways)for(let a=2;a<r.length;a+=2){let s=r[a-2],c=r[a-1],l=r[a]-s,u=r[a+1]-c,d=Math.max(0,Math.min(1,((e-s)*l+(t-c)*u)/(l*l+u*u||1))),f=Math.hypot(s+l*d-e,c+u*d-t);f<i&&(i=f,o=n)}return o&&{lines:[o]}}},Jn=class{net;known=new Map;constructor(e){this.net=e}step(e,t){let n=this.net.progress(e,t);if(n===null)return this.known.delete(e.id),null;let r=this.known.get(e.id);if(r&&r.stops!==e.stops){let t=Math.max(0,Math.min(r.stops.length-1,Math.floor(r.at)+1)),n=e.stops.findIndex(e=>e.id===r.stops[t].id);n<0?r=void 0:(r.at+=n-t,r.stops=e.stops)}if(!r||t-r.now>5||n-r.at>3)return r={stops:e.stops,at:n,v:this.speed(e,n,t),now:t},this.known.set(e.id,r),n;let i=Math.max(0,t-r.now);return r.now=t,r.v+=(this.speed(e,r.at,t)-r.v)*(1-Math.exp(-i/1.5)),r.at=Math.min(e.stops.length-1,r.at+r.v*i),r.at}speed(e,t,n){let r=e.stops.length,i=Math.max(0,Math.min(r-1,Math.floor(t)+1)),a=1/this.net.ride(e,i),o=r=>(r-t)/Math.max(1,e.stops[r].arr-n);return Math.min(a*2.5,Math.max(o(i),i+1<r?o(i+1)*.5:0))}forget(e){for(let t of this.known.keys())e.has(t)||this.known.delete(t)}},Yn=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},Xn=class{eased=new Map;sides=new Map;scratch=[];between(e,t,n,r){for(let i of r){if(i===e||i===t)continue;let r=this.sideOf(e,i,n),a=this.sideOf(i,t,0);if(r!==void 0&&a!==void 0&&r===a*(e.tx[n]*i.tx[0]+e.ty[n]*i.ty[0]<0?-1:1))return r}}sideOf(e,t,n){if(e.id<t.id)return this.sides.get(`${e.id}|${t.id}`);let r=this.sides.get(`${t.id}|${e.id}`);return r===void 0?void 0:r*(e.tx[n]*t.tx[0]+e.ty[n]*t.ty[0]<0?1:-1)}step(e,t,n,r){let i=[],a=new Set;for(let t=0;t<e.length;t++)for(let r=t+1;r<e.length;r++){let a=e[t].id>e[r].id,o=e[a?r:t],s=e[a?t:r],c=n*(o.n+s.n+2);Math.abs(o.x[0]-s.x[0])<c&&Math.abs(o.y[0]-s.y[0])<c&&i.push([o,s])}for(let r=0;r<12;r++)for(let[o,s]of i){let i=`${o.id}|${s.id}`;for(let c=0;c<o.n;c++)for(let l=0;l<s.n;l++){let u=o.tx[c],d=o.ty[c],f=s.tx[l],p=s.ty[l],m=u*f+d*p,h=Math.abs(m),g=Math.abs(u*p-d*f),_=d,v=-u,y=p,b=-f,x=o.x[c]-s.x[l],S=o.y[c]-s.y[l];if(Math.abs(x)>n*2.4||Math.abs(S)>n*2.4)continue;if(h<.55){if(r)continue;let e=o.id>s.id?o:s,i=e===o?c:l;e.up[i]=Math.max(e.up[i],t*1.4*(1-Yn(n*.75,n*1.9,Math.hypot(x,S))));continue}let C=x+_*o.off[c]-y*s.off[l],w=S+v*o.off[c]-b*s.off[l],T=Math.abs(C*u+w*d),E=n*(.5+.5*h)+t*.5*g,D=1-Yn(E*.98,E+n*.95,T);if(D<=0)continue;a.add(i);let O=C*_+w*v,k=t*(.5+.5*h)+n*.5*g*Math.min(1,D*1.2)*.35+t*.12,A=this.sides.get(i);if(A===void 0){let n=x*_+S*v;A=Math.abs(n)>t*(m<0?.6:.12)?Math.sign(n):m<0||o.id>s.id?1:-1,A=this.between(o,s,c,e)??A,this.sides.set(i,A)}let j=(k-O*A)*D*.5;j<=0||(o.off[c]+=A*j,s.off[l]-=A*j*(_*y+v*b))}}for(let e of this.sides.keys())a.has(e)||this.sides.delete(e);let o=new Set,s=1-Math.exp(-r/260);for(let n of e){o.add(n.id);let e=this.scratch;for(let t=0;t<n.n;t++)e[t]=(n.off[Math.max(0,t-1)]+n.off[t]*2+n.off[Math.min(n.n-1,t+1)])/4;let r=this.eased.get(n.id),i=!r||r.length!==n.n*2;i&&this.eased.set(n.id,r=new Float64Array(n.n*2));for(let a=0;a<n.n;a++){let o=Math.max(-3,Math.min(3,e[a]/t)),c=n.up[a]/t;i?(r[a]=o,r[n.n+a]=c):(r[a]+=(o-r[a])*s,r[n.n+a]+=(c-r[n.n+a])*s),n.off[a]=r[a]*t,n.up[a]=r[n.n+a]*t}}for(let e of this.eased.keys())o.has(e)||this.eased.delete(e)}},Zn=class{known=new Map;sunk(e){return!this.known.get(e)?.on}step(e,t,n,r,i,a){let o=e=>e.id===i?0:this.known.get(e.id)?.on?1:2,s=[...e].sort((e,t)=>o(e)-o(t)||(e.id<t.id?-1:1)),c=[],l=new Map;for(let e of s){let o=this.known.get(e.id),s=o&&!o.on?1.45:1.15,u=null,d=!0;for(let r of c){let i=this.meet(e,r.t,t*s,n*s);if(i){if(!a||i===`cross`||u||r.pals){d=!1;break}u=r}}let f=d||e.id===i;f&&(c.push({t:e,pals:+!!u}),u&&u.pals++);let p=o?Math.max(0,Math.min(1,o.size+(f?1:-1)*r/260)):+!!f;this.known.set(e.id,{on:f,size:p}),l.set(e.id,p*p*(3-2*p))}for(let e of this.known.keys())l.has(e)||this.known.delete(e);return l}meet(e,t,n,r){let i=r*(e.n+t.n);if(Math.abs(e.x[0]-t.x[0])>i||Math.abs(e.y[0]-t.y[0])>i)return null;let a=null;for(let i=0;i<e.n;i++)for(let o=0;o<t.n;o++){let s=e.x[i]-t.x[o],c=e.y[i]-t.y[o],l=Math.abs(e.tx[i]*t.tx[o]+e.ty[i]*t.ty[o]),u=Math.sqrt(Math.max(0,1-l*l)),d=Math.abs(s*e.tx[i]+c*e.ty[i]),f=Math.abs(s*e.ty[i]-c*e.tx[i]);if(!(d>r*(.5+.5*l)+n*.5*u||f>n*(.5+.5*l)+r*.5*u)){if(l<.8)return`cross`;a=`pass`}}return a}};function Qn(e,t){let n=e.course,r=e.t1-e.t0,i=t-e.t0;if(i>=r)return{x:e.x+n.vx1*(i-r),y:e.y+n.vy1*(i-r),vx:n.vx1,vy:n.vy1,up:e.up};let a=Math.max(0,i/r),o=a*a,s=o*a,c=2*s-3*o+1,l=s-2*o+a,u=s-o,d=(6*o-6*a)/r,f=3*o-4*a+1,p=3*o-2*a;return{x:c*e.fx+l*r*n.vx0+(1-c)*e.x+u*r*n.vx1,y:c*e.fy+l*r*n.vy0+(1-c)*e.y+u*r*n.vy1,vx:d*(e.fx-e.x)+f*n.vx0+p*n.vx1,vy:d*(e.fy-e.y)+f*n.vy0+p*n.vy1,up:n.up0+(e.up-n.up0)*a}}var $n=[[.84,.28,.24],[.18,.44,.62],[.96,.92,.82],[.25,.62,.58]],er=e=>e-Math.floor(e),tr=(e,t)=>1.2*Math.max(1.5,_(e,t)*4.5),B=e=>er(Math.sin(e*127.1+3.7)*43758.547),nr=class{m;net;mpw;ids;flocks=[0,1,2].map(e=>({x:0,y:0,a:0,n:5+e*2,seed:e*31+1,on:!1}));spots=[];pacer;passing=new Xn;crowd=new Zn;known=[];few=new Map;chosen=new Set;runs=new WeakMap;strips=[];live={trips:[],vehicles:new Map,planes:0,now:()=>Date.now()/1e3};drawn=[];berths=[];show={cars:!0,vehicles:!0,wildlife:!0,clouds:!0};selected=null;bygone=null;constructor(e,t,n,r,i=null){this.m=e,this.net=t,this.mpw=n,this.pacer=new Jn(t),this.ids=Object.fromEntries(e.models.map((e,t)=>[e.name,t])),i&&(this.bygone=new Hn(i,e.models,this.ids,n));let a=new Map;for(let t of e.runways){let e=a.get(t.airport);(!e||Math.hypot(t.x1-t.x0,t.y1-t.y0)>Math.hypot(e.x1-e.x0,e.y1-e.y0))&&a.set(t.airport,t)}this.strips=r?[...a.values(),{x0:N(r[0][0]),y0:ue(r[0][1]),x1:N(r[1][0]),y1:ue(r[1][1])}]:[]}step(e,t,n,r,i,a,o=()=>!0){let c=t.time,l=e.zoom,u=e.worldSize,d=this.mpw,f=ee(t);this.drawn=[],this.berths=[];let p=(t,n)=>e.toWorld(t,n),m=(e,t)=>Math.atan2(-t,e),h=(e,t,n,i)=>e===this.selected?(r(this.ids.halo,t,n,0,i/5,{anim:4,tint:[1,.95,.8],lift:.5}),{mark:.2,front:255}):{mark:0},g=this.live.now();if(this.live.trips!==this.known&&(this.known=this.live.trips,this.pacer.forget(new Set(this.known.map(e=>e.id)))),l>10.6&&this.show.vehicles){let t=Math.max(0,Math.min(1,(l-12)/.4)),a=S(l),s=l<13.6?2:l<15.6?3:4,c=x(v,l)*1.02,d=ar*a/u,f=[],m=[];for(let e of this.live.trips){let n=this.pacer.step(e,g);if(n===null||!this.net.locate(e,n,s,d,this.spots))continue;let[r,o]=p(this.spots[0].x,this.spots[0].y);if(!i(r,o,ar*a*s))continue;m.push({id:e.id,x:r,y:o});let l=Math.max(t,this.few.get(e.id)??0);if(l<=0&&t<1)continue;let u=sr(this.net.routes.get(this.net.canon(e.route))?.color??`#9a9ea3`),h={x:[],y:[],width:Math.max(c*1.35,1.45*a),tint:u,hidden:0},_={trip:e,berth:h,id:e.id,n:s,x:new Float64Array(s),y:new Float64Array(s),tx:new Float64Array(s),ty:new Float64Array(s),off:new Float64Array(s),up:new Float64Array(s)};this.spots.forEach((e,t)=>{let[n,r]=p(e.x,e.y);_.x[t]=n+e.ox*c,_.y[t]=r-e.oy*c,_.tx[t]=e.hx,_.ty[t]=-e.hy});let v=s*3;this.net.locate(e,n,v,d*s/v,this.spots);for(let e of this.spots){let[t,n]=p(e.x,e.y);h.x.push(t+e.ox*c),h.y.push(n-e.oy*c)}this.berths.push(h),f.push({..._,k:l})}t<1?this.pickFew(m,e,n,o):(this.few.clear(),this.chosen.clear());let _=this.crowd.step(f,2.5*a,ar*a,n,this.selected,l>15.4),y=f.filter(e=>_.get(e.id)>0);this.passing.step(y,2.5*a,ar*a,n);for(let e of f){let t=a*e.k*_.get(e.id);e.berth.hidden=1-e.k*_.get(e.id);let n=this.net.routes.get(this.net.canon(e.trip.route)),i=e.berth.tint,o=this.crowd.sunk(e.id),c=[];for(let t=0;t<s;t++)c.push(e.x[t]+e.ty[t]*e.off[t],e.y[t]-e.tx[t]*e.off[t]);let u=h(e.id,c[0],c[1],ar*a*e.k*.8);for(let n=0;n<s;n++){let o=n===s-1,d=Math.atan2(e.off[Math.max(0,n-1)]-e.off[Math.min(s-1,n+1)],ar*a*(n===0||o?1:2));r(this.ids[l<13.4?`train-far`:n===0||o?`train-cab`:`train-car`],c[n*2],c[n*2+1],Math.atan2(e.ty[n],e.tx[n])-d+(o?Math.PI:0),t,{tint:i,lift:.8+e.up[n],front:253,...u})}this.drawn.push({id:e.id,kind:`train`,label:`${n?.name??e.trip.route} train`,route:n?.id??``,x:c[0],y:c[1],top:3.6*t+e.up[0],reach:ar*a*e.k*(o?.4:.6),cars:c,sunk:o})}}if(l>16.9&&this.show.vehicles&&this.show.cars&&this.traffic(l,c,a,p,r,i),this.bygone&&this.show.vehicles&&this.bygone.step(e,c,r,i,this.drawn,this.selected,this.ids.halo),this.show.vehicles)for(let e of this.live.vehicles.values()){if(e.kind===`plane`)continue;let t=e.kind===`bus`;if(l<(t?14.2:10.8))continue;let n=Math.max(0,Math.min(1.15,(g-e.t0)/(e.t1-e.t0))),[a,o]=p(e.fx+(e.x-e.fx)*n,e.fy+(e.y-e.fy)*n);if(!i(a,o,60))continue;let c=t?s(l,1.7,d)*.8*Math.min(1,(l-14.2)/.4):s(l,2.2,d)*1.15;r(this.ids[t?`bus`:`ferry-nyc`],a,o,m(e.hx,e.hy),c,{anim:t?0:2+B(e.id.length)*.9,...h(e.id,a,o,5*c)}),this.drawn.push({id:e.id,kind:e.kind,label:e.label,route:e.route,x:a,y:o,top:3*c,reach:4*c,cars:[a,o]})}let _=g/60%30;if(this.show.vehicles)for(let[e,t]of[[`fWhitehall`,`fStGeorge`],[`fStGeorge`,`fWhitehall`]]){let n=Math.min(1,_/25),a=n*n*(3-2*n)*.3+n*.7,o=this.net.along(e,t,a);if(!o)continue;let c=3e-6,[u,f]=p(o.x-o.hy*c*Math.sin(n*Math.PI),o.y+o.hx*c*Math.sin(n*Math.PI));if(!i(u,f,80))continue;let g=s(l,4.5,d)*1.15;r(this.ids[`ferry-si`],u,f,m(o.hx,o.hy),g,{anim:2.3,...h(`si:${t}`,u,f,9*g)}),this.drawn.push({id:`si:${t}`,kind:`ferry`,label:`Staten Island Ferry`,route:`si-ferry`,x:u,y:f,top:5*g,reach:7*g,cars:[u,f]})}if(this.show.wildlife&&f<.9&&t.rain<.6&&this.m.moorings.forEach(([e,t,n,a],o)=>{if(l<a)return;let[s,d]=p(e,t);if(!i(s,d,n*1.2*u))return;let f=.035+B(o)*.03,h=B(o+7)*6.283,g=e=>Math.sin(e*f+h)+.4*Math.sin(e*f*2.3+h*2),_=e=>Math.cos(e*f*.83+h*1.7)+.35*Math.sin(e*f*1.9+h),v=e+g(c)*n*.7,y=t+_(c)*n*.7,[b,x]=p(v,y);if(!i(b,x,40))return;let S=g(c+.5)-g(c),C=_(c+.5)-_(c),w=Math.min(1,(l-a)/.3)*(1.5+B(o+3)*.5)*Math.min(1.9,Math.max(1,2**((l-a)*.5)));r(this.ids.sailboat,b,x,m(S,C),w,{anim:2+B(o+11)*.99,tint:$n[o%4]})}),this.show.wildlife&&l>12.2&&f<.5&&t.rain<.5&&t.snow<.5)for(let t of this.flocks){let i=Math.hypot(e.width,e.height)*.62,[a,o]=p(t.x,t.y);if(!t.on||Math.hypot(a,o)>i*1.25){let n=B(c*.37+t.seed)*6.283,r=(B(c*.11+t.seed*3)-.5)*i;if(t.a=n,a=-Math.cos(n)*i-Math.sin(n)*r,o=-Math.sin(n)*i+Math.cos(n)*r,!t.on){let e=B(t.seed)*i*1.6;a+=Math.cos(n)*e,o+=Math.sin(n)*e,t.on=!0}t.x=e.x+a/u,t.y=e.y-o/u}t.a+=Math.sin(c*.23+t.seed)*.0035*n*.06;let s=30*n/1e3;t.x+=Math.cos(t.a)*s/u,t.y-=Math.sin(t.a)*s/u;for(let e=0;e<t.n;e++){let n=e+1>>1,i=e&1?1:-1,s=-n*17+Math.sin(c*.8+e*2+t.seed)*6,l=i*n*13+Math.cos(c*.6+e*1.3)*5,u=Math.cos(t.a),d=Math.sin(t.a);r(this.ids.bird,a+s*u-l*d,o+s*d+l*u,t.a+Math.sin(c+e)*.12,2.5+B(e+t.seed)*.7,{lift:64+Math.sin(c*.7+e)*5,anim:3+B(e*3+t.seed)*.99,airborne:!0})}}let y=g-this.live.planes<90;if(y&&this.show.vehicles&&l>10.6)for(let e of this.live.vehicles.values()){if(e.kind!==`plane`)continue;let t=Qn(e,g),[n,a]=p(t.x,t.y),o=1+150*(1-Math.exp(-t.up/7e3)),s=Math.hypot(t.vx,t.vy)*d<12;if(!i(n,a,180))continue;let c=tr(l,d);r(this.ids.plane,n,a,s?m(e.hx,e.hy):m(t.vx,t.vy),c,{lift:o,airborne:t.up>0,mark:e.id===this.selected?.2:0}),this.drawn.push({id:e.id,kind:`plane`,label:e.label,route:``,x:n,y:a,up:o,top:0,reach:3.5*c,cars:[n,a]})}!y&&this.show.wildlife&&l>10.6&&this.strips.forEach((e,t)=>{let n=Math.hypot(e.x1-e.x0,e.y1-e.y0),a=(e.x1-e.x0)/n,o=(e.y1-e.y0)/n;for(let s of[0,.5]){let u=er(c/46+t*.31+s),f=s===0,h=f?u:1-u,g=h<.2?(h/.2)**2*n*.75:n*.75+(h-.2)*n*5.5,_=f?1:-1,v=f?e.x0:e.x1,y=f?e.y0:e.y1,b=Math.max(0,h-.2),[x,S]=p(v+a*_*g,y+o*_*g);if(!i(x,S,150))continue;let C=Math.min(1,(1-h)*6,.25+h*20);r(this.ids.plane,x,S,m(a,o),tr(l,d)*C,{lift:1+Math.min(150,b*260),airborne:b>.02})}});let b=Math.min(1,t.cloud*1.1),C=Math.max(0,Math.min(1,(14.3-l)/.9));if(this.show.clouds&&b>.15&&C>0){let n=22e-5,a=c*26e-7*(.5+t.wind),o=e.width*.85/u,s=e.height*1.1/u;for(let t=Math.floor((e.y-s)/n);t<=(e.y+s)/n;t++)for(let s=Math.floor((e.x-o-a)/n);s<=(e.x+o-a)/n;s++){let e=s*71+t*913,o=Math.min(1,(l-10.2-B(e+2)*2.1)/.4)*C*Math.min(1,(b*.85-B(e))*8);if(o<=0)continue;let[c,u]=p((s+.15+B(e+1)*.7)*n+a,(t+.15+B(e+3)*.7)*n),d=.75+B(e+4)*.6;i(c,u,220)&&r(this.ids[B(e+5)<.5?`cloud-a`:`cloud-b`],c,u,B(e+6)*.9-.45,5.4*d*2**((l-12.4)*.4)*Math.min(1,o),{lift:130+d*30,airborne:!0,shadow:!1})}}}pickFew(e,t,n,r){let i=Math.min(t.width,t.height)*.42,a=Math.min(t.width,t.height)*.3,o=new Map(e.map(e=>[e.id,e]));for(let e of this.chosen){let t=o.get(e);t&&r(t.x,t.y,60)||this.chosen.delete(e)}if(this.chosen.size<2){let t=e.filter(e=>!this.chosen.has(e.id)&&Math.hypot(e.x,e.y)<i&&r(e.x,e.y,90)).sort((e,t)=>e.id<t.id?-1:1);for(let e of t){if(this.chosen.size>=2)break;[...this.chosen].every(t=>{let n=o.get(t);return Math.hypot(n.x-e.x,n.y-e.y)>a})&&this.chosen.add(e.id)}}for(let e of new Set([...this.few.keys(),...this.chosen])){let t=Math.max(0,Math.min(1,(this.few.get(e)??0)+(this.chosen.has(e)?1:-1)*n/400));t<=0&&!this.chosen.has(e)?this.few.delete(e):this.few.set(e,t)}}traffic(e,t,n,r,i,a){let s=_(e,this.mpw),c=Math.max(s*1.12,2.7);for(let s of n)s.head.drives.forEach(([n,l,u],d)=>{let f=1/2**s.z,p=s.x*13+s.y*57+d*7,m=this.runs.get(u);if(!m){m=new Float64Array(u.length/2);for(let e=1;e<m.length;e++)m[e]=m[e-1]+Math.hypot(u[e*2]-u[e*2-2],u[e*2+1]-u[e*2-1])*f*this.mpw;this.runs.set(u,m)}let h=m[m.length-1],g=Math.max(1,Math.floor(h/rr)),_=6+B(p)*4,v=o(n,e),y=e=>{let t=Math.max(0,Math.min(h,e)),n=1;for(;n<m.length-1&&m[n]<t;)n++;let i=(t-m[n-1])/(m[n]-m[n-1]||1);return r((s.x+u[n*2-2]+(u[n*2]-u[n*2-2])*i)*f,(s.y+u[n*2-1]+(u[n*2+1]-u[n*2-1])*i)*f)};for(let n=0;n<g;n++){let r=B(p+n*3.7+1),o=Math.min(1,(e-16.9-1.5*r**.6)/.15);if(o<=0)continue;let s=er(t*_/h+(n+r*.4)/g)*h,[u,d]=y(s+1.4),[f,m]=y(s-1.4),b=(u+f)/2,x=(d+m)/2;if(!a(b,x,20))continue;let S=Math.hypot(u-f,d-m)||1,C=(u-f)/S,w=(d-m)/S,T=v*(l?B(p+2)<.5?-.1:.1:.14),E=ir[Math.floor(B(p+n*5.1+3)*ir.length)];i(this.ids.car,b+w*T,x-C*T,Math.atan2(w,C),c*o*Math.min(1,s/9,(h-s)/9),{tint:E})}})}},rr=85,ir=[[.93,.92,.89],[.2,.21,.24],[.55,.58,.62],[.72,.2,.18],[.2,.36,.58],[.98,.76,.16],[.98,.76,.16],[.35,.5,.42],[.85,.83,.78]],ar=5.9,or=new Map;function sr(e){let t=or.get(e);if(!t){let n=parseInt(e.slice(1),16);or.set(e,t=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255])}return t}var cr=17,lr=.1,ur=[1,.88,.76,.66,.58],dr=2600,fr=.7,pr=.3,mr=17.5,hr=16.15,gr=18,_r=.6,vr=2.4,yr=.1,br=260;function xr(e,t,n){let r=new Int16Array(e.buffer,e.byteOffset,e.byteLength>>1),i=[9e9,9e9,-9e9,-9e9];for(let e=n.indexOffset;e<n.indexOffset+n.indexCount;e++){let a=(n.vertexOffset+t[e]*24)/2+2;if(r[a+2]<_r*256)continue;let o=r[a]/256,s=r[a+1]/256;i[0]=Math.min(i[0],o),i[1]=Math.min(i[1],s),i[2]=Math.max(i[2],o),i[3]=Math.max(i[3],s)}return i[2]>i[0]?i:null}var Sr=e=>[-1,-1,1,-1,1,1,-1,1].map((t,n,r)=>n%2?e.y+r[n-1]*e.hw*e.s+r[n]*e.hd*e.c:e.x+r[n]*e.hw*e.c-r[n+1]*e.hd*e.s);function Cr(e,t){let n=Math.hypot(e.hw,e.hd)+Math.hypot(t.hw,t.hd);if(Math.abs(e.x-t.x)>n||Math.abs(e.y-t.y)>n)return 0;let r=Sr(e);for(let[e,n,i]of[[t.c,t.s,t.hw],[-t.c,-t.s,t.hw],[-t.s,t.c,t.hd],[t.s,-t.c,t.hd]]){let a=[],o=a=>(r[a]-t.x)*e+(r[a+1]-t.y)*n-i;for(let e=0;e<r.length;e+=2){let t=(e+2)%r.length,n=o(e),i=o(t);n<=0&&a.push(r[e],r[e+1]),n<0!=i<0&&n!==i&&a.push(r[e]+(r[t]-r[e])*n/(n-i),r[e+1]+(r[t+1]-r[e+1])*n/(n-i))}if(a.length<6)return 0;r=a}let i=0;for(let e=0;e<r.length;e+=2){let t=(e+2)%r.length;i+=r[e]*r[t+1]-r[t]*r[e+1]}return Math.abs(i)/2/Math.max(1e-6,4*Math.min(e.hw*e.hd,t.hw*t.hd))}var wr=new Float32Array(1),Tr=e=>-e*e*(3-2*e),Er=class{manifest;mpw;plans=new Map;named=new WeakMap;gone=new WeakMap;seen=new WeakSet;some=new WeakMap;everyday=!0;sizes=new Map;moving=new Set;key=``;crowd=``;homes=``;constructor(e,t,n){this.manifest=e,this.mpw=n,this.learn(t)}learn({vertices:e,indices:t,ranges:n}){let{nodes:r,bases:i}=this.manifest;for(let a of new Set([...r.filter(e=>e.kind===`landmark`&&!e.span).map(e=>e.model),...i.map(e=>e.model)])){let r=n[a]?.indexCount?xr(e,t,n[a]):null;r&&this.plans.set(a,r)}this.key=``}know(e,t,n){e.close=t,this.plans.set(t,n),this.key=``}stands(e,t,n){let r=e.data;return!!e.home||r.kind===`landmark`&&!r.span||r.kind===`venue`&&r.base!==void 0&&t.hosted(r,n)<1}plan(e,t,n,r=1){let i=e.data,a=512*2**n;if(e.home){let o=vr*t.size(i,n,this.mpw)*r;return{x:e.home[0]*a,y:-e.home[1]*a,c:1,s:0,hw:o,hd:o}}let o=i.kind===`venue`?this.manifest.bases[i.base]:null,s=this.plans.get(o?o.model:e.close??i.model);if(!s)return null;let c=(o?.lot?l(n,this.mpw):t.size(e.data,n,this.mpw))*r,u=Math.cos(i.rot),d=Math.sin(i.rot),f=(s[0]+s[2])/2*c,p=(s[1]+s[3])/2*c;return{x:i.x*a+f*u-p*d,y:-i.y*a+f*d+p*u,c:u,s:d,hw:(s[2]-s[0])/2*c,hd:(s[3]-s[1])/2*c}}building(e,t,i,o=r(i,this.mpw)){let s=e.things,c=1/2**e.z,l=512*2**i,u=Math.floor(s[t+11]),d=u===5||u===6?n(s[t+11]-u,i,u===6):1,f=Math.cos(s[t+2]),p=Math.sin(s[t+2]),m=a(s[t+4],o.pow)*o.unit*d/2,h=a(s[t+5],o.pow)*o.unit*d/2;return{x:(e.x+s[t])*c*l-p*h,y:-(e.y+s[t+1])*c*l+f*h,c:f,s:p,hw:m,hd:h}}names(e){let t=this.named.get(e.things);if(t)return t;let n=e.things,r=new Map,i=2**e.z,a=1/this.mpw,o=new Map,s=3*a*i,c=(e,t)=>`${Math.floor(e/s)},${Math.floor(t/s)}`,l=(e,t,n,r,s,l)=>{let u=c(e-Math.cos(n)*r*a*i,t+Math.sin(n)*r*a*i),d=o.get(u);l=l<99?l:gr,d?d.push({w:s,from:l}):o.set(u,[{w:s,from:l}])};for(let t of e.head.pois)t[9]>=0&&l(t[3],t[4],t[5],t[10],e.head.hosts[t[9]][1],t[6]);for(let{x:t,y:n,rot:r,along:a,host:o,birth:s}of this.manifest.nodes)o&&Math.abs(t*i-e.x-.5)<.6&&Math.abs(n*i-e.y-.5)<.6&&l(t*i-e.x,n*i-e.y,r,a??0,o.w,s);for(let t of e.runs)for(let e=0,i=t.offset/4;e<t.births.length;e++,i+=12)if(!(n[i+4]<=0))for(let e=-1;e<2;e++)for(let t=-1;t<2;t++)for(let a of o.get(c(n[i]+t*s,n[i+1]+e*s))??[])Math.abs(a.w-n[i+4])<.2&&r.set(i,Math.max(n[i+3],Math.min(a.from,r.get(i)??99)));return this.named.set(e.things,r),r}housed=new WeakMap;house(e,t){let n=e.things,r=2**e.z,i=r/this.mpw,a=this.housed.get(n);if(a||this.housed.set(n,a=new Set),!t.host||a.has(t)||Math.abs(t.x*r-e.x-.5)>.6||Math.abs(t.y*r-e.y-.5)>.6)return;a.add(t);let o=this.names(e),s=Math.cos(t.rot),c=Math.sin(t.rot),l=t.x*r-e.x,u=t.y*r-e.y,d=l-s*(t.along??0)*i,f=u+c*(t.along??0)*i,p=-1,m=4*i,h=-1,g=2*i;for(let r of e.runs)for(let e=0,a=r.offset/4;e<r.births.length;e++,a+=12){if(n[a+4]<=0)continue;let e=Math.hypot(n[a]-d,n[a+1]-f);if(e<m&&Math.abs(n[a+4]-t.host.w)<.2&&(m=e,p=a),p>=0||Math.abs(n[a]-l)>80*i||Math.abs(n[a+1]-u)>80*i)continue;let r=Math.cos(n[a+2]),o=Math.sin(n[a+2]),s=l-n[a],c=u-n[a+1],_=Math.abs(s*r-c*o)-n[a+4]/2*i,v=Math.abs(s*o+c*r);Math.max(_,v)<g&&(g=Math.max(_,v),h=a)}let _=p>=0?p:h;if(_<0)return;let v=Math.max(n[_+3],Math.min(t.birth<99?t.birth:gr,o.get(_)??99));v!==o.get(_)&&(o.set(_,v),this.some.delete(n))}raised=new Map;raise(e,t){let n=new Map,r=1/this.mpw;if(!this.everyday)for(let{data:i}of t.nodes.filter(e=>e.data.host&&t.forced(e)))for(let t of e){let e=t.things,a=2**t.z,o=(i.x-Math.cos(i.rot)*(i.along??0)*r)*a-t.x,s=(i.y+Math.sin(i.rot)*(i.along??0)*r)*a-t.y;if(!(!e||Math.abs(o-.5)>.6||Math.abs(s-.5)>.6)){this.house(t,i);for(let c of this.names(t).keys())Math.abs(e[c+4]-i.host.w)<.2&&Math.hypot(e[c]-o,e[c+1]-s)<4*r*a&&n.set(`${t.key}:${c}`,{t,o:c})}}for(let[e,{f:t,o:r,from:i}]of this.raised)n.has(e)||(this.named.get(t)?.set(r,i),this.some.delete(t),this.raised.delete(e));for(let[e,{t,o:r}]of n)if(!this.raised.has(e)){let n=this.names(t);this.raised.set(e,{f:t.things,o:r,from:n.get(r)}),n.set(r,1),this.some.delete(t.things)}}kept(e,t){let n=this.some.get(e.things);if(n)return n;let r=e.things,i=this.names(e),a=[],o=new Map,s=new Float32Array(Math.max(1,i.size)*12),c=0;for(let t of e.runs){if(r[t.offset/4+4]<=0)continue;let n=[];for(let e=0,r=t.offset/4;e<t.births.length;e++,r+=12)i.has(r)&&n.push(r);if(n.length){n.sort((e,t)=>i.get(e)-i.get(t)),a.push({proto:t.proto,cell:t.cell,offset:c*48,births:Float32Array.from(n,e=>i.get(e))});for(let t of n){s.set(r.subarray(t,t+12),c*12);let n=this.gone.get(e.inst)?.get(t);s[c*12+3]=n?Tr(n.now):i.get(t),o.set(t,c++)}}}e.some?.destroy();let l={buffer:e.some=t.createBuffer(`vertex`,s),runs:a,at:o};return this.some.set(r,l),l}moveIn(e,t,n){let i=r(mr,this.mpw);for(let r of t){let t=r.data,a=t.kind===`venue`&&t.base!==void 0&&!t.host&&!r.temporary&&!this.manifest.bases[t.base].lot?this.plan(r,n,mr):null;if(!a)continue;let o=pr,s=null;for(let t of e)this.each(t,a,mr,i,(e,n)=>{let r=t.things,i=Cr(n,a);i>o&&(this.names(t).has(e)||r[e+4]*r[e+5]>dr)&&(o=i,s={t,o:e})});if(!s)continue;let{t:c,o:l}=s,u=c.things,d=1/2**c.z,f=1/this.mpw,p=new Uint8Array(u.buffer,u.byteOffset+l*4+39,1)[0],m=Math.floor(u[l+11]),h=Math.cos(u[l+2]),g=Math.sin(u[l+2]),_=(c.x+u[l])*d,v=(c.y+u[l+1])*d,y=Math.max(0,u[l+4]/2-2),b=Math.max(-y,Math.min(y,((t.x-_)*h-(t.y-v)*g)/f));t.host={id:c.head.hosts.find(([,e,t,n])=>n===p&&Math.abs(e-u[l+4])<.2&&Math.abs(t-u[l+6])<.2)?.[0]??`${c.key}:${l}`,w:u[l+4],h:u[l+6],seed:p,fit:m===5||m===6?u[l+11]-m:1,early:m===6,born:Math.max(cr,u[l+3])},t.along=b,t.rot=u[l+2],t.x=_+h*b*f,t.y=v-g*b*f;for(let e of r.labels)e.x=t.x,e.y=t.y;let x=this.names(c);x.set(l,Math.min(x.get(l)??99,t.host.born)),this.some.delete(u)}}each(e,t,n,r,i,a){let o=512*2**n,s=o/2**e.z,c=e.head.cells,l=t.x/s-e.x,u=-t.y/s-e.y,d=e.things,f=Math.hypot(t.hw,t.hd),p=(f+120*o/this.mpw)/s;if(!(l<-p||u<-p||l>1+p||u>1+p))for(let t of e.runs){let o=t.cell%c,m=Math.floor(t.cell/c);if(!(l*c<o-p*c||l*c>o+1+p*c||u*c<m-p*c||u*c>m+1+p*c))for(let o=0,c=t.offset/4;o<t.births.length&&t.births[o]<=n+yr;o++,c+=12){if(d[c+4]<=0){a?.(c,(e.x+d[c])*s,-(e.y+d[c+1])*s);continue}let t=d[c]-l,o=d[c+1]-u,p=(f+(d[c+4]/2+d[c+5])*r.unit*1.2)/s;t>p||t<-p||o>p||o<-p||i(c,this.building(e,c,n,r))}}}settle(e,t,n,i){let a=r(i,this.mpw),o=new Map,s=new Map,c=[];for(let r of t.slice().sort((e,t)=>e.data.rank-t.data.rank||(e.data.id<t.data.id?-1:1))){let t=this.plan(r,n,i);if(!t)continue;let l=r.data.base!==void 0&&this.manifest.bases[r.data.base].lot,u=[],d=[];for(let n of e){let e=this.names(n),o=n.things;this.each(n,t,i,a,(i,a)=>{let s=Cr(a,t);if(s<=lr)return;let c=a.hw*a.hd/(t.hw*t.hd);!(r.data.kind===`landmark`?s>fr&&c<1.15||s>.25&&c<.4:l&&s>.25&&o[i+6]<12)&&(e.has(i)||this.everyday&&o[i+4]*o[i+5]>dr)?u.push(a):d.push({t:n,o:i,p:a})},(e,r,i)=>{let a={...t,x:r,y:i,hw:1,hd:1};o[e+11]<1&&Cr(a,t)>.5&&d.push({t:n,o:e,p:a})})}let f=e=>{for(let t of d)if(!e||Cr(t.p,e)>lr){let e=s.get(t.t);e||s.set(t.t,e=new Set),e.add(t.o)}};if(r.home){f(null);continue}let p=1;if(u.length||c.some(e=>Cr(e,t)>lr))for(let e of ur){let t=this.plan(r,n,i,e);if(e<1&&r.data.kind===`landmark`&&n.size(r.data,i,this.mpw)*e<r.data.unitMeters*_(i,this.mpw)||(p=e,![...u,...c].some(e=>Cr(e,t)>lr)))break}let m=p<1?this.plan(r,n,i,p):t;p<1&&o.set(r,p),c.push(m),f(p===1?null:m)}return{size:o,gone:s}}left(e,t){return this.gone.get(e.inst)?.get(t)?.now??1}update(e,t,n,r,i){this.raise(e,t);let a=n>=cr,o=a?e.filter(e=>e.z===this.manifest.maxLevel&&e.inst):[],s=Math.round(n/yr)*yr,c=n<hr?[]:a?o:e.filter(e=>e.z===this.manifest.maxLevel&&e.inst),l=`${t.nodes.length},${c.map(e=>e.key)}`,u=a?`${this.everyday},${s},${l},${t.nodes.filter(e=>e.home&&t.due(e.data,n)>0).map(e=>e.data.id)}`:``,d=e=>c.some(t=>Math.abs(e.data.x*2**t.z-t.x-.5)<.6&&Math.abs(e.data.y*2**t.z-t.y-.5)<.6);if(c.length&&l!==this.crowd&&(this.crowd=l,this.homes=``,this.moveIn(c,t.nodes.filter(d),t)),c.length&&!this.everyday&&this.homes!==l){this.homes=l;for(let e of t.nodes)if(e.data.host)for(let t of c)this.house(t,e.data)}if(u!==this.key){this.key=u;let{size:r,gone:i}=a?this.settle(o,t.nodes.filter(e=>t.due(e.data,n)>0&&this.stands(e,t,n)&&d(e)),t,s):{size:new Map,gone:new Map};this.sizes=r;for(let t of new Set([...this.moving,...o,...e])){let e=i.get(t),n=this.gone.get(t.inst??t);if(!e&&!n)continue;let r=n??new Map;if(e)for(let n of e){let e=r.get(n);e?e.to=0:r.set(n,{to:0,now:this.seen.has(t.inst)?1:.001})}for(let[t,n]of r)e?.has(t)||(n.to=1);this.gone.set(t.inst??t,r),this.moving.add(t)}}for(let t of e)t.inst&&this.seen.add(t.inst);for(let e of t.nodes){let r=this.sizes.get(e)??1;e.room=r<1&&e.data.kind===`venue`?r+(1-r)*t.hosted(e.data,n):r}let f=!1;for(let e of t.nodes)e.fits!==e.room&&(e.show<=.01?e.fits=e.room:(e.fits+=Math.sign(e.room-e.fits)*Math.min(Math.abs(e.room-e.fits),r/br),f=!0));for(let e of t.nodes)e.close!==void 0&&e.closer!==+a&&(e.closer=e.show<=.01?+a:a?Math.min(1,e.closer+r/br):Math.max(0,e.closer-r/br),f||=e.closer!==+a);for(let e of this.moving){let t=e.inst&&this.gone.get(e.inst),n=!1;if(t)for(let[a,o]of t){if(o.now===o.to)continue;o.now+=Math.sign(o.to-o.now)*Math.min(Math.abs(o.to-o.now),r/br),n=!0;let s=o.now===1;wr[0]=s?e.things[a+3]:Tr(o.now),i.writeBuffer(e.inst,a*4+12,wr);let c=this.some.get(e.things),l=c?.at.get(a);l!==void 0&&(s&&(wr[0]=this.names(e).get(a)),i.writeBuffer(c.buffer,l*48+12,wr)),s&&t.delete(a)}n||this.moving.delete(e),f||=n}return f}},Dr={above:.96,cast:.98},Or=[5,7,18];function kr({vertices:e,indices:t,ranges:n}){let r=new Int8Array(e.buffer),i=new Int16Array(e.buffer),a=[],o=[],s=t.length,c=n.reduce((e,t)=>Math.max(e,t.indexCount),0)/3,l=new Float64Array(c),u=new Float64Array(c),d=new Uint16Array(t.length*2),f=new Float64Array(9),p=0,m=(e,n,r,i)=>{let a=0;for(let t of e)a+=n[t];a*=i;let o=p;e.sort((e,t)=>n[t]-n[e]);for(let i of e){if(a<=0)break;a-=n[i];let e=r+i*3;d[p++]=t[e],d[p++]=t[e+1],d[p++]=t[e+2]}return{indexOffset:s+o,indexCount:p-o}};for(let e of n){let n=[],s=[];for(let a=0;a<e.indexCount/3;a++){for(let n=0;n<3;n++){let o=e.vertexOffset+t[e.indexOffset+a*3+n]*24;for(let e=0;e<3;e++)f[n*3+e]=r[o+e]/127*Or[e]+i[o/2+2+e]/256}let o=f[3]-f[0],c=f[4]-f[1],d=f[5]-f[2],p=f[6]-f[0],m=f[7]-f[1],h=f[8]-f[2],g=o*m-c*p,_=Math.hypot(c*h-d*m,d*p-o*h,g);g>1e-4&&(n.push(a),l[a]=g),_>1e-4&&(s.push(a),u[a]=_)}a.push(m(n,l,e.indexOffset,Dr.above)),o.push(m(s,u,e.indexOffset,Dr.cast))}return{above:a,cast:o,indices:d.slice(0,p)}}var Ar=0x594c4331,jr=40;function Mr(e){let t=new Uint8Array(e),n=new DataView(e),r=n.getUint32(4,!0);if(n.getUint32(0,!0)!==Ar)throw Error(`not a pack of models`);let i=[],a=0,o=0;for(let e=0;e<r;e++){let t=n.getUint32(jr+e*8+4,!0);i.push({vertexOffset:a,indexOffset:o,indexCount:t}),a+=n.getUint32(jr+e*8,!0)*24,o+=t}let s=new Uint8Array(a),c=new Uint16Array(o),l=jr+r*8;if(l+a+o*2!==t.length)throw Error(`a pack of models with something missing`);for(let e=0;e<24;e++)if(t[16+e]){let n=0;for(let r=e;r<a;r+=24)n=n+t[l++]&255,s[r]=n}else for(let n=e;n<a;n+=24)s[n]=t[l++];for(let e=0,n=0;e<o;e++)n=n+t[l+e]+(t[l+o+e]<<8)&65535,c[e]=n;return{vertices:s,indices:c,ranges:i,version:n.getFloat64(8,!0)}}function Nr(e,t,n){let r=e.flatMap(e=>[e.hi,e.lo]),i=new Uint8Array(n,0,t),a=new Uint16Array(n,t),o=e=>{let n=r.flatMap((n,i)=>i%2===e?[{r:n,end:r[i+1]?.vertexOffset??t}]:[]),o=new Uint8Array(n.reduce((e,{r:t,end:n})=>e+n-t.vertexOffset,0)),s=new Uint16Array(n.reduce((e,{r:t})=>e+t.indexCount,0)),c=0,l=0;return{vertices:o,indices:s,ranges:n.map(({r:e,end:t})=>{let n={vertexOffset:c,indexOffset:l,indexCount:e.indexCount};return o.set(i.subarray(e.vertexOffset,t),c),s.set(a.subarray(e.indexOffset,e.indexOffset+e.indexCount),l),c+=t-e.vertexOffset,l+=e.indexCount,n})}};return{hi:o(0),lo:o(1)}}function Pr(e,t){let n=new Uint8Array(e.vertices.length+t.vertices.length),r=new Uint16Array(e.indices.length+t.indices.length);return n.set(e.vertices),n.set(t.vertices,e.vertices.length),r.set(e.indices),r.set(t.indices,e.indices.length),{vertices:n,indices:r,ranges:[...e.ranges,...t.ranges.map(t=>({...t,vertexOffset:t.vertexOffset+e.vertices.length,indexOffset:t.indexOffset+e.indices.length}))]}}var Fr=4.5,Ir={subway:3,ferry:14},Lr=e=>e.replace(/[NS]$/,``),Rr=(e,t)=>e<t?`${e}|${t}`:`${t}|${e}`,zr=class{m;stations;routes=new Map;stationOf=new Map;seg=new Map;len=new Map;edges;before;constructor(e){this.m=e;let t=e.transit;this.stations=t.stations,this.before=t.before;for(let e of t.routes)this.routes.set(e.id,e);t.stations.forEach((e,t)=>e.stops.forEach(e=>this.stationOf.set(e,t))),this.edges=t.stations.map(()=>[]);for(let e of t.segments){this.seg.set(Rr(e.a,e.b),e);let t=this.stationOf.get(e.a),n=this.stationOf.get(e.b);if(t!==void 0&&n!==void 0)for(let r of e.routes)this.edges[t].push({to:n,route:r,t:e.t,seg:e}),this.edges[n].push({to:t,route:r,t:e.t,seg:e})}}lengths(e){let t=this.len.get(e);if(t)return t;let n=e.pts.length/4;t=new Float64Array(n);for(let r=1;r<n;r++)t[r]=t[r-1]+Math.hypot(e.pts[r*4]-e.pts[r*4-4],e.pts[r*4+1]-e.pts[r*4-3]);return this.len.set(e,t),t}at(e,t,n){let r=this.lengths(e),i=r.length,a=r[i-1],o=Math.max(0,Math.min(a,t?n:a-n)),s=1;for(;s<i-1&&r[s]<o;)s++;let c=(o-r[s-1])/(r[s]-r[s-1]||1),l=e.pts,u=(s-1)*4,d=s*4,f=t?1:-1,p=(l[d]-l[u])*f,m=(l[d+1]-l[u+1])*f,h=Math.hypot(p,m)||1;return{x:l[u]+(l[d]-l[u])*c,y:l[u+1]+(l[d+1]-l[u+1])*c,ox:l[u+2]+(l[d+2]-l[u+2])*c,oy:l[u+3]+(l[d+3]-l[u+3])*c,hx:p/h,hy:m/h}}canon(e){return e===`FX`?`F`:e.replace(`X`,``)}stationAt(e){return this.stationOf.get(Lr(e))}progress(e,t){let n=e.stops.findIndex(e=>Math.max(e.arr,e.dep)>t);if(n<0)return null;let r=e.stops[n],i=n>0?e.stops[n-1].dep:r.arr-(this.leg(e,0)?.seg.t??90);return n-1+Math.max(0,Math.min(1,(t-i)/Math.max(20,r.arr-i)))}ride(e,t){return Math.max(20,this.leg(e,t)?.seg.t??90)}leg(e,t){let n=e.stops[t],r=t>0?e.stops[t-1].id:this.before[`${this.canon(e.route)}|${n.id}`];if(!r)return null;let i=Lr(r),a=this.seg.get(Rr(i,Lr(n.id)));return a?{seg:a,from:i}:null}locate(e,t,n,r,i){i.length=0;let a=Math.max(0,Math.min(e.stops.length-1,Math.floor(t)+1)),o=this.leg(e,a);if(!o)return!1;let{seg:s,from:c}=o,l=this.lengths(s),u=l[l.length-1],d=Math.max(0,Math.min(1,t-(a-1)));d=d*d*(3-2*d)*.55+d*.45;let f=d*u,p=(a>1?e.stops[a-2].id:a===1?this.before[`${this.canon(e.route)}|${e.stops[0].id}`]:void 0)??(a===0?this.before[`${this.canon(e.route)}|${this.before[`${this.canon(e.route)}|${e.stops[0].id}`]}`]:void 0),m=p?this.seg.get(Rr(Lr(p),c)):void 0,h=e=>{if(e>=0||!m)return this.at(s,s.a===c,e);let t=this.lengths(m);return this.at(m,m.b===c,t[t.length-1]+e)};for(let e=0;e<n;e++){let t=f-r*(e+.5),n=h(t+r*.34),a=h(t-r*.34),o=n.x-a.x,s=n.y-a.y,c=Math.hypot(o,s);i.push({x:(n.x+a.x)/2,y:(n.y+a.y)/2,ox:(n.ox+a.ox)/2,oy:(n.oy+a.oy)/2,hx:c>1e-12?o/c:n.hx,hy:c>1e-12?s/c:n.hy})}return!0}along(e,t,n){let r=this.seg.get(Rr(e,t));if(!r)return null;let i=this.lengths(r);return this.at(r,r.a===e,n*i[i.length-1])}reach(e){let t=new Map,n=new Map,r=[],i=e=>{let n=`${e.s}|${e.r}`;if((t.get(n)??1e9)<=e.cost)return;t.set(n,e.cost);let i=r.push(e)-1;for(;i>0;){let e=i-1>>1;if(r[e].cost<=r[i].cost)break;[r[e],r[i]]=[r[i],r[e]],i=e}},a=()=>{let e=r[0],t=r.pop();if(r.length){r[0]=t;let e=0;for(;;){let t=e*2+1;if(t>=r.length||(t+1<r.length&&r[t+1].cost<r[t].cost&&t++,r[e].cost<=r[t].cost))break;[r[e],r[t]]=[r[t],r[e]],e=t}}return e};for(i({cost:0,stops:0,legs:[],s:e,r:``});r.length;){let e=a();if(!(e.cost>(t.get(`${e.s}|${e.r}`)??1e9))){n.has(e.s)||n.set(e.s,{minutes:e.cost,stops:e.stops,legs:e.legs,transfers:Math.max(0,e.legs.length-1)});for(let t of this.edges[e.s]){let n=t.route!==e.r,r=n?Ir[this.routes.get(t.route).mode]+(e.r?Fr:0):0,a=n?[...e.legs,{route:t.route,to:t.to}]:[...e.legs.slice(0,-1),{route:t.route,to:t.to}];i({cost:e.cost+t.t/60+r,stops:e.stops+1,legs:a,s:t.to,r:t.route})}}}return n}highlight(e,t){let n=new Set(this.stations[e].routes),r=new Map,i=new Map,a=new Set([e]),o=new Set,s=(e,t,n,r,i)=>{let a=new Map([[t,i]]),o=[t];for(;o.length;){let t=o.shift();for(let i of this.edges[t])if(i.route===e){let s=this.lengths(i.seg),c=a.get(t),l=this.stationOf.get(i.seg.a)===t;n.has(i.seg)||n.set(i.seg,{route:e,d:l?c:-(c+s[s.length-1])}),a.has(i.to)||(a.set(i.to,c+s[s.length-1]),r.add(i.to),o.push(i.to))}}};for(let t of n)s(t,e,r,a,0);for(let e of a)for(let t of this.stations[e].routes)n.has(t)||s(t,e,i,o,1e-5);let c=[],l=[],u=[],d=(e,n,r,i)=>{let a=e.pts,o=a.length/4,s=this.lengths(e),d=P(this.routes.get(n).color);for(let e=0;e<o;e++){let n=Math.max(0,e-1)*4,f=Math.min(o-1,e+1)*4,p=-(a[f+1]-a[n+1]),m=a[f]-a[n],h=Math.hypot(p,m)||1;p/=h,m/=h;let g=r>=0?r+s[e]:-r-s[e];for(let n of[1,-1])c.push(a[e*4]-t[0],a[e*4+1]-t[1],a[e*4+2],a[e*4+3],p*n,m*n,n,g,i,0),u.push(d[0],d[1],d[2]);if(e){let e=c.length/10-4;l.push(e,e+1,e+2,e+1,e+3,e+2)}}};for(let[e,t]of i)r.has(e)||d(e,t.route,t.d,.3);for(let[e,t]of r)d(e,t.route,t.d,1);let f=new ArrayBuffer(c.length/10*40),p=new Float32Array(f),m=new Uint8Array(f);for(let e=0;e<c.length/10;e++){for(let t=0;t<9;t++)p[e*10+t]=c[e*10+t];for(let t=0;t<3;t++)m[e*40+36+t]=Math.round(u[e*3+t]*255);m[e*40+39]=255}return{vertices:new Uint8Array(f),indices:Uint32Array.from(l),directStops:a,secondStops:o}}},Br=(e,t,n)=>t*e.n>=e.x&&t*e.n<e.x+1&&n*e.n>=e.y&&n*e.n<e.y+1,Vr=150,Hr=10,Ur=15e3,Wr=1.75,Gr=5,Kr=200;function qr(e,t,n,r,i){let a=new Uint8Array(e*e);if(!i)return a.fill(1);let o=m.water,s=new Int16Array(t,n),c=new Uint8Array(t,n),l=new Uint32Array(t,r,i),u=e/8192,d=0;for(let t=0;t<i;t+=3){if(c[l[t]*8+4]!==o)continue;let n=[0,1,2].map(e=>s[l[t+e]*4]*u),r=[0,1,2].map(e=>s[l[t+e]*4+1]*u),i=t=>Math.max(0,Math.min(e-1,Math.floor(t)));d+=Math.abs((n[1]-n[0])*(r[2]-r[0])-(n[2]-n[0])*(r[1]-r[0]))/2;for(let t=i(Math.min(...r));t<=i(Math.max(...r));t++)for(let o=i(Math.min(...n));o<=i(Math.max(...n));o++){if(a[t*e+o])continue;let i=!1;for(let e=0;e<3&&!i;e++){let a=e,s=(e+1)%3,c=(e+2)%3,l=r[a]-r[s],u=n[s]-n[a],d=Math.sign(l*(n[c]-n[a])+u*(r[c]-r[a]));i=[0,1,2,3].every(e=>d*(l*(o+(e&1)-n[a])+u*(t+(e>>1)-r[a]))<=0)}i||(a[t*e+o]=1)}}return d<e*e*.004?a.fill(0):a}function Jr(e,t,n,r,i,a){let o=new Int16Array(t,n),s=new Uint8Array(t,n),c=new Uint32Array(t,r,i),l=1/2**e.z,u=(t,n,r)=>a((e.x+(o[t*8]+(o[n*8]-o[t*8])*r)/8192)*l,(e.y+(o[t*8+1]+(o[n*8+1]-o[t*8+1])*r)/8192)*l);for(let e=0;e<i;e+=6){let t=c[e],n=c[e+4];s[t*16+8]===h.rail&&u(t,n,0)&&u(t,n,.5)&&u(t,n,1)&&c.fill(t,e,e+6)}}async function Yr(e,t,n){let r=await fetch(e,{signal:n});if(!r.ok||!r.body)throw Error(`${e}: ${r.status}`);let i=Number(r.headers.get(`Content-Length`)),a=0,o=r.body;return t&&i&&(o=o.pipeThrough(new TransformStream({transform(e,n){a+=e.byteLength,t(Math.min(1,a/i)),n.enqueue(e)}}))),new Response(o.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()}var Xr=class{device;base;manifest;all=new Map;roots=[];visible=[];parts=[];missing=0;part=0;lost=0;frame=0;loading=0;ready=new Set;wanted=[];inView=()=>!0;onLoad=()=>{};covered=null;open;opened=new Promise(e=>{this.open=()=>{this.isOpen=!0,e()}});isOpen=!1;constructor(e,t,n){this.device=e,this.base=t,this.manifest=n;for(let e of n.tiles){let[t,n,r]=e.split(`/`).map(Number);this.all.set(e,{key:e,z:t,x:n,y:r,state:`idle`,children:[],parent:null,lastUsed:0,lastDrawn:0,priority:0})}for(let e of this.all.values()){let t=this.all.get(`${e.z-1}/${e.x>>1}/${e.y>>1}`);t?(e.parent=t,t.children.push(e)):this.roots.push(e)}}ask(e){this.update(e,e.viewProj(this.device.clipZ===`zero-to-one`),e.zoom)}update(e,t,n){this.frame++,this.visible=[],this.parts=[],this.wanted=[],this.missing=this.lost=0;let r=0,i=0,a=e.worldSize,o=e.distance,s=e.eye(),c=(n,r=0,i=0,o=1,s=1.12)=>{let c=1/2**n.z,[l,u]=e.toWorld((n.x+r)*c,(n.y+i)*c),d=c*a*o,f=!0,p=!0,m=!0,h=!0;for(let e=0;e<8;e++){let n=l+(e&1?d:0),r=u-(e&2?d:0),i=e&4?130:0,a=t[0]*n+t[4]*r+t[8]*i+t[12],o=t[1]*n+t[5]*r+t[9]*i+t[13],c=t[3]*n+t[7]*r+t[11]*i+t[15],g=Math.abs(c)*s;a>-g&&(f=!1),a<g&&(p=!1),o>-g&&(m=!1),o<g&&(h=!1)}return!(f||p||m||h)};this.inView=c;let l=t=>{if(t.children.length<4)return 0;let r=1/2**t.z,[i,l]=e.toWorld((t.x+.5)*r,(t.y+.5)*r),u=r*a/2,d=Math.max(Math.abs(s[0]-i)-u,0),f=Math.max(Math.abs(s[1]-l)-u,0),p=Math.max(0,Math.log2(Math.hypot(d,f,s[2])/o)-.12);return t.z<Math.floor(e.zoom-p+1e-6)?2:t.z<Math.floor(n-p+1e-6)&&t.children.every(e=>e.state===`ready`||!c(e))?1:0},u=(e,t)=>{e.state===`idle`&&e.lastUsed!==this.frame&&(e.priority=t,this.wanted.push(e)),e.lastUsed=this.frame},d=(e,t=1,n=0,r=0)=>{e.lastDrawn!==this.frame&&this.visible.push(e),e.lastUsed=e.lastDrawn=this.frame,this.parts.push({t:e,n:t,x:n,y:r})},f=(e,t)=>c(e)&&(e.state===`ready`||(l(e)?e.children.some(e=>f(e,t)):t>0&&e.children.some(e=>f(e,t-1)))),p=(e,t,n)=>{if(!c(e))return;let r=l(e),i=r?n:n-1;if(!r&&e.state===`ready`)d(e);else if((r||n>0)&&e.children.some(e=>f(e,i))){let n=e.state===`ready`?e:t;for(let t of e.children)p(t,n,i)}else if(e.state===`ready`)d(e);else if(t){let n=2**(e.z-t.z);d(t,n,e.x-t.x*n,e.y-t.y*n)}},m=(e,t,n)=>{if(!c(e,0,0,1,t))return;let a=l(e);if(u(e,a===2?n+100-e.z:n),a!==2&&!n&&(r++,i+=e.state===`ready`?1:e.got??0,e.state===`failed`?this.lost++:e.state!==`ready`&&this.missing++),a)for(let r of e.children)m(r,t,n)};for(let e of this.roots)p(e,null,2),m(e,1.12,0);this.part=r?i/r:1;for(let e of this.roots)m(e,Wr,Kr);this.pump(),this.evict()}pump(){for(this.wanted.sort((e,t)=>e.priority-t.priority);this.loading<Hr&&this.wanted.length;){let e=this.wanted.shift();if(e.state===`idle`){if(e.priority&&(!this.isOpen||e.priority>=Kr&&this.loading>=Gr))break;e.state=`loading`,e.got=0,this.loading++,Yr(`${this.base}/${e.key}.clay?v=${this.manifest.version}`,t=>{e.got=t},this.stop.signal).then(async t=>{await this.opened,this.gone||this.upload(e,t)}).catch(t=>{e.state=`failed`,this.gone||(console.warn(t),this.later(e))}).finally(()=>{this.loading--,this.onLoad()})}}}later(e){e.misses=(e.misses??0)+1,setTimeout(()=>{!this.gone&&e.state===`failed`&&(e.state=`idle`,this.onLoad())},Math.min(Ur,1e3*2**e.misses))}upload(e,t){let n=new DataView(t);if(n.getUint32(0,!0)!==0x59414c43)throw Error(`${e.key}: not a clay tile`);let r=n.getUint32(8,!0),i=12+r,a=JSON.parse(new TextDecoder().decode(new Uint8Array(t,12,r))),o=e=>new Uint8Array(t,i+a.sections[e][0],a.sections[e][1]),s=this.device;e.head=a,e.wet=qr(a.cells,t,i+a.sections.fillV[0],i+a.sections.fillI[0],a.fillCount),a.fillCount&&(e.fillV=s.createBuffer(`vertex`,o(`fillV`)),e.fillI=s.createBuffer(`index`,o(`fillI`))),a.edgeCount&&(e.edgeV=s.createBuffer(`vertex`,o(`edgeV`)),e.edgeI=s.createBuffer(`index`,o(`edgeI`))),this.covered&&a.sections.lineI[1]&&Jr(e,t,i+a.sections.lineV[0],i+a.sections.lineI[0],a.sections.lineI[1]/4,this.covered),a.sections.lineI[1]&&(e.lineV=s.createBuffer(`vertex`,o(`lineV`)),e.lineI=s.createBuffer(`index`,s.lead(new Uint32Array(t,i+a.sections.lineI[0],a.sections.lineI[1]/4))));let c=o(`inst`);if(c.byteLength){e.inst=s.createBuffer(`vertex`,c);let t=e.things=new Float32Array(c.slice().buffer);e.runs=a.runs.map(e=>({proto:e.proto,cell:e.cell,offset:e.start*48,births:Float32Array.from({length:e.count},(n,r)=>t[(e.start+r)*48/4+3])}))}else e.runs=[];e.state=`ready`,e.misses=0,this.ready.add(e)}free(e){for(let t of[`fillV`,`fillI`,`edgeV`,`edgeI`,`lineV`,`lineI`,`inst`,`some`])e[t]?.destroy(),e[t]=void 0;e.things=void 0,e.state=`idle`,this.ready.delete(e)}gone=!1;stop=new AbortController;dispose(){this.gone=!0,this.stop.abort(),this.wanted=[],this.onLoad=()=>{};for(let e of[...this.ready])this.free(e)}evict(){if(this.ready.size<=Vr)return;let e=[...this.ready];e.sort((e,t)=>e.lastUsed-t.lastUsed);for(let t of e.slice(0,e.length-Vr)){if(t.lastUsed>=this.frame-1)break;this.free(t)}}},Zr=150,Qr=140,$r=396,ei=652,ti=668,ni=340,ri=672,ii=696,ai=704,oi=6144,si=256,ci=384,li=.0125,ui=.24,di=1.25,fi=16.4,pi=17.6,mi=62,hi=14.6,gi=14,_i=150,vi=.6,yi=[{stride:24,step:`vertex`,attributes:[{location:0,format:`snorm8x4`,offset:0},{location:1,format:`sint16x4`,offset:4},{location:2,format:`snorm8x4`,offset:12},{location:3,format:`unorm8x4`,offset:16},{location:4,format:`sint16x2`,offset:20}]},{stride:48,step:`instance`,attributes:[{location:5,format:`float32x4`,offset:0},{location:6,format:`float32x4`,offset:16},{location:7,format:`unorm8x4`,offset:32},{location:8,format:`uint8x4`,offset:36},{location:9,format:`float32x2`,offset:40}]}],bi=[{stride:8,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`uint8x4`,offset:4}]}],xi=[{stride:12,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`snorm8x4`,offset:4},{location:2,format:`uint8x4`,offset:8}]}],Si=[{stride:16,step:`vertex`,attributes:[{location:0,format:`sint16x2`,offset:0},{location:1,format:`snorm8x4`,offset:4},{location:2,format:`uint8x4`,offset:8},{location:3,format:`uint16x2`,offset:12}]}],Ci=[{stride:40,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32x2`,offset:16},{location:3,format:`float32x3`,offset:24},{location:4,format:`unorm8x4`,offset:36}]}],wi=[{stride:28,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8},{location:2,format:`float32x2`,offset:16},{location:3,format:`unorm8x4`,offset:24}]}],Ti=[{stride:16,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0},{location:1,format:`float32x2`,offset:8}]}],Ei={msaa:!0,shadow:2048,shadowSoft:2,occlusion:!0,shadeEvery:2,hold:0,mesh:1,detail:!0,trees:!0,grain:!0,mirror:!0,weather:!0,streets:!0,vehicles:!0,wildlife:!0,clouds:!0},Di=384,Oi={constant:8,slope:4},ki=4,Ai=2,ji=24,Mi=40,Ni=[[13,80],[15,190]],Pi=1,Fi=1.25,Ii=1.5,Li=5,Ri=[1,1,1],zi=[1,.7,.16],Bi=new WeakMap;function Vi(e){let t=Bi.get(e);return t||Bi.set(e,t=Hi(e)),t}function Hi(e){let t=(t,n,r,i,a,o,s)=>e.createPipeline({label:t,shader:n,buffers:r,blend:i,depth:a,cull:o,depthBias:s});return{terrain:t(`terrain`,`terrain`,[{stride:8,step:`vertex`,attributes:[{location:0,format:`float32x2`,offset:0}]}],`none`,`test-write`,`none`),fill:t(`fill`,`fill`,bi,`none`,`test`,`none`,Oi),fillOver:t(`fill over`,`fill`,bi,`alpha`,`test`,`none`,Oi),edge:t(`edge`,`edge`,xi,`alpha`,`test`,`none`,Oi),line:t(`line`,`line`,Si,`alpha`,`test`,`none`,Oi),ground:t(`ground`,`ground`,[],`multiply`,`test`,`none`,Oi),model:t(`model`,`model`,yi,`none`,`test-write`,`back`),rising:t(`rising`,`model`,yi,`alpha`,`test-write`,`back`),plain:t(`model plain`,`model_plain`,yi,`none`,`test-write`,`back`),plainRising:t(`rising plain`,`model_plain`,yi,`alpha`,`test-write`,`back`),ghostDepth:t(`ghost depth`,`ghost`,yi,`keep`,`test-write`,`back`),ghost:t(`ghost`,`ghost`,yi,`alpha`,`test`,`back`),ghostLine:t(`ghost line`,`ghost`,yi,`alpha`,`test-write`,`front`),ibxLight:t(`ibx light`,`ibx`,Je,`alpha`,`test`,`none`),ibxBehind:t(`ibx behind`,`ibx`,Je,`alpha`,`off`,`none`),ibxDepth:t(`ibx depth`,`ibx`,Je,`keep`,`test-write`,`none`),ibx:t(`ibx`,`ibx`,Je,`alpha`,`test`,`none`),mirror:t(`mirror`,`model_mirror`,yi,`none`,`test-write`,`front`),shadow:t(`shadow`,`model_shadow`,yi,`none`,`test-write`,`back`,{constant:3,slope:2}),occl:t(`occlusion`,`model_occl`,yi,`none`,`test-write`,`back`),blur:t(`blur`,`blur`,[],`none`,`off`,`none`),route:t(`route`,`route`,Ci,`alpha`,`test`,`none`,Oi),bygone:t(`bygone`,`bygone`,Ci,`alpha`,`test`,`none`,Oi),trail:t(`trail`,`trail`,Ci,`alpha`,`test`,`none`,Oi),berth:t(`berth`,`berth`,wi,`alpha`,`test`,`none`,Oi),weather:t(`weather`,`weather`,[],`alpha`,`off`,`none`),label:t(`label`,`label`,Ti,`alpha`,`off`,`none`),string:t(`balloon string`,`balloon_string`,bt,`alpha`,`off`,`none`),balloon:t(`balloon`,`balloon`,yt,`alpha`,`off`,`back`),flag:t(`flag`,`flag`,D,`alpha`,`off`,`back`),cabin:t(`cabin`,`cabin`,kt,`alpha`,`off`,`none`),lensIn:t(`lens in`,`lens_in`,[],`none`,`off`,`none`),lensBlur:t(`lens blur`,`lens_blur`,[],`none`,`off`,`none`),lensOut:t(`lens out`,`lens_out`,[],`none`,`off`,`none`),lettering:t(`lettering`,`label`,Ti,`alpha`,`test`,`none`,Oi)}}var Ui=new Set([`1660`,`1776`,`1865`,`1911`,`1955`]);async function Wi(e,t){try{let n=await t(`${e}.json`);if(!n.ok)throw Error(`${n.status}`);let r=await n.json(),i=await fetch(`${e}.bin?v=${r.version}`),a=await i.arrayBuffer();if(!i.ok||a.byteLength!==r.bytes)throw Error(`${i.status}, ${a.byteLength} bytes`);return{data:r,bin:a}}catch(e){return console.warn(`no traffic`,e),null}}var Gi=class t{device;tiles;manifest;q;city;era;labels;pipes;elevationTex;hills=null;surface;painting=!1;frameBuf;drawBuf;frame=new Float32Array(ai);draws=new Float32Array(ci*si/4);drawCount=0;shadowTex;occlTex;occlTmp;occlDepth;grainTex;mirror=null;mirrorKey=``;mirrorAge=0;lo;loV;loI;hi=null;hiV;hiI;slim;dynBuf;dynData=new ArrayBuffer(oi*48);dyn=[];berthV=null;berthI=null;berthRoom=0;berthCount=0;tracks=null;trackV=null;trackI=null;trackCount=0;routeV=null;routeI=null;routeCount=0;scene;net;life;ghosts=null;ibx=null;extras=null;extraFrom=1/0;events=null;balloons;flags;cabin;adrift=!1;room;guests=[];env=ie();wave=null;miniature=!1;everyday=!0;plain=-1;calm=!1;photo=null;clearing;halo;entrance;mpw;batches=[];foliage=new Set;props=new Set;trains=new Set;bygone;shadeKey=``;shadeAge=0;shadeReach=0;owes=``;shade={x:0,y:0,ws:1,light:e()};cover={x:0,y:0,ws:1,occl:e()};sheetKey=``;sheetAge=0;sheet={x:0,y:0,ws:1,vp:e()};last={x:0,y:0,ws:1};words=new Map;signs=new Map;tints=new Map;growth=new Pn;grown=NaN;sized=0;stood=``;static async create(e,n,r,i,a,o,s,c=null,l,u,d=(e,t)=>fetch(e,{signal:t})){Vi(e);let f=c&&Ui.has(c.id)?Wi(n.replace(/tiles\/([^/]+)$/,`life/$1`),d):null,p=await d(`${n}/first.json`,l),m=p.ok&&/json/.test(p.headers.get(`content-type`)??``),h=m?{cards:{},moorings:[],...await p.json()}:await(await d(`${n}/map.json`,l)).json();s(.35);let g=new Xr(e,n,h),_=u?.(g,h);try{let u=e=>s(.35+.65*e),d=`?v=${h.version}`,p,v=null,y=async e=>Mr(await Yr(`${n}/models-late.bin${d}`,void 0,e)),b=m?Promise.resolve(_).then(e=>e===!1?null:y(l)).catch(()=>null):null;if(m?p=Mr(await Yr(`${n}/models-lo.bin${d}`,u,l)):{lo:p,hi:v}=Nr(h.models,h.vertexBytes,await Yr(`${n}/models.bin${d}`,u,l)),p.ranges.length!==h.models.length)throw Error(`these models go with another map`);let x=p.ranges.some((e,t)=>!e.indexCount&&h.models[t].lo.indexCount),S=await f,C=S&&Nr(S.data.models,S.data.vertexBytes,S.bin),w=h.models.length;S&&h.models.push(...S.data.models);let T=new t(e,g,h,C?Pr(p,C.lo):p,r,i,a,o,c,S?.data),E=e=>{if(e.ranges.length!==w)throw Error(`these models go with another map`);T.refine(C?Pr(e,C.hi):e)},D=x?await b:null;return D&&T.fill(D),v?E(v):T.finer=async()=>{x&&!D&&T.fill(D=await y(T.stop.signal));let e=T.stop.signal;E(Mr((await Promise.all([Yr(`${n}/models-hi.bin${d}`,void 0,e),(async()=>{let t=await fetch(`${n}/rest.json${d}`,{signal:e}),{cards:r,moorings:i,entrances:a}=t.ok?await t.json():Promise.reject(Error(`rest.json: ${t.status}`));Object.assign(h.cards,r),h.moorings=i,a&&(h.entrances=a)})()]))[0]))},T}catch(e){throw g.dispose(),e}}finer=null;stop=new AbortController;spare=[0,0];fill(e){if(this.stop.signal.aborted)return;this.clearing.learn(e);let t=kr(e),[n,r]=this.spare,i=e.indices.length,a=new Uint16Array(i+t.indices.length),o=e=>({...e,indexOffset:e.indexOffset+r});a.set(e.indices),a.set(t.indices,i),this.device.writeBuffer(this.loV,n,e.vertices),this.device.writeBuffer(this.loI,r*2,this.device.lead(a)),e.ranges.forEach((e,r)=>{e.indexCount&&(this.lo[r]={...o(e),vertexOffset:e.vertexOffset+n},this.slim.above[r]=o(t.above[r]),this.slim.cast[r]=o(t.cast[r]))})}refine(e){this.stop.signal.aborted||(this.hiV=this.device.createBuffer(`vertex`,e.vertices),this.hiI=this.device.createBuffer(`index`,this.device.lead(e.indices)),this.hi=e.ranges)}constructor(e,t,n,r,i,a,o,s,c=null,l=null){if(this.device=e,this.tiles=t,this.manifest=n,this.q=o,this.city=s,this.era=c,this.env.look=c?.look,this.mpw=O(n.center[1]),n.models.forEach((e,t)=>{/^(tree|conifer|bush|graves|umbrella|headstone|obelisk)/.test(e.name)&&this.foliage.add(t),(this.foliage.has(t)||/^(mausoleum|sailboat)$/.test(e.name))&&this.props.add(t),e.name.startsWith(`train`)&&this.trains.add(t)}),this.scene=new qe(n,s.rise,De[s.id],this.mpw),this.room=new _n(this.scene,this.mpw),this.clearing=new Er(n,r,this.mpw),this.net=new zr(n),this.life=new nr(n,this.net,this.mpw,c&&c.year<1945?null:s.runway,l),this.bygone=n.models.length-(l?.models.length??0),this.halo=this.scene.modelIndex(`halo`),this.entrance=this.scene.modelIndex(`entrance`),this.labels=new Ve(e,i,a),this.balloons=new Dt(e,i),this.flags=new oe(e,i),this.cabin=new At(e),l?.tracks){this.tracks=new qn(l.tracks,l.stations??[]),this.tiles.covered=this.tracks.near(26/this.mpw);let t=this.tracks.mesh(n.center);this.trackV=e.createBuffer(`vertex`,t.vertices),this.trackI=e.createBuffer(`index`,t.indices),this.trackCount=t.indices.length,this.scene.labels.push(...this.tracks.labels)}this.pipes=Vi(e),this.elevationTex=e.createTexture(1,1,`rgba8`,`linear-clamp`),this.frameBuf=e.createBuffer(`uniform`,ai*4),this.drawBuf=e.createBuffer(`uniform`,ci*si),this.shadowTex=this.makeShadow(),this.occlTex=e.createTexture(Di,Di,`rgba8`,`linear-clamp`),this.occlTmp=e.createTexture(Di,Di,`rgba8`,`linear-clamp`),this.occlDepth=e.createTexture(Di,Di,`depth24`,`linear-clamp`),this.grainTex=e.createTexture(256,256,`rgba8`,`linear-repeat`,{mipmaps:!0}),e.writeTexture(this.grainTex,0,0,256,256,Zi(256)),e.generateMipmaps(this.grainTex);let u=kr(r),d=r.indices.length+u.indices.length,f=new Uint16Array(d),p=[0,0];f.set(r.indices),f.set(u.indices,r.indices.length),n.models.forEach(({lo:{vertexOffset:e,indexCount:t}},i,a)=>{t&&!r.ranges[i].indexCount&&(p[0]+=(a[i+1]?.hi.vertexOffset||n.vertexBytes)-e,p[1]+=t*3)}),this.loV=e.createBuffer(`vertex`,r.vertices.length+p[0]),this.loI=e.createBuffer(`index`,(d+p[1])*2),this.lo=r.ranges,this.slim=u,this.spare=[r.vertices.length,d],e.writeBuffer(this.loV,0,r.vertices),e.writeBuffer(this.loI,0,e.lead(f)),this.dynBuf=e.createBuffer(`vertex`,this.dynData.byteLength),se.forEach((e,t)=>{this.frame.set([e.pattern,0,0,0],Qr+t*4+128)}),t.open()}dispose(){this.stop.abort(),this.tiles.dispose(),this.labels.dispose(),this.balloons.dispose(),this.flags.dispose(),this.cabin.dispose(),this.develop();for(let e of[this.elevationTex,this.shadowTex,this.occlTex,this.occlTmp,this.occlDepth,this.grainTex,this.mirror?.color,this.mirror?.depth,this.surface])e?.destroy();this.trail?.dispose();for(let e of[this.frameBuf,this.drawBuf,this.loV,this.loI,this.hiV,this.hiI,this.dynBuf,this.berthV,this.berthI,this.routeV,this.routeI,this.trackV,this.trackI,this.hills?.v,this.hills?.i,this.hills?.frame])e?.destroy()}whirl=-1;adopt(e,t){if(!this.extras){this.extras=e,this.extraFrom=this.manifest.models.length,this.manifest.models.push(...e.set.models),this.whirl=this.scene.modelIndex(`helicopter-whirl`),this.slim.above.push(...e.slim.above),this.slim.cast.push(...e.slim.cast);for(let t of e.close){let e=this.scene.byId.get(t.id);e&&this.clearing.know(e,this.extraFrom+t.model,t.plan)}this.era||(this.events=new Nn(this.scene,e,this.extraFrom,t,this.balloons))}}get adopted(){return!!this.extras}haunt(e){this.ghosts=e;for(let t of e.nodes)this.scene.byId.has(t.data.id)||(this.scene.nodes.push(t),this.scene.byId.set(t.data.id,t),this.manifest.cards[t.data.id]=e.of(t.data.id).card)}plan(e){if(this.ibx!==e){this.ibx=e;for(let t of e.nodes)this.scene.nodes.push(t),this.scene.byId.set(t.data.id,t);this.scene.labels.push(...e.names)}}gone(e){return this.ghosts?.of(e)}before(e){return!this.scene.ghosts||e.kind===`ghost`?[]:this.ghosts?.before(e,this.mpw)??[]}prepare(e){return this.tiles.ask(e),this.tiles.missing}setElevation(e){this.elevationTex.destroy(),this.elevationTex=this.device.createTexture(R,Ae,`rgba8`,`linear-clamp`),this.device.writeTexture(this.elevationTex,0,0,R,Ae,e.pixels),this.hills={count:0,frame:this.device.createBuffer(`uniform`,ai*4),size:``}}mesh(e){let t=this.hills,n=`${e.width}x${e.height}`,r=this.device;if(t.size===n)return t;let i=e.width*Fi,a=e.height*Ii,o=Math.max(Li,Math.sqrt(i*a/6e4)),s=Math.ceil(i/o),c=Math.ceil(a/o),l=[],u=[];for(let e=0;e<=c;e++)for(let t=0;t<=s;t++){l.push((t*2/s-1)*Fi/Ii,e*2/c-1);let n=e*(s+1)+t;t&&e&&u.push(n-s-2,n-s-1,n-1,n-1,n-s-1,n)}return t.v?.destroy(),t.i?.destroy(),t.v=r.createBuffer(`vertex`,new Float32Array(l)),t.i=r.createBuffer(`index`,new Uint16Array(u)),t.count=u.length,t.size=n,t}film(e,t){let n=Math.round(e.width*t),r=Math.round(e.height*t),i=this.photo;if(i&&i.sharp.width===n&&i.sharp.height===r)return i;this.develop();let a=Math.min(1,di/t),o=(e,t)=>this.device.createTexture(Math.round(n*e),Math.round(r*e),t,`linear-clamp`);return this.photo={sharp:o(1,`rgba8`),depth:o(1,`depth24`),small:o(a,`rgba8`),blurred:o(a,`rgba8`)}}blurred(e){return this.miniature===`always`?1:this.miniature?I(fi,pi,e):0}develop(){if(this.photo)for(let e of Object.values(this.photo))e.destroy();this.photo=null}towers=(e,t)=>{let n=this.manifest.tall,r=(e-n.x)/n.cell-.5,i=(t-n.y)/n.cell-.5,a=Math.floor(r),o=Math.floor(i),s=(e,t)=>e<0||t<0||e>=n.cols||t>=n.rows?0:(n.digits.charCodeAt(t*n.cols+e)-48)/9;return g(g(s(a,o),s(a+1,o),r-a),g(s(a,o+1),s(a+1,o+1),r-a),i-o)};makeShadow(){let e=this.q.shadow||64;return this.device.createTexture(e,e,`depth24`,`compare`)}setQuality(e){let t=(e.shadow||64)!==this.shadowTex.width;this.q={...e},Object.assign(this.life.show,{vehicles:e.vehicles,wildlife:e.wildlife,clouds:e.clouds}),t&&(this.shadowTex.destroy(),this.shadowTex=this.makeShadow()),this.shadeKey=this.sheetKey=this.mirrorKey=``}focusStation(e){if(this.routeV?.destroy(),this.routeI?.destroy(),this.routeV=this.routeI=null,this.routeCount=0,e===null)return null;let t=this.net.highlight(e,this.manifest.center);return t.indices.length&&(this.routeV=this.device.createBuffer(`vertex`,t.vertices),this.routeI=this.device.createBuffer(`index`,t.indices),this.routeCount=t.indices.length),t}trail=null;follow(e){this.trail?.guide!==(e??void 0)&&(this.trail?.dispose(),this.trail=e&&new Wn(this.device,e,this.manifest.center))}relabel(){this.labels.clear(),this.balloons.relabel(),this.flags.relabel()}pickLabel(e,t){return this.labels.pick(e,t)}nodeOf(e){return this.scene.nodes.find(t=>t.labels.includes(e))??null}pushDraw(e){return this.drawCount>=ci?383:(this.draws.set(e,this.drawCount*si/4),this.drawCount++)}ease(e,t){let n=e-this.grown;if(!(Math.abs(n)<2))this.grown=e;else{let r=C(n*Math.exp(-t/_i),-.6,vi);this.grown=Math.abs(r)<.002?e:e-r}this.sized=e-(e-this.grown)*(1-I(16.2,17.4,e))}get held(){return this.city.rise?this.growth.high:this.grown-this.q.hold}scaleOf(e){let t=e.children.length||e.z>=this.manifest.maxLevel?this.sized:Math.min(this.sized,p(e.z)),n=r(t,this.mpw),i=2**(this.sized-t);return{unit:n.unit*i,prop:n.prop*i,pow:n.pow,heightBoost:n.heightBoost}}pickThing(e,t,r){let{from:i,dir:o}=e.ray(t,r),s=e.worldSize,c=this.cut(e.zoom)||1/0,l=this.held,u=e=>(e-i[2])/Math.min(o[2],-.05),d=u(700+e.relief),f=i[0]+o[0]*d,p=i[1]+o[1]*d,m=o[0]*(u(-e.relief)-d),h=o[1]*(u(-e.relief)-d),g=m*m+h*h||1,_=null,v=1/0;for(let t of this.tiles.parts){let{t:r}=t;if(!r.things)continue;let u=r.things,d=1/2**r.z,[y,b]=e.toWorld(r.x*d,r.y*d),x=this.scaleOf(r);for(let S of r.runs){if(!this.q.trees&&this.foliage.has(S.proto))continue;let w=this.manifest.models[S.proto],T=Xi(S.births,l);for(let E=0;E<T;E++){let T=(S.offset+E*48)/4,D=y+u[T]*d*s,O=b-u[T+1]*d*s,k=u[T+4],A=u[T+5],j=k>0,ee=C(((D-f)*m+(O-p)*h)/g,0,1),M=j?Math.max(10,k,A)*x.unit*1.5:w.radius*u[T+7]*x.prop*1.5;if(Math.hypot(D-f-m*ee,O-p-h*ee)>M||!Br(t,u[T],u[T+1])||j&&!this.everyday&&!(this.clearing.names(r).get(T)<=l))continue;let te=Math.floor(u[T+11]),ne=te===5||te===6?n(u[T+11]-te,e.zoom,te===6):1,N=this.city.rise?this.growth.factor(u[T+3])*this.clearing.left(r,T):Math.min(1,(l-u[T+3])/ae),P=this.city.rise?.76+.24*N:N;if(N<.1)continue;let re=e=>a(e,x.pow)*x.unit*ne*P,ie=j?re(k)/2:w.radius*u[T+7]*x.prop*P,F=[-ie,j?0:-ie,0],I=[ie,j?re(A):ie,j?Math.min(c,re(u[T+6])*x.heightBoost*N/P):w.height*u[T+7]*x.prop*N],oe=Math.cos(u[T+2]),se=Math.sin(u[T+2]),ce=i[0]-D,le=i[1]-O,ue=[ce*oe+le*se,-ce*se+le*oe,i[2]-e.heightAt(D,O)],de=[o[0]*oe+o[1]*se,-o[0]*se+o[1]*oe,o[2]],pe=0,me=v;for(let e=0;e<3;e++){let t=1/(de[e]||1e-9),n=(F[e]-ue[e])*t,r=(I[e]-ue[e])*t;pe=Math.max(pe,Math.min(n,r)),me=Math.min(me,Math.max(n,r))}pe<me&&(v=pe,_={name:w.name,lat:fe((r.y+u[T+1])*d),lon:L((r.x+u[T])*d)})}}}return _}cut(e){return ge(e,this.mpw,this.sized)}met=new WeakSet;fresh=1/0;warm(e,t){this.wave={leaving:!1,x:0,y:0,r:-1e6,k:.001,hush:1,part:0,turn:!0,ahead:0},this.fresh=1,this.labels.thrifty=!0,this.scene.step(1e3,e.zoom);let n=this.stage(e,t,16,!1);this.device.pass({label:`warm`,clearDepth:!0},e=>{n.land(e),n.solid(e),n.flat(e),n.names(e)}),this.device.endFrame();let r=this.fresh<0||this.labels.starved||this.tiles.missing>0;return this.wave=null,this.fresh=1/0,this.labels.thrifty=!1,r}render(e,t,n,r=null){let i=this.device;i.beginFrame(),r?.photo&&(this.develop(),this.photo=r.photo,r.photo=null);let a=[...r?[r.stage(e,t,n,!1)]:[],this.stage(e,t,n,!0)],o=a[a.length-1],{film:s,lens:c,sea:l}=o;if(i.pass({label:`main`,target:s?{color:s.sharp,depth:s.depth,samples:this.q.msaa?t>2?2:4:1}:void 0,clearColor:[...l,1],clearDepth:!0},e=>{if(a.some(e=>e.fading))for(let t of a)t.land(e);for(let t of a)t.solid(e);for(let t of a)t.flat(e);for(let t of a)t.gone(e);if(o.sky(e),!s){for(let t of a)t.names(e);o.inside(e)}}),s){let e=(e,t,...n)=>{e.setPipeline(t),this.bind(e,c),n.forEach((t,n)=>e.setTexture(n,t)),e.draw(3)};i.pass({label:`lens in`,target:{color:s.small}},t=>e(t,this.pipes.lensIn,s.sharp,s.depth)),i.pass({label:`lens blur`,target:{color:s.blurred}},t=>e(t,this.pipes.lensBlur,s.small)),i.pass({label:`lens out`},t=>{e(t,this.pipes.lensOut,s.sharp,s.depth,s.blurred);for(let e of a)e.names(t);o.inside(t)})}return i.endFrame(),!!r||o.busy}stage(t,n,r,i){let a=this.env,l=A(a),u=this.device,d=u.clipZ===`zero-to-one`,f=t.viewProj(d),p=t.worldSize;this.ease(t.zoom,r);let m=t.elevation&&this.hills?this.mesh(t):null,h=m?Fi:1,y=m?Ii:1,b=f.slice();for(let e=0;e<16;e+=4)b[e]/=h,b[e+1]/=y;this.tiles.update(t,b,this.grown),this.scene.shops(this.tiles.visible,t.zoom);let S=this.grown-this.q.hold,C=this.city.rise&&this.growth.advance(S,r);this.events?.look();let w=+!this.everyday,T=this.plain!==w;this.clearing.everyday=this.everyday,T&&(this.plain=this.plain<0||this.calm?w:this.plain+Math.sign(w-this.plain)*Math.min(Math.abs(w-this.plain),r/ni));let E=this.scene.step(r,this.grown),D=this.room.step(t,this.sized,r),O=this.clearing.update(this.tiles.visible,this.scene,this.sized,r,u),k=E||T||D||O||this.grown!==t.zoom||C;this.frame.set(this.growth.samples,ei),this.frame[ti]=+!!this.city.rise,this.drawCount=0,this.batches=[];let ee=this.held,M=this.city.rise?[this.growth.low,ee]:[ee,ae],ne=1/this.q.mesh,N=[];if(this.q.mirror&&!m)for(let e of this.tiles.visible){let n=e.head.cells,r=1/2**e.z,i=r/n*p;e.wet.forEach((a,o)=>{let s=o%n,c=Math.floor(o/n);a&&this.tiles.inView(e,s/n,c/n,1/n)&&N.push(...t.toWorld((e.x+s/n)*r,(e.y+c/n)*r),i)})}let P=x(Ni,t.zoom),re=(e,t,n)=>{for(let r=0;r<N.length;r+=3)if(N[r]<e+n+P&&N[r]+N[r+2]>e-P&&N[r+1]>t-n-P&&N[r+1]-N[r+2]<t+P)return!0;return!1},ie=[],{wave:F}=this,oe=this.fresh<1/0,{flying:L}=this.scene,ce=L&&t.zoom<14.5;for(let{t:e,n,x:r,y:i}of this.tiles.parts){let a=1/2**e.z,[o,s]=t.toWorld(e.x*a,e.y*a);if(oe){if(this.met.has(e)||--this.fresh<0)continue;this.met.add(e)}else if(F&&!Te(F,o+r/n*a*p,s-i/n*a*p,a*p/n))continue;let c=n>1?n+128*(r+128*i):0,{unit:l,prop:d,pow:f,heightBoost:m}=this.scaleOf(e),h=e.z<Math.floor(t.zoom),g=(e,t=l)=>[o,s,a*p,0,t,t,f,m,...M,e,c],_=this.pushDraw(g(0)),v=this.pushDraw(g(1)),y=d===l?_:this.pushDraw(g(0,d)),{plain:b}=this,x=1-b*b*(3-2*b),S=.5+.5*x,C=b>0&&b<1?this.pushDraw([o,s,a*p,0,l*x,l*S,f,m*x/S,...M,0,c]):_;ie.push({t:e,d:_,casing:v,props:y});let w=e.head.cells,T=Array.from({length:w*w},(t,c)=>{let l=c%w,u=Math.floor(c/w);return l*n<(r+1)*w&&(l+1)*n>r*w&&u*n<(i+1)*w&&(u+1)*n>i*w&&(!F||oe||Te(F,o+l/w*a*p,s-u/w*a*p,a*p/w))&&this.tiles.inView(e,l/w,u/w,1/w)}),E=T.map((e,t)=>e&&N.length>0&&re(o+t%w/w*a*p,s-Math.floor(t/w)/w*a*p,a*p/w)),D=e.inst&&b>0?this.clearing.kept(e,u):null;if(e.inst)for(let[t,n]of[...e.runs.map(t=>[t,e.inst]),...D?.runs.map(e=>[e,D.buffer])??[]]){let r=n===e.inst&&b>0&&e.things[t.offset/4+4]>0;if(r&&b===1||!T[t.cell]||!this.q.trees&&this.foliage.has(t.proto))continue;let i=this.props.has(t.proto),a=i?y:r?C:_,o=Xi(t.births,ee);if(!o)continue;let s=this.batches[this.batches.length-1],c=o===t.births.length;s&&s.full&&s.buffer===n&&s.draw===a&&s.wet===E[t.cell]&&s.model===t.proto&&s.offset+s.count*48===t.offset?(s.count+=o,s.full=c):this.batches.push({model:t.proto,airborne:!1,shadow:!(ce&&i),coarse:(i?d:l)<(i?3:2.85)*ne,buffer:n,offset:t.offset,count:o,draw:a,wet:E[t.cell],full:c,minor:L&&(i||h)})}}let le=_(t.zoom,this.mpw);this.collect(t,f,le,a,r),this.batches.sort((e,t)=>e.model-t.model),this.ghosts?.collect(t,f,this.scene,this.sized,this.mpw,F?F.leaving?1-I(0,.2,F.part):I(.8,1,F.part):1,this.cut(t.zoom)||1e6,e=>this.pushDraw(e)),this.ibx?.collect(t,f,Date.now()/1e3,this.scene.ghosts?F?F.leaving?1-I(0,.2,F.part):I(.8,1,F.part):1:0,this.life.drawn,this.life.selected,this.q.vehicles&&this.life.show.vehicles,e=>this.pushDraw(e));let{right:ue,fwd2:de}=t.basis(),fe=Math.cos(a.turn),pe=Math.sin(a.turn),ge=-.6*fe-.16*pe,ve=-.16*fe+.6*pe,ye=me([ge*ue[0]+ve*de[0],ge*ue[1]+ve*de[1],g(.86,.46,l.gold)-.09*(1-fe)]),be=t.width*(h-1)/2,xe=t.height*(y-1)/2,Se=[t.plane(-be,-xe),t.plane(t.width+be,-xe),t.plane(-be,t.height+xe),t.plane(t.width+be,t.height+xe)],Ce=Math.min(...Se.map(e=>e[0])),we=Math.max(...Se.map(e=>e[0])),Ee=Math.min(...Se.map(e=>e[1])),De=Math.max(...Se.map(e=>e[1])),Oe=`${t.zoom},${t.bearing},${t.tilt},${t.width},${t.height},${this.tiles.parts.map(e=>`${e.t.key}/${e.n}`)}`,ke=`${Oe},${ye}`,Pe=e=>Math.hypot(t.x-e.x,t.y-e.y)*p,Fe=this.last.ws===p?Pe(this.last):0,Ie=[(t.x-this.last.x)*p,-(t.y-this.last.y)*p],Le=F?F.turn||!this.shadeKey:k||this.owes!==``||ke!==this.shadeKey||++this.shadeAge>=(Fe?ki:this.q.shadeEvery)||Pe(this.shade)>this.shadeReach;this.last={x:t.x,y:t.y,ws:p};let Re=new Float32Array([.5,0,0,0,0,d?-.5:.5,0,0,0,0,d?1:.5,0,.5,.5,d?0:.5,1]),ze=!1,Be=!1;if(Le){let n=L&&this.shadeKey!==``&&Math.max(Pe(this.shade),Pe(this.cover))<120,r=n?this.owes||`shadow`:``;ze=r!==`occlusion`,Be=r!==`shadow`,this.owes=n?r===`shadow`?`occlusion`:ke===this.shadeKey?``:`shadow`:``,this.shadeKey=ke,this.shadeAge=0,this.shadeReach=ji;let i=Se,[a,o,s,c]=[Ce,we,Ee,De];if(Fe*3>ji&&Fe<200){let[e,t]=Ie.map(e=>e*3);i=[...Se,...Se.map(([n,r])=>[n+e,r+t])],a+=Math.min(0,e),o+=Math.max(0,e),s+=Math.min(0,t),c+=Math.max(0,t),this.shadeReach+=Fe*3}let l=o-a+140,u=c-s+140,f=e();f[0]=2/l,f[5]=2/u,f[10]=d?-.0025:-.005,f[12]=-(a+o)/2*f[0],f[13]=-(s+c)/2*f[5],f[14]=1,f[15]=1,ze&&(this.shade={...this.last,light:this.lightMatrix(ye,i,t)}),Be&&(this.cover={...this.last,occl:f})}let{light:Ve}=this.shade,{occl:He}=this.cover,Ue=Yi(this.shade,t),z=this.frame;z.set(f,0),z.set(Ve,16),z.set(j(Re,j(Ve,Ue)),32),z.set(He,48),z.set(j(Re,j(He,Yi(this.cover,t))),64),z.set([...t.eye(),(t.x-je)*Ne/R],80),z.set([...ye,1/this.shadowTex.width],84),z.set([...l.key,(t.y-Me)*Ne/Ae],88),z.set([...l.sky,Ne/R/p],92),z.set([...l.bounce,t.elevation?.at(t.x,t.y)??0],96);let We=c(t.zoom);z.set([t.zoom,Zr,n,We],100);let Ge=Math.floor(t.zoom),Ke=t.zoom-Ge,qe=e=>{let n=512*2**e/256;return[Ji(t.x*n),Ji(-t.y*n),2**(e-t.zoom)/256]},Je=qe(Ge),Ye=qe(Ge+1);z.set([...Je,Ke],104),z.set([...Ye,t.gain],108),z.set([Ce-4,Ee-4,we+4,De+4],112),z.set([t.width,t.height,this.cut(t.zoom),y],116);let Xe=a.time%4e3;z.set([Xe,l.night,a.wet,a.ground],120),z.set([a.cloud,a.fog,a.wind,a.focus],124),z.set([a.rain,a.snow,this.q.shadow?this.q.shadowSoft:0,+!!this.q.grain],128);let Ze=a.time*.0035*(.4+a.wind),Qe=e=>{let n=512*2**e/1500;return[Ji(t.x*n-Ze),Ji(-t.y*n+Ze*.4),2**(e-t.zoom)/1500]};z.set([...Qe(Ge),Ke],132),z.set([...Qe(Ge+1),+!!N.length],136),z.set(l.lamps,ri),z.set(F?[F.x,F.y,F.r,F.k,F.leaving?1:2,F.hush,0,0]:[0,0,0,0,0,0,0,0],ii),se.forEach((e,t)=>z.set([...he(a.look?.fills[e.name]??e.color,a,e.name===`water`?`water`:`land`),e.bevel],Qr+t*4)),te.forEach((e,n)=>{let r=n>=_e,i=$r+n*4,s=r||e.name===`rail`||e.profile===7?void 0:a.look,c=this.era&&this.era.year<1920&&e.profile>4&&e.profile<7?4:e.profile,l=s?.pavement??(e.profile===6?e.casing:e.pavement??`#e3dacb`),u=he(s?.road??e.color,a,r?`transit`:e.profile===7?`paving`:`road`),d=he(s?.casing??e.casing,a,`casing`);e.paved&&We>0&&(u=qi(u,he(s?.paved??e.paved,a,`paving`),We),d=qi(d,he(l,a,`paving`),We)),z.set([...u,o(n,t.zoom)],i),z.set([...d,c],i+128)});let $e=1/Di,et=+!!d,tt=this.pushDraw([0,0,0,0,0,0,0,0,$e,0,0,et]),nt=this.pushDraw([0,0,0,0,0,0,0,0,0,$e,0,et]),[rt,it]=t.toWorld(this.manifest.center[0],this.manifest.center[1]),at=x(v,t.zoom)*1.15,ot=this.pushDraw([rt,it,p,0,at,0,0,0,0,0,1,0]),st=this.pushDraw([rt,it,p,0,at,0,0,0,0,0,0,0]),ct=this.trackV?this.pushDraw([rt,it,p,0,at,zn(_(t.zoom,this.mpw),s(t.zoom,0,this.mpw)),0,0,0,0,0,0]):0,lt=this.trail?.any?this.pushDraw(this.trail.uniforms(rt,it,p,t.zoom)):0,ut=this.blurred(t.zoom),dt=i&&ut>0?this.film(t,n):null;dt||this.develop();let ft=e=>{let[n,r]=t.plane(t.width/2,e);return Math.abs(n*de[0]+r*de[1])},pt=dt?this.pushDraw([1/dt.small.width,1/dt.small.height,li*dt.small.height,ut,...t.depths,de[0],de[1],1/ft(t.height),1/ft(0),ui,et]):0,mt=!1,ht=0;if(m){let e=`${Oe},${n},${this.routeCount}`;mt=k||e!==this.sheetKey||Pe(this.sheet)>Mi||!this.surface||++this.sheetAge>=Ai&&(!Le||this.sheetAge>Ai),mt&&(this.sheetKey=e,this.sheetAge=0,this.sheet={...this.last,vp:b});let r=j(this.sheet.vp,Yi(this.sheet,t));ht=this.pushDraw([r[0],r[4],r[12],0,r[1],r[5],r[13],0,r[3],r[7],r[15],0])}this.layoutLabels(t,f,l.night>.5?`night`:`day`,r);let gt=e=>{let[n,r]=t.plane(0,e);return(f[2]*n+f[6]*r+f[14])/(f[3]*n+f[7]*r+f[15])},_t=gt(t.height),vt=gt(0);if(z[670]=m?0:(_t+vt)/2,z[671]=m?0:(vt-_t)/2,u.writeBuffer(this.frameBuf,0,z),m){z.set(b,0),z[139]=0,z[119]=1/y,z[669]=y/h-1,u.writeBuffer(m.frame,0,z),z[669]=0;let e=Math.min(n,4096/Math.max(h*t.width,y*t.height)),r=Math.ceil(t.width*e*h),i=Math.ceil(t.height*e*y);this.surface&&this.surface.width===r&&this.surface.height===i||(this.surface?.destroy(),this.surface=u.createTexture(r,i,`rgba8`,`linear-clamp`))}if(u.writeBuffer(this.drawBuf,0,this.draws.subarray(0,this.drawCount*si/4)),Le){let e=e=>u.writeBuffer(this.frameBuf,2792,new Float32Array([e])),n=F?.leaving&&F.ahead;if(n&&e(F.r+F.ahead*(ze&&Be?1:3)),ze&&this.q.shadow&&u.pass({label:`shadow`,target:{depth:this.shadowTex},clearDepth:!0},e=>{e.setPipeline(this.pipes.shadow),this.drawModels(e,!0,!0,!0,!1,t.zoom<17?this.slim.cast:null)}),Be){u.pass({label:`occlusion`,target:{color:this.occlTex,depth:this.occlDepth},clearColor:[0,0,0,0],clearDepth:!0},e=>{this.q.occlusion&&(e.setPipeline(this.pipes.occl),this.drawModels(e,!0,!1,!1,!1,this.slim.above))});for(let[e,t,n]of[[this.occlTex,this.occlTmp,tt],[this.occlTmp,this.occlTex,nt]])u.pass({label:`blur`,target:{color:t}},t=>{t.setPipeline(this.pipes.blur),this.bind(t,n),t.setTexture(0,e),t.draw(3)})}n&&e(F.r)}if(N.length){let e=Math.min(1,Pi/n),r=Math.round(t.width*n*e),i=Math.round(t.height*n*e),a=`${Oe},${t.x},${t.y},${r}`;(this.mirror?.color.width!==r||this.mirror.color.height!==i)&&(this.mirror?.color.destroy(),this.mirror?.depth.destroy(),this.mirror={color:u.createTexture(r,i,`rgba8`,`linear-clamp`),depth:u.createTexture(r,i,`depth24`,`linear-clamp`)},this.mirrorKey=``),(F?!F.turn||!this.mirrorKey:k||a!==this.mirrorKey||++this.mirrorAge>=this.q.shadeEvery)&&(this.mirrorKey=a,this.mirrorAge=0,u.pass({label:`mirror`,target:this.mirror,clearColor:[0,0,0,0],clearDepth:!0},e=>{e.setPipeline(this.pipes.mirror),this.drawModels(e,!0,!1,!1,!0)}))}else this.mirror&&=(this.mirror.color.destroy(),this.mirror.depth.destroy(),null);let yt=he(a.look?.fills.water??se[0].color,a,`water`),bt=e=>{this.flags.any&&(e.setPipeline(this.pipes.flag),this.bind(e,0),this.flags.draw(e)),this.balloons.any&&(e.setPipeline(this.pipes.string),this.bind(e,0),this.balloons.drawStrings(e),e.setPipeline(this.pipes.balloon),this.bind(e,0),this.balloons.draw(e)),e.setPipeline(this.pipes.label),this.bind(e,0),this.labels.draw(e)},xt=e=>{e.setPipeline(F&&!F.leaving?this.pipes.fillOver:this.pipes.fill);for(let{t,d:n}of ie)t.fillV&&(this.bind(e,n),e.setVertexBuffer(0,t.fillV),e.setIndexBuffer(t.fillI,`uint32`),e.drawIndexed(t.head.fillCount))},St=e=>{e.setTexture(2,this.grainTex),e.setTexture(4,this.mirror?.color??this.grainTex),xt(e),e.setPipeline(this.pipes.edge);for(let{t,d:n}of ie)t.edgeV&&(this.bind(e,n),e.setVertexBuffer(0,t.edgeV),e.setIndexBuffer(t.edgeI,`uint32`),e.drawIndexed(t.head.edgeCount));e.setPipeline(this.pipes.line);for(let t of[`low`,`high`,`transit`])for(let n of[!0,!1])for(let r of ie){let i=r.t.head.lines[t];r.t.lineV&&i[1]&&(this.bind(e,n?r.casing:r.d),e.setVertexBuffer(0,r.t.lineV),e.setIndexBuffer(r.t.lineI,`uint32`),e.drawIndexed(i[1],i[0]))}if(this.trackV&&(e.setPipeline(this.pipes.bygone),this.bind(e,ct),e.setVertexBuffer(0,this.trackV),e.setIndexBuffer(this.trackI,`uint32`),e.drawIndexed(this.trackCount)),e.setTexture(0,this.shadowTex),e.setTexture(1,this.occlTex),e.setPipeline(this.pipes.ground),this.bind(e,0),e.draw(6),e.setPipeline(this.pipes.lettering),this.bind(e,0),this.labels.drawGround(e),this.routeV){e.setPipeline(this.pipes.route),e.setVertexBuffer(0,this.routeV),e.setIndexBuffer(this.routeI,`uint32`);for(let t of[ot,st])this.bind(e,t),e.drawIndexed(this.routeCount)}this.trail?.any&&(e.setPipeline(this.pipes.trail),this.bind(e,lt),this.trail.draw(e)),this.berthCount&&(e.setPipeline(this.pipes.berth),this.bind(e,0),e.setVertexBuffer(0,this.berthV),e.setIndexBuffer(this.berthI,`uint32`),e.drawIndexed(this.berthCount))};mt&&(this.painting=!0,u.pass({label:`surface`,target:{color:this.surface},clearColor:[...yt,1]},St),this.painting=!1);let Ct=C||this.dyn.some(e=>(e.show??1)<1),wt=e=>{e.setTexture(0,this.shadowTex),e.setTexture(1,this.occlTex),e.setTexture(2,this.grainTex),e.setTexture(3,this.elevationTex),e.setTexture(4,this.mirror?.color??this.grainTex)};return{film:dt,lens:pt,sea:yt,fading:Ct&&!m,busy:k||this.adrift||this.labels.starved||this.labels.fading||this.owes!==``||Pe(this.shade)>0||Pe(this.cover)>0||!!m&&Pe(this.sheet)>0,land:e=>{wt(e),xt(e)},solid:e=>{e.setTexture(3,this.elevationTex),m&&(e.setPipeline(this.pipes.terrain),this.bind(e,ht),e.setTexture(0,this.surface),e.setVertexBuffer(0,m.v),e.setIndexBuffer(m.i,`uint16`),e.drawIndexed(m.count)),wt(e),e.setPipeline(this.q.detail?Ct?this.pipes.rising:this.pipes.model:Ct?this.pipes.plainRising:this.pipes.plain),this.drawModels(e,!1)},flat:e=>{m||St(e)},gone:e=>{if(this.batches.some(e=>e.model===this.whirl)&&(wt(e),e.setPipeline(this.q.detail?this.pipes.rising:this.pipes.plainRising),this.drawModels(e,!1,!0,!1,!1,null,!0)),this.ghosts?.any)for(let[t,n]of[[this.pipes.ghostDepth,!1],[this.pipes.ghost,!1],[this.pipes.ghostLine,!0]])e.setTexture(3,this.elevationTex),e.setPipeline(t),this.ghosts.draws(e,n,(e,t)=>this.bind(e,t));if(this.ibx?.any)for(let[t,n]of[[this.pipes.ibxLight,`light`],[this.pipes.ibxBehind,`behind`],[this.pipes.ibxDepth,`glass`],[this.pipes.ibx,`glass`]])e.setTexture(3,this.elevationTex),e.setPipeline(t),this.ibx.draws(e,n,(e,t)=>this.bind(e,t))},sky:e=>{this.q.weather&&a.rain+a.snow+a.fog>.02&&(e.setTexture(2,this.grainTex),e.setPipeline(this.pipes.weather),this.bind(e,0),e.draw(3))},names:bt,inside:e=>{this.cabin.view&&(e.setPipeline(this.pipes.cabin),this.bind(e,0),this.cabin.draw(e))}}}bind(e,t){e.setUniforms(0,this.painting?this.hills.frame:this.frameBuf,0,ai*4),e.setUniforms(1,this.drawBuf,t*si,48)}drawModels(e,t=!0,n=!0,r=!1,i=!1,a=null,o=!1){for(let s of this.batches){if(s.model===this.whirl!==o||s.airborne&&!n||r&&!s.shadow||i&&!s.wet||s.minor&&(i||t&&!r))continue;let c=!t&&!s.coarse,l=s.model>=this.extraFrom?this.extras:null,u=c&&this.hi,d=l?l.set.models[s.model-this.extraFrom][c?`hi`:`lo`]:(u||this.lo)[s.model],{indexCount:f,indexOffset:p}=a?.[s.model]??d;f&&(this.bind(e,s.draw),e.setIndexBuffer(l?l.i:u?this.hiI:this.loI,`uint16`),e.setVertexBuffer(0,l?l.v:u?this.hiV:this.loV,d.vertexOffset),e.setVertexBuffer(1,s.buffer,s.offset),e.drawIndexed(f,p,s.count))}}near(e,t,n,r,i){if(t.beyond(n,r,i))return!1;let[a,o]=w(e,n,r,t.heightAt(n,r),t.width,t.height),s=i+60;return a>-s&&a<t.width+s&&o>-s&&o<t.height+s}lightMatrix(t,n,r){let i=[0,1,0],a=me([i[1]*t[2]-i[2]*t[1],i[2]*t[0]-i[0]*t[2],i[0]*t[1]-i[1]*t[0]]),o=[t[1]*a[2]-t[2]*a[1],t[2]*a[0]-t[0]*a[2],t[0]*a[1]-t[1]*a[0]],s=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],c=1e9,l=-1e9,u=1e9,d=-1e9,f=1e9,p=-1e9;for(let[e,r]of n)for(let n of[0,260]){let i=[e,r,n],m=s(i,a),h=s(i,o),g=s(i,t);n===0&&(c=Math.min(c,m),l=Math.max(l,m),u=Math.min(u,h),d=Math.max(d,h)),f=Math.min(f,g),p=Math.max(p,g)}c-=30,l+=60,u-=60,d+=60;let m=(l-c)/this.shadowTex.width,h=(d-u)/this.shadowTex.width,g=r.worldSize,_=r.x*g,v=-r.y*g,y=(e,t,n)=>Math.floor((e+t)/n)*n-t,b=l-c,x=d-u;c=y(c,(_*a[0]+v*a[1])%(m*65536),m),u=y(u,(_*o[0]+v*o[1])%(h*65536),h);let S=this.device.clipZ===`zero-to-one`,C=p-f+80,w=e(),T=2/b,E=2/x,D=(S?-1:-2)/C;for(let e=0;e<3;e++)w[e*4]=a[e]*T,w[e*4+1]=o[e]*E,w[e*4+2]=t[e]*D;return w[12]=-(c+b/2)*T,w[13]=-(u+x/2)*E,w[14]=S?(p+40)/C:(p+40)/C*2-1,w[15]=1,w}collect(e,t,n,r,i){let a=this.dyn,o=e.zoom,s=-e.bearing*Math.PI/180;a.length=0,this.balloons.list.length=this.flags.list.length=0;let c=(n,r,i)=>this.near(t,e,n,r,i),u=(e,t,n,r,i,o={})=>{a.length<oi&&i>0&&e>=0&&a.push({model:e,x:t,y:n,rot:r,unit:i,span:0,lift:o.lift??0,anim:o.anim??0,tint:o.tint??Ri,mark:o.mark??0,airborne:!!o.airborne,front:o.front??1,shadow:o.shadow??!0,stays:o.stays})},d=[],f=n=>{let[r,i]=w(t,n[0],n[1],n[2],e.width,e.height);return[r,i]};this.adrift=!!this.events?.sway(e,r.time,i,r.wind,e=>this.scene.unit(e,this.sized,this.mpw),f);for(let i of this.scene.nodes){let p=i.data;if(p.kind===`ghost`||p.kind===`planned`||(i.seen=!1,i.show<=.01))continue;let[m,h]=e.toWorld(p.x,p.y),g=a.length,_=this.city.rise?I(0,1,i.show):1,v=this.city.rise?1:i.show,b=this.scene.unit(i,this.sized,this.mpw)*v,x=Math.max(p.span*n*.6,p.radius*b,(i.flag??0)*b)+p.height*b+(i.float?Math.hypot(...i.float)+(dn+2.6*fn)*b:0);if(!c(m,h,x))continue;let S=p.model===this.scene.dropped,C=S?0:i.marked?.42:i.selected?.22:i.matched?.14:i.hovered?.1:0,T=this.scene.forced(i),E=this.scene.hosted(p,this.sized),D=0,O=p.height,k=null;if(p.venue&&p.host&&E>0){let e=this.manifest.trades[p.venue],t=Math.cos(p.rot),r=Math.sin(p.rot),a=y(p.host,o,this.mpw,this.sized),c=re(this.sized,p.scale,a.wide,this.mpw),l=(ye(p.along,p.host.w,a.wide,c)-p.along*n)*E,d=T?255:254;m+=t*l,h+=r*l,E<1&&u(this.manifest.bases[p.base].model,m,h,p.rot,b*(1-E),{tint:p.tint?[p.tint[0]/255,p.tint[1]/255,p.tint[2]/255]:Ri,front:d}),u(e.front,m,h,p.rot,c*v,{tint:this.tint(e.color),front:d,mark:C});let f=p.base===void 0?0:this.manifest.bases[p.base].top*b,g=(3.1+(ve-3.1)*E)*b;m-=r*g,h+=t*g,D=f+(a.roof-f)*E,O=6.2,u(p.model,m,h,s,b,{lift:i.lift+D*_,front:255,mark:C,tint:zi})}else if(p.venue&&p.base!==void 0&&this.manifest.bases[p.base].lot){let e=this.manifest.bases[p.base],t=l(this.sized,this.mpw)*v;u(e.model,m,h,p.rot,t,{front:T?255:254,mark:C}),m-=Math.sin(p.rot)*1.2*t,h+=Math.cos(p.rot)*1.2*t,D=e.top*t,O=6.2,u(p.model,m,h,s,b,{lift:i.lift+D*_,front:255,mark:C*.5,tint:zi})}else if(p.venue&&p.base!==void 0){let e=this.manifest.bases[p.base],t=this.manifest.trades[p.venue],n=i.marked?zi:p.tint?[p.tint[0]/255,p.tint[1]/255,p.tint[2]/255]:Ri,r=T?255:254;u(e.model,m,h,p.rot,b,{tint:n,mark:C,lift:i.lift,front:r}),u(t.front,m,h,p.rot,b,{tint:this.tint(t.color),lift:i.lift,front:r}),m-=Math.sin(p.rot)*3.1*b,h+=Math.cos(p.rot)*3.1*b,u(p.model,m,h,s,b,{lift:i.lift+e.top*b*_,front:255,mark:C*.5,tint:zi})}else i.float?k=this.events.fly(i,m,h,this.scene.unit(i,this.sized,this.mpw),e.heightAt(m,h),e,r.time,i.marked?1:C,f):i.flag?this.plant(i,m,h,e,f,i.marked?1:C):i.drawn&&a.push({model:p.model,airborne:!1,x:m,y:h,rot:i.temporary?s:p.rot,span:p.span*v,unit:b,lift:i.lift,anim:0,tint:zi,mark:C,shadow:!0,front:p.kind!==`landmark`||!p.span&&T?255:1,tall:p.kind===`landmark`&&(p.span||!T)?p.height*b:void 0});(i.selected||i.marked)&&i.drawn&&!p.span&&!S&&u(this.halo,m,h,0,Math.max(3.4,Math.min(p.radius,7))*b/4.4,{anim:i.selected?4:0,tint:i.marked?zi:[1,.95,.8],lift:.5+D,airborne:!!i.home,front:i.home?252:D?254:1});for(let e=g;e<a.length;e++)a[e].show=_;if(i.close!==void 0&&i.closer>0){let e=a[g],t=I(0,1,i.closer);a.push({...e,model:i.close,airborne:!0,show:_*t}),t<1?e.show=_*(1-t):a.splice(g,1)}let A=e.heightAt(m,h)+D*_,[j,ee]=w(t,m,h,A,e.width,e.height),[,M]=w(t,m,h,A+O*b*_+i.lift,e.width,e.height);if(i.seen=!0,i.sx=j,i.sy=ee,i.top=M,i.half=p.span?Math.max(24,p.span*n*.22):Math.max(10,Math.min(p.radius,9)*b*.85),i.flag&&(i.top=i.cloth[1]-.8*b,i.half=1.5*b),k){let[n,r]=w(t,k[0],k[1],k[2],e.width,e.height);i.mid=[n,r,fn*b],i.top=r-fn*b}!p.span&&i.show>.5&&d.push(m,h)}if(o>16.2)for(let[t,r,i]of this.manifest.entrances){let[a,s]=e.toWorld(t,r);c(a,s,30)&&u(this.entrance,a,s,i,Math.max(2.6,n*1.4)*Math.min(1,(o-16.2)/.4))}let p=(e,t,n)=>{for(let r=0;r<d.length;r+=2)if(Math.abs(d[r]-e)<n&&Math.abs(d[r+1]-t)<n&&Math.hypot(d[r]-e,d[r+1]-t)<n)return!1;return!0};for(let t of this.guests)t(e,u,c);this.life.step(e,r,i,u,c,this.tiles.visible,p),this.layBerths(),this.wave&&this.tide(this.wave),this.balloons.upload(),this.flags.upload(),this.cabin.upload(),a.sort((e,t)=>Number(e.airborne)-Number(t.airborne)||e.model-t.model||Number(e.shadow)-Number(t.shadow));let m=this.pushDraw([0,0,1,0,1,n,1,1,o,o,0,0]),h=new DataView(this.dynData);for(let e=0;e<a.length;e++){let t=a[e],n=e*48;h.setFloat32(n,t.x,!0),h.setFloat32(n+4,-t.y,!0),h.setFloat32(n+8,t.rot,!0),h.setFloat32(n+12,-(t.show??1),!0),h.setFloat32(n+16,t.span,!0),h.setFloat32(n+20,0,!0),h.setFloat32(n+24,0,!0),h.setFloat32(n+28,t.unit,!0);for(let e=0;e<3;e++)h.setUint8(n+32+e,t.tint[e]*255);h.setUint8(n+35,255*(1-t.mark)),h.setUint8(n+36,t.front),h.setUint8(n+37,1),h.setUint8(n+38,1),h.setUint8(n+39,t.model*37&255),h.setFloat32(n+40,t.lift,!0),h.setFloat32(n+44,t.anim,!0);let r=this.batches[this.batches.length-1];r&&r.buffer===this.dynBuf&&r.model===t.model&&r.airborne===t.airborne?r.count++:this.batches.push({model:t.model,coarse:t.unit<(t.model>=this.bygone&&t.model<this.extraFrom?5:this.trains.has(t.model)?3.3:1.4),airborne:t.airborne,shadow:t.shadow,buffer:this.dynBuf,offset:n,count:1,draw:m,wet:!0,full:!1,minor:!1})}a.length&&this.device.writeBuffer(this.dynBuf,0,new Uint8Array(this.dynData,0,a.length*48))}plant(e,t,n,r,i,a){let o=I(0,1,Math.min(1,e.show*1.5)),s=this.scene.unit(e,this.sized,this.mpw)*(.4+.6*o),c=r.heightAt(t,n)+e.lift*.3,{right:l,up:u,back:d,fwd2:f}=r.basis(),p=.15+.85*I(.35,1,e.show),{up:m,front:h}=Ot(l,u,d,0,.1,.3);this.flags.list.push({text:e.data.name,foot:[t,n,c],unit:s,up:m,front:h,alpha:o,mark:a,out:p,phase:Ji(e.data.x*9973)*6.283,far:t*f[0]+n*f[1]-(this.scene.forced(e)?1e6:0),told:t=>{e.flag=t}});let g=e=>i([0,1,2].map(r=>[t,n,c][r]+m[r]*e*s)),_=g(ne+le),v=g(ne-le);e.cloth=[_[0]-.3*s,_[1],_[0]+e.flag*s*p,v[1]+.4*s]}tide(e){let t=0,n=e.leaving?1-I(.1,.5,e.part):I(.5,.9,e.part);for(let e of[...this.balloons.list,...this.flags.list])e.alpha*=n;for(let r of this.dyn){let i=r.stays?1:r.airborne?n:we(e,r.x,r.y,r.tall?.2:Ji(r.x*.013+r.y*.017));i<=.01||(r.tall?r.lift-=(1-Math.min(1,i))*(r.tall+4):(r.unit*=i,r.span*=i,r.lift*=i),this.dyn[t++]=r)}this.dyn.length=t}layBerths(){let e=this.life.berths,t=e.reduce((e,t)=>e+t.x.length+2,0);if(this.berthCount=0,!t)return;t>this.berthRoom&&(this.berthV?.destroy(),this.berthI?.destroy(),this.berthRoom=t*2,this.berthV=this.device.createBuffer(`vertex`,this.berthRoom*56),this.berthI=this.device.createBuffer(`index`,this.berthRoom*24));let n=new ArrayBuffer(t*56),r=new Float32Array(n),i=new Uint8Array(n),a=new Uint32Array(t*6),o=0;for(let{x:t,y:n,width:s,tint:c,hidden:l}of e){let e=t.length,u=s/2,d=Math.hypot(t[0]-t[1],n[0]-n[1])/2,f=0;for(let s=-1;s<=e;s++){let p=Math.max(0,Math.min(e-1,s)),m=Math.max(0,p-1),h=Math.min(e-1,p+1),g=t[h]-t[m],_=n[h]-n[m],v=Math.hypot(g,_)||1,y=s<0?-d/v:s===e?d/v:0;s>=0&&(f+=s===0||s===e?d:Math.hypot(t[s]-t[s-1],n[s]-n[s-1]));for(let e of[-1,1]){let a=o*7;r[a]=t[p]+g*y-_/v*u*e,r[a+1]=n[p]+_*y+g/v*u*e,r[a+2]=u*e,r[a+3]=f,r[a+5]=u;for(let e=0;e<3;e++)i[a*4+24+e]=c[e]*255;i[a*4+27]=l*255,o++}s>=0&&(a.set([o-4,o-3,o-2,o-3,o-1,o-2],this.berthCount),this.berthCount+=6)}for(let t=o-(e+2)*2;t<o;t++)r[t*7+4]=f}this.device.writeBuffer(this.berthV,0,i),this.device.writeBuffer(this.berthI,0,a)}tint(e){let t=this.tints.get(e);return t||this.tints.set(e,t=P(e)),t}layoutStreets(e,t){let n=[],r=e.zoom,i=_(r,this.mpw),a=e.width,s=e.height,{right:c,fwd2:l}=e.basis(),[u,d]=[s,0].map(t=>{let[n,r]=e.plane(a/2,t);return n*l[0]+r*l[1]}),f=(e,t)=>{let n=e*l[0]+t*l[1];return n>u*.42&&n<d*.42};if(r>16&&this.q.streets)for(let l of this.tiles.visible){let u=1/2**l.z;for(let[d,p,m,h,g,_]of l.head.streets){let v=o(_,r);if(v<12.5)continue;let[y,b]=e.toWorld((l.x+p)*u,(l.y+m)*u);if(!this.near(t,e,y,b,40)||this.blurred(r)>.5&&!f(y,b))continue;let x=this.words.get(d);x||this.words.set(d,x={text:d,x:0,y:0,kind:`street`,min:16,max:24,rank:9});let S=Math.cos(h),C=Math.sin(h);S*c[0]+C*c[1]<0&&(S=-S,C=-C),n.push({label:x,place:(e,n)=>{let r=Math.max(.72,Math.min(1.5,v*.62/n)),o=e*r/2,c=n*r/2;if(o*2>g*i*.96)return null;let l=(e,n)=>w(t,y+S*e-C*n,b+C*e+S*n,0,a,s);return[l(-o,c),l(o,c),l(-o,-c),l(o,-c)].flatMap(e=>[e[0],e[1]])}})}}this.labels.layoutGround(n)}layoutTracks(e,t){if(!this.tracks)return;let n=[],r=e.zoom,i=_(r,this.mpw),a=e.width,o=e.height,{right:s}=e.basis();r>11.3&&this.tracks.named(r,(c,l,u,d,f)=>{let[p,m]=e.toWorld(l,u);if(!this.near(t,e,p,m,40))return;let h=Math.cos(d),g=-Math.sin(d);h*s[0]+g*s[1]<0&&(h=-h,g=-g),n.push({label:c,place:(e,n)=>{let s=e/2,c=n/2,l=c+x(v,r)*.6+1;if(e>f*i*1.05)return null;let u=(e,n)=>w(t,p+h*e-g*n,m+g*e+h*n,0,a,o);return[u(-s,l+c),u(s,l+c),u(-s,l-c),u(s,l-c)].flatMap(e=>[e[0],e[1]])}})}),this.labels.layoutAbove(n)}footY(e,t,n){let r=e.data;return r.kind===`planned`?e.sy+1+Math.min(6,4*n.zoom/16):e.float?e.sy+1:r.flies?e.sy+(3.1*Math.cos(n.pitch)-r.flies*Math.sin(n.pitch))*t:e.sy+(r.span?3*t:r.host||e.home||r.base!==void 0&&this.manifest.bases[r.base].lot?3.3*t:Math.min(r.radius,7)*.72*t)*Math.cos(n.pitch)}clearOfPins(e,t,n,r,i){let a=e.text.length*3.2,o=e=>Math.max(0,Math.min(1,e)),s=0;for(let c of i){let i=o((c.half*.7+a-Math.abs(c.sx-t))/14);if(!i||n<c.top-8)continue;let l=c.labels.find(e=>e.kind!==`bullets`),u=this.footY(c,this.scene.unit(c,this.sized,this.mpw),r)+16+(l?this.labels.tall(l)/2:0)+this.labels.tall(e)/2;if(i===1&&l&&r.zoom>=l.min&&r.zoom<=l.max&&l.text.replaceAll(`
`,` `)===e.text)return null;n<u&&(s=Math.max(s,(u-n)*i*o((n-c.top+8)/14)*o(c.show)))}return n+s*o((r.zoom-14.8)/.4)}layoutLabels(e,t,n,r){let i=e.zoom,a=e.width,o=e.height,s=[];if(this.labels.setTheme(n),this.layoutStreets(e,t),i>hi&&!this.scene.flying){for(let n of this.life.drawn)if(n.kind===`train`&&!n.sunk&&this.net.routes.has(n.route)){let r=this.signs.get(n.route);r||this.signs.set(n.route,r={text:n.route,x:0,y:0,kind:`train`,min:0,max:24,rank:0,routes:[n.route]});let[i,c]=w(t,n.x,n.y,e.heightAt(n.x,n.y)+n.top,a,o);i>-20&&c>-20&&i<a+20&&c<o+20&&s.push({label:r,x:i,y:c-4,rank:0})}}let c=[],{hush:l}=this.scene,u=e=>l||e.kind===`planned`&&!this.scene.ghosts||this.scene.flying&&Ki.has(e.kind),d=e=>(i<e.min||i>e.max||u(e))&&this.labels.has(e),f=i>14.8?this.scene.nodes.filter(e=>e.seen&&e.show>0&&!e.data.span):[];for(let n of this.scene.labels){let r=d(n);if(!r&&(i<n.min||i>n.max||u(n)))continue;let[l,p]=e.toWorld(n.x,n.y);if(Math.abs(l)>a*1.6||Math.abs(p)>o*2.2)continue;let[m,h]=w(t,l,p,e.heightAt(l,p),a,o);if(m<-120||h<-30||m>a+120||h>o+30)continue;let g=n.kind===`park`&&i>14.8?this.clearOfPins(n,m,h,e,f):h;g!==null&&(r?c:s).push({label:n,x:m,y:g,rank:n.rank})}let p=this.env.focus>.5;for(let t of this.scene.nodes){if(!t.seen||t.show<.5)continue;let n=this.scene.forced(t),r=t.data,a=this.scene.unit(t,this.sized,this.mpw),o=n?t.labels.find(e=>e.kind!==`bullets`):void 0;for(let d of o?[o]:t.labels){let f=l||!o&&(u(d)||i<d.min||i>d.max||d.kind===`bullets`&&i<gi||!!t.float&&t.mid[1]<mi);(!f||this.labels.has(d))&&(f?c:s).push({label:d,x:t.sx,y:this.footY(t,a,e)+(d.kind===`sign`||d.kind===`bullets`?10:11),rank:n?-2:p&&r.station===void 0?9:d.rank})}}let m=[],h=this.trail?.guide;if(h)for(let n of[...h.stops.keys()].sort((e,t)=>(e===h.at?-2:e===h.at+1?-1:e)-(t===h.at?-2:t===h.at+1?-1:t))){if(h.lone&&n!==h.at)continue;let r=h.stops[n],i=r.place?this.scene.byId.get(r.place):void 0,c=i?.seen&&i.show>.5&&Math.hypot(i.data.x-r.x,i.data.y-r.y)*this.mpw<90,l=n===h.at,[u,d]=e.toWorld(r.x,r.y),[f,p]=c?[i.sx,Math.max(i.data.span?i.sy+(i.top-i.sy)*.45:i.top-12,20)]:w(t,u,d,e.heightAt(u,d),a,o);f<-20||p<-20||f>a+20||p>o+20||m.length>1&&m.some(([e,t])=>Math.hypot(e-f,t-p)<46)||(m.push([f,p]),s.push({label:l?r.here:r.label,x:f,y:p,rank:l?-9:-8+n/h.stops.length}))}let g=i<13.5?this.scene.nodes.filter(e=>e.seen&&(e.data.kind===`landmark`||e.data.kind===`tour`)&&!e.data.span&&e.show>.5).map(e=>[e.sx-e.half*.7,e.top,e.sx+e.half*.7,e.sy]):[],_=`${e.x},${e.y},${e.zoom},${e.bearing},${e.tilt}`,v=i>17.4?this.scene.nodes.filter(e=>e.seen&&e.show>.5&&e.data.venue).map(e=>[e.sx-e.half*.55,e.top+(e.sy-e.top)*.3,e.sx+e.half*.55,e.sy]):[],y=this.scene.nodes.filter(e=>e.home&&e.seen&&e.show>.5&&!b(e.data,i)).map(e=>e.flag?e.cloth:e.float?[e.mid[0]-e.mid[2]*.85,e.mid[1]-e.mid[2]*.85,e.mid[0]+e.mid[2]*.85,e.mid[1]+e.mid[2]*.85]:[e.sx-e.half*.7,e.top+(e.sy-e.top)*.15,e.sx+e.half*.7,e.sy+e.half*.3]);this.labels.layout(s,a,o,g,_!==this.stood,r,c,v,y),this.layoutTracks(e,t),this.stood=_}},Ki=new Set([`sign`,`bullets`,`train`,`venue`,`pin`,`event`,`stop`]),qi=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Ji=e=>e-Math.floor(e);function Yi(t,n){let r=e();return r[0]=r[5]=r[10]=t.ws/n.worldSize,r[12]=(n.x-t.x)*t.ws,r[13]=-(n.y-t.y)*t.ws,r[15]=1,r}function Xi(e,t){let n=0,r=e.length;for(;n<r;){let i=n+r>>1;e[i]<t?n=i+1:r=i}return n}function Zi(e){let t=(e,t,n)=>{let r=e*374761393+t*668265263+n*0x7fffffff|0;return r=Math.imul(r^r>>>13,0x4bf19f61),((r^r>>>16)>>>0)/4294967296},n=(n,r,i,a)=>{let o=n/e*i,s=r/e*i,c=Math.floor(o),l=Math.floor(s),u=e=>e*e*e*(e*(e*6-15)+10),d=u(o-c),f=u(s-l),p=(e,n)=>t((e%i+i)%i,(n%i+i)%i,a);return(p(c,l)*(1-d)+p(c+1,l)*d)*(1-f)+(p(c,l+1)*(1-d)+p(c+1,l+1)*d)*f},r=(e,t,r,i,a)=>{let o=0,s=.5,c=0;for(let l=0;l<i;l++)o+=n(e,t,r<<l,a+l)*s,c+=s,s*=.5;return o/c},i=new Float32Array(e*e);for(let t=0;t<e;t++)for(let a=0;a<e;a++)i[t*e+a]=r(a,t,8,3,11)*.75+n(a,t,40,71)*.25;let a=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let o=0;o<e;o++){let s=(t,n)=>i[(n+e)%e*e+(t+e)%e],c=(t*e+o)*4;a[c]=r(o,t,4,4,3)*255,a[c+1]=(n(o,t,64,31)*.55+n(o,t,24,47)*.45)*255,a[c+2]=127.5+Math.max(-1,Math.min(1,(s(o-1,t)-s(o+1,t))*7))*127,a[c+3]=127.5+Math.max(-1,Math.min(1,(s(o,t-1)-s(o,t+1))*7))*127}return a}var Qi={balloon:{glsl:{vs:`#version 300 es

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
    vec4 p;
    vec4 n;
    vec4 mid;
    vec4 up;
    vec4 front;
    vec4 title;
};
struct VOut {
    vec4 pos;
    vec3 world;
    vec3 normal;
    vec4 p;
    vec4 title;
    vec3 state;
};
const vec2 CELL = vec2(0.5, 0.25);
const vec2 SPREAD = vec2(1.1, 0.55);
const vec2 TIP = vec2(0.949, 0.315);
const float TITLE_AT = -0.02;
const float FLAT = 0.62;

layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec4 _p2vs_location0;
layout(location = 1) in vec4 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
layout(location = 4) in vec4 _p2vs_location4;
layout(location = 5) in vec4 _p2vs_location5;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec4 _vs2fs_location2;
smooth out vec4 _vs2fs_location3;
smooth out vec3 _vs2fs_location4;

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
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec4(0.0), vec3(0.0));
    vec3 right = cross(v.up.xyz, v.front.xyz);
    o.world = (v.mid.xyz + ((((right * v.p.x) + (v.up.xyz * v.p.y)) + (v.front.xyz * v.p.z)) * v.mid.w));
    o.normal = (((right * v.n.x) + (v.up.xyz * v.n.y)) + (v.front.xyz * v.n.z));
    mat4x4 _e48 = _group_0_binding_0_vs.view_proj;
    vec3 _e50 = o.world;
    o.pos = (_e48 * vec4(_e50, 1.0));
    o.p = v.p;
    o.title = v.title;
    o.state = vec3(v.up.w, v.front.w, smoothstep(18.0, 8.0, v.mid.w));
    VOut _e69 = o;
    gl_Position = _e69.pos;
    _vs2fs_location0 = _e69.world;
    _vs2fs_location1 = _e69.normal;
    _vs2fs_location2 = _e69.p;
    _vs2fs_location3 = _e69.title;
    _vs2fs_location4 = _e69.state;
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
    vec4 p;
    vec4 n;
    vec4 mid;
    vec4 up;
    vec4 front;
    vec4 title;
};
struct VOut {
    vec4 pos;
    vec3 world;
    vec3 normal;
    vec4 p;
    vec4 title;
    vec3 state;
};
const vec2 CELL = vec2(0.5, 0.25);
const vec2 SPREAD = vec2(1.1, 0.55);
const vec2 TIP = vec2(0.949, 0.315);
const float TITLE_AT = -0.02;
const float FLAT = 0.62;

layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec4 _vs2fs_location2;
smooth in vec4 _vs2fs_location3;
smooth in vec3 _vs2fs_location4;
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
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4);
    vec3 base = vec3(0.0);
    vec3 c = vec3(0.0);
    vec2 lean = vec2(0.0);
    vec3 n = normalize(i.normal);
    vec4 _e5 = _group_0_binding_0_fs.eye;
    vec3 v_1 = normalize((_e5.xyz - i.world));
    vec4 _e12 = _group_0_binding_0_fs.sun_dir;
    vec3 l = _e12.xyz;
    float night = _group_0_binding_0_fs.env.y;
    vec3 vx = normalize((vec3(-(v_1.y), v_1.x, 0.0) + vec3(1e-5, 0.0, 0.0)));
    vec3 vy = cross(v_1, vx);
    float nv = clamp(dot(n, v_1), 0.0, 1.0);
    vec2 round_ = vec2(atan(i.p.x, max(i.p.z, 0.0001)), ((asin(clamp(i.p.y, -1.0, 1.0)) - -0.020001333) - 0.32045665));
    vec2 level = vec2(i.p.x, (((i.p.y * 0.949) - (i.p.z * 0.315)) - TITLE_AT));
    vec2 at = (mix(round_, level, FLAT) / SPREAD);
    vec2 cell = (i.title.xy + (((vec2(at.x, -(at.y)) * 0.5) + vec2(0.5)) * CELL));
    vec4 sheet = texture(_group_1_binding_0_fs, vec2(clamp(cell, (i.title.xy + vec2(0.002)), ((i.title.xy + CELL) - vec2(0.002)))), -0.6);
    float channel = floor((i.title.z + 0.5));
    float ink = ((channel < 0.5) ? sheet.x : ((channel < 1.5) ? sheet.y : ((channel < 2.5) ? sheet.z : sheet.w)));
    float title = (((ink * i.title.w) * step(max(abs(at.x), abs(at.y)), 1.0)) * step(0.0, i.p.z));
    float neck = clamp(i.p.w, 0.0, 1.0);
    vec3 red = mix(vec3(0.77, 0.052, 0.035), vec3(1.0, 0.42, 0.03), i.state.y);
    float thick = pow((1.0 - nv), 1.7);
    base = (red * mix(vec3(1.0), vec3(0.5, 0.26, 0.34), max(min((thick * 1.25), 1.0), (neck * 0.75))));
    vec3 _e171 = base;
    base = mix(_e171, vec3(1.0, 0.92, 0.76), title);
    float nl = dot(n, l);
    float key = (pow(clamp(((nl + 0.6) / 1.6), 0.0, 1.0), 1.9) * 1.04);
    float through = (pow(clamp(((dot(-(n), l) * 0.5) + 0.62), 0.0, 1.0), 2.0) * (1.0 - (0.6 * neck)));
    vec4 _e207 = _group_0_binding_0_fs.bounce_color;
    vec4 _e211 = _group_0_binding_0_fs.sky_color;
    vec3 sky = mix(_e207.xyz, _e211.xyz, ((n.z * 0.5) + 0.5));
    float under = mix(0.62, 1.0, smoothstep(-0.9, 0.5, dot(n, vy)));
    vec3 _e226 = base;
    vec4 _e229 = _group_0_binding_0_fs.sun_color;
    c = (_e226 * ((_e229.xyz * (vec3(key) + ((through * 0.3) * vec3(1.0, 0.55, 0.4)))) + (sky * under)));
    vec3 _e245 = c;
    vec3 _e246 = base;
    float _e250 = _group_0_binding_0_fs.signs.x;
    vec4 _e257 = _group_0_binding_0_fs.street;
    c = (_e245 + ((_e246 * (vec3((_e250 * mix(0.75, 2.2, title))) + ((_e257.xyz * 1.2) * smoothstep(0.7, -0.9, n.z)))) * night));
    vec3 _e271 = c;
    c = (_e271 + ((((red * vec3(1.0, 1.5, 1.5)) * 1.3) * i.state.z) * night));
    vec3 h = normalize((l + v_1));
    lean = vec2(dot(h, vx), dot(h, vy));
    vec2 _e290 = lean;
    vec2 _e291 = lean;
    lean = (_e290 * min(1.0, (0.5 / max(length(_e291), 0.001))));
    vec2 _e300 = lean;
    if ((length(_e300) < 0.3)) {
        lean = vec2(-0.34, 0.36);
    }
    vec2 s = vec2(dot(n, vx), dot(n, vy));
    vec2 _e310 = lean;
    vec2 q = (s - _e310);
    vec2 _e312 = lean;
    vec2 along = normalize((_e312 + vec2(0.0001, 0.0)));
    vec2 w_1 = vec2(dot(q, along), dot(q, vec2(-(along.y), along.x)));
    vec2 e = (abs(vec2((w_1.x + ((w_1.y * w_1.y) * 0.9)), w_1.y)) - vec2(0.035, 0.15));
    float far = (length(max(e, vec2(0.0))) + min(max(e.x, e.y), 0.0));
    vec4 _e351 = _group_0_binding_0_fs.sun_color;
    float bright = ((max(dot(_e351.xyz, vec3(0.3, 0.6, 0.1)), 0.0) * 0.5) + 0.1);
    vec3 _e364 = c;
    c = (_e364 + ((((vec3(1.0, 0.9, 0.84) * bright) * (1.0 - neck)) * (1.0 - (0.8 * title))) * ((0.34 * smoothstep(0.13, -0.05, far)) + (0.17 * exp((-(dot(q, q)) * 6.0))))));
    vec2 _e393 = lean;
    vec2 r = (s + (_e393 * 1.45));
    vec3 _e397 = c;
    c = (_e397 + ((((vec3(1.0, 0.8, 0.7) * bright) * (1.0 - neck)) * 0.1) * exp((-(dot(r, r)) * 22.0))));
    vec3 film = (vec3(0.5) + (0.5 * cos((6.2832 * (((vec3(0.0, 0.3, 0.62) + vec3((1.7 * nv))) + vec3((0.35 * s.y))) - vec3((0.2 * s.x)))))));
    float turn = atan(s.y, s.x);
    float patchy = (0.12 + (0.88 * smoothstep(-0.5, 0.9, ((0.7 * sin(((turn * 2.0) + 0.9))) + (0.45 * sin(((turn * 3.0) - 1.7)))))));
    vec3 _e466 = c;
    c = (_e466 + (((((((film * patchy) * vec3(0.5, 0.8, 0.95)) * smoothstep(0.9, 0.35, nv)) * smoothstep(0.0, 0.3, nv)) * (1.0 - neck)) * (1.0 - title)) * mix(0.1, 0.045, night)));
    vec3 _e492 = c;
    vec4 _e495 = _group_0_binding_0_fs.sky_color;
    c = (_e492 + ((_e495.xyz * pow((1.0 - nv), 4.0)) * 0.12));
    vec3 _e505 = c;
    vec3 _e506 = c;
    vec3 _e513 = c;
    c = ((_e505 * (vec3(1.0) + (_e506 * 0.1))) / (vec3(1.0) + (_e513 * 0.42)));
    vec3 _e520 = c;
    c = (pow(max(_e520, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e529 = c;
    vec3 _e536 = c;
    float _e540 = _group_0_binding_0_fs.near.w;
    c = max(mix(vec3(dot(_e529, vec3(0.3, 0.59, 0.11))), _e536, _e540), vec3(0.0));
    vec3 _e545 = c;
    float grey = dot(_e545, vec3(0.3, 0.59, 0.11));
    vec3 _e551 = c;
    float _e566 = _group_0_binding_0_fs.sky.w;
    c = mix(_e551, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), (_e566 * 0.55));
    vec3 _e570 = c;
    c = mix(_e570, (vec3(1.0, 0.945, 0.835) * mix(1.0, 0.93, night)), (title * 0.72));
    float solid = (max(max(mix(mix(0.88, 0.92, night), 0.99, min((thick * 1.3), 1.0)), neck), title) * i.state.x);
    vec3 _e596 = c;
    _fs2p_location0 = (vec4(min(_e596, vec3(1.0)), 1.0) * solid);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_0_fs`,slot:0}]},balloon_string:{glsl:{vs:`#version 300 es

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
    float half_width;
    vec4 color;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec2 _p2vs_location1;
layout(location = 2) in float _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
smooth out vec2 _vs2fs_location0;
smooth out float _vs2fs_location1;
smooth out vec4 _vs2fs_location2;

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
    float half_width = _p2vs_location2;
    vec4 color = _p2vs_location3;
    VOut o = VOut(vec4(0.0), vec2(0.0), 0.0, vec4(0.0));
    float _e10 = _group_0_binding_0_vs.viewport.x;
    float _e20 = _group_0_binding_0_vs.viewport.y;
    o.pos = vec4((((pos.x / _e10) * 2.0) - 1.0), (1.0 - ((pos.y / _e20) * 2.0)), 0.0, 1.0);
    o.at = at;
    o.half_width = half_width;
    o.color = color;
    VOut _e32 = o;
    gl_Position = _e32.pos;
    _vs2fs_location0 = _e32.at;
    _vs2fs_location1 = _e32.half_width;
    _vs2fs_location2 = _e32.color;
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
    float half_width;
    vec4 color;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

smooth in vec2 _vs2fs_location0;
smooth in float _vs2fs_location1;
smooth in vec4 _vs2fs_location2;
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
    float _e4 = _group_0_binding_0_fs.params.z;
    float soft = (0.5 / _e4);
    float line = clamp((((i.half_width + soft) - abs(i.at.x)) / (2.0 * soft)), 0.0, 1.0);
    float shade = pow(clamp((1.0 - dot(i.at, i.at)), 0.0, 1.0), 1.5);
    float round_ = mix(0.8, 1.12, clamp((1.0 - (abs(i.at.x) / max((i.half_width + soft), 0.001))), 0.0, 1.0));
    float edge = (0.42 * clamp(((((i.half_width + 0.7) + soft) - abs(i.at.x)) / (2.0 * soft)), 0.0, 1.0));
    float on = ((i.half_width > 0.0) ? (edge + (line * (1.0 - edge))) : shade);
    float _e80 = _group_0_binding_0_fs.env.y;
    vec3 c = ((i.color.xyz * ((i.half_width > 0.0) ? round_ : 1.0)) * mix(1.0, 0.78, _e80));
    if ((i.half_width > 0.0)) {
        _fs2p_location0 = ((vec4(mix(vec3(0.3, 0.14, 0.12), min(c, vec3(1.0)), (line / max(on, 0.001))), 1.0) * on) * i.color.w);
        return;
    }
    _fs2p_location0 = ((vec4(c, 1.0) * on) * i.color.w);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[]},berth:{glsl:{vs:`#version 300 es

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

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[]},cabin:{glsl:{vs:`#version 300 es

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
    vec2 corner;
    vec4 place;
    vec4 state;
    vec4 tint;
    vec4 clay;
    vec4 dash;
};
struct VOut {
    vec4 pos;
    vec2 at;
    vec4 place;
    vec4 state;
    vec4 tint;
    vec4 dash;
    vec4 clay;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec4 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
layout(location = 5) in vec4 _p2vs_location5;
layout(location = 4) in vec4 _p2vs_location4;
smooth out vec2 _vs2fs_location0;
flat out vec4 _vs2fs_location1;
flat out vec4 _vs2fs_location2;
flat out vec4 _vs2fs_location3;
flat out vec4 _vs2fs_location4;
flat out vec4 _vs2fs_location5;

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

float rbox(vec2 p_4, vec2 half_, float r) {
    vec2 b_1 = ((abs(p_4) - half_) + vec2(r));
    return ((length(max(b_1, vec2(0.0))) + min(max(b_1.x, b_1.y), 0.0)) - r);
}

float smax(float a, float b, float k) {
    float h = (max((k - abs((a - b))), 0.0) / k);
    return (max(a, b) + (((h * h) * k) * 0.25));
}

float glass(vec2 p_5, vec2 half_1, float s, vec4 dash) {
    float wide = dash.w;
    float near = smoothstep(0.35, 0.95, s);
    float side = mix((half_1.x * 0.2), (mix(8.0, 11.0, wide) * s), near);
    float top = mix((half_1.y * 0.34), (mix(11.0, 9.0, wide) * s), near);
    float sill = mix((half_1.y * 0.86), (dash.z * s), near);
    float r_1 = (mix(60.0, 120.0, wide) * s);
    float x = (p_5.x / half_1.x);
    vec2 q = vec2(p_5.x, (p_5.y + ((((x * x) * mix(8.0, 9.0, wide)) * s) * step(0.0, p_5.y))));
    float _e71 = rbox((q - vec2(0.0, ((sill - top) * 0.5))), vec2((half_1.x - side), (half_1.y - ((sill + top) * 0.5))), min(r_1, (min(half_1.x, half_1.y) * 0.7)));
    float _e84 = rbox((p_5 + vec2(0.0, half_1.y)), ((vec2(dash.x, dash.y) * s) * near), ((30.0 * s) * near));
    float _e88 = smax(_e71, -(_e84), (44.0 * s));
    return _e88;
}

vec2 strut(vec2 p_6, vec2 half_2) {
    vec2 a_1 = vec2((half_2.x * 0.66), half_2.y);
    vec2 b_2 = vec2((half_2.x * 0.93), -(half_2.y));
    vec2 q_1 = vec2(abs(p_6.x), p_6.y);
    vec2 d_1 = normalize((b_2 - a_1));
    float bow = (((16.0 * (1.0 - ((q_1.y / half_2.y) * (q_1.y / half_2.y)))) * half_2.y) / 400.0);
    float off = ((((q_1.x - a_1.x) * d_1.y) - ((q_1.y - a_1.y) * d_1.x)) + bow);
    return vec2(off, sign(p_6.x));
}

vec3 lit(vec3 base_1, vec3 n_1, float shine, float inside) {
    vec3 c_1 = vec3(0.0);
    vec3 l = vec3(-0.4583529, 0.65763676, 0.59785163);
    float key = pow(clamp(((dot(n_1, l) + 0.3) / 1.3), 0.0, 1.0), 1.25);
    vec4 _e20 = _group_0_binding_0_vs.bounce_color;
    vec4 _e24 = _group_0_binding_0_vs.sky_color;
    vec3 sky = mix(_e20.xyz, _e24.xyz, ((n_1.y * 0.5) + 0.5));
    float night = _group_0_binding_0_vs.env.y;
    vec4 _e38 = _group_0_binding_0_vs.sun_color;
    c_1 = (base_1 * (((_e38.xyz * key) * 0.72) + (sky * 0.8)));
    vec3 _e48 = c_1;
    c_1 = (_e48 + ((((base_1 * vec3(1.0, 0.66, 0.36)) * (0.5 + (0.35 * max(-(n_1.y), 0.0)))) * night) * inside));
    vec3 h_1 = normalize((l + vec3(0.0, 0.0, 1.0)));
    vec3 _e72 = c_1;
    vec4 _e75 = _group_0_binding_0_vs.sun_color;
    c_1 = (_e72 + ((_e75.xyz * shine) * pow(max(dot(n_1, h_1), 0.0), 14.0)));
    vec3 _e85 = c_1;
    vec3 _e86 = c_1;
    vec3 _e93 = c_1;
    c_1 = ((_e85 * (vec3(1.0) + (_e86 * 0.1))) / (vec3(1.0) + (_e93 * 0.42)));
    vec3 _e100 = c_1;
    c_1 = (pow(max(_e100, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e109 = c_1;
    return min(_e109, vec3(1.0));
}

vec4 over(vec4 c_2, vec4 under) {
    return (c_2 + (under * (1.0 - c_2.w)));
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location5, _p2vs_location4);
    VOut o = VOut(vec4(0.0), vec2(0.0), vec4(0.0), vec4(0.0), vec4(0.0), vec4(0.0), vec4(0.0));
    o.pos = vec4(v.corner, 0.0, 1.0);
    vec4 _e22 = _group_0_binding_0_vs.viewport;
    vec2 q_2 = ((vec2(((v.corner.x * 0.5) + 0.5), (0.5 - (v.corner.y * 0.5))) * _e22.xy) - v.place.xy);
    float c_3 = cos(v.state.y);
    float s_1 = sin(v.state.y);
    o.at = vec2(((q_2.x * c_3) + (q_2.y * s_1)), ((q_2.x * s_1) - (q_2.y * c_3)));
    o.place = v.place;
    o.state = v.state;
    o.tint = v.tint;
    o.dash = v.dash;
    o.clay = v.clay;
    VOut _e56 = o;
    gl_Position = _e56.pos;
    _vs2fs_location0 = _e56.at;
    _vs2fs_location1 = _e56.place;
    _vs2fs_location2 = _e56.state;
    _vs2fs_location3 = _e56.tint;
    _vs2fs_location4 = _e56.dash;
    _vs2fs_location5 = _e56.clay;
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
    vec2 corner;
    vec4 place;
    vec4 state;
    vec4 tint;
    vec4 clay;
    vec4 dash;
};
struct VOut {
    vec4 pos;
    vec2 at;
    vec4 place;
    vec4 state;
    vec4 tint;
    vec4 dash;
    vec4 clay;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

smooth in vec2 _vs2fs_location0;
flat in vec4 _vs2fs_location1;
flat in vec4 _vs2fs_location2;
flat in vec4 _vs2fs_location3;
flat in vec4 _vs2fs_location4;
flat in vec4 _vs2fs_location5;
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

float rbox(vec2 p_4, vec2 half_, float r) {
    vec2 b_1 = ((abs(p_4) - half_) + vec2(r));
    return ((length(max(b_1, vec2(0.0))) + min(max(b_1.x, b_1.y), 0.0)) - r);
}

float smax(float a, float b, float k) {
    float h = (max((k - abs((a - b))), 0.0) / k);
    return (max(a, b) + (((h * h) * k) * 0.25));
}

float glass(vec2 p_5, vec2 half_1, float s, vec4 dash) {
    float wide = dash.w;
    float near = smoothstep(0.35, 0.95, s);
    float side = mix((half_1.x * 0.2), (mix(8.0, 11.0, wide) * s), near);
    float top = mix((half_1.y * 0.34), (mix(11.0, 9.0, wide) * s), near);
    float sill = mix((half_1.y * 0.86), (dash.z * s), near);
    float r_1 = (mix(60.0, 120.0, wide) * s);
    float x = (p_5.x / half_1.x);
    vec2 q = vec2(p_5.x, (p_5.y + ((((x * x) * mix(8.0, 9.0, wide)) * s) * step(0.0, p_5.y))));
    float _e71 = rbox((q - vec2(0.0, ((sill - top) * 0.5))), vec2((half_1.x - side), (half_1.y - ((sill + top) * 0.5))), min(r_1, (min(half_1.x, half_1.y) * 0.7)));
    float _e84 = rbox((p_5 + vec2(0.0, half_1.y)), ((vec2(dash.x, dash.y) * s) * near), ((30.0 * s) * near));
    float _e88 = smax(_e71, -(_e84), (44.0 * s));
    return _e88;
}

vec2 strut(vec2 p_6, vec2 half_2) {
    vec2 a_1 = vec2((half_2.x * 0.66), half_2.y);
    vec2 b_2 = vec2((half_2.x * 0.93), -(half_2.y));
    vec2 q_1 = vec2(abs(p_6.x), p_6.y);
    vec2 d_1 = normalize((b_2 - a_1));
    float bow = (((16.0 * (1.0 - ((q_1.y / half_2.y) * (q_1.y / half_2.y)))) * half_2.y) / 400.0);
    float off = ((((q_1.x - a_1.x) * d_1.y) - ((q_1.y - a_1.y) * d_1.x)) + bow);
    return vec2(off, sign(p_6.x));
}

vec3 lit(vec3 base_1, vec3 n_1, float shine, float inside) {
    vec3 c_1 = vec3(0.0);
    vec3 l = vec3(-0.4583529, 0.65763676, 0.59785163);
    float key = pow(clamp(((dot(n_1, l) + 0.3) / 1.3), 0.0, 1.0), 1.25);
    vec4 _e20 = _group_0_binding_0_fs.bounce_color;
    vec4 _e24 = _group_0_binding_0_fs.sky_color;
    vec3 sky = mix(_e20.xyz, _e24.xyz, ((n_1.y * 0.5) + 0.5));
    float night = _group_0_binding_0_fs.env.y;
    vec4 _e38 = _group_0_binding_0_fs.sun_color;
    c_1 = (base_1 * (((_e38.xyz * key) * 0.72) + (sky * 0.8)));
    vec3 _e48 = c_1;
    c_1 = (_e48 + ((((base_1 * vec3(1.0, 0.66, 0.36)) * (0.5 + (0.35 * max(-(n_1.y), 0.0)))) * night) * inside));
    vec3 h_1 = normalize((l + vec3(0.0, 0.0, 1.0)));
    vec3 _e72 = c_1;
    vec4 _e75 = _group_0_binding_0_fs.sun_color;
    c_1 = (_e72 + ((_e75.xyz * shine) * pow(max(dot(n_1, h_1), 0.0), 14.0)));
    vec3 _e85 = c_1;
    vec3 _e86 = c_1;
    vec3 _e93 = c_1;
    c_1 = ((_e85 * (vec3(1.0) + (_e86 * 0.1))) / (vec3(1.0) + (_e93 * 0.42)));
    vec3 _e100 = c_1;
    c_1 = (pow(max(_e100, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e109 = c_1;
    return min(_e109, vec3(1.0));
}

vec4 over(vec4 c_2, vec4 under) {
    return (c_2 + (under * (1.0 - c_2.w)));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5);
    vec4 out_ = vec4(0.0);
    bool local = false;
    vec2 g = vec2(0.0);
    vec3 n = vec3(0.0);
    vec3 base = vec3(0.0);
    vec3 c = vec3(0.0);
    vec2 p_7 = i.at;
    float s_1 = i.state.x;
    vec2 half_3 = mix(((vec2(1.12, 1.0) * min(i.place.z, i.place.w)) * 0.5), (i.place.zw * 0.5), smoothstep(0.42, 0.92, s_1));
    float wide_1 = i.dash.w;
    float shut = i.state.w;
    float _e29 = glass(p_7, (half_3 * s_1), s_1, i.dash);
    float _e33 = _group_0_binding_0_fs.params.z;
    float e = (1.0 / _e33);
    vec3 tint = i.tint.xyz;
    float _e52 = rbox(p_7, ((half_3 * s_1) * mix(1.0, 1.5, smoothstep(0.35, 1.0, s_1))), ((min(half_3.x, half_3.y) * s_1) * 0.98));
    float whole = clamp((0.5 - (_e52 / e)), 0.0, 1.0);
    if ((whole <= 0.0)) {
        _fs2p_location0 = vec4(0.0);
        return;
    }
    if ((_e29 < e)) {
        float up = clamp((((p_7.y / (half_3.y * s_1)) * 0.5) + 0.5), 0.0, 1.0);
        float gleam = (smoothstep(0.1, 0.0, abs((((p_7.x / (half_3.x * s_1)) + 0.36) - (0.22 * up)))) * smoothstep(0.35, 0.75, up));
        float _e113 = _group_0_binding_0_fs.env.y;
        vec3 pane = (mix(vec3(0.105, 0.145, 0.185), vec3(0.3, 0.41, 0.5), (((up * up) * 0.8) + (gleam * 0.5))) * (1.0 - (0.55 * _e113)));
        float dark = (shut * 0.94);
        vec4 glassy = vec4((pane * dark), dark);
        vec2 hub = vec2(p_7.x, (((p_7.y - half_3.y) - (0.2 * half_3.y)) * 3.1));
        float r_2 = (length(hub) / ((half_3.x * 1.02) + (half_3.y * 0.18)));
        float turn = ((atan(hub.y, hub.x) * 1.5) + (i.tint.w * 9.42478));
        float blade = pow(abs(cos(turn)), 22.0);
        float sweep = ((((0.045 + (0.17 * blade)) * smoothstep(1.0, 0.94, r_2)) * smoothstep(0.1, 0.35, r_2)) * s_1);
        out_ = vec4((vec3(0.13, 0.11, 0.13) * sweep), sweep);
        float shade = ((0.3 * exp((_e29 / (15.0 * s_1)))) + (0.1 * exp((_e29 / (70.0 * s_1)))));
        vec4 _e195 = out_;
        vec4 _e196 = over(glassy, _e195);
        vec4 _e197 = over(vec4((vec3(0.09, 0.06, 0.08) * shade), shade), _e196);
        out_ = _e197;
        if ((wide_1 > 0.5)) {
            local = (s_1 > 0.5);
        } else {
            local = false;
        }
        bool _e205 = local;
        if (_e205) {
            vec2 _e207 = strut(p_7, (half_3 * s_1));
            float w_1 = (4.2 * s_1);
            float shaded = (0.22 * exp((-(max((abs((_e207.x + ((3.0 * s_1) * _e207.y))) - w_1), 0.0)) / (6.0 * s_1))));
            vec4 _e233 = out_;
            vec4 _e234 = over(vec4((vec3(0.09, 0.06, 0.08) * shaded), shaded), _e233);
            out_ = _e234;
            float on = clamp((0.5 - ((abs(_e207.x) - w_1) / e)), 0.0, 1.0);
            if ((on > 0.0)) {
                float u = clamp((_e207.x / w_1), -1.0, 1.0);
                vec3 n_2 = vec3((((u * _e207.y) * 0.92) * -1.0), 0.12, sqrt(max((1.0 - ((u * u) * 0.85)), 0.05)));
                vec3 _e275 = lit(tint, normalize(vec3(-(n_2.x), n_2.y, n_2.z)), 0.05, 1.0);
                vec4 _e279 = out_;
                vec4 _e280 = over((vec4(_e275, 1.0) * on), _e279);
                out_ = _e280;
            }
        }
    }
    if ((_e29 > -(e))) {
        float _e289 = glass((p_7 + vec2(0.75, 0.0)), (half_3 * s_1), s_1, i.dash);
        float _e296 = glass((p_7 + vec2(0.0, 0.75)), (half_3 * s_1), s_1, i.dash);
        g = normalize((vec2((_e289 - _e29), (_e296 - _e29)) + vec2(1e-5)));
        float k_1 = (_e29 / s_1);
        float _e317 = rbox((p_7 + vec2(0.0, half_3.y)), (vec2(i.dash.x, i.dash.y) * s_1), (30.0 * s_1));
        float board = (_e317 / s_1);
        float rim = clamp(((k_1 - 3.0) / 12.0), 0.0, 1.0);
        float lean = (1.5 * pow((1.0 - rim), 1.6));
        vec2 _e332 = g;
        n = vec3((-(_e332) * lean), 1.0);
        vec3 _e338 = n;
        n = (_e338 + vec3((0.055 * sin(((p_7.x * 0.021) + (1.7 * sin((p_7.y * 0.017)))))), (0.055 * sin(((p_7.y * 0.026) + (1.3 * sin((p_7.x * 0.013)))))), 0.0));
        vec3 _e368 = n;
        n = (_e368 + (vec3(((p_7 / (half_3 * s_1)) * 1.5), 0.0) * shut));
        vec3 clay = mix(i.clay.xyz, tint, smoothstep(0.0, 0.5, shut));
        base = clay;
        float on_board = (smoothstep(-4.0, -10.0, board) * (1.0 - smoothstep(0.0, 0.2, shut)));
        float groove = (smoothstep(3.0, 0.4, abs((k_1 - 13.0))) * wide_1);
        vec3 _e400 = n;
        vec2 _e401 = g;
        n = (_e400 + vec3(((((_e401 * (k_1 - 13.0)) * 0.5) * groove) * on_board), 0.0));
        vec3 _e412 = base;
        base = mix(_e412, (clay * 0.86), ((smoothstep(15.0, 16.5, k_1) * on_board) * wide_1));
        vec3 _e421 = base;
        base = mix(_e421, tint, ((smoothstep(3.0, 2.0, abs((k_1 - 13.0))) * on_board) * wide_1));
        vec3 _e431 = base;
        base = mix(_e431, tint, ((smoothstep(1.7, 1.0, abs((k_1 - 5.0))) * (1.0 - wide_1)) * (1.0 - smoothstep(0.0, 0.2, shut))));
        vec3 _e448 = base;
        vec3 _e449 = n;
        vec3 _e456 = lit(_e448, normalize(_e449), 0.05, (1.0 - (0.9 * shut)));
        c = _e456;
        float tube = clamp((k_1 / 3.0), 0.0, 1.0);
        vec2 _e467 = g;
        vec3 _e481 = lit(vec3(0.055, 0.045, 0.055), normalize(vec3(((-(_e467) * (1.0 - (tube * 2.0))) * 1.2), 1.0)), 0.06, 1.0);
        vec3 _e482 = c;
        c = mix(_e481, _e482, smoothstep(2.6, 3.4, k_1));
        vec3 _e487 = c;
        vec4 _e497 = out_;
        vec4 _e498 = over((vec4(_e487, 1.0) * clamp((0.5 + (_e29 / e)), 0.0, 1.0)), _e497);
        out_ = _e498;
    }
    vec4 _e499 = out_;
    _fs2p_location0 = ((_e499 * whole) * i.state.z);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[]},edge:{glsl:{vs:`#version 300 es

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
        c = (_e75 + ((vec3(0.9, 1.0, 1.0) * lit) * mix(0.14, 0.035, _e84)));
        vec3 _e90 = c;
        float _e104 = _group_0_binding_0_fs.env.y;
        c = (_e90 + ((vec3(0.12) * smoothstep(0.62, 0.8, (lit + (_e35.x * 0.45)))) * (1.0 - (_e104 * 0.75))));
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
            c = (_e213 + ((mix(vec3(0.1, 0.12, 0.1), vec3(0.05, 0.1, 0.22), night) * flat_on) * (1.0 - _e225)));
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

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_4_fs`,slot:2},{name:`_group_1_binding_8_fs`,slot:4}]},flag:{glsl:{vs:`#version 300 es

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
    vec4 p;
    vec4 n;
    vec4 foot;
    vec4 up;
    vec4 front;
    vec4 title;
    vec4 cloth;
};
struct VOut {
    vec4 pos;
    vec3 world;
    vec3 normal;
    vec3 at;
    vec4 title;
    vec3 state;
    vec3 across;
    vec3 along;
};
const float HALF = 2.15;
const float NOTCH = 1.05;

layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(location = 0) in vec4 _p2vs_location0;
layout(location = 1) in vec4 _p2vs_location1;
layout(location = 2) in vec4 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
layout(location = 4) in vec4 _p2vs_location4;
layout(location = 5) in vec4 _p2vs_location5;
layout(location = 6) in vec4 _p2vs_location6;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec3 _vs2fs_location2;
smooth out vec4 _vs2fs_location3;
smooth out vec3 _vs2fs_location4;
smooth out vec3 _vs2fs_location5;
smooth out vec3 _vs2fs_location6;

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

float edge_at(vec2 p_4, float long_) {
    vec2 b = ((abs((p_4 - vec2((long_ * 0.5), 0.0))) - vec2((long_ * 0.5), HALF)) + vec2(0.42));
    float box = ((length(max(b, vec2(0.0))) + min(max(b.x, b.y), 0.0)) - 0.42);
    float cut = (((p_4.x - long_) + (NOTCH * (1.0 - (sqrt(((p_4.y * p_4.y) + 0.05)) / HALF)))) * 0.9);
    float k = clamp((0.5 + ((0.5 * (box - cut)) / 0.35)), 0.0, 1.0);
    return (mix(cut, box, k) + ((0.35 * k) * (1.0 - k)));
}

void main() {
    VIn v = VIn(_p2vs_location0, _p2vs_location1, _p2vs_location2, _p2vs_location3, _p2vs_location4, _p2vs_location5, _p2vs_location6);
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec3(0.0), vec3(0.0), vec3(0.0));
    vec3 q = vec3(0.0);
    vec3 n = vec3(0.0);
    vec3 across = vec3(0.0);
    vec3 along = vec3(0.0);
    vec3 up = v.up.xyz;
    vec3 front = v.front.xyz;
    vec3 right = cross(up, front);
    q = v.p.xyz;
    n = v.n.xyz;
    across = right;
    along = up;
    o.at = vec3(v.p.xy, v.p.w);
    if ((v.p.w > 3.5)) {
        float long_1 = (v.cloth.x * v.cloth.y);
        float s = (v.p.x * long_1);
        float _e41 = _group_0_binding_0_vs.sky.z;
        float free = (smoothstep(0.0, 0.55, v.p.x) * (0.75 + (0.35 * clamp(_e41, 0.0, 1.0))));
        float _e55 = _group_0_binding_0_vs.env.x;
        float wave = (((s * 0.86) - (_e55 * 2.3)) + v.cloth.z);
        float slope = ((0.46 * free) * cos(wave));
        q = vec3(s, (((v.cloth.w + (v.p.y * HALF)) + ((free * 0.2) * sin((wave + 0.5)))) - ((0.22 * v.p.x) * v.p.x)), ((free * 0.54) * sin(wave)));
        n = normalize(vec3(-(slope), 0.0, 1.0));
        across = normalize((right + (front * slope)));
        if ((v.p.w < 4.5)) {
            vec3 _e105 = q;
            q = (_e105 + vec3(0.02, -0.3, -0.25));
        }
        o.at = vec3((v.p.x * v.cloth.x), (v.p.y * HALF), v.p.w);
    }
    if ((v.p.w < 0.5)) {
        vec3 _e131 = q;
        o.world = (v.foot.xyz + ((vec3(_e131.xy, 0.0) * 2.3) * v.foot.w));
    } else {
        float _e145 = q.x;
        float _e148 = q.y;
        float _e152 = q.z;
        o.world = (v.foot.xyz + ((((right * _e145) + (up * _e148)) + (front * _e152)) * v.foot.w));
    }
    float _e161 = n.x;
    float _e164 = n.y;
    float _e168 = n.z;
    o.normal = (((right * _e161) + (up * _e164)) + (front * _e168));
    mat4x4 _e174 = _group_0_binding_0_vs.view_proj;
    vec3 _e176 = o.world;
    o.pos = (_e174 * vec4(_e176, 1.0));
    o.title = v.title;
    o.state = vec3(v.up.w, v.front.w, v.cloth.x);
    vec3 _e191 = across;
    o.across = _e191;
    vec3 _e193 = along;
    o.along = _e193;
    VOut _e194 = o;
    gl_Position = _e194.pos;
    _vs2fs_location0 = _e194.world;
    _vs2fs_location1 = _e194.normal;
    _vs2fs_location2 = _e194.at;
    _vs2fs_location3 = _e194.title;
    _vs2fs_location4 = _e194.state;
    _vs2fs_location5 = _e194.across;
    _vs2fs_location6 = _e194.along;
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
    vec4 p;
    vec4 n;
    vec4 foot;
    vec4 up;
    vec4 front;
    vec4 title;
    vec4 cloth;
};
struct VOut {
    vec4 pos;
    vec3 world;
    vec3 normal;
    vec3 at;
    vec4 title;
    vec3 state;
    vec3 across;
    vec3 along;
};
const float HALF = 2.15;
const float NOTCH = 1.05;

layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

uniform highp sampler2D _group_1_binding_0_fs;

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec3 _vs2fs_location2;
smooth in vec4 _vs2fs_location3;
smooth in vec3 _vs2fs_location4;
smooth in vec3 _vs2fs_location5;
smooth in vec3 _vs2fs_location6;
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

float edge_at(vec2 p_4, float long_) {
    vec2 b = ((abs((p_4 - vec2((long_ * 0.5), 0.0))) - vec2((long_ * 0.5), HALF)) + vec2(0.42));
    float box = ((length(max(b, vec2(0.0))) + min(max(b.x, b.y), 0.0)) - 0.42);
    float cut = (((p_4.x - long_) + (NOTCH * (1.0 - (sqrt(((p_4.y * p_4.y) + 0.05)) / HALF)))) * 0.9);
    float k = clamp((0.5 + ((0.5 * (box - cut)) / 0.35)), 0.0, 1.0);
    return (mix(cut, box, k) + ((0.35 * k) * (1.0 - k)));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3, _vs2fs_location4, _vs2fs_location5, _vs2fs_location6);
    vec3 n_1 = vec3(0.0);
    float cover = 1.0;
    float ink = 0.0;
    vec3 base = vec3(0.86, 0.7, 0.48);
    vec3 c = vec3(0.0);
    float part = i.at.z;
    float long_1 = i.state.z;
    vec2 p_5 = i.at.xy;
    float _e7 = edge_at(p_5, long_1);
    float _e8 = fwidth(_e7);
    float soft = max(_e8, 0.0001);
    vec2 em = vec2(((p_5.x - 0.85) / max(i.title.w, 0.001)), ((-(p_5.y) / 4.3) + 0.5));
    vec2 cell = vec2((em.x * i.title.z), (i.title.x + (clamp(em.y, 0.01, 0.99) * 0.25)));
    vec4 sheet = texture(_group_1_binding_0_fs, vec2(cell), -0.6);
    if ((part < 0.5)) {
        float shade = ((pow(clamp((1.0 - dot(p_5, p_5)), 0.0, 1.0), 1.4) * 0.5) * i.state.x);
        _fs2p_location0 = vec4((vec3(0.1, 0.07, 0.09) * shade), shade);
        return;
    }
    bool cloth = (part > 3.5);
    bool near = (part > 4.5);
    vec4 _e71 = _group_0_binding_0_fs.eye;
    vec3 v_1 = normalize((_e71.xyz - i.world));
    vec4 _e78 = _group_0_binding_0_fs.sun_dir;
    vec3 l = _e78.xyz;
    float night = _group_0_binding_0_fs.env.y;
    n_1 = normalize(i.normal);
    if ((part < 1.5)) {
        base = vec3(0.6, 0.36, 0.2);
    }
    if ((part > 2.5)) {
        base = vec3(0.92, 0.56, 0.12);
    }
    if (cloth) {
        cover = clamp((0.5 - (_e7 / soft)), 0.0, 1.0);
        float _e118 = edge_at((p_5 + vec2(0.04, 0.0)), long_1);
        float _e123 = edge_at((p_5 + vec2(0.0, 0.04)), long_1);
        vec2 g = (vec2((_e118 - _e7), (_e123 - _e7)) / vec2(0.04));
        float turn = smoothstep(-0.5, 0.0, _e7);
        vec3 _e131 = n_1;
        n_1 = normalize((_e131 + ((((i.across * g.x) + (i.along * g.y)) * turn) * 1.1)));
        vec3 _e144 = n_1;
        n_1 = normalize(((_e144 + ((i.across * 0.05) * sin(((p_5.x * 2.1) + (1.7 * sin((p_5.y * 1.3))))))) + ((i.along * 0.05) * sin(((p_5.y * 2.6) + (1.3 * sin((p_5.x * 1.1))))))));
        base = (mix(vec3(0.016, 0.215, 0.235), vec3(1.0, 0.42, 0.03), smoothstep(0.5, 1.0, i.state.y)) * (1.0 + ((2.6 * i.state.y) * step(i.state.y, 0.5))));
        if (near) {
            float channel = floor((i.title.y + 0.5));
            ink = ((((channel < 0.5) ? sheet.x : ((channel < 1.5) ? sheet.y : ((channel < 2.5) ? sheet.z : sheet.w))) * step(0.0, em.x)) * step(em.x, 1.0));
            vec3 _e230 = base;
            float _e235 = ink;
            base = mix(_e230, vec3(1.0, 0.92, 0.76), _e235);
        } else {
            vec3 _e237 = base;
            base = (_e237 * 0.42);
        }
    }
    vec3 _e240 = n_1;
    float key = (pow(clamp(((dot(_e240, l) + 0.35) / 1.35), 0.0, 1.0), 1.3) * 1.05);
    vec4 _e255 = _group_0_binding_0_fs.bounce_color;
    vec4 _e259 = _group_0_binding_0_fs.sky_color;
    float _e262 = n_1.z;
    vec3 sky = mix(_e255.xyz, _e259.xyz, ((_e262 * 0.5) + 0.5));
    vec3 _e268 = base;
    vec4 _e271 = _group_0_binding_0_fs.sun_color;
    c = (_e268 * ((_e271.xyz * key) + sky));
    vec3 _e277 = c;
    vec3 _e278 = base;
    float _e282 = _group_0_binding_0_fs.signs.x;
    float _e283 = ink;
    vec4 _e290 = _group_0_binding_0_fs.street;
    float _e295 = n_1.z;
    c = (_e277 + ((_e278 * (vec3((_e282 * mix(0.75, 2.2, _e283))) + ((_e290.xyz * 1.2) * smoothstep(0.7, -0.9, _e295)))) * night));
    vec3 h = normalize((l + v_1));
    vec3 _e307 = c;
    vec4 _e310 = _group_0_binding_0_fs.sun_color;
    vec3 _e314 = n_1;
    float _e321 = ink;
    c = (_e307 + (((_e310.xyz * 0.045) * pow(max(dot(_e314, h), 0.0), 9.0)) * (1.0 - _e321)));
    vec3 _e326 = c;
    vec3 _e327 = c;
    vec3 _e334 = c;
    c = ((_e326 * (vec3(1.0) + (_e327 * 0.1))) / (vec3(1.0) + (_e334 * 0.42)));
    vec3 _e341 = c;
    c = (pow(max(_e341, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e350 = c;
    vec3 _e357 = c;
    float _e361 = _group_0_binding_0_fs.near.w;
    c = max(mix(vec3(dot(_e350, vec3(0.3, 0.59, 0.11))), _e357, _e361), vec3(0.0));
    vec3 _e366 = c;
    float grey = dot(_e366, vec3(0.3, 0.59, 0.11));
    vec3 _e372 = c;
    float _e387 = _group_0_binding_0_fs.sky.w;
    c = mix(_e372, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), (_e387 * 0.55));
    vec3 _e391 = c;
    float _e400 = ink;
    c = mix(_e391, (vec3(1.0, 0.945, 0.835) * mix(1.0, 0.93, night)), (_e400 * 0.72));
    vec3 _e404 = c;
    float _e410 = cover;
    _fs2p_location0 = ((vec4(min(_e404, vec3(1.0)), 1.0) * _e410) * i.state.x);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_0_fs`,slot:0}]},ghost:{glsl:{vs:`#version 300 es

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
    bool local_7 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_6 = (_e1.x <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e16 = local_6;
    if (!(_e16)) {
        local_7 = (_e4 <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e23 = local_7;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_vs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_4;
    p_4 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_4.x;
        float _e113 = p_4.y;
        float _e115 = p_4.z;
        float _e119 = p_4.z;
        float _e121 = p_4.y;
        float _e125 = p_4.x;
        p_4 = vec3(_e111, (_e113 - (_e115 * r)), (((_e119 + (_e121 * r)) + (_e125 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_4.z;
            float _e144 = p_4.y;
            p_4.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_4;
                float _e169 = p_4.z;
                p_4 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e182 = p_4;
                    float _e191 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e182 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e202 = p_4.z;
    p_4.z = (_e202 + v_4.iextra.x);
    float c_1 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    float _e223 = p_4.x;
    float _e226 = p_4.y;
    xy = (_e214 + vec2(((_e216 * c_1) - (_e219 * s_1)), ((_e223 * s_1) + (_e226 * c_1))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy;
        float _e247 = p_4.z;
        float _e254 = _group_0_binding_0_vs.sky.z;
        xy = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy;
    float _e259 = p_4.z;
    return vec3(_e257, _e259);
}

float cut_height(VIn v_5) {
    bool local_8 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_8 = (v_5.idims.z <= 0.0);
    } else {
        local_8 = true;
    }
    bool _e15 = local_8;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_9 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_9 = (v_6.idims.z <= 0.0);
    } else {
        local_9 = true;
    }
    bool _e15 = local_9;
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
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_11 = (v_9.anchor.w < 0.004);
        } else {
            local_11 = false;
        }
        bool _e22 = local_11;
        if (_e22) {
            local_12 = (v_9.color.w < 0.5);
        } else {
            local_12 = false;
        }
        bool _e30 = local_12;
        if (_e30) {
            local_13 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_13 = false;
        }
        bool _e39 = local_13;
        if (_e39) {
            local_14 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_14 = false;
        }
        bool _e48 = local_14;
        local_10 = _e48;
    } else {
        local_10 = true;
    }
    bool _e50 = local_10;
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
    bool local_7 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_6 = (_e1.x <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e16 = local_6;
    if (!(_e16)) {
        local_7 = (_e4 <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e23 = local_7;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_fs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_fs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_4;
    p_4 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_fs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_4.x;
        float _e113 = p_4.y;
        float _e115 = p_4.z;
        float _e119 = p_4.z;
        float _e121 = p_4.y;
        float _e125 = p_4.x;
        p_4 = vec3(_e111, (_e113 - (_e115 * r)), (((_e119 + (_e121 * r)) + (_e125 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_4.z;
            float _e144 = p_4.y;
            p_4.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_4;
                float _e169 = p_4.z;
                p_4 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e182 = p_4;
                    float _e191 = _group_0_binding_1_fs.size.x;
                    p_4 = (_e182 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e202 = p_4.z;
    p_4.z = (_e202 + v_4.iextra.x);
    float c_1 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    float _e223 = p_4.x;
    float _e226 = p_4.y;
    xy = (_e214 + vec2(((_e216 * c_1) - (_e219 * s_1)), ((_e223 * s_1) + (_e226 * c_1))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy;
        float _e247 = p_4.z;
        float _e254 = _group_0_binding_0_fs.sky.z;
        xy = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy;
    float _e259 = p_4.z;
    return vec3(_e257, _e259);
}

float cut_height(VIn v_5) {
    bool local_8 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_8 = (v_5.idims.z <= 0.0);
    } else {
        local_8 = true;
    }
    bool _e15 = local_8;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_fs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_9 = false;
    float _e4 = _group_0_binding_0_fs.tide.x;
    if (!((_e4 == 0.0))) {
        local_9 = (v_6.idims.z <= 0.0);
    } else {
        local_9 = true;
    }
    bool _e15 = local_9;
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
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    bool local_14 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_11 = (v_9.anchor.w < 0.004);
        } else {
            local_11 = false;
        }
        bool _e22 = local_11;
        if (_e22) {
            local_12 = (v_9.color.w < 0.5);
        } else {
            local_12 = false;
        }
        bool _e30 = local_12;
        if (_e30) {
            local_13 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_13 = false;
        }
        bool _e39 = local_13;
        if (_e39) {
            local_14 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_14 = false;
        }
        bool _e48 = local_14;
        local_10 = _e48;
    } else {
        local_10 = true;
    }
    bool _e50 = local_10;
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

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_0_fs`,slot:0},{name:`_group_1_binding_2_fs`,slot:1},{name:`_group_1_binding_4_fs`,slot:2}]},ibx:{glsl:{vs:`#version 300 es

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
    vec3 world;
    vec3 normal;
    vec4 about;
    vec2 ground;
};
layout(std140) uniform UB0_vs { Frame _group_0_binding_0_vs; };

layout(std140) uniform UB1_vs { Draw _group_0_binding_1_vs; };

uniform highp sampler2D _group_1_binding_6_vs;

layout(location = 0) in vec2 _p2vs_location0;
layout(location = 1) in vec3 _p2vs_location1;
layout(location = 2) in vec3 _p2vs_location2;
layout(location = 3) in vec4 _p2vs_location3;
smooth out vec3 _vs2fs_location0;
smooth out vec3 _vs2fs_location1;
smooth out vec4 _vs2fs_location2;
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

float hash(float p_5) {
    return fract((sin((p_5 * 127.1)) * 43758.547));
}

vec2 gleam(float at, float across, float apart) {
    float t = _group_0_binding_0_vs.env.x;
    float d_1 = (abs((fract((((at / apart) + (across * 0.05)) - (t * 0.085))) - 0.5)) * 2.0);
    return vec2(pow((1.0 - d_1), 3.0), (1.0 - smoothstep(0.15, 0.9, (d_1 + (0.12 * sin((((at / apart) * 17.0) + (t * 0.21))))))));
}

float glints(float at_1, float across_1, float wide, float ppm) {
    float long_ = exp2(ceil(log2((15.0 / max(ppm, 1e-5)))));
    float id = floor((at_1 / long_));
    float _e13 = hash(id);
    float _e16 = hash((id + 31.7));
    float _e19 = hash((id + 77.1));
    vec3 h = vec3(_e13, _e16, _e19);
    vec2 p_6 = vec2(((((fract((at_1 / long_)) - 0.2) - (0.6 * h.x)) * long_) * ppm), ((across_1 - ((h.y - 0.5) * 1.1)) * wide));
    float _e42 = _group_0_binding_0_vs.env.x;
    float on = pow((0.5 + (0.5 * sin(((_e42 * (0.35 + (0.4 * h.z))) + (h.z * 41.0))))), 3.5);
    float star = ((exp((-(dot(p_6, p_6)) * 0.8)) + (0.7 * exp(((-(abs(p_6.x)) * 0.55) - (abs(p_6.y) * 2.6))))) + (0.7 * exp(((-(abs(p_6.y)) * 0.55) - (abs(p_6.x) * 2.6)))));
    return ((min(star, 1.0) * on) * smoothstep(2.0, 4.0, wide));
}

void main() {
    vec2 pos = _p2vs_location0;
    vec3 ext = _p2vs_location1;
    vec3 normal = _p2vs_location2;
    vec4 about = _p2vs_location3;
    VOut o = VOut(vec4(0.0), vec3(0.0), vec3(0.0), vec4(0.0), vec2(0.0));
    vec3 w = vec3(0.0);
    vec2 _e5 = tile_to_world(pos);
    float _e6 = height_at(_e5);
    w = vec3(_e5, _e6);
    float _e12 = _group_0_binding_1_vs.misc.x;
    if ((_e12 == 2.0)) {
        vec3 _e15 = w;
        float _e20 = _group_0_binding_1_vs.misc.y;
        w = (_e15 + vec3((ext.xy * _e20), 0.3));
        vec3 _e25 = w;
        vec4 _e28 = _group_0_binding_0_vs.sun_dir;
        float _e33 = _group_0_binding_0_vs.sun_dir.z;
        float _e43 = _group_0_binding_1_vs.size.x;
        float _e50 = _group_0_binding_0_vs.env.y;
        w = (_e25 - (((vec3((_e28.xy / vec2(max(_e33, 0.3))), 0.0) * _e43) * 0.9) * (1.0 - _e50)));
    } else {
        vec3 _e55 = w;
        float _e59 = _group_0_binding_1_vs.size.x;
        w = (_e55 + (ext * _e59));
    }
    vec3 _e63 = w;
    o.world = _e63;
    o.ground = _e5;
    o.normal = normal;
    o.about = about;
    mat4x4 _e70 = _group_0_binding_0_vs.view_proj;
    vec3 _e71 = w;
    o.pos = (_e70 * vec4(_e71, 1.0));
    VOut _e75 = o;
    gl_Position = _e75.pos;
    _vs2fs_location0 = _e75.world;
    _vs2fs_location1 = _e75.normal;
    _vs2fs_location2 = _e75.about;
    _vs2fs_location3 = _e75.ground;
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
    vec3 world;
    vec3 normal;
    vec4 about;
    vec2 ground;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in vec3 _vs2fs_location0;
smooth in vec3 _vs2fs_location1;
smooth in vec4 _vs2fs_location2;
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

float hash(float p_5) {
    return fract((sin((p_5 * 127.1)) * 43758.547));
}

vec2 gleam(float at, float across, float apart) {
    float t = _group_0_binding_0_fs.env.x;
    float d_1 = (abs((fract((((at / apart) + (across * 0.05)) - (t * 0.085))) - 0.5)) * 2.0);
    return vec2(pow((1.0 - d_1), 3.0), (1.0 - smoothstep(0.15, 0.9, (d_1 + (0.12 * sin((((at / apart) * 17.0) + (t * 0.21))))))));
}

float glints(float at_1, float across_1, float wide, float ppm) {
    float long_ = exp2(ceil(log2((15.0 / max(ppm, 1e-5)))));
    float id = floor((at_1 / long_));
    float _e13 = hash(id);
    float _e16 = hash((id + 31.7));
    float _e19 = hash((id + 77.1));
    vec3 h = vec3(_e13, _e16, _e19);
    vec2 p_6 = vec2(((((fract((at_1 / long_)) - 0.2) - (0.6 * h.x)) * long_) * ppm), ((across_1 - ((h.y - 0.5) * 1.1)) * wide));
    float _e42 = _group_0_binding_0_fs.env.x;
    float on = pow((0.5 + (0.5 * sin(((_e42 * (0.35 + (0.4 * h.z))) + (h.z * 41.0))))), 3.5);
    float star = ((exp((-(dot(p_6, p_6)) * 0.8)) + (0.7 * exp(((-(abs(p_6.x)) * 0.55) - (abs(p_6.y) * 2.6))))) + (0.7 * exp(((-(abs(p_6.y)) * 0.55) - (abs(p_6.x) * 2.6)))));
    return ((min(star, 1.0) * on) * smoothstep(2.0, 4.0, wide));
}

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2, _vs2fs_location3);
    vec3 c = vec3(0.0);
    float a = 0.0;
    float night = _group_0_binding_0_fs.env.y;
    float _e8 = _group_0_binding_1_fs.origin.w;
    float _e10 = ground_share(i.ground);
    float there = (_e8 * _e10);
    float strong = min(i.about.y, 1.0);
    float lit = max((i.about.y - 1.0), 0.0);
    float train = step(1.5, i.about.z);
    float station = (step(0.5, i.about.z) - train);
    float line = ((1.0 - station) - train);
    float across_2 = abs(i.about.w);
    float _e44 = _group_0_binding_1_fs.size.y;
    vec2 _e45 = gleam(i.about.x, i.about.w, _e44);
    float _e53 = _group_0_binding_1_fs.size.y;
    vec2 _e56 = gleam(i.about.x, i.about.w, (_e53 * 2.0));
    float _e60 = _group_0_binding_1_fs.size.z;
    vec2 g = mix(_e45, _e56, _e60);
    float breath = mix(1.0, mix(0.22, 1.0, g.y), line);
    float _e71 = _group_0_binding_1_fs.misc.x;
    if ((_e71 == 2.0)) {
        float fall = (1.0 - across_2);
        float soft = ((fall * fall) * (3.0 - (2.0 * fall)));
        vec4 day = (vec4(vec3(0.86, 0.16, 0.24), 1.0) * ((0.2 + (0.14 * g.x)) * soft));
        vec4 dark = vec4((((vec3(0.95, 0.1, 0.19) * (0.3 + (0.26 * g.x))) * soft) * soft), (0.05 * soft));
        _fs2p_location0 = (mix(day, dark, night) * ((there * strong) * mix(0.45, 1.0, breath)));
        return;
    }
    vec3 n = normalize(i.normal);
    vec4 _e121 = _group_0_binding_0_fs.eye;
    vec3 v = normalize((_e121.xyz - i.world));
    vec4 _e128 = _group_0_binding_0_fs.sun_dir;
    vec3 sun = _e128.xyz;
    float turn = (1.0 - abs(dot(n, v)));
    float _e137 = _group_0_binding_1_fs.size.x;
    float thin = (1.0 - smoothstep(1.2, 3.0, _e137));
    float rim = mix(max(pow(turn, 2.5), smoothstep(0.62, 1.0, across_2)), 0.6, (thin * line));
    vec3 half_ = normalize((sun + v));
    float shine = pow(max(dot(n, half_), 0.0), 60.0);
    float sheen = pow(max(dot(n, half_), 0.0), 9.0);
    vec3 deep = mix(vec3(0.64, 0.01, 0.11), vec3(0.8, 0.04, 0.16), night);
    vec3 clear = mix(vec3(0.97, 0.16, 0.27), vec3(0.95, 0.1, 0.2), night);
    vec3 pale = mix(vec3(1.0, 0.84, 0.82), vec3(1.0, 0.66, 0.66), night);
    c = mix(clear, deep, rim);
    a = mix(0.17, 0.66, rim);
    float _e197 = a;
    a = mix(_e197, (0.34 + (0.42 * rim)), station);
    vec3 _e203 = c;
    c = mix(_e203, mix(vec3(1.0, 0.6, 0.58), deep, (rim * 0.75)), train);
    float _e212 = a;
    a = mix(_e212, (0.7 + (0.2 * rim)), train);
    vec3 _e218 = c;
    c = mix(_e218, vec3(1.0, 0.74, 0.72), ((0.75 * smoothstep(0.8, 0.97, turn)) * (1.0 - line)));
    float pane = ((train * smoothstep(0.1, 0.2, n.z)) * (1.0 - smoothstep(0.52, 0.62, n.z)));
    vec3 _e244 = c;
    c = mix(_e244, mix(vec3(1.0, 0.86, 0.82), vec3(1.0, 0.76, 0.56), night), (0.7 * pane));
    float _e257 = a;
    a = (_e257 * breath);
    float streak = ((line * (1.0 - thin)) * (1.0 - smoothstep(0.04, 0.15, abs(((i.about.w * sign(((dot(n.xy, sun.xy) * i.about.w) + 1e-6))) - 0.5)))));
    float light = clamp(((((0.62 * streak) * breath) + (((0.16 * sheen) + (0.6 * shine)) * breath)) + (g.x * ((0.55 - (0.2 * station)) - (0.35 * train)))), 0.0, 1.0);
    vec3 _e306 = c;
    c = mix(_e306, pale, light);
    float _e308 = a;
    float _e309 = a;
    a = max(_e308, mix(_e309, 0.8, light));
    float _e320 = _group_0_binding_1_fs.size.x;
    float _e324 = _group_0_binding_1_fs.misc.z;
    float _e325 = glints(i.about.x, i.about.w, _e320, _e324);
    float spark = ((_e325 * line) * mix(0.4, 1.0, breath));
    vec3 _e331 = c;
    c = mix(_e331, vec3(1.0, 0.95, 0.93), spark);
    float _e337 = a;
    a = max(_e337, (0.95 * spark));
    vec3 _e341 = c;
    c = (_e341 + (vec3(0.14, 0.12, 0.12) * lit));
    float _e348 = a;
    a = ((min((_e348 + (0.1 * lit)), 0.97) * there) * strong);
    float _e359 = _group_0_binding_1_fs.misc.x;
    if ((_e359 == 1.0)) {
        float _e362 = a;
        float _e366 = _group_0_binding_0_fs.params.x;
        a = (_e362 * (mix(0.3, 0.1, smoothstep(14.6, 16.0, _e366)) * (1.0 - spark)));
    }
    vec3 _e377 = c;
    float _e381 = a;
    float _e383 = a;
    _fs2p_location0 = vec4((min(_e377, vec3(1.0)) * _e381), (_e383 * (1.0 - (0.28 * line))));
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[{name:`_group_1_binding_6_vs`,slot:3}]},label:{glsl:{vs:`#version 300 es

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
    float from_eye = 0.0;
    float near = _group_0_binding_1_vs.size.x;
    float _e9 = _group_0_binding_1_vs.size.y;
    float _e14 = _group_0_binding_1_vs.size.y;
    float _e18 = _group_0_binding_1_vs.size.y;
    from_eye = ((near * _e9) / (_e14 - (depth * (_e18 - near))));
    float _e24 = from_eye;
    if ((_e24 < (near * 1.0505))) {
        float _e28 = from_eye;
        from_eye = (near * (1.0 + (((_e28 / near) - 1.01) * 275.0)));
    }
    float _e37 = from_eye;
    float _e41 = _group_0_binding_0_vs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e41) / min(ray.z, -0.05)) : _e37);
    vec4 _e52 = _group_0_binding_0_vs.eye;
    vec4 _e59 = _group_0_binding_1_vs.size;
    float along = dot((_e52.xy + (ray.xy * away)), _e59.zw);
    float _e66 = _group_0_binding_1_vs.misc.x;
    float _e70 = _group_0_binding_1_vs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e70 : _e66));
    float _e79 = _group_0_binding_1_vs.misc.z;
    float _e86 = _group_0_binding_1_vs.origin.w;
    return ((sign(along) * smoothstep(_e79, 1.0, t)) * _e86);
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
    float from_eye = 0.0;
    float near = _group_0_binding_1_vs.size.x;
    float _e9 = _group_0_binding_1_vs.size.y;
    float _e14 = _group_0_binding_1_vs.size.y;
    float _e18 = _group_0_binding_1_vs.size.y;
    from_eye = ((near * _e9) / (_e14 - (depth * (_e18 - near))));
    float _e24 = from_eye;
    if ((_e24 < (near * 1.0505))) {
        float _e28 = from_eye;
        from_eye = (near * (1.0 + (((_e28 / near) - 1.01) * 275.0)));
    }
    float _e37 = from_eye;
    float _e41 = _group_0_binding_0_vs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e41) / min(ray.z, -0.05)) : _e37);
    vec4 _e52 = _group_0_binding_0_vs.eye;
    vec4 _e59 = _group_0_binding_1_vs.size;
    float along = dot((_e52.xy + (ray.xy * away)), _e59.zw);
    float _e66 = _group_0_binding_1_vs.misc.x;
    float _e70 = _group_0_binding_1_vs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e70 : _e66));
    float _e79 = _group_0_binding_1_vs.misc.z;
    float _e86 = _group_0_binding_1_vs.origin.w;
    return ((sign(along) * smoothstep(_e79, 1.0, t)) * _e86);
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
    float from_eye = 0.0;
    float near = _group_0_binding_1_fs.size.x;
    float _e9 = _group_0_binding_1_fs.size.y;
    float _e14 = _group_0_binding_1_fs.size.y;
    float _e18 = _group_0_binding_1_fs.size.y;
    from_eye = ((near * _e9) / (_e14 - (depth * (_e18 - near))));
    float _e24 = from_eye;
    if ((_e24 < (near * 1.0505))) {
        float _e28 = from_eye;
        from_eye = (near * (1.0 + (((_e28 / near) - 1.01) * 275.0)));
    }
    float _e37 = from_eye;
    float _e41 = _group_0_binding_0_fs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e41) / min(ray.z, -0.05)) : _e37);
    vec4 _e52 = _group_0_binding_0_fs.eye;
    vec4 _e59 = _group_0_binding_1_fs.size;
    float along = dot((_e52.xy + (ray.xy * away)), _e59.zw);
    float _e66 = _group_0_binding_1_fs.misc.x;
    float _e70 = _group_0_binding_1_fs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e70 : _e66));
    float _e79 = _group_0_binding_1_fs.misc.z;
    float _e86 = _group_0_binding_1_fs.origin.w;
    return ((sign(along) * smoothstep(_e79, 1.0, t)) * _e86);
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
    float from_eye = 0.0;
    float near = _group_0_binding_1_vs.size.x;
    float _e9 = _group_0_binding_1_vs.size.y;
    float _e14 = _group_0_binding_1_vs.size.y;
    float _e18 = _group_0_binding_1_vs.size.y;
    from_eye = ((near * _e9) / (_e14 - (depth * (_e18 - near))));
    float _e24 = from_eye;
    if ((_e24 < (near * 1.0505))) {
        float _e28 = from_eye;
        from_eye = (near * (1.0 + (((_e28 / near) - 1.01) * 275.0)));
    }
    float _e37 = from_eye;
    float _e41 = _group_0_binding_0_vs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e41) / min(ray.z, -0.05)) : _e37);
    vec4 _e52 = _group_0_binding_0_vs.eye;
    vec4 _e59 = _group_0_binding_1_vs.size;
    float along = dot((_e52.xy + (ray.xy * away)), _e59.zw);
    float _e66 = _group_0_binding_1_vs.misc.x;
    float _e70 = _group_0_binding_1_vs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e70 : _e66));
    float _e79 = _group_0_binding_1_vs.misc.z;
    float _e86 = _group_0_binding_1_vs.origin.w;
    return ((sign(along) * smoothstep(_e79, 1.0, t)) * _e86);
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
    float from_eye = 0.0;
    float near = _group_0_binding_1_fs.size.x;
    float _e9 = _group_0_binding_1_fs.size.y;
    float _e14 = _group_0_binding_1_fs.size.y;
    float _e18 = _group_0_binding_1_fs.size.y;
    from_eye = ((near * _e9) / (_e14 - (depth * (_e18 - near))));
    float _e24 = from_eye;
    if ((_e24 < (near * 1.0505))) {
        float _e28 = from_eye;
        from_eye = (near * (1.0 + (((_e28 / near) - 1.01) * 275.0)));
    }
    float _e37 = from_eye;
    float _e41 = _group_0_binding_0_fs.eye.z;
    float away = ((depth >= 1.0) ? (-(_e41) / min(ray.z, -0.05)) : _e37);
    vec4 _e52 = _group_0_binding_0_fs.eye;
    vec4 _e59 = _group_0_binding_1_fs.size;
    float along = dot((_e52.xy + (ray.xy * away)), _e59.zw);
    float _e66 = _group_0_binding_1_fs.misc.x;
    float _e70 = _group_0_binding_1_fs.misc.y;
    float t = (abs(along) * ((along > 0.0) ? _e70 : _e66));
    float _e79 = _group_0_binding_1_fs.misc.z;
    float _e86 = _group_0_binding_1_fs.origin.w;
    return ((sign(along) * smoothstep(_e79, 1.0, t)) * _e86);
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
    bool local_43 = false;
    bool local_44 = false;
    bool local_45 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q_1 = ((p_4 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q_1.x >= 0.0)) {
        local_43 = (q_1.y >= 0.0);
    } else {
        local_43 = false;
    }
    bool _e35 = local_43;
    if (_e35) {
        local_44 = (q_1.x < 1.0);
    } else {
        local_44 = false;
    }
    bool _e42 = local_44;
    if (_e42) {
        local_45 = (q_1.y < 1.0);
    } else {
        local_45 = false;
    }
    bool _e49 = local_45;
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
    bool local_46 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_46 = (v_1.ipos.w <= 0.0);
    } else {
        local_46 = true;
    }
    bool _e15 = local_46;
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
    bool local_47 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_47 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_47 = true;
    }
    bool _e31 = local_47;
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
    bool local_48 = false;
    bool local_49 = false;
    vec3 p_6 = vec3(0.0);
    vec2 xy_3 = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_48 = (_e1.x <= 0.0);
    } else {
        local_48 = true;
    }
    bool _e16 = local_48;
    if (!(_e16)) {
        local_49 = (_e4 <= 0.0);
    } else {
        local_49 = true;
    }
    bool _e23 = local_49;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_vs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_vs.rise.x;
    p_6 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_6;
    p_6 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r_1 = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_2 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_6.x;
        float _e113 = p_6.y;
        float _e115 = p_6.z;
        float _e119 = p_6.z;
        float _e121 = p_6.y;
        float _e125 = p_6.x;
        p_6 = vec3(_e111, (_e113 - (_e115 * r_1)), (((_e119 + (_e121 * r_1)) + (_e125 * q_2)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_6.z;
            float _e144 = p_6.y;
            p_6.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_6;
                float _e169 = p_6.z;
                p_6 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_2 = (float(v_4.offset.w) / 256.0);
                    float s_1 = ((sin(ph) * 0.62) * d_2);
                    vec3 _e182 = p_6;
                    float _e191 = _group_0_binding_1_vs.size.x;
                    p_6 = (_e182 + (((vec3(s_1, 0.0, (abs(s_1) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_2))));
                }
            }
        }
    }
    float _e202 = p_6.z;
    p_6.z = (_e202 + v_4.iextra.x);
    float c_2 = cos(v_4.ipos.z);
    float s_2 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_6.x;
    float _e219 = p_6.y;
    float _e223 = p_6.x;
    float _e226 = p_6.y;
    xy_3 = (_e214 + vec2(((_e216 * c_2) - (_e219 * s_2)), ((_e223 * s_2) + (_e226 * c_2))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy_3;
        float _e247 = p_6.z;
        float _e254 = _group_0_binding_0_vs.sky.z;
        xy_3 = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy_3;
    float _e259 = p_6.z;
    return vec3(_e257, _e259);
}

float cut_height(VIn v_5) {
    bool local_50 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_50 = (v_5.idims.z <= 0.0);
    } else {
        local_50 = true;
    }
    bool _e15 = local_50;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_51 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_51 = (v_6.idims.z <= 0.0);
    } else {
        local_51 = true;
    }
    bool _e15 = local_51;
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
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    vec3 c_4 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_53 = (v_9.anchor.w < 0.004);
        } else {
            local_53 = false;
        }
        bool _e22 = local_53;
        if (_e22) {
            local_54 = (v_9.color.w < 0.5);
        } else {
            local_54 = false;
        }
        bool _e30 = local_54;
        if (_e30) {
            local_55 = (c_4.y > (c_4.x * 1.12));
        } else {
            local_55 = false;
        }
        bool _e39 = local_55;
        if (_e39) {
            local_56 = (c_4.y > (c_4.z * 1.35));
        } else {
            local_56 = false;
        }
        bool _e48 = local_56;
        local_52 = _e48;
    } else {
        local_52 = true;
    }
    bool _e50 = local_52;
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
    bool local_57 = false;
    bool local_58 = false;
    bool local_59 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_60 = false;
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
        local_57 = (size.y > 3.2);
    } else {
        local_57 = false;
    }
    bool _e276 = local_57;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_58 = (min(size.x, size.y) > 5.5);
        } else {
            local_58 = false;
        }
        bool block = local_58;
        if (!(block)) {
            local_59 = (k3_ > 0.35);
        } else {
            local_59 = false;
        }
        bool skylight = local_59;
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
        local_60 = (rim < px);
    } else {
        local_60 = false;
    }
    bool _e631 = local_60;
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
    bool local_61 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_61 = (i_2 > (many - 0.5));
    } else {
        local_61 = true;
    }
    bool _e20 = local_61;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_62 = false;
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
        local_62 = (_e54 > 0.55);
    } else {
        local_62 = false;
    }
    bool _e58 = local_62;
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
    bool local_63 = false;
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
            local_63 = (abs(y_1) < hall);
        } else {
            local_63 = false;
        }
        bool _e140 = local_63;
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
    bool local_13 = false;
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
        local_7 = (v.iparams.x < 252u);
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
        local_12 = (v.iparams.x < 252u);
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
    if ((v.iparams.x >= 252u)) {
        if (!((v.iparams.x == 255u))) {
            local_13 = (v.iparams.x == 252u);
        } else {
            local_13 = true;
        }
        bool _e349 = local_13;
        if (_e349) {
            o.seed = -1.0;
        } else {
            float _e353 = o.seed;
            o.seed = (_e353 + 1000.0);
        }
        vec4 _e358 = _group_0_binding_0_vs.eye;
        vec3 to_eye = (_e358.xyz - raised);
        vec4 _e363 = _group_0_binding_0_vs.eye;
        float nearest = (length(_e363.xyz) * 0.25);
        float _e385 = o.pos.w;
        float _e398 = o.pos.w;
        float share = ((v.iparams.x == 252u) ? (1.0 - ((nearest * (1.01 + ((0.04 * ((_e385 / nearest) - 1.0)) / 11.0))) / _e398)) : (((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0)) / length(to_eye)));
        mat4x4 _e409 = _group_0_binding_0_vs.view_proj;
        vec4 toward = (_e409 * vec4((raised + (to_eye * share)), 1.0));
        float _e422 = o.pos.w;
        o.pos.z = ((toward.z / toward.w) * _e422);
    }
    VOut _e424 = o;
    gl_Position = _e424.pos;
    _vs2fs_location0 = _e424.world;
    _vs2fs_location1 = _e424.normal;
    _vs2fs_location2 = _e424.color;
    _vs2fs_location3 = _e424.uv;
    _vs2fs_location4 = _e424.material;
    _vs2fs_location5 = _e424.seed;
    _vs2fs_location6 = _e424.mark;
    _vs2fs_location8 = _e424.opacity;
    _vs2fs_location7 = _e424.cut;
    _vs2fs_location9 = _e424.spot;
    _vs2fs_location10 = _e424.kit;
    _vs2fs_location11 = _e424.plot;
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
    bool local_47 = false;
    bool late = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late)) {
        local_47 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_47 = true;
    }
    bool _e31 = local_47;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e18)) : 1.0);
}

float cut_height(VIn v_5) {
    bool local_50 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_50 = (v_5.idims.z <= 0.0);
    } else {
        local_50 = true;
    }
    bool _e15 = local_50;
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
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_53 = (v_9.anchor.w < 0.004);
        } else {
            local_53 = false;
        }
        bool _e22 = local_53;
        if (_e22) {
            local_54 = (v_9.color.w < 0.5);
        } else {
            local_54 = false;
        }
        bool _e30 = local_54;
        if (_e30) {
            local_55 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_55 = false;
        }
        bool _e39 = local_55;
        if (_e39) {
            local_56 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_56 = false;
        }
        bool _e48 = local_56;
        local_52 = _e48;
    } else {
        local_52 = true;
    }
    bool _e50 = local_52;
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
    bool local_57 = false;
    bool local_58 = false;
    bool local_59 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_60 = false;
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
        local_57 = (size.y > 3.2);
    } else {
        local_57 = false;
    }
    bool _e276 = local_57;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_58 = (min(size.x, size.y) > 5.5);
        } else {
            local_58 = false;
        }
        bool block = local_58;
        if (!(block)) {
            local_59 = (k3_ > 0.35);
        } else {
            local_59 = false;
        }
        bool skylight = local_59;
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
        local_60 = (rim < px);
    } else {
        local_60 = false;
    }
    bool _e631 = local_60;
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
    bool local_61 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_61 = (i_2 > (many - 0.5));
    } else {
        local_61 = true;
    }
    bool _e20 = local_61;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_62 = false;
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
        local_62 = (_e54 > 0.55);
    } else {
        local_62 = false;
    }
    bool _e58 = local_62;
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
    bool local_63 = false;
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
            local_63 = (abs(y_1) < hall);
        } else {
            local_63 = false;
        }
        bool _e140 = local_63;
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
    bool local_14 = false;
    float gloss = 0.1;
    vec3 glow = vec3(0.0);
    float local_sun = 1.0;
    float local_ao = 1.0;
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
    bool local_28 = false;
    vec2 half_size = vec2(0.0);
    float sheen = 0.5;
    bool local_29 = false;
    vec3 glass = vec3(0.0);
    float dusk = 0.0;
    vec3 wall = vec3(0.0);
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    bool local_34 = false;
    vec2 p = vec2(0.0);
    float clear = 0.0;
    float sun = 1.0;
    bool local_35 = false;
    bool local_36 = false;
    bool local_37 = false;
    vec3 cc = vec3(0.0);
    bool local_38 = false;
    bool local_39 = false;
    float sh = 1.0;
    bool local_40 = false;
    vec3 c = vec3(0.0);
    bool local_41 = false;
    bool local_42 = false;
    n = normalize(i.normal);
    vec4 _e6 = _group_0_binding_0_fs.eye;
    vec3 v_13 = normalize((_e6.xyz - i.world));
    base = i.color.xyz;
    if ((i.cut.x > 0.999)) {
        local_14 = (i.cut.y < 0.02);
    } else {
        local_14 = false;
    }
    bool sliced = local_14;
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
        local_15 = (i.kit.x > 0.0);
    } else {
        local_15 = false;
    }
    bool _e102 = local_15;
    if (_e102) {
        local_16 = !(sliced);
    } else {
        local_16 = false;
    }
    bool _e107 = local_16;
    if (_e107) {
        float _e111 = n.z;
        local_17 = (_e111 > 0.9);
    } else {
        local_17 = false;
    }
    bool _e115 = local_17;
    if (_e115) {
        if (!((i.kit.x > 0.6))) {
            if (!(bent)) {
                local_20 = (min(i.spot.z, i.spot.w) > 2.6);
            } else {
                local_20 = false;
            }
            bool _e136 = local_20;
            local_19 = _e136;
        } else {
            local_19 = true;
        }
        bool _e138 = local_19;
        local_18 = _e138;
    } else {
        local_18 = false;
    }
    bool _e140 = local_18;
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
        local_21 = sliced;
    } else {
        local_21 = false;
    }
    bool _e248 = local_21;
    if (_e248) {
        local_22 = (i.kit.w > 0.0);
    } else {
        local_22 = false;
    }
    bool _e256 = local_22;
    if (_e256) {
        local_23 = (i.plot.z > 0.5);
    } else {
        local_23 = false;
    }
    bool _e264 = local_23;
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
        local_24 = (i.material <= 4u);
    } else {
        local_24 = false;
    }
    bool _e394 = local_24;
    if (_e394) {
        local_25 = !(sliced);
    } else {
        local_25 = false;
    }
    bool _e399 = local_25;
    if (_e399) {
        bool curtain = (i.material == 4u);
        float storeys = -(i.kit.x);
        vec2 cell_1 = floor(i.uv);
        vec2 q_3 = (fract(i.uv) - vec2(0.5, 0.48));
        if (DETAIL) {
            local_26 = (storeys > 3.5);
        } else {
            local_26 = false;
        }
        bool _e420 = local_26;
        if (_e420) {
            local_27 = (cell_1.y < 0.5);
        } else {
            local_27 = false;
        }
        bool _e427 = local_27;
        if (_e427) {
            local_28 = (i.material <= 2u);
        } else {
            local_28 = false;
        }
        bool street = local_28;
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
            local_29 = curtain;
        } else {
            local_29 = false;
        }
        bool _e477 = local_29;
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
                local_30 = !(curtain);
            } else {
                local_30 = false;
            }
            bool _e633 = local_30;
            if (_e633) {
                if (street) {
                    vec3 _e634 = wall;
                    wall = mix(_e634, vec3(0.8, 0.7, 0.55), 0.32);
                }
                if ((storeys > 3.5)) {
                    local_31 = (cell_1.y < 1.5);
                } else {
                    local_31 = false;
                }
                bool _e657 = local_31;
                if (_e657) {
                    local_32 = (i.uv.y < 1.5);
                } else {
                    local_32 = false;
                }
                bool _e665 = local_32;
                if (_e665) {
                    local_33 = (i.uv.y > 0.5);
                } else {
                    local_33 = false;
                }
                bool _e673 = local_33;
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
                    local_34 = (q_3.y < (0.05 - _e793));
                } else {
                    local_34 = false;
                }
                bool _e798 = local_34;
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
                    local_35 = (sink > 0.0);
                } else {
                    local_35 = false;
                }
                bool _e872 = local_35;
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
                            local_36 = (h3_ > 0.5);
                        } else {
                            local_36 = true;
                        }
                        bool _e1018 = local_36;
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
            local_37 = (storeys > 0.0);
        } else {
            local_37 = false;
        }
        bool _e1193 = local_37;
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
        local_38 = !(sliced);
    } else {
        local_38 = false;
    }
    bool _e1304 = local_38;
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
    if ((i.material == 12u)) {
        float a_4 = (((0.05 + (0.17 * smoothstep(0.1, 0.92, i.uv.x))) * (1.0 - smoothstep(0.95, 1.0, i.uv.x))) * mix(1.0, 0.55, night));
        _fs2p_location0 = ((vec4(mix(i.color.xyz, vec3(0.42, 0.48, 0.66), night), 1.0) * a_4) * i.opacity);
        return;
    }
    if ((i.material == 10u)) {
        gloss = 1.2;
        vec3 _e1396 = glow;
        vec4 _e1399 = _group_0_binding_0_fs.sky_color;
        vec3 _e1401 = n;
        float _e1423 = n.z;
        glow = (_e1396 + (((_e1399.xyz * (0.03 + (0.34 * pow((1.0 - max(dot(_e1401, v_13), 0.0)), 2.5)))) * (1.0 - night)) + ((vec3(0.62, 0.3472, 0.124000005) * night) * (1.0 - (0.5 * max(_e1423, 0.0))))));
    }
    if ((i.material == 13u)) {
        vec3 _e1436 = glow;
        vec3 _e1437 = base;
        vec3 _e1438 = n;
        vec3 _e1455 = n;
        glow = (_e1436 + (night * ((_e1437 * (0.22 + (0.5 * pow((1.0 - max(dot(_e1438, v_13), 0.0)), 1.6)))) + (vec3(0.1428, 0.1768, 0.272) * pow((1.0 - max(dot(_e1455, v_13), 0.0)), 3.0)))));
    }
    if ((i.material == 11u)) {
        float _e1473 = _group_0_binding_0_fs.env.x;
        float beat = fract(((_e1473 * 0.62) + (i.seed * 0.37)));
        vec3 _e1481 = glow;
        vec3 _e1482 = base;
        glow = (_e1481 + ((_e1482 * (0.15 + ((3.0 * smoothstep(0.0, 0.06, beat)) * smoothstep(0.3, 0.1, beat)))) * mix(0.4, 1.0, night)));
    }
    if ((i.material == 7u)) {
        vec3 _e1503 = glow;
        vec3 _e1504 = base;
        glow = (_e1503 + (_e1504 * ((night * 1.5) + 0.12)));
    }
    float _e1514 = _group_0_binding_0_fs.env.w;
    float _e1516 = n.z;
    float snow = ((_e1514 * smoothstep(0.35, 0.75, (_e1516 + ((_e70.x - 0.5) * 0.5)))) * step(0.0, i.seed));
    vec3 _e1531 = base;
    base = mix(_e1531, vec3(0.9, 0.93, 0.97), snow);
    vec3 _e1537 = base;
    float _e1541 = _group_0_binding_0_fs.env.z;
    base = (_e1537 * (1.0 - (_e1541 * 0.22)));
    float _e1547 = gloss;
    float _e1551 = _group_0_binding_0_fs.env.z;
    gloss = (_e1547 + (_e1551 * 0.35));
    vec3 _e1555 = base;
    base = mix(_e1555, (i.mark.xyz * i.mark.xyz), (i.mark.w * 0.62));
    vec3 _e1566 = glow;
    glow = (_e1566 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16));
    vec3 _e1578 = n;
    float nl = dot(_e1578, l_2);
    if (!((i.seed < 0.0))) {
        local_39 = (i.seed >= 1000.0);
    } else {
        local_39 = true;
    }
    bool pinned = local_39;
    if (!(pinned)) {
        local_40 = (nl > -0.45);
    } else {
        local_40 = false;
    }
    bool _e1599 = local_40;
    if (_e1599) {
        vec3 _e1601 = n;
        float _e1605 = shadow_narrow((i.world + (_e1601 * 2.4)));
        float _e1609 = _group_0_binding_0_fs.signs.w;
        sh = mix(_e1605, 0.6, _e1609);
    }
    float _e1612 = sh;
    float _e1615 = cloud_shade(i.world.xy);
    float _e1616 = local_sun;
    sh = (_e1612 * (_e1615 * _e1616));
    float wrap = clamp(((nl + 0.3) / 1.3), 0.0, 1.0);
    float _e1627 = sh;
    float key = ((wrap * wrap) * mix(0.3, 1.0, _e1627));
    float _e1637 = sh;
    float term = ((exp(((-(nl) * nl) * 14.0)) * _e1637) * 0.22);
    vec3 _e1643 = n;
    vec4 _e1648 = occlusion((i.world.xy + (_e1643.xy * 7.0)));
    float crowd = (1.0 - ((pinned ? 0.15 : 0.62) * smoothstep(-4.0, 34.0, (_e1648.w - i.world.z))));
    float _e1663 = local_ao;
    float ao = ((baked * crowd) * _e1663);
    vec4 _e1667 = _group_0_binding_0_fs.bounce_color;
    vec4 _e1671 = _group_0_binding_0_fs.sky_color;
    float _e1674 = n.z;
    vec3 sky = mix(_e1667.xyz, _e1671.xyz, ((_e1674 * 0.5) + 0.5));
    vec3 bounce = (((_e1648.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0));
    vec3 _e1696 = base;
    vec4 _e1699 = _group_0_binding_0_fs.sun_color;
    c = (_e1696 * ((_e1699.xyz * (vec3(key) + (term * vec3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao)));
    vec3 hv = normalize((l_2 + v_13));
    vec3 _e1717 = c;
    vec4 _e1720 = _group_0_binding_0_fs.sun_color;
    vec3 _e1722 = n;
    float _e1729 = gloss;
    float _e1731 = sh;
    c = (_e1717 + (((_e1720.xyz * pow(max(dot(_e1722, hv), 0.0), 22.0)) * _e1729) * _e1731));
    vec3 _e1734 = n;
    float fres = pow((1.0 - max(dot(_e1734, v_13), 0.0)), 3.5);
    vec3 _e1742 = c;
    vec4 _e1745 = _group_0_binding_0_fs.sky_color;
    c = (_e1742 + (((_e1745.xyz * fres) * 0.16) * ao));
    bool leafy = (i.material == 9u);
    if ((night > 0.0)) {
        local_41 = !(pinned);
    } else {
        local_41 = false;
    }
    bool _e1761 = local_41;
    if (_e1761) {
        local_42 = !(leafy);
    } else {
        local_42 = false;
    }
    bool _e1766 = local_42;
    if (_e1766) {
        vec3 _e1767 = c;
        vec3 _e1768 = base;
        vec4 _e1771 = _group_0_binding_0_fs.street;
        float _e1783 = _group_0_binding_0_fs.params.w;
        float _e1791 = n.z;
        c = (_e1767 + ((((_e1768 * _e1771.xyz) * night) * exp((-(max(i.world.z, 0.0)) / mix(24.0, 46.0, _e1783)))) * (1.0 - (0.7 * abs(_e1791)))));
    }
    vec3 _e1799 = c;
    vec4 _e1802 = _group_0_binding_0_fs.sun_color;
    float _e1808 = _group_0_binding_0_fs.far.w;
    c = (_e1799 + (((((_e1802.xyz * fres) * _e1808) * night) * baked) * (leafy ? 0.25 : 1.0)));
    if (pinned) {
        vec3 _e1817 = c;
        vec3 _e1818 = base;
        float _e1822 = _group_0_binding_0_fs.signs.x;
        c = (_e1817 + ((_e1818 * _e1822) * night));
    }
    vec3 _e1826 = c;
    vec3 _e1827 = glow;
    c = (_e1826 + _e1827);
    vec3 _e1829 = c;
    vec3 _e1830 = c;
    vec3 _e1837 = c;
    c = ((_e1829 * (vec3(1.0) + (_e1830 * 0.1))) / (vec3(1.0) + (_e1837 * 0.42)));
    vec3 _e1844 = c;
    c = (pow(max(_e1844, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e1853 = c;
    vec3 _e1860 = c;
    float _e1864 = _group_0_binding_0_fs.near.w;
    c = max(mix(vec3(dot(_e1853, vec3(0.3, 0.59, 0.11))), _e1860, _e1864), vec3(0.0));
    vec3 _e1869 = c;
    float grey = dot(_e1869, vec3(0.3, 0.59, 0.11));
    vec3 _e1875 = c;
    float _e1890 = _group_0_binding_0_fs.sky.w;
    c = mix(_e1875, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), ((_e1890 * 0.55) * (1.0 - min(1.0, (i.mark.w * 4.0)))));
    vec3 _e1903 = c;
    _fs2p_location0 = (vec4(_e1903, 1.0) * i.opacity);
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
    bool local_7 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_7 = (v_1.ipos.w <= 0.0);
    } else {
        local_7 = true;
    }
    bool _e15 = local_7;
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
    bool local_8 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_8 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_8 = true;
    }
    bool _e31 = local_8;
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
    bool local_9 = false;
    bool local_10 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_9 = (_e1.x <= 0.0);
    } else {
        local_9 = true;
    }
    bool _e16 = local_9;
    if (!(_e16)) {
        local_10 = (_e4 <= 0.0);
    } else {
        local_10 = true;
    }
    bool _e23 = local_10;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_vs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_4;
    p_4 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_4.x;
        float _e113 = p_4.y;
        float _e115 = p_4.z;
        float _e119 = p_4.z;
        float _e121 = p_4.y;
        float _e125 = p_4.x;
        p_4 = vec3(_e111, (_e113 - (_e115 * r)), (((_e119 + (_e121 * r)) + (_e125 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_4.z;
            float _e144 = p_4.y;
            p_4.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_4;
                float _e169 = p_4.z;
                p_4 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e182 = p_4;
                    float _e191 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e182 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e202 = p_4.z;
    p_4.z = (_e202 + v_4.iextra.x);
    float c_2 = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    float _e223 = p_4.x;
    float _e226 = p_4.y;
    xy = (_e214 + vec2(((_e216 * c_2) - (_e219 * s_1)), ((_e223 * s_1) + (_e226 * c_2))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy;
        float _e247 = p_4.z;
        float _e254 = _group_0_binding_0_vs.sky.z;
        xy = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy;
    float _e259 = p_4.z;
    return vec3(_e257, _e259);
}

float cut_height(VIn v_5) {
    bool local_11 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_11 = (v_5.idims.z <= 0.0);
    } else {
        local_11 = true;
    }
    bool _e15 = local_11;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_12 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_12 = (v_6.idims.z <= 0.0);
    } else {
        local_12 = true;
    }
    bool _e15 = local_12;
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
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    vec3 c_4 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_14 = (v_9.anchor.w < 0.004);
        } else {
            local_14 = false;
        }
        bool _e22 = local_14;
        if (_e22) {
            local_15 = (v_9.color.w < 0.5);
        } else {
            local_15 = false;
        }
        bool _e30 = local_15;
        if (_e30) {
            local_16 = (c_4.y > (c_4.x * 1.12));
        } else {
            local_16 = false;
        }
        bool _e39 = local_16;
        if (_e39) {
            local_17 = (c_4.y > (c_4.z * 1.35));
        } else {
            local_17 = false;
        }
        bool _e48 = local_17;
        local_13 = _e48;
    } else {
        local_13 = true;
    }
    bool _e50 = local_13;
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
    bool local = false;
    vec3 c = vec3(0.0);
    vec2 uv = vec2(0.0);
    bool local_1 = false;
    bool local_2 = false;
    bool local_3 = false;
    vec3 _e2 = model_world(v);
    w = _e2;
    float _e6 = w.z;
    w.z = max(_e6, 0.0);
    mat4x4 _e12 = _group_0_binding_0_vs.view_proj;
    vec3 _e13 = w;
    float _e16 = w.z;
    float _e21 = _group_0_binding_0_vs.env.y;
    o.pos = (_e12 * vec4(_e13.xy, (-(_e16) * mix(1.35, 2.0, _e21)), 1.0));
    if (!((v.iparams.x >= 254u))) {
        local = (v.iparams.x == 252u);
    } else {
        local = true;
    }
    bool _e41 = local;
    if (_e41) {
        o.pos = vec4(2.0, 2.0, 2.0, 1.0);
    }
    vec3 _e48 = model_normal(v);
    uint material = uint(((v.anchor.w * 127.0) + 0.5));
    float night = _group_0_binding_0_vs.env.y;
    vec4 _e62 = _group_0_binding_0_vs.sun_dir;
    float wrap = clamp(((dot(_e48, _e62.xyz) + 0.3) / 1.3), 0.0, 1.0);
    vec4 _e74 = _group_0_binding_0_vs.bounce_color;
    vec4 _e78 = _group_0_binding_0_vs.sky_color;
    vec3 sky = mix(_e74.xyz, _e78.xyz, ((_e48.z * 0.5) + 0.5));
    vec3 _e86 = model_color(v);
    vec4 _e89 = _group_0_binding_0_vs.sun_color;
    c = (_e86 * (((_e89.xyz * wrap) * wrap) + (sky * v.normal.w)));
    bool _e99 = is_leafy(v);
    if (!(_e99)) {
        vec3 _e101 = c;
        vec4 _e104 = _group_0_binding_0_vs.street;
        float _e111 = w.z;
        c = (_e101 + (((((_e86 * _e104.xyz) * night) * 0.35) * exp((-(max(_e111, 0.0)) / 30.0))) * (1.0 - (0.7 * abs(_e48.z)))));
    }
    if ((material == 7u)) {
        vec3 _e129 = c;
        c = (_e129 + (_e86 * ((night * 1.5) + 0.12)));
    }
    vec3 _e137 = c;
    o.color = _e137;
    uv = (vec2(v.uv) / vec2(256.0));
    if (!((material == 1u))) {
        local_1 = (material == 5u);
    } else {
        local_1 = true;
    }
    bool _e152 = local_1;
    if (_e152) {
        vec2 _e153 = uv;
        uv = (_e153 * vec2(float(v.iparams.x), float(v.iparams.z)));
    }
    if (!((material == 2u))) {
        local_2 = (material == 6u);
    } else {
        local_2 = true;
    }
    bool _e170 = local_2;
    if (_e170) {
        vec2 _e171 = uv;
        uv = (_e171 * vec2(float(v.iparams.y), float(v.iparams.z)));
    }
    vec2 _e181 = uv;
    o.uv = _e181;
    if ((material >= 1u)) {
        local_3 = (material <= 6u);
    } else {
        local_3 = false;
    }
    bool _e190 = local_3;
    o.wall = vec2((_e190 ? 1.0 : 0.0), float(v.iparams.w));
    float _e201 = grow_factor(v.ipos.w);
    float _e208 = _group_0_binding_0_vs.rise.x;
    o.opacity = mix(1.0, smoothstep(0.0, 0.85, _e201), _e208);
    VOut _e211 = o;
    gl_Position = _e211.pos;
    _vs2fs_location0 = _e211.color;
    _vs2fs_location1 = _e211.uv;
    _vs2fs_location2 = _e211.wall;
    _vs2fs_location3 = _e211.opacity;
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
    bool local_8 = false;
    bool late = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late)) {
        local_8 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_8 = true;
    }
    bool _e31 = local_8;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e18)) : 1.0);
}

float cut_height(VIn v_5) {
    bool local_11 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_11 = (v_5.idims.z <= 0.0);
    } else {
        local_11 = true;
    }
    bool _e15 = local_11;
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
    bool local_13 = false;
    bool local_14 = false;
    bool local_15 = false;
    bool local_16 = false;
    bool local_17 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_14 = (v_9.anchor.w < 0.004);
        } else {
            local_14 = false;
        }
        bool _e22 = local_14;
        if (_e22) {
            local_15 = (v_9.color.w < 0.5);
        } else {
            local_15 = false;
        }
        bool _e30 = local_15;
        if (_e30) {
            local_16 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_16 = false;
        }
        bool _e39 = local_16;
        if (_e39) {
            local_17 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_17 = false;
        }
        bool _e48 = local_17;
        local_13 = _e48;
    } else {
        local_13 = true;
    }
    bool _e50 = local_13;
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
    bool local_6 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_5 = (_e1.x <= 0.0);
    } else {
        local_5 = true;
    }
    bool _e16 = local_5;
    if (!(_e16)) {
        local_6 = (_e4 <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e23 = local_6;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_vs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_4;
    p_4 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_4.x;
        float _e113 = p_4.y;
        float _e115 = p_4.z;
        float _e119 = p_4.z;
        float _e121 = p_4.y;
        float _e125 = p_4.x;
        p_4 = vec3(_e111, (_e113 - (_e115 * r)), (((_e119 + (_e121 * r)) + (_e125 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_4.z;
            float _e144 = p_4.y;
            p_4.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_4;
                float _e169 = p_4.z;
                p_4 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e182 = p_4;
                    float _e191 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e182 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e202 = p_4.z;
    p_4.z = (_e202 + v_4.iextra.x);
    float c = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    float _e223 = p_4.x;
    float _e226 = p_4.y;
    xy = (_e214 + vec2(((_e216 * c) - (_e219 * s_1)), ((_e223 * s_1) + (_e226 * c))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy;
        float _e247 = p_4.z;
        float _e254 = _group_0_binding_0_vs.sky.z;
        xy = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy;
    float _e259 = p_4.z;
    return vec3(_e257, _e259);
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
    float c_1 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_1) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_1)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    vec3 c_2 = v_9.color.xyz;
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
            local_12 = (c_2.y > (c_2.x * 1.12));
        } else {
            local_12 = false;
        }
        bool _e39 = local_12;
        if (_e39) {
            local_13 = (c_2.y > (c_2.z * 1.35));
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
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    vec3 c_1 = v_9.color.xyz;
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
            local_12 = (c_1.y > (c_1.x * 1.12));
        } else {
            local_12 = false;
        }
        bool _e39 = local_12;
        if (_e39) {
            local_13 = (c_1.y > (c_1.z * 1.35));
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
    bool local_43 = false;
    bool local_44 = false;
    bool local_45 = false;
    float code = _group_0_binding_1_vs.misc.w;
    if ((code <= 0.0)) {
        return true;
    }
    float row = floor((code / 16384.0));
    float col = floor(((code - (row * 16384.0)) / 128.0));
    vec2 q_1 = ((p_4 * ((code - (row * 16384.0)) - (col * 128.0))) - vec2(col, row));
    if ((q_1.x >= 0.0)) {
        local_43 = (q_1.y >= 0.0);
    } else {
        local_43 = false;
    }
    bool _e35 = local_43;
    if (_e35) {
        local_44 = (q_1.x < 1.0);
    } else {
        local_44 = false;
    }
    bool _e42 = local_44;
    if (_e42) {
        local_45 = (q_1.y < 1.0);
    } else {
        local_45 = false;
    }
    bool _e49 = local_45;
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
    bool local_46 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_46 = (v_1.ipos.w <= 0.0);
    } else {
        local_46 = true;
    }
    bool _e15 = local_46;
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
    bool local_47 = false;
    bool late_1 = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_vs.params.x;
    if (!(late_1)) {
        local_47 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_47 = true;
    }
    bool _e31 = local_47;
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
    bool local_48 = false;
    bool local_49 = false;
    vec3 p_6 = vec3(0.0);
    vec2 xy_3 = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_48 = (_e1.x <= 0.0);
    } else {
        local_48 = true;
    }
    bool _e16 = local_48;
    if (!(_e16)) {
        local_49 = (_e4 <= 0.0);
    } else {
        local_49 = true;
    }
    bool _e23 = local_49;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_vs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_vs.rise.x;
    p_6 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_6;
    p_6 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r_1 = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_2 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_6.x;
        float _e113 = p_6.y;
        float _e115 = p_6.z;
        float _e119 = p_6.z;
        float _e121 = p_6.y;
        float _e125 = p_6.x;
        p_6 = vec3(_e111, (_e113 - (_e115 * r_1)), (((_e119 + (_e121 * r_1)) + (_e125 * q_2)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_6.z;
            float _e144 = p_6.y;
            p_6.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_6;
                float _e169 = p_6.z;
                p_6 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_2 = (float(v_4.offset.w) / 256.0);
                    float s_1 = ((sin(ph) * 0.62) * d_2);
                    vec3 _e182 = p_6;
                    float _e191 = _group_0_binding_1_vs.size.x;
                    p_6 = (_e182 + (((vec3(s_1, 0.0, (abs(s_1) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_2))));
                }
            }
        }
    }
    float _e202 = p_6.z;
    p_6.z = (_e202 + v_4.iextra.x);
    float c_2 = cos(v_4.ipos.z);
    float s_2 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_6.x;
    float _e219 = p_6.y;
    float _e223 = p_6.x;
    float _e226 = p_6.y;
    xy_3 = (_e214 + vec2(((_e216 * c_2) - (_e219 * s_2)), ((_e223 * s_2) + (_e226 * c_2))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy_3;
        float _e247 = p_6.z;
        float _e254 = _group_0_binding_0_vs.sky.z;
        xy_3 = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy_3;
    float _e259 = p_6.z;
    return vec3(_e257, _e259);
}

float cut_height(VIn v_5) {
    bool local_50 = false;
    float _e4 = _group_0_binding_0_vs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_50 = (v_5.idims.z <= 0.0);
    } else {
        local_50 = true;
    }
    bool _e15 = local_50;
    if (_e15) {
        return 1000000.0;
    }
    float _e20 = _group_0_binding_0_vs.viewport.z;
    return (_e20 * (0.82 + (0.36 * fract((float(v_5.iparams.w) * 0.381966)))));
}

float sunk(VIn v_6) {
    bool local_51 = false;
    float _e4 = _group_0_binding_0_vs.tide.x;
    if (!((_e4 == 0.0))) {
        local_51 = (v_6.idims.z <= 0.0);
    } else {
        local_51 = true;
    }
    bool _e15 = local_51;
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
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    vec3 c_4 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_53 = (v_9.anchor.w < 0.004);
        } else {
            local_53 = false;
        }
        bool _e22 = local_53;
        if (_e22) {
            local_54 = (v_9.color.w < 0.5);
        } else {
            local_54 = false;
        }
        bool _e30 = local_54;
        if (_e30) {
            local_55 = (c_4.y > (c_4.x * 1.12));
        } else {
            local_55 = false;
        }
        bool _e39 = local_55;
        if (_e39) {
            local_56 = (c_4.y > (c_4.z * 1.35));
        } else {
            local_56 = false;
        }
        bool _e48 = local_56;
        local_52 = _e48;
    } else {
        local_52 = true;
    }
    bool _e50 = local_52;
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
    bool local_57 = false;
    bool local_58 = false;
    bool local_59 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_60 = false;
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
        local_57 = (size.y > 3.2);
    } else {
        local_57 = false;
    }
    bool _e276 = local_57;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_58 = (min(size.x, size.y) > 5.5);
        } else {
            local_58 = false;
        }
        bool block = local_58;
        if (!(block)) {
            local_59 = (k3_ > 0.35);
        } else {
            local_59 = false;
        }
        bool skylight = local_59;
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
        local_60 = (rim < px);
    } else {
        local_60 = false;
    }
    bool _e631 = local_60;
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
    bool local_61 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_61 = (i_2 > (many - 0.5));
    } else {
        local_61 = true;
    }
    bool _e20 = local_61;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_62 = false;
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
        local_62 = (_e54 > 0.55);
    } else {
        local_62 = false;
    }
    bool _e58 = local_62;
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
    bool local_63 = false;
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
            local_63 = (abs(y_1) < hall);
        } else {
            local_63 = false;
        }
        bool _e140 = local_63;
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
    bool local_13 = false;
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
        local_7 = (v.iparams.x < 252u);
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
        local_12 = (v.iparams.x < 252u);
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
    if ((v.iparams.x >= 252u)) {
        if (!((v.iparams.x == 255u))) {
            local_13 = (v.iparams.x == 252u);
        } else {
            local_13 = true;
        }
        bool _e349 = local_13;
        if (_e349) {
            o.seed = -1.0;
        } else {
            float _e353 = o.seed;
            o.seed = (_e353 + 1000.0);
        }
        vec4 _e358 = _group_0_binding_0_vs.eye;
        vec3 to_eye = (_e358.xyz - raised);
        vec4 _e363 = _group_0_binding_0_vs.eye;
        float nearest = (length(_e363.xyz) * 0.25);
        float _e385 = o.pos.w;
        float _e398 = o.pos.w;
        float share = ((v.iparams.x == 252u) ? (1.0 - ((nearest * (1.01 + ((0.04 * ((_e385 / nearest) - 1.0)) / 11.0))) / _e398)) : (((v.iparams.x == 255u) ? 110.0 : ((v.iparams.x == 254u) ? 46.0 : 4.0)) / length(to_eye)));
        mat4x4 _e409 = _group_0_binding_0_vs.view_proj;
        vec4 toward = (_e409 * vec4((raised + (to_eye * share)), 1.0));
        float _e422 = o.pos.w;
        o.pos.z = ((toward.z / toward.w) * _e422);
    }
    VOut _e424 = o;
    gl_Position = _e424.pos;
    _vs2fs_location0 = _e424.world;
    _vs2fs_location1 = _e424.normal;
    _vs2fs_location2 = _e424.color;
    _vs2fs_location3 = _e424.uv;
    _vs2fs_location4 = _e424.material;
    _vs2fs_location5 = _e424.seed;
    _vs2fs_location6 = _e424.mark;
    _vs2fs_location8 = _e424.opacity;
    _vs2fs_location7 = _e424.cut;
    _vs2fs_location9 = _e424.spot;
    _vs2fs_location10 = _e424.kit;
    _vs2fs_location11 = _e424.plot;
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
    bool local_47 = false;
    bool late = (floor(v_2.iextra.y) == 5.0);
    float _e18 = _group_0_binding_0_fs.params.x;
    if (!(late)) {
        local_47 = (floor(v_2.iextra.y) == 6.0);
    } else {
        local_47 = true;
    }
    bool _e31 = local_47;
    return (_e31 ? mix(fract(v_2.iextra.y), 1.0, smoothstep((late ? 17.0 : 14.0), (late ? 18.0 : 15.6), _e18)) : 1.0);
}

float cut_height(VIn v_5) {
    bool local_50 = false;
    float _e4 = _group_0_binding_0_fs.viewport.z;
    if (!((_e4 <= 0.0))) {
        local_50 = (v_5.idims.z <= 0.0);
    } else {
        local_50 = true;
    }
    bool _e15 = local_50;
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
    bool local_52 = false;
    bool local_53 = false;
    bool local_54 = false;
    bool local_55 = false;
    bool local_56 = false;
    vec3 c_3 = v_9.color.xyz;
    if (!((floor(v_9.iextra.y) == 1.0))) {
        if ((v_9.idims.z <= 0.0)) {
            local_53 = (v_9.anchor.w < 0.004);
        } else {
            local_53 = false;
        }
        bool _e22 = local_53;
        if (_e22) {
            local_54 = (v_9.color.w < 0.5);
        } else {
            local_54 = false;
        }
        bool _e30 = local_54;
        if (_e30) {
            local_55 = (c_3.y > (c_3.x * 1.12));
        } else {
            local_55 = false;
        }
        bool _e39 = local_55;
        if (_e39) {
            local_56 = (c_3.y > (c_3.z * 1.35));
        } else {
            local_56 = false;
        }
        bool _e48 = local_56;
        local_52 = _e48;
    } else {
        local_52 = true;
    }
    bool _e50 = local_52;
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
    bool local_57 = false;
    bool local_58 = false;
    bool local_59 = false;
    vec2 hs = vec2(0.0);
    vec3 c_1 = vec3(0.0);
    vec3 n_1 = vec3(0.0, 0.0, 1.0);
    bool local_60 = false;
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
        local_57 = (size.y > 3.2);
    } else {
        local_57 = false;
    }
    bool _e276 = local_57;
    if (_e276) {
        float k2_ = fract((_e260 * 57.0));
        float k3_ = fract((_e260 * 311.0));
        if ((k2_ > (wide_1 ? 0.62 : 0.8))) {
            local_58 = (min(size.x, size.y) > 5.5);
        } else {
            local_58 = false;
        }
        bool block = local_58;
        if (!(block)) {
            local_59 = (k3_ > 0.35);
        } else {
            local_59 = false;
        }
        bool skylight = local_59;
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
        local_60 = (rim < px);
    } else {
        local_60 = false;
    }
    bool _e631 = local_60;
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
    bool local_61 = false;
    float _e6 = hash(vec2(i_2, (seed_1 * 1.9)));
    if (!((i_2 < 0.5))) {
        local_61 = (i_2 > (many - 0.5));
    } else {
        local_61 = true;
    }
    bool _e20 = local_61;
    return (i_2 + (_e20 ? 0.0 : ((_e6 - 0.5) * 0.7)));
}

vec3 room_along(float at, float reach, float wide, float seed_2) {
    float i_3 = 0.0;
    float last = 0.0;
    bool local_62 = false;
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
        local_62 = (_e54 > 0.55);
    } else {
        local_62 = false;
    }
    bool _e58 = local_62;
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
    bool local_63 = false;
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
            local_63 = (abs(y_1) < hall);
        } else {
            local_63 = false;
        }
        bool _e140 = local_63;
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
    bool local_14 = false;
    float gloss = 0.1;
    vec3 glow = vec3(0.0);
    float local_sun = 1.0;
    float local_ao = 1.0;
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
    bool local_28 = false;
    vec2 half_size = vec2(0.0);
    float sheen = 0.5;
    bool local_29 = false;
    vec3 glass = vec3(0.0);
    float dusk = 0.0;
    vec3 wall = vec3(0.0);
    bool local_30 = false;
    bool local_31 = false;
    bool local_32 = false;
    bool local_33 = false;
    bool local_34 = false;
    vec2 p = vec2(0.0);
    float clear = 0.0;
    float sun = 1.0;
    bool local_35 = false;
    bool local_36 = false;
    bool local_37 = false;
    vec3 cc = vec3(0.0);
    bool local_38 = false;
    bool local_39 = false;
    float sh = 1.0;
    bool local_40 = false;
    vec3 c = vec3(0.0);
    bool local_41 = false;
    bool local_42 = false;
    n = normalize(i.normal);
    vec4 _e6 = _group_0_binding_0_fs.eye;
    vec3 v_13 = normalize((_e6.xyz - i.world));
    base = i.color.xyz;
    if ((i.cut.x > 0.999)) {
        local_14 = (i.cut.y < 0.02);
    } else {
        local_14 = false;
    }
    bool sliced = local_14;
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
        local_15 = (i.kit.x > 0.0);
    } else {
        local_15 = false;
    }
    bool _e102 = local_15;
    if (_e102) {
        local_16 = !(sliced);
    } else {
        local_16 = false;
    }
    bool _e107 = local_16;
    if (_e107) {
        float _e111 = n.z;
        local_17 = (_e111 > 0.9);
    } else {
        local_17 = false;
    }
    bool _e115 = local_17;
    if (_e115) {
        if (!((i.kit.x > 0.6))) {
            if (!(bent)) {
                local_20 = (min(i.spot.z, i.spot.w) > 2.6);
            } else {
                local_20 = false;
            }
            bool _e136 = local_20;
            local_19 = _e136;
        } else {
            local_19 = true;
        }
        bool _e138 = local_19;
        local_18 = _e138;
    } else {
        local_18 = false;
    }
    bool _e140 = local_18;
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
        local_21 = sliced;
    } else {
        local_21 = false;
    }
    bool _e248 = local_21;
    if (_e248) {
        local_22 = (i.kit.w > 0.0);
    } else {
        local_22 = false;
    }
    bool _e256 = local_22;
    if (_e256) {
        local_23 = (i.plot.z > 0.5);
    } else {
        local_23 = false;
    }
    bool _e264 = local_23;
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
        local_24 = (i.material <= 4u);
    } else {
        local_24 = false;
    }
    bool _e394 = local_24;
    if (_e394) {
        local_25 = !(sliced);
    } else {
        local_25 = false;
    }
    bool _e399 = local_25;
    if (_e399) {
        bool curtain = (i.material == 4u);
        float storeys = -(i.kit.x);
        vec2 cell_1 = floor(i.uv);
        vec2 q_3 = (fract(i.uv) - vec2(0.5, 0.48));
        if (DETAIL) {
            local_26 = (storeys > 3.5);
        } else {
            local_26 = false;
        }
        bool _e420 = local_26;
        if (_e420) {
            local_27 = (cell_1.y < 0.5);
        } else {
            local_27 = false;
        }
        bool _e427 = local_27;
        if (_e427) {
            local_28 = (i.material <= 2u);
        } else {
            local_28 = false;
        }
        bool street = local_28;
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
            local_29 = curtain;
        } else {
            local_29 = false;
        }
        bool _e477 = local_29;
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
                local_30 = !(curtain);
            } else {
                local_30 = false;
            }
            bool _e633 = local_30;
            if (_e633) {
                if (street) {
                    vec3 _e634 = wall;
                    wall = mix(_e634, vec3(0.8, 0.7, 0.55), 0.32);
                }
                if ((storeys > 3.5)) {
                    local_31 = (cell_1.y < 1.5);
                } else {
                    local_31 = false;
                }
                bool _e657 = local_31;
                if (_e657) {
                    local_32 = (i.uv.y < 1.5);
                } else {
                    local_32 = false;
                }
                bool _e665 = local_32;
                if (_e665) {
                    local_33 = (i.uv.y > 0.5);
                } else {
                    local_33 = false;
                }
                bool _e673 = local_33;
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
                    local_34 = (q_3.y < (0.05 - _e793));
                } else {
                    local_34 = false;
                }
                bool _e798 = local_34;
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
                    local_35 = (sink > 0.0);
                } else {
                    local_35 = false;
                }
                bool _e872 = local_35;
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
                            local_36 = (h3_ > 0.5);
                        } else {
                            local_36 = true;
                        }
                        bool _e1018 = local_36;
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
            local_37 = (storeys > 0.0);
        } else {
            local_37 = false;
        }
        bool _e1193 = local_37;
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
        local_38 = !(sliced);
    } else {
        local_38 = false;
    }
    bool _e1304 = local_38;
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
    if ((i.material == 12u)) {
        float a_4 = (((0.05 + (0.17 * smoothstep(0.1, 0.92, i.uv.x))) * (1.0 - smoothstep(0.95, 1.0, i.uv.x))) * mix(1.0, 0.55, night));
        _fs2p_location0 = ((vec4(mix(i.color.xyz, vec3(0.42, 0.48, 0.66), night), 1.0) * a_4) * i.opacity);
        return;
    }
    if ((i.material == 10u)) {
        gloss = 1.2;
        vec3 _e1396 = glow;
        vec4 _e1399 = _group_0_binding_0_fs.sky_color;
        vec3 _e1401 = n;
        float _e1423 = n.z;
        glow = (_e1396 + (((_e1399.xyz * (0.03 + (0.34 * pow((1.0 - max(dot(_e1401, v_13), 0.0)), 2.5)))) * (1.0 - night)) + ((vec3(0.62, 0.3472, 0.124000005) * night) * (1.0 - (0.5 * max(_e1423, 0.0))))));
    }
    if ((i.material == 13u)) {
        vec3 _e1436 = glow;
        vec3 _e1437 = base;
        vec3 _e1438 = n;
        vec3 _e1455 = n;
        glow = (_e1436 + (night * ((_e1437 * (0.22 + (0.5 * pow((1.0 - max(dot(_e1438, v_13), 0.0)), 1.6)))) + (vec3(0.1428, 0.1768, 0.272) * pow((1.0 - max(dot(_e1455, v_13), 0.0)), 3.0)))));
    }
    if ((i.material == 11u)) {
        float _e1473 = _group_0_binding_0_fs.env.x;
        float beat = fract(((_e1473 * 0.62) + (i.seed * 0.37)));
        vec3 _e1481 = glow;
        vec3 _e1482 = base;
        glow = (_e1481 + ((_e1482 * (0.15 + ((3.0 * smoothstep(0.0, 0.06, beat)) * smoothstep(0.3, 0.1, beat)))) * mix(0.4, 1.0, night)));
    }
    if ((i.material == 7u)) {
        vec3 _e1503 = glow;
        vec3 _e1504 = base;
        glow = (_e1503 + (_e1504 * ((night * 1.5) + 0.12)));
    }
    float _e1514 = _group_0_binding_0_fs.env.w;
    float _e1516 = n.z;
    float snow = ((_e1514 * smoothstep(0.35, 0.75, (_e1516 + ((_e70.x - 0.5) * 0.5)))) * step(0.0, i.seed));
    vec3 _e1531 = base;
    base = mix(_e1531, vec3(0.9, 0.93, 0.97), snow);
    vec3 _e1537 = base;
    float _e1541 = _group_0_binding_0_fs.env.z;
    base = (_e1537 * (1.0 - (_e1541 * 0.22)));
    float _e1547 = gloss;
    float _e1551 = _group_0_binding_0_fs.env.z;
    gloss = (_e1547 + (_e1551 * 0.35));
    vec3 _e1555 = base;
    base = mix(_e1555, (i.mark.xyz * i.mark.xyz), (i.mark.w * 0.62));
    vec3 _e1566 = glow;
    glow = (_e1566 + (((i.mark.xyz * i.mark.xyz) * i.mark.w) * 0.16));
    vec3 _e1578 = n;
    float nl = dot(_e1578, l_2);
    if (!((i.seed < 0.0))) {
        local_39 = (i.seed >= 1000.0);
    } else {
        local_39 = true;
    }
    bool pinned = local_39;
    if (!(pinned)) {
        local_40 = (nl > -0.45);
    } else {
        local_40 = false;
    }
    bool _e1599 = local_40;
    if (_e1599) {
        vec3 _e1601 = n;
        float _e1605 = shadow_narrow((i.world + (_e1601 * 2.4)));
        float _e1609 = _group_0_binding_0_fs.signs.w;
        sh = mix(_e1605, 0.6, _e1609);
    }
    float _e1612 = sh;
    float _e1615 = cloud_shade(i.world.xy);
    float _e1616 = local_sun;
    sh = (_e1612 * (_e1615 * _e1616));
    float wrap = clamp(((nl + 0.3) / 1.3), 0.0, 1.0);
    float _e1627 = sh;
    float key = ((wrap * wrap) * mix(0.3, 1.0, _e1627));
    float _e1637 = sh;
    float term = ((exp(((-(nl) * nl) * 14.0)) * _e1637) * 0.22);
    vec3 _e1643 = n;
    vec4 _e1648 = occlusion((i.world.xy + (_e1643.xy * 7.0)));
    float crowd = (1.0 - ((pinned ? 0.15 : 0.62) * smoothstep(-4.0, 34.0, (_e1648.w - i.world.z))));
    float _e1663 = local_ao;
    float ao = ((baked * crowd) * _e1663);
    vec4 _e1667 = _group_0_binding_0_fs.bounce_color;
    vec4 _e1671 = _group_0_binding_0_fs.sky_color;
    float _e1674 = n.z;
    vec3 sky = mix(_e1667.xyz, _e1671.xyz, ((_e1674 * 0.5) + 0.5));
    vec3 bounce = (((_e1648.xyz * (1.0 - (baked * 0.4))) * 0.5) * ((i.material == 9u) ? (1.0 - night) : 1.0));
    vec3 _e1696 = base;
    vec4 _e1699 = _group_0_binding_0_fs.sun_color;
    c = (_e1696 * ((_e1699.xyz * (vec3(key) + (term * vec3(1.0, 0.45, 0.25)))) + ((sky + (bounce * sky)) * ao)));
    vec3 hv = normalize((l_2 + v_13));
    vec3 _e1717 = c;
    vec4 _e1720 = _group_0_binding_0_fs.sun_color;
    vec3 _e1722 = n;
    float _e1729 = gloss;
    float _e1731 = sh;
    c = (_e1717 + (((_e1720.xyz * pow(max(dot(_e1722, hv), 0.0), 22.0)) * _e1729) * _e1731));
    vec3 _e1734 = n;
    float fres = pow((1.0 - max(dot(_e1734, v_13), 0.0)), 3.5);
    vec3 _e1742 = c;
    vec4 _e1745 = _group_0_binding_0_fs.sky_color;
    c = (_e1742 + (((_e1745.xyz * fres) * 0.16) * ao));
    bool leafy = (i.material == 9u);
    if ((night > 0.0)) {
        local_41 = !(pinned);
    } else {
        local_41 = false;
    }
    bool _e1761 = local_41;
    if (_e1761) {
        local_42 = !(leafy);
    } else {
        local_42 = false;
    }
    bool _e1766 = local_42;
    if (_e1766) {
        vec3 _e1767 = c;
        vec3 _e1768 = base;
        vec4 _e1771 = _group_0_binding_0_fs.street;
        float _e1783 = _group_0_binding_0_fs.params.w;
        float _e1791 = n.z;
        c = (_e1767 + ((((_e1768 * _e1771.xyz) * night) * exp((-(max(i.world.z, 0.0)) / mix(24.0, 46.0, _e1783)))) * (1.0 - (0.7 * abs(_e1791)))));
    }
    vec3 _e1799 = c;
    vec4 _e1802 = _group_0_binding_0_fs.sun_color;
    float _e1808 = _group_0_binding_0_fs.far.w;
    c = (_e1799 + (((((_e1802.xyz * fres) * _e1808) * night) * baked) * (leafy ? 0.25 : 1.0)));
    if (pinned) {
        vec3 _e1817 = c;
        vec3 _e1818 = base;
        float _e1822 = _group_0_binding_0_fs.signs.x;
        c = (_e1817 + ((_e1818 * _e1822) * night));
    }
    vec3 _e1826 = c;
    vec3 _e1827 = glow;
    c = (_e1826 + _e1827);
    vec3 _e1829 = c;
    vec3 _e1830 = c;
    vec3 _e1837 = c;
    c = ((_e1829 * (vec3(1.0) + (_e1830 * 0.1))) / (vec3(1.0) + (_e1837 * 0.42)));
    vec3 _e1844 = c;
    c = (pow(max(_e1844, vec3(0.0)), vec3(0.45454547)) * 1.06);
    vec3 _e1853 = c;
    vec3 _e1860 = c;
    float _e1864 = _group_0_binding_0_fs.near.w;
    c = max(mix(vec3(dot(_e1853, vec3(0.3, 0.59, 0.11))), _e1860, _e1864), vec3(0.0));
    vec3 _e1869 = c;
    float grey = dot(_e1869, vec3(0.3, 0.59, 0.11));
    vec3 _e1875 = c;
    float _e1890 = _group_0_binding_0_fs.sky.w;
    c = mix(_e1875, (vec3(grey) * mix(vec3(0.92, 0.93, 0.98), vec3(0.75, 0.8, 0.95), night)), ((_e1890 * 0.55) * (1.0 - min(1.0, (i.mark.w * 4.0)))));
    vec3 _e1903 = c;
    _fs2p_location0 = (vec4(_e1903, 1.0) * i.opacity);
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
    bool local_6 = false;
    vec3 p_4 = vec3(0.0);
    vec2 xy = vec2(0.0);
    vec2 _e1 = standing(v_4);
    float _e4 = grow_factor(v_4.ipos.w);
    bool _e7 = in_part(v_4.ipos.xy);
    if (!(!(_e7))) {
        local_5 = (_e1.x <= 0.0);
    } else {
        local_5 = true;
    }
    bool _e16 = local_5;
    if (!(_e16)) {
        local_6 = (_e4 <= 0.0);
    } else {
        local_6 = true;
    }
    bool _e23 = local_6;
    if (_e23) {
        return vec3(0.0);
    }
    vec3 _e26 = model_dims(v_4);
    float _e36 = _group_0_binding_1_vs.size.x;
    float _e41 = snug_fit(v_4);
    vec3 detail = ((((vec3(v_4.offset.xyz) / vec3(256.0)) * _e36) * v_4.idims.w) * _e41);
    float _e59 = _group_0_binding_0_vs.rise.x;
    p_4 = ((((v_4.anchor.xyz * _e26) + detail) + vec3(0.0, _e26.y, 0.0)) * vec3(vec2(mix(_e4, (0.76 + (0.24 * _e4)), _e59)), _e4));
    vec3 _e65 = p_4;
    p_4 = (_e65 * ((v_4.idims.z > 0.0) ? vec3(vec2((1.5 - (0.5 * _e1.y))), _e1.y) : vec3(_e1.x)));
    float kind = floor(v_4.iextra.y);
    float t_1 = _group_0_binding_0_vs.env.x;
    float ph = (fract(v_4.iextra.y) * 6.2832);
    if ((kind == 2.0)) {
        float r = (sin(((t_1 * 1.3) + ph)) * 0.09);
        float q_1 = (sin(((t_1 * 0.9) + (ph * 1.7))) * 0.05);
        float _e111 = p_4.x;
        float _e113 = p_4.y;
        float _e115 = p_4.z;
        float _e119 = p_4.z;
        float _e121 = p_4.y;
        float _e125 = p_4.x;
        p_4 = vec3(_e111, (_e113 - (_e115 * r)), (((_e119 + (_e121 * r)) + (_e125 * q_1)) + ((sin(((t_1 * 1.1) + ph)) * 0.35) * v_4.idims.w)));
    } else {
        if ((kind == 3.0)) {
            float _e142 = p_4.z;
            float _e144 = p_4.y;
            p_4.z = (_e142 + (abs(_e144) * ((sin(((t_1 * 9.0) + ph)) * 0.55) + 0.15)));
        } else {
            if ((kind == 4.0)) {
                float k = (1.0 + (0.05 * sin((t_1 * 3.0))));
                vec3 _e165 = p_4;
                float _e169 = p_4.z;
                p_4 = vec3((_e165.xy * k), _e169);
            } else {
                if ((kind == 7.0)) {
                    float d_1 = (float(v_4.offset.w) / 256.0);
                    float s = ((sin(ph) * 0.62) * d_1);
                    vec3 _e182 = p_4;
                    float _e191 = _group_0_binding_1_vs.size.x;
                    p_4 = (_e182 + (((vec3(s, 0.0, (abs(s) * 0.22)) * _e191) * v_4.idims.w) * step(0.01, abs(d_1))));
                }
            }
        }
    }
    float _e202 = p_4.z;
    p_4.z = (_e202 + v_4.iextra.x);
    float c = cos(v_4.ipos.z);
    float s_1 = sin(v_4.ipos.z);
    vec2 _e214 = tile_to_world(v_4.ipos.xy);
    float _e216 = p_4.x;
    float _e219 = p_4.y;
    float _e223 = p_4.x;
    float _e226 = p_4.y;
    xy = (_e214 + vec2(((_e216 * c) - (_e219 * s_1)), ((_e223 * s_1) + (_e226 * c))));
    if ((kind == 1.0)) {
        vec2 _e234 = xy;
        float _e247 = p_4.z;
        float _e254 = _group_0_binding_0_vs.sky.z;
        xy = (_e234 + (((vec2(sin(((t_1 * 1.4) + ph)), cos(((t_1 * 1.1) + (ph * 1.3)))) * _e247) * 0.035) * _e254));
    }
    vec2 _e257 = xy;
    float _e259 = p_4.z;
    return vec3(_e257, _e259);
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
    float c_1 = cos(v_8.ipos.z);
    float s_2 = sin(v_8.ipos.z);
    return vec3(((v_8.normal.x * c_1) - (v_8.normal.y * s_2)), ((v_8.normal.x * s_2) + (v_8.normal.y * c_1)), v_8.normal.z);
}

bool is_leafy(VIn v_9) {
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    vec3 c_2 = v_9.color.xyz;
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
            local_12 = (c_2.y > (c_2.x * 1.12));
        } else {
            local_12 = false;
        }
        bool _e39 = local_12;
        if (_e39) {
            local_13 = (c_2.y > (c_2.z * 1.35));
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
    bool local_9 = false;
    bool local_10 = false;
    bool local_11 = false;
    bool local_12 = false;
    bool local_13 = false;
    vec3 c_1 = v_9.color.xyz;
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
            local_12 = (c_1.y > (c_1.x * 1.12));
        } else {
            local_12 = false;
        }
        bool _e39 = local_12;
        if (_e39) {
            local_13 = (c_1.y > (c_1.z * 1.35));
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

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_6_vs`,slot:3},{name:`_group_1_binding_0_fs`,slot:0}]},trail:{glsl:{vs:`#version 300 es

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
    float across;
    float along;
    vec2 world;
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
smooth out vec2 _vs2fs_location2;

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

void main() {
    vec2 pos = _p2vs_location0;
    vec2 slot = _p2vs_location1;
    vec2 ext = _p2vs_location2;
    vec3 misc = _p2vs_location3;
    vec4 color = _p2vs_location4;
    VOut o = VOut(vec4(0.0), 0.0, 0.0, vec2(0.0));
    float _e9 = _group_0_binding_1_vs.size.x;
    float hw = (_e9 + 3.0);
    vec2 _e12 = tile_to_world(pos);
    vec2 w_1 = (_e12 + (vec2(ext.x, -(ext.y)) * hw));
    mat4x4 _e22 = _group_0_binding_0_vs.view_proj;
    o.pos = (_e22 * vec4(w_1, 0.0, 1.0));
    o.across = (misc.x * hw);
    float _e35 = _group_0_binding_1_vs.size.z;
    o.along = (misc.y * _e35);
    o.world = w_1;
    VOut _e38 = o;
    gl_Position = _e38.pos;
    _vs2fs_location0 = _e38.across;
    _vs2fs_location1 = _e38.along;
    _vs2fs_location2 = _e38.world;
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
    float across;
    float along;
    vec2 world;
};
layout(std140) uniform UB0_fs { Frame _group_0_binding_0_fs; };

layout(std140) uniform UB1_fs { Draw _group_0_binding_1_fs; };

smooth in float _vs2fs_location0;
smooth in float _vs2fs_location1;
smooth in vec2 _vs2fs_location2;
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

void main() {
    VOut i = VOut(gl_FragCoord, _vs2fs_location0, _vs2fs_location1, _vs2fs_location2);
    float gap = _group_0_binding_1_fs.size.y;
    float whole = roundEven(i.along);
    float between = (floor(i.along) + 0.5);
    float _e14 = _group_0_binding_1_fs.size.x;
    float _e18 = _group_0_binding_1_fs.size.w;
    float young = (_e14 * smoothstep(0.45, 0.95, _e18));
    float d0_ = length(vec2(((i.along - whole) * gap), i.across));
    float d1_ = length(vec2(((i.along - between) * gap), i.across));
    float _e39 = _group_0_binding_1_fs.size.x;
    bool second = ((d1_ - young) < (d0_ - _e39));
    float d_1 = (second ? d1_ : d0_);
    float _e46 = _group_0_binding_1_fs.size.x;
    float r = (second ? young : _e46);
    float at = (second ? between : whole);
    float rim = (r + (1.7 * min(1.0, r)));
    float _e64 = ground_share(i.world);
    float alpha = (((1.0 - smoothstep((rim - 0.55), (rim + 0.55), d_1)) * step(0.3, r)) * _e64);
    float _e69 = _group_0_binding_1_fs.misc.x;
    float _e73 = _group_0_binding_1_fs.size.z;
    float come = step(at, ((_e69 * _e73) + 0.01));
    vec3 face = mix(vec3(1.0, 0.965, 0.87), vec3(0.83, 0.3, 0.22), come);
    vec3 edge = mix(vec3(0.36, 0.24, 0.18), vec3(0.4, 0.12, 0.09), come);
    vec3 c = mix(edge, (face * (0.9 + (0.14 * sqrt(max(0.0, (1.0 - min(1.0, ((d_1 * d_1) / max((r * r), 0.01))))))))), (1.0 - smoothstep((r - 0.55), (r + 0.55), d_1)));
    _fs2p_location0 = vec4((c * alpha), alpha);
    return;
}

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB1_vs`,slot:1},{name:`UB0_fs`,slot:0},{name:`UB1_fs`,slot:1}],textures:[]},weather:{glsl:{vs:`#version 300 es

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

`},uniforms:[{name:`UB0_vs`,slot:0},{name:`UB0_fs`,slot:0}],textures:[{name:`_group_1_binding_4_fs`,slot:2}]}},$i={float32:{size:1,type:5126,norm:!1,int:!1},float32x2:{size:2,type:5126,norm:!1,int:!1},float32x3:{size:3,type:5126,norm:!1,int:!1},float32x4:{size:4,type:5126,norm:!1,int:!1},sint16x2:{size:2,type:5122,norm:!1,int:!0},sint16x4:{size:4,type:5122,norm:!1,int:!0},uint16x2:{size:2,type:5123,norm:!1,int:!0},snorm8x4:{size:4,type:5120,norm:!0,int:!1},unorm8x4:{size:4,type:5121,norm:!0,int:!1},uint8x4:{size:4,type:5121,norm:!1,int:!0}},ea=1,ta=class{gl;target;size;dynamic;onDestroy;id=ea++;handle;constructor(e,t,n,r,i){this.gl=e,this.target=t,this.size=n,this.dynamic=r,this.onDestroy=i,this.handle=e.createBuffer()}destroy(){this.onDestroy(this),this.gl.deleteBuffer(this.handle)}},na=class{gl;width;height;format;release;id=ea++;handle;constructor(e,t,n,r,i){this.gl=e,this.width=t,this.height=n,this.format=r,this.release=i,this.handle=e.createTexture()}destroy(){this.release(this.id),this.gl.deleteTexture(this.handle)}},ra=class{desc;program;label;constructor(e,t){this.desc=e,this.program=t,this.label=e.label}},ia=class{canvas;backend=`webgl2`;clipZ=`neg-one-to-one`;uniformAlignment;flatFirst;stats={draws:0,triangles:0};gl;fbos=new Map;vaos=new Map;vaosByBuffer=new Map;onLost=()=>{};timing=!1;gpuMs=null;timer;queries=[];measuring=!1;constructor(e,t=!0){this.canvas=e;let n=e.getContext(`webgl2`,{antialias:t,alpha:!1,depth:!0,powerPreference:`high-performance`,desynchronized:!1});if(!n)throw Error(`WebGL2 is not available`);this.gl=n,e.addEventListener(`webglcontextlost`,()=>this.onLost());let r=n.getExtension(`WEBGL_provoking_vertex`);r?.provokingVertexWEBGL(r.FIRST_VERTEX_CONVENTION_WEBGL),this.flatFirst=!!r,this.timer=n.getExtension(`EXT_disjoint_timer_query_webgl2`),this.uniformAlignment=Math.max(256,n.getParameter(n.UNIFORM_BUFFER_OFFSET_ALIGNMENT))}createBuffer(e,t){let n=this.gl,r=e===`vertex`?n.ARRAY_BUFFER:e===`index`?n.ELEMENT_ARRAY_BUFFER:n.UNIFORM_BUFFER,i=new ta(n,r,typeof t==`number`?t:t.byteLength,typeof t==`number`,e=>this.dropVaos(e.id));return n.bindVertexArray(null),n.bindBuffer(r,i.handle),typeof t==`number`?n.bufferData(r,t,n.DYNAMIC_DRAW):n.bufferData(r,t,e===`uniform`?n.DYNAMIC_DRAW:n.STATIC_DRAW),i}lead(e){if(this.flatFirst)for(let t=0;t<e.length;t+=3){let n=e[t+2];e[t+2]=e[t+1],e[t+1]=e[t],e[t]=n}return e}writeBuffer(e,t,n){let r=e;this.gl.bindVertexArray(null),this.gl.bindBuffer(r.target,r.handle),this.gl.bufferSubData(r.target,t,n)}createTexture(e,t,n,r,i){let a=this.gl,o=new na(a,e,t,n,e=>{for(let[t,n]of this.fbos)if(t.split(`/`).includes(String(e))){a.deleteFramebuffer(n),this.fbos.delete(t);for(let e of this.smooth.get(t)?.buffers??[])a.deleteRenderbuffer(e);this.smooth.has(t)&&a.deleteFramebuffer(this.smooth.get(t).fbo),this.smooth.delete(t)}});a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,o.handle);let s=n===`rgba8`?a.RGBA8:n===`depth24`?a.DEPTH_COMPONENT24:a.DEPTH_COMPONENT32F,c=i?.mipmaps?Math.floor(Math.log2(Math.max(e,t)))+1:1;a.texStorage2D(a.TEXTURE_2D,c,s,e,t);let l=r===`linear-repeat`?a.REPEAT:a.CLAMP_TO_EDGE,u=n===`rgba8`||r===`compare`;return a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,u?a.LINEAR:a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,c>1?a.LINEAR_MIPMAP_LINEAR:u?a.LINEAR:a.NEAREST),r===`compare`&&(a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_FUNC,a.LEQUAL)),o}writeTexture(e,t,n,r,i,a){let o=this.gl;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,e.handle),o.texSubImage2D(o.TEXTURE_2D,0,t,n,r,i,o.RGBA,o.UNSIGNED_BYTE,a)}generateMipmaps(e){this.gl.activeTexture(this.gl.TEXTURE0),this.gl.bindTexture(this.gl.TEXTURE_2D,e.handle),this.gl.generateMipmap(this.gl.TEXTURE_2D)}programs=new Map;linking=new Map;createPipeline(e){let t=this.gl,n=this.programs.get(e.shader);if(n)return new ra(e,n);let r=Qi[e.shader];if(!r)throw Error(`Unknown shader ${e.shader}`);let i=t.createProgram(),a=(e,n)=>{let r=t.createShader(e);return t.shaderSource(r,n),t.compileShader(r),t.attachShader(i,r),r},o=a(t.VERTEX_SHADER,r.glsl.vs),s=a(t.FRAGMENT_SHADER,r.glsl.fs);return t.linkProgram(i),this.programs.set(e.shader,i),this.linking.set(e.shader,()=>{if(!t.getProgramParameter(i,t.LINK_STATUS))throw Error(`${e.label}: ${t.getProgramInfoLog(i)}\n${t.getShaderInfoLog(o)}\n${t.getShaderInfoLog(s)}`);t.useProgram(i);for(let e of r.uniforms){let n=t.getUniformBlockIndex(i,e.name);n!==t.INVALID_INDEX&&t.uniformBlockBinding(i,n,e.slot)}for(let e of r.textures){let n=t.getUniformLocation(i,e.name);n&&t.uniform1i(n,e.slot)}}),new ra(e,i)}linked(e){let t=this.linking.get(e);t&&(this.linking.delete(e),t())}resize(e,t){(this.canvas.width!==e||this.canvas.height!==t)&&(this.canvas.width=e,this.canvas.height=t)}beginFrame(){let e=this.gl;if(this.stats={draws:0,triangles:0},!this.timer)return;for(;this.queries.length&&e.getQueryParameter(this.queries[0],e.QUERY_RESULT_AVAILABLE);){let t=this.queries.shift(),n=e.getQueryParameter(t,e.QUERY_RESULT);e.getParameter(this.timer.GPU_DISJOINT_EXT)||(this.gpuMs=this.gpuMs===null?n/1e6:this.gpuMs*.8+n/1e6*.2),e.deleteQuery(t)}if(!this.timing){this.gpuMs=null;return}if(this.queries.length>4)return;let t=e.createQuery();e.beginQuery(this.timer.TIME_ELAPSED_EXT,t),this.queries.push(t),this.measuring=!0}endFrame(){this.gl.bindVertexArray(null),this.measuring&&=(this.gl.endQuery(this.timer.TIME_ELAPSED_EXT),!1)}pass(e,t){let n=this.gl,r=e.target?.color,i=e.target?.depth,a=r&&i&&e.target.samples>1,o=this.canvas.width,s=this.canvas.height;if(e.target){let t=r??i;o=t.width,s=t.height,n.bindFramebuffer(n.FRAMEBUFFER,a?this.smoothed(r,i,e.target.samples):this.framebuffer(r,i))}else n.bindFramebuffer(n.FRAMEBUFFER,null);n.viewport(0,0,o,s);let c=0;e.clearColor&&(n.clearColor(...e.clearColor),c|=n.COLOR_BUFFER_BIT),e.clearDepth&&(n.depthMask(!0),n.clearDepth(1),c|=n.DEPTH_BUFFER_BIT),c&&n.clear(c),t(new aa(this)),a?(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,this.framebuffer(r,i)),n.blitFramebuffer(0,0,o,s,0,0,o,s,n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT,n.NEAREST),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[n.COLOR_ATTACHMENT0,n.DEPTH_ATTACHMENT])):(!e.target||e.target.color)&&e.target?.depth&&e.target.color&&n.invalidateFramebuffer(n.FRAMEBUFFER,[n.DEPTH_ATTACHMENT])}framebuffer(e,t){let n=this.gl,r=`${e?.id??0}/${t?.id??0}`,i=this.fbos.get(r);return i||(i=n.createFramebuffer(),n.bindFramebuffer(n.FRAMEBUFFER,i),e?n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,e.handle,0):(n.drawBuffers([n.NONE]),n.readBuffer(n.NONE)),t&&n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,t.handle,0),this.fbos.set(r,i),i)}smooth=new Map;smoothed(e,t,n){let r=this.gl,i=`${e.id}/${t.id}`,a=this.smooth.get(i);if(a)return a.fbo;this.framebuffer(e,t);let o=r.createFramebuffer(),s=r.getParameter(r.MAX_SAMPLES);r.bindFramebuffer(r.FRAMEBUFFER,o);let c=[[r.RGBA8,r.COLOR_ATTACHMENT0],[r.DEPTH_COMPONENT24,r.DEPTH_ATTACHMENT]].map(([t,i])=>{let a=r.createRenderbuffer();return r.bindRenderbuffer(r.RENDERBUFFER,a),r.renderbufferStorageMultisample(r.RENDERBUFFER,Math.min(n,s),t,e.width,e.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,i,r.RENDERBUFFER,a),a});return this.smooth.set(i,{fbo:o,buffers:c}),o}bindVao(e,t,n,r){let i=this.gl,a=`${r?.id??0}`;for(let r=0;r<e.length;r++)a+=`|${t[r].id}@${t[r].dynamic?``:n[r]}:${e[r].stride}:${e[r].attributes.length}`;let o=r=>{let a=e[r];i.bindBuffer(i.ARRAY_BUFFER,t[r].handle);for(let e of a.attributes){let t=$i[e.format];t.int?i.vertexAttribIPointer(e.location,t.size,t.type,a.stride,n[r]+e.offset):i.vertexAttribPointer(e.location,t.size,t.type,t.norm,a.stride,n[r]+e.offset)}},s=this.vaos.get(a);if(s){i.bindVertexArray(s.vao);for(let t=0;t<e.length;t++)s.at[t]!==n[t]&&(o(t),s.at[t]=n[t]);return}let c=i.createVertexArray();i.bindVertexArray(c),e.forEach((e,t)=>{o(t);for(let t of e.attributes)i.enableVertexAttribArray(t.location),i.vertexAttribDivisor(t.location,+(e.step===`instance`))}),r&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,r.handle),this.vaos.set(a,{vao:c,at:n.slice(0,e.length)});for(let e of[...t,r])if(e){let t=this.vaosByBuffer.get(e.id);t||this.vaosByBuffer.set(e.id,t=new Set),t.add(a)}}dropVaos(e){for(let t of this.vaosByBuffer.get(e)??[]){let e=this.vaos.get(t);e&&(this.gl.deleteVertexArray(e.vao),this.vaos.delete(t))}this.vaosByBuffer.delete(e)}},aa=class{dev;pipeline=null;buffers=[];offsets=[];index;indexType=0;indexSize=2;dirty=!0;constructor(e){this.dev=e}setPipeline(e){if(e===this.pipeline)return;let t=this.dev.gl,n=e.desc;this.pipeline=e,this.dirty=!0,this.dev.linked(n.shader),t.useProgram(this.pipeline.program),n.blend===`none`?t.disable(t.BLEND):(t.enable(t.BLEND),n.blend===`alpha`?t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA):n.blend===`keep`?t.blendFunc(t.ZERO,t.ONE):t.blendFunc(t.ZERO,t.SRC_COLOR)),n.depth===`off`?t.disable(t.DEPTH_TEST):(t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL)),t.depthMask(n.depth===`test-write`),n.cull===`none`?t.disable(t.CULL_FACE):(t.enable(t.CULL_FACE),t.cullFace(n.cull===`back`?t.BACK:t.FRONT)),n.depthBias?(t.enable(t.POLYGON_OFFSET_FILL),t.polygonOffset(n.depthBias.slope,n.depthBias.constant)):t.disable(t.POLYGON_OFFSET_FILL)}uniforms=[];setUniforms(e,t,n,r){let i=this.uniforms[e];i&&i.buffer===t&&i.offset===n||(this.uniforms[e]={buffer:t,offset:n},this.dev.gl.bindBufferRange(this.dev.gl.UNIFORM_BUFFER,e,t.handle,n,r))}setTexture(e,t){let n=this.dev.gl;n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t.handle)}setVertexBuffer(e,t,n=0){(this.buffers[e]!==t||this.offsets[e]!==n)&&(this.buffers[e]=t,this.offsets[e]=n,this.dirty=!0)}setIndexBuffer(e,t){this.index!==e&&(this.dirty=!0),this.index=e,this.indexType=t===`uint16`?5123:5125,this.indexSize=t===`uint16`?2:4}bind(){this.dirty&&=(this.dev.bindVao(this.pipeline.desc.buffers,this.buffers,this.offsets,this.index),!1)}drawIndexed(e,t=0,n=1){e&&n&&(this.bind(),this.dev.gl.drawElementsInstanced(4,e,this.indexType,t*this.indexSize,n),this.dev.stats.draws++,this.dev.stats.triangles+=e/3*n)}draw(e){this.bind(),this.dev.gl.drawArrays(4,0,e),this.dev.stats.draws++,this.dev.stats.triangles+=e/3}},oa={nyc:{id:`nyc`,name:`New York`,path:``,listed:!0,center:{lon:-73.9795,lat:40.6695},opens:{lon:-73.9905,lat:40.7071,zoom:[13,13]},detail:{west:-74.265,south:40.49,east:-73.69,north:40.925},blurb:`New York as a little clay model, with its real trains, buses, ferries, planes and weather.`,timeZone:`America/New_York`,credits:[`MTA`,`NYC Ferry`,[`adsb.lol`,`https://www.adsb.lol`]],stations:{under:`Subway station`,elevated:`Elevated station`,cut:`Open-cut station`,ferry:`Ferry landing`},live:!0,hills:!1,rise:!0,runway:[[-74.18,40.6777],[-74.1665,40.705]],locality:(e,t,n)=>/jersey/i.test(e)||t<-74.03&&n>40.66?`NJ`:`${/manhattan/i.test(e)?`New York`:e}, NY`},sf:{id:`sf`,name:`San Francisco`,path:`sf`,listed:!1,center:{lon:-122.422,lat:37.776},opens:{lon:-122.422,lat:37.776,zoom:[12.7,13]},detail:{west:-122.525,south:37.702,east:-122.35,north:37.838},blurb:`San Francisco as a little clay model, with its real hills, Muni and BART lines, and weather.`,timeZone:`America/Los_Angeles`,credits:[`SFMTA`,`BART`,`AWS Terrain Tiles`],stations:{under:`Underground station`,elevated:`Elevated station`,cut:`Street stop`,ferry:`Ferry landing`},live:!1,hills:!0,rise:!0,runway:[[-122.39,37.613],[-122.355,37.628]],locality:()=>`San Francisco, CA`}},sa=e=>oa[/\/sf(\/|$)/.test(e)?`sf`:`nyc`],ca=globalThis.early??{};async function la(e,t){let n=await ca[e];return delete ca[e],n?.ok?n:fetch(e,{signal:t})}var ua=class{set;v;i;slim;close;constructor(e,t,n,r){this.set=t;let{vertices:i,indices:a}=Mr(n.slice(r)),o=kr({vertices:i,indices:a,ranges:t.models.map(e=>e.lo)}),s=new Uint16Array(a.length+o.indices.length);this.close=t.models.flatMap((e,t)=>{let n=e.name.startsWith(`close-`)?xr(i,a,e.lo):null;return n?[{id:e.name.slice(6),model:t,plan:n}]:[]}),s.set(a),s.set(o.indices,a.length),this.v=e.createBuffer(`vertex`,i),this.i=e.createBuffer(`index`,e.lead(s)),this.slim=o}},da=class{device;url;then;set=null;asked=null;clock;constructor(e,t,n,r){this.device=e,this.url=t,this.then=r;let i=Pt(n??``),a=Number.isNaN(i)?0:i-Date.now()/1e3;this.clock=()=>Date.now()/1e3+a}lend(e){this.set&&e.adopt(this.set,this.clock)}fetch(){return this.asked??=(async()=>{let e=await Yr(this.url),t=new DataView(e).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t)));this.set=new ua(this.device,n,e,Math.ceil((4+t)/4)*4),this.then()})().catch(e=>{console.warn(`nothing on`,e),setTimeout(()=>{this.asked=null},3e4)})}},fa=[0,15,15.3,15.7,16.1],pa=40,ma=60,ha=1.1,ga=class{device;set;nodes;v;i;at;data;out=[];draw=0;line=0;constructor(e,t,n,r){this.device=e,this.set=t,this.v=e.createBuffer(`vertex`,new Uint8Array(n,r,t.vertexBytes)),this.i=e.createBuffer(`index`,new Uint16Array(n,r+t.vertexBytes)),this.data=new ArrayBuffer(t.ghosts.length*48),this.at=e.createBuffer(`vertex`,this.data.byteLength),this.nodes=t.ghosts.map(e=>{let n=t.models[e.model],r=fa[e.rank],i=new Ge({id:e.id,kind:`ghost`,name:e.name,model:e.model,x:e.x,y:e.y,rot:e.rot,birth:r,rank:e.rank,height:n.height,radius:n.radius,scale:e.scale,unitMeters:e.unitMeters,span:e.span});return i.labels=[{text:`${e.name}\n${e.years}`,x:e.x,y:e.y,kind:`ghost`,min:r+.15,max:24,rank:pa+e.rank}],i})}of(e){return this.set.ghosts.find(t=>t.id===e)}before(e,t){let n=e.kind===`landmark`&&!e.span?e.radius*e.unitMeters:0;return this.nodes.flatMap(({data:r},i)=>{let a=(e.x-r.x)*t,o=(e.y-r.y)*t,s=Math.max(12,r.radius*r.unitMeters),c=Math.hypot(a,o),l=r.span?Math.abs(a*Math.cos(r.rot)-o*Math.sin(r.rot))<r.span/2&&Math.abs(a*Math.sin(r.rot)+o*Math.cos(r.rot))<15:c<Math.max(s,n)*.85;return l||e.kind===`station`&&!r.span&&c<Math.max(s+ma,s*2.05)?[{ghost:this.set.ghosts[i],beside:!l,far:c}]:[]}).sort((e,t)=>e.far-t.far).slice(0,2)}dispose(){for(let e of[this.v,this.i,this.at])e.destroy()}collect(e,t,n,r,i,a,o,s){let c=_(e.zoom,i),l=new DataView(this.data),u=e.width,d=e.height,f=null;this.out.length=0;for(let o of this.nodes){let s=o.data;if(o.seen=!1,e.zoom<s.birth-.5||a<=.01||!n.ghosts&&o.show<=.01)continue;let p=n.unit(o,r,i),[m,h]=e.toWorld(s.x,s.y),g=Math.max(s.span*c*.6,s.radius*p)+s.height*p+60,_=e.heightAt(m,h);if(e.beyond(m,h,g))continue;let[v,y]=w(t,m,h,_,u,d);if(v<-g||y<-g||v>u+g||y>d+g)continue;o.sx=v,o.sy=y,o.top=w(t,m,h,_+s.height*p,u,d)[1],o.half=s.span?Math.max(24,s.span*c*.22):Math.max(10,Math.min(s.radius,9)*p*.7),f??=n.nodes.filter(e=>e.seen&&e.show>.5&&!e.local&&(e.data.kind===`station`||e.data.kind===`venue`||e.data.kind===`event`||e.data.kind===`tour`));let b=o.hidden?0:7,x=o.half*.85-b,S=o.top+b,C=y+o.half*.35-b;if(o.hidden=!s.span&&f.some(e=>Math.abs(e.sx-v)<x&&(e.sy+e.top)/2>S&&(e.sy+e.top)/2<C),o.show<=.01)continue;let T=this.out.length,E=T*48,D=I(0,1,o.show);[m,-h,s.rot,-D,s.span,0,0,p].forEach((e,t)=>l.setFloat32(E+t*4,e,!0)),l.setUint8(E+32,255*D*a),l.setUint8(E+33,0),l.setUint8(E+34,0),l.setUint8(E+35,255*(1-Math.min(1,o.pop))),l.setUint8(E+36,1),l.setUint8(E+37,1),l.setUint8(E+38,1),l.setUint8(E+39,0),l.setFloat32(E+40,0,!0),l.setFloat32(E+44,0,!0),o.seen=!0,this.out.push({model:s.model,coarse:p<1.4,slot:T})}this.out.length&&(this.device.writeBuffer(this.at,0,new Uint8Array(this.data,0,this.out.length*48)),this.draw=s([0,0,1,0,1,c,1,1,0,0,o,0]),this.line=s([0,0,1,0,1,c,1,1,ha,0,o,0]))}get any(){return this.out.length>0}draws(e,t,n){n(e,t?this.line:this.draw),e.setIndexBuffer(this.i,`uint16`);for(let t of this.out){let n=this.set.models[t.model],r=t.coarse?n.lo:n.hi;e.setVertexBuffer(0,this.v,r.vertexOffset),e.setVertexBuffer(1,this.at,t.slot*48),e.drawIndexed(r.indexCount,r.indexOffset,1)}}},_a=class{device;url;then;set=null;asked=null;constructor(e,t,n){this.device=e,this.url=t,this.then=n}look(e,t){this.set?e.haunt(this.set):t>=14.5&&this.fetch()}fetch(){return this.asked??=(async()=>{let e=await Yr(this.url),t=new DataView(e).getUint32(0,!0),n=JSON.parse(new TextDecoder().decode(new Uint8Array(e,4,t)));this.set=new ga(this.device,n,e,Math.ceil((4+t)/4)*4),this.then()})().catch(e=>console.warn(`no ghosts`,e))}},va=class{device;url;then;set=null;asked=!1;constructor(e,t,n){this.device=e,this.url=t,this.then=n}look(e){this.set?e.plan(this.set):this.asked||e.tiles.missing||(this.asked=!0,fetch(this.url).then(async t=>{if(!t.ok)throw Error(`${t.status}`);let n=await t.json();this.set=new ct(this.device,n,e.manifest.center,O(e.manifest.center[1])),this.then()}).catch(e=>console.warn(`no plans`,e)))}};async function ya(){let e=document.createElement(`canvas`);e.width=R,e.height=Ae;let t=e.getContext(`2d`);await Promise.all(Oe.flatMap((e,n)=>ke.map(async(r,i)=>{let a=new Image;a.src=`/terrain/${e}-${r}.png`,await a.decode(),t.drawImage(a,n*256,i*256)})));let n=t.getImageData(0,0,R,Ae).data;return new Pe(Float32Array.from({length:R*Ae},(e,t)=>Math.max(0,n[t*4]*256+n[t*4+1]+n[t*4+2]/256-32768)))}var ba=20,xa=100,Sa=class{el;cam;dirty;pointers=new Map;grab=null;targetZoom=null;zoomAt={x:0,y:0};vel={x:0,y:0,z:0};trail=[];fling=!1;pinch=null;orbit=null;lastTap={t:0,x:0,y:0};tapZoom=null;pressed={t:0,x:0,y:0,moved:!1,button:0};flight=null;gesture=null;turning=!1;edge=null;strip=()=>!1;onEdge=()=>{};onTap=()=>{};onDoubleTap=()=>{};patient=!1;pace=1;onTouch=null;onArrow=null;onHover=()=>{};constructor(e,t,n){this.el=e,this.cam=t,this.dirty=n,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),e.addEventListener(`wheel`,this.wheel,{passive:!1}),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`dblclick`,e=>{this.onDoubleTap(),e.pointerType!==`touch`&&this.zoomTo(this.cam.zoom+(e.shiftKey?-1:1),e.clientX,e.clientY)}),e.addEventListener(`gesturestart`,e=>{e.preventDefault(),this.pointers.size||(this.stop(),this.onTouch?.(),this.gesture={zoom:this.cam.zoom,bearing:this.cam.bearing,rotating:!1})}),e.addEventListener(`gesturechange`,e=>{e.preventDefault();let t=this.gesture,n=e;if(!t)return;let r=this.cam.toMercator(n.clientX,n.clientY);this.cam.zoom=C(t.zoom+Math.log2(n.scale),this.cam.minZoom,this.cam.maxZoom),this.turning&&Math.abs(n.rotation)>10&&(t.rotating=!0),t.rotating&&(this.cam.bearing=t.bearing-n.rotation),this.cam.anchor(r,n.clientX,n.clientY),this.dirty()}),e.addEventListener(`gestureend`,e=>{e.preventDefault(),this.gesture=null}),addEventListener(`keydown`,this.key)}zoomTo(e,t,n){this.targetZoom=C(e,this.cam.minZoom,this.cam.maxZoom),this.zoomAt={x:t,y:n},this.dirty()}flyTo(e,t,n){this.stop();let r=this.cam,i=Math.hypot(e-r.x,t-r.y)*r.worldSize;this.flight={x:e,y:t,z:C(n,r.minZoom,r.maxZoom),x0:r.x,y0:r.y,z0:r.zoom,t:0,ms:380+Math.min(700,i*.35+Math.abs(n-r.zoom)*110)},this.dirty()}glide(e,t,n){this.stop();let r=this.cam,i=Math.hypot(r.width,r.height)/Math.SQRT2/(r.worldSize/2**r.zoom),a=1.3,o=a*a;n=C(n,r.minZoom,r.maxZoom);let s=r.x,c=r.y,l=i/2**r.zoom,u=i/2**n,d=Math.hypot(e-s,t-c),f,p;if(d<l*.01)f=Math.abs(Math.log(u/l))/a,p=e=>[f?e/f:1,l*Math.exp(Math.sign(u-l)*a*e)];else{let e=(e,t)=>(u*u-l*l+t*o*o*d*d)/(2*e*o*d),t=e=>Math.log(-e+Math.sqrt(e*e+1)),n=t(e(l,1));f=(t(e(u,-1))-n)/a,p=e=>[l*(Math.cosh(n)*Math.tanh(a*e+n)-Math.sinh(n))/o/d,l*Math.cosh(n)/Math.cosh(a*e+n)]}this.flight={x:e,y:t,z:n,x0:s,y0:c,z0:r.zoom,t:0,ms:C(700+f*430,900,4800),b0:r.bearing,tilt0:r.tilt,arc:n=>{let[a,o]=p(n*f);return[s+(e-s)*a,c+(t-c)*a,Math.max(r.minZoom,Math.log2(i/o))]}},this.dirty()}get flying(){return this.flight!==null}stop(){this.fling=!1,this.targetZoom=null,this.flight=null}down=e=>{if(this.el.setPointerCapture(e.pointerId),this.stop(),this.onTouch?.(),this.pressed={t:performance.now(),x:e.clientX,y:e.clientY,moved:this.pointers.size>0,button:e.button},this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.pointers.size===1){if(this.turning&&(e.button===2||e.ctrlKey||e.button===0&&e.altKey)){this.orbit={x:e.clientX,y:e.clientY,bearing:this.cam.bearing,tilt:this.cam.tilt};return}let t=performance.now();this.edge=e.button===0&&(e.clientX>=this.cam.width-ba||e.pointerType===`touch`&&this.strip(e.clientX,e.clientY))?{y:e.clientY,zoom:this.cam.zoom,zooming:!1}:null,this.edge&&this.onEdge(this.zoomed),e.pointerType===`touch`&&t-this.lastTap.t<300&&Math.hypot(e.clientX-this.lastTap.x,e.clientY-this.lastTap.y)<40&&(this.tapZoom={y:e.clientY,zoom:this.cam.zoom,x0:e.clientX,y0:e.clientY,moved:!1}),this.grab=this.cam.toMercator(e.clientX,e.clientY),this.trail=[{t,x:e.clientX,y:e.clientY}]}else this.pointers.size===2&&(this.tapZoom=null,this.leaveEdge(),this.startPinch())};get zoomed(){return(this.cam.zoom-this.cam.minZoom)/(this.cam.maxZoom-this.cam.minZoom)}leaveEdge(){this.edge&&(this.edge=null,this.onEdge(null))}two(){let[e,t]=[...this.pointers.values()];return{cx:(e.x+t.x)/2,cy:(e.y+t.y)/2,dist:Math.hypot(e.x-t.x,e.y-t.y),angle:Math.atan2(t.y-e.y,t.x-e.x)*180/Math.PI}}startPinch(){let e=this.two();this.pinch={dist:e.dist,angle:e.angle,zoom:this.cam.zoom,bearing:this.cam.bearing,rotating:!1,m:this.cam.toMercator(e.cx,e.cy)},this.trail=[]}move=e=>{let t=this.pointers.get(e.pointerId);if(!t){this.onHover(e.clientX,e.clientY,e.pointerType);return}Math.hypot(e.clientX-this.pressed.x,e.clientY-this.pressed.y)>(e.pointerType===`touch`?9:4)&&(this.pressed.moved=!0),t.x=e.clientX,t.y=e.clientY;let n=this.cam;if(this.orbit)n.bearing=this.orbit.bearing+(e.clientX-this.orbit.x)*.35,n.tilt=C(this.orbit.tilt+(this.orbit.y-e.clientY)*.2,-40,20);else if(this.pinch&&this.pointers.size>=2){let e=this.two(),t=this.pinch,r=(e.angle-t.angle+540)%360-180;this.turning&&!t.rotating&&Math.abs(r)>12&&(t.rotating=!0,t.angle+=Math.sign(r)*12,r-=Math.sign(r)*12),n.zoom=C(t.zoom+Math.log2(e.dist/t.dist),n.minZoom,n.maxZoom),t.rotating&&(n.bearing=t.bearing-r),n.anchor(t.m,e.cx,e.cy)}else if(this.edge?.zooming||this.edge&&this.pressed.moved&&Math.abs(e.clientY-this.edge.y)>Math.abs(e.clientX-this.pressed.x)){let t=this.edge;t.zooming||(t.zooming=!0,t.y=e.clientY,this.tapZoom=null),n.zoom=C(t.zoom+(t.y-e.clientY)/xa,n.minZoom,n.maxZoom),this.onEdge(this.zoomed)}else if(this.tapZoom){let t=this.tapZoom;Math.abs(e.clientY-t.y)>6&&(t.moved=!0),t.moved&&n.zoomAt(t.zoom+(e.clientY-t.y)/110,t.x0,t.y0)}else if(this.grab&&this.pressed.moved){this.leaveEdge(),n.anchor(this.grab,e.clientX,e.clientY);let t=performance.now();for(this.trail.push({t,x:e.clientX,y:e.clientY});this.trail.length>2&&t-this.trail[0].t>90;)this.trail.shift()}this.dirty()};up=e=>{if(!this.pointers.delete(e.pointerId))return;this.orbit=null;let t=e.type===`pointerup`&&!this.pressed.moved&&!this.pointers.size&&this.pressed.button===0&&performance.now()-this.pressed.t<450;if(this.pinch){if(this.pinch=null,this.pointers.size===1){let[e]=[...this.pointers.values()];this.grab=this.cam.toMercator(e.x,e.y),this.trail=[]}else this.grab=null;return}if(this.tapZoom){this.leaveEdge(),this.onDoubleTap(),this.tapZoom.moved||this.zoomTo(this.cam.zoom+1,e.clientX,e.clientY),this.tapZoom=null,this.grab=null,this.lastTap.t=0;return}if(this.edge?.zooming){this.leaveEdge(),this.grab=null,this.lastTap.t=0;return}this.leaveEdge();let n=performance.now(),r=this.trail[0],i=this.trail[this.trail.length-1];this.grab&&r&&i&&n-i.t<50&&i.t-r.t>12&&(this.vel.x=(i.x-r.x)/(i.t-r.t),this.vel.y=(i.y-r.y)/(i.t-r.t),this.fling=Math.hypot(this.vel.x,this.vel.y)>.12,this.fling&&this.dirty()),r&&i&&Math.hypot(i.x-r.x,i.y-r.y)<8&&(this.lastTap={t:n,x:e.clientX,y:e.clientY}),this.grab=null,t&&this.onTap(e.clientX,e.clientY)};wheel=e=>{e.preventDefault(),this.fling=!1,this.flight=null,this.onTouch?.();let t=e.deltaMode===1?18:e.deltaMode===2?400:1;if(e.ctrlKey)this.targetZoom=null,this.cam.zoomAt(this.cam.zoom-C(e.deltaY*t,-60,60)*.0125,e.clientX,e.clientY),this.dirty();else if(Ca(e))this.zoomTo((this.targetZoom??this.cam.zoom)-C(e.deltaY*t,-240,240)*.0032,e.clientX,e.clientY);else{this.targetZoom=null;let n=this.cam.toMercator(e.clientX,e.clientY);this.cam.anchor(n,e.clientX-e.deltaX*t,e.clientY-e.deltaY*t),this.dirty()}};key=e=>{if(e.target.closest?.(`input, textarea`))return;let{cam:t}=this,n=t.width/2,r=t.height/2,i=(e,i)=>{this.onTouch?.(),t.anchor(t.toMercator(n,r),n-e,r-i),this.dirty()};if(`+=-`.includes(e.key)&&this.onTouch?.(),e.key===`+`||e.key===`=`)this.zoomTo((this.targetZoom??t.zoom)+.5,n,r);else if(e.key===`-`)this.zoomTo((this.targetZoom??t.zoom)-.5,n,r);else if(e.key===`ArrowLeft`&&this.onArrow?.(-1)||e.key===`ArrowRight`&&this.onArrow?.(1))return;else e.key===`ArrowLeft`?i(-90,0):e.key===`ArrowRight`?i(90,0):e.key===`ArrowUp`?i(0,-90):e.key===`ArrowDown`?i(0,90):e.key===`n`&&(t.bearing=0,t.tilt=0,this.dirty())};step(e){let t=this.cam,n=!1;if(this.flight){let r=this.flight;if(this.pace+=((r.arc&&this.patient&&r.t>.4?.3:1)-this.pace)*Math.min(1,e/180),r.t=Math.min(1,r.t+e/r.ms*this.pace),r.arc&&r.t<1){let e=r.t*r.t*(3-2*r.t);[t.x,t.y,t.zoom]=r.arc(e),t.bearing=r.b0*(1-e),t.tilt=r.tilt0*(1-e)}else{let e=r.t<.5?4*r.t**3:1-(-2*r.t+2)**3/2;t.zoom=r.z0+(r.z-r.z0)*e,t.x=r.x0+(r.x-r.x0)*e,t.y=r.y0+(r.y-r.y0)*e,r.arc&&(t.bearing=t.tilt=0)}t.clampCenter(),r.t>=1?this.flight=null:n=!0}if(this.targetZoom!==null){let r=this.targetZoom-t.zoom,i=1-Math.exp(-e/55);Math.abs(r)<.0015?(t.zoomAt(this.targetZoom,this.zoomAt.x,this.zoomAt.y),this.targetZoom=null):(t.zoomAt(t.zoom+r*i,this.zoomAt.x,this.zoomAt.y),n=!0)}if(this.fling){let r=t.width/2,i=t.height/2;t.anchor(t.toMercator(r,i),r+this.vel.x*e,i+this.vel.y*e);let a=Math.exp(-e/280);this.vel.x*=a,this.vel.y*=a,this.fling=Math.hypot(this.vel.x,this.vel.y)>.02,n||=this.fling}return n}};function Ca(e){if(e.deltaMode!==0)return!0;let t=e.wheelDeltaY;return e.deltaX!==0||t===void 0||t===0?!1:Math.abs(t)%120==0&&Math.abs(t+e.deltaY*3)>1}var wa=class{el=document.querySelector(`#loading`);bar=this.el?.querySelector(`[role=progressbar]`);part=0;most=0;done;gone=new Promise(e=>{this.done=e});constructor(){this.at(.1),addEventListener(`error`,this.fail),addEventListener(`unhandledrejection`,this.fail)}at(e){!this.bar||e<=this.part||(this.part=e,this.bar.style.setProperty(`--part`,`${(e*100).toFixed(1)}%`),this.bar.setAttribute(`aria-valuenow`,String(Math.round(e*100))))}tiles(e){this.el&&(this.most=Math.max(this.most,e),e?this.at(.7+.3*(1-e/this.most)):(this.el.remove(),this.el=null,this.done(),delete document.documentElement.dataset.loading,removeEventListener(`error`,this.fail),removeEventListener(`unhandledrejection`,this.fail)))}fail=()=>{if(!this.el)return;this.el.querySelector(`p`).textContent=`The map didn’t load`,this.bar.hidden=!0;let e=this.el.querySelector(`button`);e.hidden=!1,e.onclick=()=>location.reload()}},Ta=`clay-map-lost`,Ea=3e5,Da=3,Oa=()=>{try{let e=JSON.parse(sessionStorage.getItem(Ta)??``);return Date.now()-e.at<Ea?e:null}catch{return null}},ka=e=>{try{return sessionStorage.setItem(Ta,JSON.stringify(e)),!0}catch{return!1}},Aa=Oa();Aa&&ka({...Aa,used:!0});var ja=Aa&&!Aa.used?{time:Aa.time,weather:Aa.weather}:{},Ma=Math.min(2,Math.max(0,(Aa?.times??0)-1));async function Na(){if(Aa){if(Aa.times>Da)throw ka({...Aa,times:Da,used:void 0}),Error(`lost the graphics again and again`);for(let e of[Aa.soon?2e3:0,500,1e3,2e3,4e3]){await new Promise(t=>setTimeout(t,e));let t=document.createElement(`canvas`).getContext(`webgl2`);if(!t||t.isContextLost())continue;t.clear(t.COLOR_BUFFER_BIT);let n=t.getError()===0;if(t.getExtension(`WEBGL_lose_context`)?.loseContext(),n)return}}}var Pa=document.hidden?1/0:-1/0;document.addEventListener(`visibilitychange`,()=>{Pa=document.hidden?1/0:performance.now()});function Fa(e){let t=ja;try{t=e()}catch{}let n=performance.now()-Pa<3e3;if(!ka({times:(Oa()?.times??0)+ +!n,at:Date.now(),soon:performance.now()<5e3,...t}))return;let r=()=>{document.hidden||location.reload()};document.addEventListener(`visibilitychange`,r),r()}var Ia=`clay-map-perf`,La=(e,t,n)=>({key:e,label:t,options:[[!0,`On`],[!1,`Off`]],note:n}),Ra=[[`Frame`,[{key:`resolution`,label:`Resolution`,options:[[0,`Screen`],[3,`3×`],[2,`2×`],[1.5,`1.5×`],[1.25,`1.25×`],[1,`1×`],[.75,`0.75×`]]},La(`auto`,`Lower it in motion if slow`),{key:`idle`,label:`Idle frame rate`,options:[[60,`60 fps`],[30,`30 fps`],[15,`15 fps`],[8,`8 fps`],[0,`1 fps`]]},La(`msaa`,`Smooth edges`,`reloads the page`)]],[`Light`,[{key:`shadow`,label:`Shadow detail`,options:[[4096,`4096`],[2048,`2048`],[1536,`1536`],[1024,`1024`],[512,`512`],[0,`No shadows`]]},{key:`shadowSoft`,label:`Shadow softness`,options:[[2,`Soft`],[1,`Fast`]]},{key:`shadeEvery`,label:`Idle shadows`,options:[[1,`Every frame`],[2,`Every 2nd`],[4,`Every 4th`],[15,`Every 15th`]]},La(`occlusion`,`Contact shading`),La(`grain`,`Clay texture`),La(`mirror`,`Reflections on water`)]],[`Objects`,[{key:`hold`,label:`Building and tree density`,options:[[0,`Full`],[.25,`A little less`],[.5,`Less`],[1,`Sparse`]]},{key:`mesh`,label:`Model detail`,options:[[4,`Always fine`],[1.5,`Finer`],[1,`Normal`],[.7,`Coarser`],[.1,`Always coarse`]]},La(`detail`,`Roof and window detail`),La(`trees`,`Trees and plants`),La(`streets`,`Street names`)]],[`Motion`,[La(`vehicles`,`Trains, buses, ferries`),La(`wildlife`,`Sailboats, gulls, planes`),La(`clouds`,`Clouds`),La(`weather`,`Rain, snow and fog`)]]],za=class{native;changed;open=!1;s;chosen={};base;presets;el=document.querySelector(`#perf`);last=0;frames=0;cpu=0;active=0;slowest=0;constructor(e,t,n,r=0){this.native=t,this.changed=n,this.base={...e,resolution:0,auto:!0,idle:30},this.presets={Fast:{...this.base,resolution:1,shadow:1024,shadowSoft:1,shadeEvery:4,hold:.5,mesh:.7,detail:!1,grain:!1,mirror:!1,idle:15},Balanced:{...this.base,resolution:1.5,shadow:Math.min(1536,e.shadow),shadowSoft:1,shadeEvery:4,mesh:.7},Full:{...this.base}},this.s={...this.base};try{let e=JSON.parse(localStorage.getItem(Ia)??`{}`);for(let[,t]of Ra)for(let n of t)n.options.some(([t])=>t===e[n.key])&&(this.chosen[n.key]=e[n.key])}catch{}if(Object.assign(this.s,this.chosen),r){let e=this.presets[r>1?`Fast`:`Balanced`],{s:t}=this;for(let n of[`shadow`,`mesh`,`idle`])t[n]=Math.min(t[n],e[n]);for(let n of[`shadeEvery`,`hold`])t[n]=Math.max(t[n],e[n]);for(let n of[`detail`,`grain`,`mirror`])t[n]&&=e[n];t.shadowSoft=e.shadowSoft,t.resolution=Math.min(this.ratio,e.resolution)}this.build()}get ratio(){return this.s.resolution||Math.min(this.native,3)}toggle(e=!this.open){this.open=e,this.el.hidden=!e,document.querySelector(`#debug`).setAttribute(`aria-expanded`,String(e)),this.last=this.frames=this.cpu=this.active=this.slowest=0,e&&this.paint()}set(e){let t=this.s.msaa;Object.assign(this.s,e),Object.assign(this.chosen,e);try{localStorage.setItem(Ia,JSON.stringify(this.chosen))}catch{}this.paint(),this.s.msaa===t?this.changed():location.reload()}build(){this.el.innerHTML=`<h3>Performance<button class="reset">Reset</button></h3>
      <div class="nums"><div><b data-n="fps">–</b><span data-n="what">fps</span></div><div><b data-n="cpu">–</b><span>CPU ms</span></div><div><b data-n="gpu">–</b><span>GPU ms</span></div></div><pre></pre>
      <div class="seg"><div>${Object.keys(this.presets).map(e=>`<button data-p="${e}">${e}</button>`).join(``)}</div></div>`+Ra.map(([e,t])=>`<h4>${e}</h4>${t.map(e=>`<div class="row"><label for="pf-${e.key}">${e.label}${e.note?` <small>${e.note}</small>`:``}</label>${typeof e.options[0][0]==`boolean`?`<label class="mark"><input type="checkbox" id="pf-${e.key}" data-k="${e.key}"><span></span></label>`:`<select id="pf-${e.key}" data-k="${e.key}">${e.options.map(([e,t])=>`<option value="${e}">${t}</option>`).join(``)}</select>`}</div>`).join(``)}`).join(``),this.el.onchange=e=>{let t=e.target,n=t.dataset.k;n&&this.set({[n]:t instanceof HTMLInputElement?t.checked:+t.value})},this.el.onclick=e=>{let t=e.target;t.closest(`.reset`)&&this.set(this.base);let n=t.closest(`[data-p]`);n&&this.set(this.presets[n.dataset.p])}}paint(){this.el.querySelectorAll(`[data-k]`).forEach(e=>{let t=this.s[e.dataset.k];e instanceof HTMLInputElement?e.checked=!!t:e.value=String(t)}),this.el.querySelectorAll(`[data-p]`).forEach(e=>{let t=this.presets[e.dataset.p];e.setAttribute(`aria-pressed`,String(Object.entries(t).every(([e,t])=>this.s[e]===t)))})}frame(e){if(!this.open)return;if(this.frames++,this.cpu+=e.cpu,this.active+=+!!e.acting,this.slowest=Math.max(this.slowest,e.gap),!this.last){this.last=e.t,this.frames=0,this.cpu=0;return}let t=e.t-this.last;if(t<500||!this.frames)return;let n=(e,t)=>{this.el.querySelector(`[data-n="${e}"]`).textContent=t};n(`fps`,(this.frames*1e3/t).toFixed(0)),n(`what`,`fps, ${this.active>this.frames/2?`moving`:`idle`}`),n(`cpu`,(this.cpu/this.frames).toFixed(1)),n(`gpu`,e.gpu===null?`n/a`:e.gpu.toFixed(1)),this.el.querySelector(`pre`).textContent=`${e.text()}\nslowest frame ${this.slowest.toFixed(0)} ms`,this.last=e.t,this.frames=this.cpu=this.active=this.slowest=0}},Ba=class{full;auto;moving;gaps=[];before=0;settled=!1;constructor(e,t){this.full=e,this.auto=t,this.moving=e}next(e,t,n){if(t&&e<100&&this.gaps.push(e),this.auto&&!this.settled&&this.gaps.length>=24){let e=this.gaps.sort((e,t)=>e-t)[this.gaps.length>>1];this.gaps=[],e>20&&(this.before||=e,this.moving>2?this.moving=2:this.moving>1.5?this.moving=1.5:(this.settled=!0,e>this.before*.85&&(this.moving=this.full)))}return n>180?this.full:this.moving}},Va=4294967296,Ha=12,Ua=32,Wa=new TextDecoder,Ga=0,Ka=1,qa=2,Ja=5,Ya=class{constructor(e){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer,this.buf.byteOffset,this.buf.byteLength),this.pos=0,this.type=0,this._valueStart=-1,this.length=this.buf.length}readFields(e,t,n=this.length){let r;for(;r=this.nextField(n);)e(r,t,this);return t}readMessage(e,t){return this.readFields(e,t,this.readVarint()+this.pos)}readFixed32(){let e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){let e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*Va;return this.pos+=8,e}readSFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*Va;return this.pos+=8,e}readFloat(){let e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){let e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){let t=this.buf,n=t[this.pos++];if(n<128)return n;let r=n&127,i;return i=t[this.pos++],r|=(i&127)<<7,i<128||(i=t[this.pos++],r|=(i&127)<<14,i<128)||(i=t[this.pos++],r|=(i&127)<<21,i<128)?r:(i=t[this.pos],r|=(i&15)<<28,Xa(r,e,this))}readSVarint(){let e=this.readVarint();return e<4294967296?e>>>1^-(e&1):e%2==1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){let e=this.readVarint()+this.pos,t=this.pos;return this.pos=e,e-t>=(this.buf[t]<128?Ha:Ua)?Wa.decode(this.buf.subarray(t,e)):Qa(this.buf,t,e)}readBytes(){let e=this.readVarint()+this.pos,t=this.buf.subarray(this.pos,e);return this.pos=e,t}readPackedVarint(e=[],t){let n=this.readPackedEnd(),r=this.buf,i=this.pos;for(;i<n;){let n=r[i];if(n<128){e.push(n),i++;continue}let a=r[i+1];a<128?(e.push(n&127|a<<7),i+=2):(this.pos=i,e.push(this.readVarint(t)),i=this.pos)}return this.pos=i,e}readPackedSVarint(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFloat());return e}readPackedDouble(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===qa?this.readVarint()+this.pos:this.pos+1}nextField(e=this.length){if(this.pos===this._valueStart&&this.skip(this.type),this.pos>=e)return 0;let t=this.readVarint();return this.type=t&7,this._valueStart=this.pos,t>>>3}skip(e){let t=e&7;if(t===Ga)for(;this.buf[this.pos++]>127;);else if(t===qa)this.pos=this.readVarint()+this.pos;else if(t===Ja)this.pos+=4;else if(t===Ka)this.pos+=8;else throw Error(`Unimplemented type: ${t}`)}};function Xa(e,t,n){let r=n.buf,i,a;if(a=r[n.pos++],i=(a&112)>>4,a<128||(a=r[n.pos++],i|=(a&127)<<3,a<128)||(a=r[n.pos++],i|=(a&127)<<10,a<128)||(a=r[n.pos++],i|=(a&127)<<17,a<128)||(a=r[n.pos++],i|=(a&127)<<24,a<128)||(a=r[n.pos++],i|=(a&1)<<31,a<128))return Za(e,i,t);throw Error(`Expected varint not more than 10 bytes`)}function Za(e,t,n){return n?t*4294967296+(e>>>0):(t>>>0)*4294967296+(e>>>0)}function Qa(e,t,n){let r=``;for(let i=t;i<n;i++){let a=e[i];if(a>127){let r=e[i+1]^128,o=e[i+2]^128;if(a>=194&&a<224&&r<64&&i+1<n)a=(a&31)<<6|r,i++;else if((a&240)==224&&r<64&&o<64&&i+2<n&&(a=(a&15)<<12|r<<6|o)>=2048&&(a<55296||a>57343))i+=2;else return Wa.decode(e.subarray(t,n))}r+=String.fromCharCode(a)}return r}var $a=[``,`-ace`,`-bdfm`,`-g`,`-jz`,`-nqrw`,`-l`,`-si`].map(e=>`https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs${e}`);function eo(e,t,n){for(;e.pos<t;){let t=e.readVarint(),r=t>>3,i=t&7,a=e.pos;n[r]?.(e,i),e.pos===a&&e.skip(t)}}var V=(e,t)=>{eo(e,e.readVarint()+e.pos,t)};function to(e,t){let n=t?t.stops.findIndex(t=>t.id===e.stops[0].id):-1;return n>0&&(e.stops=[...t.stops.slice(0,n).map(t=>t.dep>e.seen?{...t,arr:Math.min(t.arr,e.seen),dep:e.seen}:t),...e.stops]),e}var no={AAL:`American`,DAL:`Delta`,UAL:`United`,JBU:`JetBlue`,SWA:`Southwest`,ASA:`Alaska`,NKS:`Spirit`,FFT:`Frontier`,RPA:`Republic`,EDV:`Endeavor`,ENY:`Envoy`,JIA:`PSA`,GJS:`GoJet`,FDX:`FedEx`,UPS:`UPS`,BAW:`British Airways`,VIR:`Virgin Atlantic`,AFR:`Air France`,DLH:`Lufthansa`,KLM:`KLM`,EIN:`Aer Lingus`,IBE:`Iberia`,TAP:`TAP`,SWR:`Swiss`,ACA:`Air Canada`,UAE:`Emirates`,QTR:`Qatar Airways`,THY:`Turkish`,ELY:`El Al`,SIA:`Singapore Airlines`,JAL:`Japan Airlines`,ANA:`ANA`,KAL:`Korean Air`,AVA:`Avianca`,CMP:`Copa`,EJA:`NetJets`},ro=6371,io=e=>e*Math.PI/180,ao=(e,t)=>{let n=Math.sin(io(t.lat-e.lat)/2)**2+Math.cos(io(e.lat))*Math.cos(io(t.lat))*Math.sin(io(t.lon-e.lon)/2)**2;return 2*ro*Math.asin(Math.min(1,Math.sqrt(n)))},oo=(e,t)=>{let n=Math.sin(io(t.lon-e.lon))*Math.cos(io(t.lat)),r=Math.cos(io(e.lat))*Math.sin(io(t.lat))-Math.sin(io(e.lat))*Math.cos(io(t.lat))*Math.cos(io(t.lon-e.lon));return(Math.atan2(n,r)*180/Math.PI+360)%360},so=(e,t)=>Math.abs((e-t+540)%360-180);function co(e,t){let{from:n,to:r}=e,i=ao(n,r),a=ao(n,t),o=ao(r,t);if(!i||!Number.isFinite(i))return!1;let s=a/ro,c=io(oo(n,t)),l=io(oo(n,r)),u=Math.abs(Math.asin(Math.max(-1,Math.min(1,Math.sin(s)*Math.sin(c-l)))))*ro,d=Math.acos(Math.max(-1,Math.min(1,Math.cos(s)/Math.cos(u/ro))))*ro*Math.sign(Math.cos(c-l));if((d<0?a:d>i?o:u)>Math.max(120,i*.15))return!1;let f=t.up<12e3;return!(f&&a>80&&o>80||t.up>0&&t.climb!==null&&(f&&a<80&&o>80&&t.climb<-300||f&&o<80&&a>80&&t.climb>300)||t.up>0&&a>60&&o>60&&so(t.track,oo(t,r))>100)}var lo=e=>{let t=/^([A-Z]{3})(\d.*)$/.exec(e);return t&&no[t[1]]?`${no[t[1]]} ${t[2]}`:e},uo={B737:`Boeing 737-700`,B738:`Boeing 737-800`,B739:`Boeing 737-900`,B38M:`Boeing 737 MAX 8`,B39M:`Boeing 737 MAX 9`,B752:`Boeing 757-200`,B753:`Boeing 757-300`,B763:`Boeing 767-300`,B764:`Boeing 767-400`,B772:`Boeing 777-200`,B77W:`Boeing 777-300ER`,B77L:`Boeing 777-200LR`,B788:`Boeing 787-8`,B789:`Boeing 787-9`,B78X:`Boeing 787-10`,B748:`Boeing 747-8`,B744:`Boeing 747-400`,A319:`Airbus A319`,A320:`Airbus A320`,A321:`Airbus A321`,A20N:`Airbus A320neo`,A21N:`Airbus A321neo`,A332:`Airbus A330-200`,A333:`Airbus A330-300`,A339:`Airbus A330-900`,A343:`Airbus A340-300`,A346:`Airbus A340-600`,A359:`Airbus A350-900`,A35K:`Airbus A350-1000`,A388:`Airbus A380`,BCS1:`Airbus A220-100`,BCS3:`Airbus A220-300`,E170:`Embraer 170`,E75L:`Embraer 175`,E75S:`Embraer 175`,E190:`Embraer 190`,CRJ2:`CRJ200`,CRJ7:`CRJ700`,CRJ9:`CRJ900`,C172:`Cessna 172`,PC12:`Pilatus PC-12`},fo=`https://map-feeds.nateparrott.com`,po=class{city;tiles;onUpdate;data={trips:[],vehicles:new Map,planes:0,now:()=>Date.now()/1e3};updated={subway:0,bus:0,ferry:0};perFeed=new Map;timers=[];constructor(e,t,n){this.city=e,this.tiles=t,this.onUpdate=n}stop(){for(let e of this.timers)clearInterval(e);this.timers=[]}start(e){let t=(t,n)=>{let r=()=>{document.hidden||n().then(this.onUpdate).catch(e=>console.info(`feed`,e.message))};e.then(r),this.timers.push(window.setInterval(r,t))};t(2e4,async()=>{await Promise.allSettled($a.map(e=>this.subway(e))),this.data.trips=[...this.perFeed.values()].flatMap(e=>[...e.values()])}),t(3e4,()=>this.vehicles(`bus`,`${fo}/bus`)),t(15e3,()=>this.vehicles(`ferry`,`${fo}/ferry`)),this.data.planes=this.data.now(),t(3e4,()=>this.planes())}async get(e){let t=await fetch(e);if(!t.ok)throw Error(`${e}: ${t.status}`);return new Ya(new Uint8Array(await t.arrayBuffer()))}async subway(e){let t=await this.get(e),n=[],r=this.data.now();eo(t,t.length,{2:t=>V(t,{3:t=>{let i=``,a=``,o=!1,s=[];V(t,{1:e=>V(e,{1:e=>{i=e.readString()},5:e=>{a=e.readString()},1001:e=>V(e,{2:e=>{o=!!e.readVarint()}})}),2:e=>{let t={id:``,arr:0,dep:0};V(e,{2:e=>V(e,{2:e=>{t.arr=e.readVarint(!0)}}),3:e=>V(e,{2:e=>{t.dep=e.readVarint(!0)}}),4:e=>{t.id=e.readString()}}),t.arr||=t.dep,t.dep||=t.arr,t.id&&s.push(t)}}),o&&s.length&&s[0].arr<r+600&&n.push(to({id:i,route:a===`SS`?`SI`:a,stops:s,seen:r},this.perFeed.get(e)?.get(i)))}})});let i=new Map(n.map(e=>[e.id,e]));for(let[t,n]of this.perFeed.get(e)??[])!i.has(t)&&r-n.seen<75&&n.stops[n.stops.length-1].arr>r&&i.set(t,n);this.perFeed.set(e,i),this.updated.subway=r}async vehicles(e,t){let n=await this.get(t),r=this.data.now(),i=new Set,a=e===`bus`?34:18;eo(n,n.length,{2:t=>{let n=``,o=``,s=``,c=``,l=0,u=0,d=-1,f=``;if(V(t,{1:e=>{n=e.readString()},4:e=>V(e,{1:e=>V(e,{1:e=>{s=e.readString()},5:e=>{o=e.readString()}}),7:e=>{c=e.readString()},2:e=>V(e,{1:e=>{l=e.readFloat()},2:e=>{u=e.readFloat()},3:e=>{d=e.readFloat()}}),8:e=>V(e,{2:e=>{f=e.readString()}})})}),!l||!u)return;let p=`${e}:${n}`,m=N(u),h=ue(l),g=this.data.vehicles.get(p);i.add(p);let _=e===`bus`?`${o} bus`:`NYC Ferry ${f}`.trim();if(!g){let t=(d<0?90:d)*Math.PI/180;this.data.vehicles.set(p,{id:p,kind:e,label:_,route:e===`ferry`?`ferry-${o}`:o,trip:s,stop:c,x:m,y:h,fx:m,fy:h,t0:r-1,t1:r,hx:Math.sin(t),hy:-Math.cos(t)});return}let v=Math.max(0,Math.min(1.15,(r-g.t0)/(g.t1-g.t0)));g.fx+=(g.x-g.fx)*v,g.fy+=(g.y-g.fy)*v;let y=m-g.fx,b=h-g.fy,x=Math.hypot(y,b);x>3e-7&&(g.hx=y/x,g.hy=b/x),x>4e-5&&(g.fx=m,g.fy=h),g.x=m,g.y=h,g.t0=r,g.t1=r+a,g.label=_,g.trip=s,g.stop=c,g.route=e===`ferry`?`ferry-${o}`:o}});for(let[t,n]of this.data.vehicles)n.kind===e&&!i.has(t)&&this.data.vehicles.delete(t);this.updated[e]=r}planeInfo=new Map;async planes(){let e=await fetch(`${fo}/planes`);if(!e.ok)throw Error(`planes: ${e.status}`);let{ac:t,age:n}=await e.json(),r=this.data.now(),i=new Set;for(let e of t){if(e.lat===void 0||e.lon===void 0||(e.seen_pos??0)>40||e.category===`A7`||e.category?.startsWith(`C`))continue;let t=`plane:${e.hex}`,a=typeof e.alt_baro==`number`?Math.max(1,e.alt_baro):0,o=e.track??e.true_heading??45,s=o*Math.PI/180,c=Math.sin(s),l=-Math.cos(s),u=a||(e.gs??0)>45?(e.gs??0)*.5144/O(ue(e.lat)):0,d=u*((e.seen_pos??0)+n),f=N(e.lon)+c*d,p=ue(e.lat)+l*d,m=f+c*u*32,h=p+l*u*32,g=lo(e.flight?.trim()||e.r||e.hex),_=this.data.vehicles.get(t),v=c*u,y=l*u,b=_&&Qn(_,r),x=b&&Math.hypot(b.x-f,b.y-p)<15e-5?b:{x:f,y:p,vx:v,vy:y,up:a};this.data.vehicles.set(t,{id:t,kind:`plane`,label:g,route:``,trip:``,stop:``,up:a,x:m,y:h,fx:x.x,fy:x.y,t0:r,t1:r+32,hx:c,hy:l,course:{vx0:x.vx,vy0:x.vy,vx1:v,vy1:y,up0:x.up}});let S=this.planeInfo.get(t);this.planeInfo.set(t,{type:(e.desc??uo[e.t??``]??e.t??``).replace(/[A-Z]{4,}/g,e=>e[0]+e.slice(1).toLowerCase()),knots:e.gs??0,track:o,call:e.flight?.trim().toUpperCase()??``,at:{lat:e.lat,lon:e.lon,up:a,track:o,climb:S&&S.at.up>0&&a>0?a-S.at.up:null}}),i.add(t)}for(let[e,t]of this.data.vehicles)t.kind===`plane`&&!i.has(e)&&(this.data.vehicles.delete(e),this.planeInfo.delete(e));this.data.planes=r}routes=new Map;route(e){if(!/^[A-Z]{3}\d[A-Z0-9]{0,4}$/.test(e))return Promise.resolve(null);let t=this.routes.get(e);return t||(t=fetch(`https://api.adsbdb.com/v0/callsign/${e}`).then(async e=>{if(e.status===404)return null;if(!e.ok)throw Error(`route: ${e.status}`);let t=(await e.json()).response?.flightroute;if(!t?.origin||!t.destination)return null;let n=e=>({place:e.municipality||e.name||e.iata_code||e.icao_code||``,code:e.iata_code||e.icao_code||``,lat:Number(e.latitude),lon:Number(e.longitude)}),r=n(t.origin),i=n(t.destination);return[r.lat,r.lon,i.lat,i.lon].every(Number.isFinite)?{from:r,to:i,airline:t.airline?.name??``}:null}),t.catch(()=>this.routes.delete(e)),this.routes.set(e,t)),t}once=new Map;json(e){let t=this.once.get(e);return t||(t=fetch(e).then(t=>{if(!t.ok)throw Error(`${e}: ${t.status}`);return t.json()}),t.catch(()=>this.once.delete(e)),this.once.set(e,t)),t}predictions=new Map;tripFeed(e){let t=this.predictions.get(e);if(t&&this.data.now()-t.at<25)return t.trips;let n=this.get(e).then(e=>{let t=new Map;return eo(e,e.length,{2:e=>V(e,{3:e=>{let n=``,r=[];V(e,{1:e=>V(e,{1:e=>{n=e.readString()}}),2:e=>{let t={id:``,arr:0,dep:0};V(e,{2:e=>V(e,{2:e=>{t.arr=e.readVarint(!0)}}),3:e=>V(e,{2:e=>{t.dep=e.readVarint(!0)}}),4:e=>{t.id=e.readString()}}),t.arr||=t.dep,t.id&&t.arr&&r.push(t)}}),n&&t.set(n,r)}})}),t});return n.catch(()=>this.predictions.delete(e)),this.predictions.set(e,{at:this.data.now(),trips:n}),n}async busCalls(e){let[t,n]=await Promise.all([this.tripFeed(`${fo}/bus-trips`),this.json(`${this.tiles}/busstops.json`)]);return(t.get(e.trip)??[]).map(e=>({name:n[e.id]??`Stop ${e.id}`,t:e.arr}))}async ferryCalls(e,t){let n=await this.tripFeed(`${fo}/ferry-trips`).then(t=>t.get(e.trip)).catch(()=>void 0);if(n?.length)return{scheduled:!1,calls:n.map(e=>({name:t(`f${e.id}`),t:e.arr,stop:`f${e.id}`}))};let r=(await this.json(`${this.tiles}/ferry.json`))[e.trip]??[],i=new Date(this.data.now()*1e3),[a,o,s]=new Intl.DateTimeFormat(`en-US`,{timeZone:this.city.timeZone,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`}).format(i).split(`:`).map(Number),c=this.data.now()-(a*3600+o*60+s);return{scheduled:!0,calls:r.map(([e,n])=>({name:t(e),t:c+n,stop:e}))}}},mo=`rgba(255,248,232,.95)`,ho=`rgba(16,20,36,.9)`,go={hood:{size:12.5,weight:600,day:{color:`#7a4c38`,halo:`rgba(255,247,229,.92)`},night:{color:`#dcbfa8`,halo:ho},haloWidth:4,upper:!0,spacing:1.6},street:{size:13,weight:600,day:{color:`#fbf7ee`,halo:`rgba(84,78,80,.5)`},night:{color:`#d8d3cc`,halo:`rgba(20,20,28,.5)`},haloWidth:2.5},track:{size:13,weight:600,day:{color:`#5a3f36`,halo:`rgba(255,248,232,.94)`},night:{color:`#e4cdb8`,halo:ho},haloWidth:4},stop:{size:11,weight:600,day:{color:`#54433c`,halo:`rgba(255,250,238,.95)`},night:{color:`#d9c8b8`,halo:ho},haloWidth:3.5},city:{size:25,weight:600,day:{color:`#5b3a2a`,halo:mo},night:{color:`#f4e3c4`,halo:ho},haloWidth:5},park:{size:13,weight:500,day:{color:`#2f6a35`,halo:`rgba(246,252,226,.92)`},night:{color:`#a5d29a`,halo:ho},haloWidth:4},landmark:{size:13.5,weight:600,day:{color:`#8a2f26`,halo:`rgba(255,250,238,.97)`},night:{color:`#ffc59a`,halo:ho},haloWidth:4.5},ghost:{size:12,weight:550,day:{color:`#46557a`,halo:`rgba(250,251,253,.97)`},night:{color:`#b9c8e6`,halo:ho},haloWidth:4},planned:{size:11.5,weight:600,day:{color:`#8e1f35`,halo:`rgba(255,247,244,.96)`},night:{color:`#ffa3aa`,halo:ho},haloWidth:4},venue:{size:12,weight:500,day:{color:`#4d3a52`,halo:`rgba(255,251,240,.96)`},night:{color:`#e9d8f2`,halo:ho},haloWidth:4},tour:{size:13,weight:600,day:{color:`#1f6470`,halo:`rgba(250,253,248,.97)`},night:{color:`#8fdce0`,halo:ho},haloWidth:4.5},pin:{size:13.5,weight:600,day:{color:`#b02a22`,halo:`rgba(255,251,240,.97)`},night:{color:`#ff9c8c`,halo:ho},haloWidth:4.5}},_o=new Map;function vo(e){_o=e}var H=document.createElement(`canvas`),U=H.getContext(`2d`,{willReadFrequently:!0});function yo(e,t){let n=U.getImageData(0,0,e,t).data;for(let e=0;e<n.length;e+=4){let t=n[e+3]/255;n[e]*=t,n[e+1]*=t,n[e+2]*=t}return{width:e,height:t,data:n}}var bo=(e,t)=>{let n=e.split(` `),r=[e];if(e.length>t&&n.length>1){let e=1e9;for(let t=1;t<n.length;t++){let i=n.slice(0,t).join(` `),a=n.slice(t).join(` `),o=Math.max(i.length,a.length);o<e&&(e=o,r=[i,a])}}return r},xo=(e,t)=>{U.font=e,U.textAlign=`center`,U.textBaseline=`middle`,U.lineJoin=`round`,`letterSpacing`in U&&(U.letterSpacing=`${t}px`)},So=`"Quicksand Variable", ui-rounded, system-ui, sans-serif`,Co=1,wo=180,To=700;function Eo(e,t,n,r=900){So=e,Co=t,wo=n,To=r,Io.clear()}function Do(e,t,n){let[,r,i]=/^(\d+) ([\d.]+)px/.exec(U.font)??[],a=Math.min(140,+(r??0)-To);a>0&&(U.strokeStyle=U.fillStyle,U.lineJoin=`round`,U.lineWidth=+i*a*4e-4,U.strokeText(e,t,n)),U.fillText(e,t,n)}var Oo=e=>Math.max(200,Math.min(900,e+wo)),ko=(e,t,n)=>{let r=t*Co;if(e.kind===`sign`||e.kind===`bullets`)return Vo(e,r,n);if(e.kind===`train`)return zo(e,r);if(e.kind===`number`||e.kind===`here`)return Bo(e,r);if(e.kind===`balloon`)return jo(e.text);if(e.kind===`flag`)return Mo(e.text);if(e.kind===`event`)return No(e,r,n);let i=go[e.kind],a=i[n];return Ao(e.kind===`ghost`?e.text.split(`
`):e.kind===`street`||e.kind===`track`?[e.text]:bo(i.upper?e.text.toUpperCase():e.text,16),`${Oo(i.weight)} ${i.size*r}px ${So}`,i.size*r,(i.spacing??0)*r,a,i.haloWidth*r)};function Ao(e,t,n,r,i,a){xo(t,r);let o=Math.ceil(a),s=n*1.12,c=Math.ceil(Math.max(...e.map(e=>U.measureText(e).width)))+o*2,l=Math.ceil(s*e.length)+o*2;return H.width=c,H.height=l,xo(t,r),e.forEach((e,t)=>{U.strokeStyle=i.halo,U.lineWidth=a,U.strokeText(e,c/2,o+s*(t+.52))}),e.forEach((e,t)=>{U.fillStyle=i.color,Do(e,c/2,o+s*(t+.52))}),yo(c,l)}function jo(e){let t=e=>`${Oo(620)} ${e}px ${So}`;xo(t(100),0);let n=e=>U.measureText(e).width/100,r=Jt(e,n),i=qt(r,n)*256,a=i*.98;return H.width=512,H.height=256,xo(t(i),0),U.fillStyle=`#fff`,r.forEach((e,t)=>Do(e,256,128+a*(t-(r.length-1)/2)+i*.04)),yo(512,256)}function Mo(e){let t=e=>`${Oo(680)} ${e}px ${So}`,n=e=>U.measureText(e).width,r=e.split(` `);xo(t(100),0);let i=[e];for(let e=1;e<r.length;e++){let t=[r.slice(0,e).join(` `),r.slice(e).join(` `)];Math.max(...t.map(n))<Math.max(...i.map(n))&&(i=t)}let a=Math.max(...i.map(n))/100,o=Math.min(192*(i.length>1?.37:.44),764/a),s=o*1.02;return H.width=Math.ceil(a*o)+4,H.height=192,xo(t(o),0),U.fillStyle=`#fff`,i.forEach((e,t)=>U.fillText(e,H.width/2,96+s*(t-(i.length-1)/2)+o*.04)),yo(H.width,192)}function No(e,t,n){let[r,i]=e.text.split(`
`),a=r?bo(r,17):[],o=n===`night`,s=/^(Now|Today)/.test(i??``),c=`${Oo(650)} ${13*t}px ${So}`,l=`${Oo(650)} ${10.5*t}px ${So}`,u=4.5*t,d=Math.ceil(u),f=14.4*t,p=i?15*t:0,m=6.5*t;xo(l,0);let h=i?U.measureText(i).width+m*2:0;xo(c,0);let g=Math.ceil(Math.max(h,...a.map(e=>U.measureText(e).width)))+d*2,_=Math.ceil(f*a.length+(p?p+1.5*t:0))+d*2;if(H.width=g,H.height=_,xo(c,0),U.strokeStyle=o?ho:`rgba(255,250,238,.97)`,U.lineWidth=u,a.forEach((e,t)=>U.strokeText(e,g/2,d+f*(t+.52))),U.fillStyle=o?`#ffb3cb`:`#a3224f`,a.forEach((e,t)=>Do(e,g/2,d+f*(t+.52))),i){let e=d+f*a.length+1.5*t,n=(g-h)/2,r=1.4*t;U.fillStyle=o?`rgba(16,20,36,.9)`:`rgba(255,250,238,.97)`,U.beginPath(),U.roundRect(n-r,e-r,h+r*2,p+r*2,p/2+r),U.fill(),U.fillStyle=s?`#f2b632`:`#c22f63`,U.beginPath(),U.roundRect(n,e,h,p,p/2),U.fill(),xo(l,0),U.fillStyle=s?`#3a2410`:`#fff`,Do(i,g/2,e+p*.54)}return yo(g,_)}function Po(e,t,n,r,i){let a=_o.get(e),o=a?.mode===`ferry`,s=o?{"si-ferry":`SI`}[e]??e.replace(`ferry-`,``):a?.name??e,c=o||s.length>1?r*(s.length>2?2.9:2.5):r*2;if(i){U.fillStyle=a?.color??`#888`,U.beginPath(),U.roundRect(t,n-r,c,r*2,o?r*.6:r),U.fill();let e=parseInt((a?.color??`#888888`).slice(1),16);U.fillStyle=(e>>16&255)*.3+(e>>8&255)*.59+(e&255)*.11>178?`#26252c`:`#fff`,U.font=`${Oo(700)} ${r*(s.length>1?1.05:1.42)}px ${So}`,U.textAlign=`left`,U.textBaseline=`alphabetic`,`letterSpacing`in U&&(U.letterSpacing=`0px`);let i=Lo(s);Do(s,t+c/2-i.x,n-i.y)}return c}var Fo=document.createElement(`canvas`).getContext(`2d`,{willReadFrequently:!0}),Io=new Map;function Lo(e){let t=`${U.font}|${e}`,n=Io.get(t);if(n)return n;let r=U.measureText(e),i=-r.actualBoundingBoxLeft,a=r.actualBoundingBoxRight,o=-r.actualBoundingBoxAscent,s=r.actualBoundingBoxDescent;n={x:(i+a)/2,y:(o+s)/2};let c=Math.ceil(a-i)+4,l=Math.ceil(s-o)+4;if(c>4&&l>4&&c<400&&l<400){Fo.canvas.width=c,Fo.canvas.height=l,Fo.font=U.font,Fo.textAlign=`left`,Fo.textBaseline=`alphabetic`,Fo.fillStyle=`#000`,`letterSpacing`in Fo&&(Fo.letterSpacing=`0px`),Fo.fillText(e,2-i,2-o);let t=Fo.getImageData(0,0,c,l).data,r=0,a=0;for(let e=3,n=0;e<t.length;e+=4,n++)r+=t[e],a+=t[e]*(n%c);r>0&&(n.x+=(a/r+.5-2+i-n.x)*Ro)}return Io.set(t,n),n}var Ro=.3;function zo(e,t){let n=7.2*t,r=2.5*t,i=Po(e.routes[0],0,0,n,!1);return H.width=Math.ceil(i+r*2),H.height=Math.ceil(n*2+r*2),U.shadowColor=`rgba(20,14,10,.5)`,U.shadowBlur=2*t,U.fillStyle=`#fff`,U.beginPath(),U.roundRect(r-1.3*t,r-1.3*t,i+2.6*t,n*2+2.6*t,n+1.3*t),U.fill(),U.shadowBlur=0,Po(e.routes[0],r,r+n,n,!0),yo(H.width,H.height)}function Bo(e,t){let n=e.kind===`here`,r=(n?13:9.5)*t,i=r+3.5*t;H.width=H.height=Math.ceil(i*2),U.shadowColor=`rgba(40,20,10,.5)`,U.shadowBlur=3*t,U.shadowOffsetY=t,U.fillStyle=n?`#fff6e2`:`#6b4636`,U.beginPath(),U.arc(i,i,r,0,7),U.fill(),U.shadowBlur=0,U.shadowOffsetY=0,U.fillStyle=n?`#d04a36`:`#fff6e2`,U.beginPath(),U.arc(i,i,r-(n?2.2:1.4)*t,0,7),U.fill(),U.fillStyle=n?`#fff`:`#5b3a2a`,U.font=`${Oo(700)} ${r*1.25}px ${So}`,U.textAlign=`left`,U.textBaseline=`alphabetic`,`letterSpacing`in U&&(U.letterSpacing=`0px`);let a=Lo(e.text);return Do(e.text,i-a.x,i-a.y),yo(H.width,H.height)}function Vo(e,t,n){let r=e.routes??[],i=e.kind===`sign`,a=(i?8.2:7.4)*t,o=2.2*t,s=i?r.length>7?Math.ceil(r.length/2):7:r.length>6?Math.ceil(r.length/2):6,c=[];for(let e=0;e<r.length;e+=s)c.push(r.slice(e,e+s));let l=e=>e.reduce((e,t)=>e+Po(t,0,0,a,!1)+o,-o),u=`${Oo(600)} ${12*t}px ${So}`,d=i?bo(e.text,20):[];xo(u,0);let f=d.length?Math.max(...d.map(e=>U.measureText(e).width)):0,p=(i?8:3.5)*t,m=14*t,h=Math.max(f,...c.map(l)),g=3*t,_=Math.ceil(h+p*2+g*2),v=d.length*m+(i?5*t:0),y=Math.ceil(g*2+(i?5*t:p)+v+c.length*(a*2+o)-o+(i?7*t:p));H.width=_,H.height=y,xo(u,0),U.shadowColor=`rgba(20,14,10,.45)`,U.shadowBlur=3*t,U.shadowOffsetY=t,U.fillStyle=i?`#222128`:n===`night`?`rgba(24,26,40,.92)`:`rgba(255,251,240,.95)`,U.beginPath(),U.roundRect(g,g,_-g*2,y-g*2,(i?4:10)*t),U.fill(),U.shadowBlur=0,U.shadowOffsetY=0;let b=g+(i?5*t:p);if(i){U.fillStyle=`rgba(255,255,255,.92)`,U.fillRect(g+4*t,g+3*t,_-g*2-8*t,1.1*t),U.fillStyle=`#fff`,b+=2*t;for(let e of d)Do(e,_/2,b+m*.52),b+=m;b+=3*t}for(let e of c){let t=(_-l(e))/2;for(let n of e)t+=Po(n,t,b+a,a,!0)+o;b+=a*2+o}return yo(_,y)}var Ho={face:`Quicksand`,size:100,weight:0,spacing:0,onMap:!0,mapSize:100},Uo={Quicksand:`"Quicksand Variable", ui-rounded, system-ui, sans-serif`,Fredoka:`"Fredoka Variable", ui-rounded, system-ui, sans-serif`,Nunito:`"Nunito Variable", ui-rounded, system-ui, sans-serif`,Figtree:`"Figtree Variable", system-ui, sans-serif`,Bricolage:`"Bricolage Grotesque Variable", system-ui, sans-serif`,System:`system-ui, sans-serif`,Rounded:`ui-rounded, "SF Pro Rounded", system-ui, sans-serif`,Serif:`ui-serif, "New York", Georgia, serif`},Wo={Quicksand:{page:100,map:180,most:700}},Go={buildings:!0,turning:!1,miniature:!0,ghosts:!0},Ko=2,qo=`clay-map-type`,Jo=`clay-map-view-2`,Yo=e=>e>0?`+${e}`:String(e),Xo=[{key:`size`,label:`Size`,min:80,max:140,step:5,show:e=>`${e}%`},{key:`weight`,label:`Weight`,min:-200,max:100,step:20,show:Yo},{key:`spacing`,label:`Spacing`,min:-4,max:8,step:1,show:Yo}],Zo=[{key:`mapSize`,label:`Size`,min:70,max:150,step:5,show:e=>`${e}%`}],Qo=class{relabel;onView;t={...Ho};view={...Go};el=document.querySelector(`#settings`);constructor(e,t){this.relabel=e,this.onView=t;try{let e=JSON.parse(localStorage.getItem(Jo)??`{}`);for(let t of Object.keys(Go))typeof e[t]==`boolean`&&(this.view[t]=e[t]);let t=JSON.parse(localStorage.getItem(qo)??`{}`);t.face in Uo&&(t.v>=Ko||t.face!==`Fredoka`)&&(this.t.face=t.face),typeof t.onMap==`boolean`&&(this.t.onMap=t.onMap);for(let e of[...Xo,...Zo])t[e.key]>=e.min&&t[e.key]<=e.max&&(this.t[e.key]=t[e.key])}catch{}let n=e=>`<div class="row"><label for="ty-${e.key}">${e.label}</label><input type="range" id="ty-${e.key}" data-k="${e.key}" min="${e.min}" max="${e.max}" step="${e.step}"><output></output></div>`,r=(e,t)=>`<div class="row"><label for="vw-${e}">${t}</label><label class="mark"><input type="checkbox" id="vw-${e}" data-v="${e}"><span></span></label></div>`;this.el.innerHTML=`<div data-page="view"><h3>Settings<button class="reset">Reset</button></h3>${r(`buildings`,`Everyday buildings`)}${r(`ghosts`,`Ghosts of what stood here`)}${r(`turning`,`Turn and tilt the map`)}
      <button class="more" data-to="look">Fonts and look<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5L8 6l-3.5 3.5"/></svg></button></div>
      <div data-page="look" hidden><h3><button class="back" data-to="view" aria-label="Back to settings"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5L4 6l3.5 3.5"/></svg></button>Fonts and look<button class="reset">Reset</button></h3>${r(`miniature`,`Miniature blur up close`)}<h4>Font</h4><div class="faces">${Object.entries(Uo).map(([e,t])=>`<button data-face="${e}" style="font-family:${t.replace(/"/g,`'`)}">${e}</button>`).join(``)}</div>${Xo.map(n).join(``)}
      <h4>Map labels</h4><div class="row"><label for="ty-onMap">Same font as the rest</label><label class="mark"><input type="checkbox" id="ty-onMap"><span></span></label></div>${Zo.map(n).join(``)}</div>`,this.el.oninput=e=>{let t=e.target,n=t.dataset.k,r=t.dataset.v;r?this.see({[r]:t.checked}):n?this.set({[n]:+t.value}):t.id===`ty-onMap`&&this.set({onMap:t.checked})},this.el.onclick=e=>{let t=e.target,n=t.closest(`[data-face]`);n&&this.set({face:n.dataset.face});let r=t.closest(`[data-to]`);r&&this.turn(r.dataset.to,!0),t.closest(`.reset`)&&(this.set(Ho),this.see(Go))},document.querySelector(`#setbtn`).addEventListener(`click`,()=>this.turn(`view`)),this.paint(),t(this.view)}turn(e,t=!1){for(let t of this.el.querySelectorAll(`[data-page]`))t.hidden=t.dataset.page!==e;this.el.scrollTop=0,t&&this.el.querySelector(e===`look`?`.back`:`.more`).focus({preventScroll:!0})}set(e){Object.assign(this.t,e);try{localStorage.setItem(qo,JSON.stringify({...this.t,v:Ko}))}catch{}this.paint(),this.apply()}see(e){Object.assign(this.view,e);try{localStorage.setItem(Jo,JSON.stringify(this.view))}catch{}this.paint(),this.onView(this.view)}paint(){let e=this.t;this.el.querySelectorAll(`[data-face]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.face===e.face)));for(let t of[...Xo,...Zo]){let n=this.el.querySelector(`#ty-${t.key}`);n.value=String(e[t.key]),n.nextElementSibling.textContent=t.show(e[t.key])}this.el.querySelectorAll(`[data-v]`).forEach(e=>{e.checked=this.view[e.dataset.v]}),this.el.querySelector(`#ty-onMap`).checked=e.onMap}async apply(){let e=this.t,t=document.documentElement.style;t.setProperty(`--font`,Uo[e.face]),t.setProperty(`--fs`,String(e.size/100)),t.setProperty(`--dw`,String(e.weight+(Wo[e.face]?.page??0))),t.setProperty(`--track`,`${e.spacing/100}em`);let n=e.onMap?e.face:Ho.face,r=Uo[n],i=(e.onMap?e.weight:0)+(Wo[n]?.map??0);await Promise.all([500,600,700].map(e=>document.fonts.load(`${e} 16px ${r}`))).catch(()=>{}),Eo(r,e.mapSize/100,i,Wo[n]?.most),this.relabel()}},$o={clear:{cloud:.08,rain:0,snow:0,ground:0,fog:0,wet:0,wind:.4},cloudy:{cloud:.9,rain:0,snow:0,ground:0,fog:.04,wet:0,wind:.7},rain:{cloud:1,rain:.9,snow:0,ground:0,fog:.16,wet:1,wind:1},snow:{cloud:.85,rain:0,snow:.9,ground:.9,fog:.1,wet:.1,wind:.6},fog:{cloud:.6,rain:0,snow:0,ground:0,fog:.9,wet:.3,wind:.2}};function es(e,t=new Date){let n=Math.PI/180,r=t.getTime()/864e5+2440587.5-2451545,i=(357.529+.98560028*r)*n,a=(280.459+.98564736*r+1.915*Math.sin(i)+.02*Math.sin(2*i))*n,o=23.439*n,s=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),l=(280.46062+360.98564737*r+e.lon)*n-c,u=e.lat*n;return Math.sin(u)*Math.sin(s)+Math.cos(u)*Math.cos(s)*Math.cos(l)}var ts=[[0,.8],[.12,.42],[.3,.11],[.37,.06],[.93,-.14],[1,-.5]],ns=(e,t)=>{let n=1-t,r=ts.findIndex(n=>t?e>=n[t]:e<=n[t]),i=r<0?ts.length-1:Math.max(1,r),[a,o]=[ts[i-1],ts[i]];return a[n]+(o[n]-a[n])*C((e-a[t])/(o[t]-a[t]),0,1)},rs=Math.PI*2,is=class{at;onChange;still=!1;time=`auto`;weather=`auto`;real=$o.clear;realName=`Clear`;run=null;last=``;constructor(e,t){this.at=e,this.onChange=t;let n=()=>{document.hidden||this.fetch().catch(e=>console.info(`weather`,e.message))};n(),setInterval(n,6e5)}async fetch(){let e=(await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${this.at.lat.toFixed(2)}&longitude=${this.at.lon.toFixed(2)}&current=weather_code,cloud_cover,wind_speed_10m,snow_depth`)).json()).current,t=e.weather_code,n=Math.min(1,e.wind_speed_10m/35),r=(...e)=>e.includes(t),i=r(45,48)?`fog`:r(71,73,75,77,85,86)?`snow`:t>=51?`rain`:e.cloud_cover>60?`cloudy`:`clear`,a=r(51,53,56,61,66,71,80,85),o=$o[i];this.real={...o,wind:Math.max(.15,n),cloud:i===`clear`||i===`cloudy`?e.cloud_cover/100:o.cloud,rain:o.rain*(a?.5:1),snow:o.snow*(a?.55:1),ground:Math.max(o.ground,Math.min(1,(e.snow_depth??0)*12))},this.realName={clear:`Clear`,cloudy:`Cloudy`,rain:`Rain`,snow:`Snow`,fog:`Fog`}[i],this.onChange()}target(){return this.still?{sun:.8,...$o.clear}:{sun:{auto:es(this.at),day:.8,golden:.11,night:-.5}[this.time],...this.weather===`auto`?this.real:$o[this.weather]}}race(e,t,n=0){let r=ns(e.sun,1),i=ns(this.target().sun,1),a=Math.max(r,i)>.6&&Math.abs(r-i)>.2,o=n||+!!a,s=o?o*Math.ceil(o*e.turn/rs+.4):Math.round(e.turn/rs);this.run={t:0,lasts:t,from:r,turn:e.turn,to:s*rs,dim:e.dim,dusk:a}}step(e,t,n=!1){let r=this.target(),i=1-Math.exp(-t/420),a=`${this.time}`;this.last&&a!==this.last&&!this.still&&!n&&this.race(e,Math.abs(ns(e.sun,1)-ns(r.sun,1))>.5?2600:1500),this.last=a;let o=!1,{run:s}=this;if(s){s.t+=t;let n=Math.min(1,s.t/s.lasts),i=.4*n+.6*n*n*(3-2*n),a=ns(r.sun,1),c=s.from+(a-s.from)*i;e.sun=n<1?ns(c,0):r.sun;let l=s.dusk?a>s.from?i**1.8:1-(1-i)**1.8:i;e.turn=n<1?s.turn+(s.to-s.turn)*l:0,e.dim=s.dim*(1-i)+(s.dusk?I(.3,.56,c)*(1-I(.68,.97,c)):0),n>=1&&(this.run=null,e.dim=0),o=!0}for(let t of[`sun`,`cloud`,`rain`,`snow`,`ground`,`fog`,`wet`,`wind`]){if(t===`sun`&&s)continue;let n=r[t]-e[t];Math.abs(n)<.002?e[t]=r[t]:(e[t]+=n*i,o=!0)}return o}},as=22,os=24;function ss(e){let t=document.querySelector(`#stripe`);matchMedia(`(pointer: coarse)`).matches&&(t.hidden=!1,e.strip=(e,n)=>{let r=t.getBoundingClientRect();return e>r.left-as&&n>r.top-os&&n<r.bottom+os},e.onEdge=e=>{t.toggleAttribute(`data-held`,e!==null),e!==null&&t.style.setProperty(`--at`,e.toFixed(4))})}var cs=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),ls=new Map(Object.entries({bodega:`convenience`,liquor:`alcohol wine beverages`,florist:`florist garden_centre`,icecream:`ice_cream`,clothes:`clothes shoes boutique fashion_accessories second_hand charity bag tailor fabric leather bridal shoe_repair`,jewelry:`jewelry jewellery watches`,optician:`optician`,hardware:`hardware doityourself paint trade locksmith electrical plumber tool_hire tiles glaziery`,phones:`mobile_phone electronics computer electronics_repair telecommunication`,bikes:`bicycle e-bike`,pets:`pet veterinary pet_grooming animal_boarding`,salon:`hairdresser beauty nails cosmetics massage perfumery tanning hairdresser_supply beauty_supply wigs`,gym:`fitness_centre sports_centre dance`,laundry:`laundry dry_cleaning`,bank:`bank`,hotel:`hotel`,pharmacy:`pharmacy chemist medical_supply`,doctor:`doctors clinic hospital`,dentist:`dentist`,garage:`car_repair tyres car_parts motorcycle`,gas:`fuel`,carwash:`car_wash`}).flatMap(([e,t])=>t.split(` `).map(t=>[t,e]))),us=[[/pizza/,`pizza`],[/bubble tea/,`boba`],[/donut/,`donut`],[/coffee|cafe/,`coffee`],[/bagel/,`bagel`],[/bakery|pastry|dessert|confectionery|chocolate/,`bakery`],[/ice cream|frozen yogurt|gelato/,`icecream`],[/deli|sandwich/,`deli`],[/mexican|taco|burrito|latin|tex mex/,`taco`],[/ramen|noodle|pho|vietnamese|japanese|udon/,`noodles`],[/dumpling|chinese|dim sum|korean/,`dumpling`],[/burger|american/,`burger`],[/seafood|fish|sushi|oyster/,`seafood`],[/steak|barbecue|bbq|grill|kebab|chicken|turkish/,`grill`],[/indian|thai|curry|pakistani|bangladeshi|caribbean|jamaican|ethiopian/,`curry`],[/beer|brewery|pub|biergarten/,`beer`],[/\bbar\b|nightclub|cocktail|distillery/,`bar`],[/book|library/,`books`],[/museum|attraction|aquarium|zoo/,`museum`],[/gallery|arts centre|artwork|\bart\b/,`gallery`],[/theatre|theater/,`theater`],[/music|events venue|record/,`music`],[/cinema/,`cinema`],[/supermarket|greengrocer|market|butcher|cheese|grocery/,`market`],[/garden|park|playground/,`garden`],[/restaurant|fast food/,`restaurant`]],ds=/restaurant|fast_food|cafe|bar|pub|food|bakery|deli|ice_cream/;function fs(e,t,n=``){let r=ls.get(e);if(r===`salon`&&/barber|\bcuts?\b|\bfades?\b/i.test(n))return`barber`;if(r)return r;if(e===`deli`&&/grocer|gourmet|market|mart\b|corner|convenience|\bfarm/i.test(n))return`bodega`;let i=(ds.test(e)?us.find(([e])=>t&&e.test(cs(t)))?.[1]:void 0)??us.find(([t])=>t.test(cs(e)))?.[1]??`shop`;return i===`pizza`&&(e===`fast_food`||/\bslices?\b|99\s*(¢|c\b)|\$1/i.test(n))?`slice`:i}var ps={art:`Art`,film:`Film location`,photo:`Famous photo`,record:`Music history`,writing:`Literary landmark`,lore:`City lore`,oddhouse:`Odd house`,memorial:`Memorial`,oldtree:`Storied tree`,grave:`Famous grave`,statue:`Statue`,whale:`City lore`,grill:`Grill & barbecue`,curry:`Curry & spice`,icecream:`Ice cream`,deli:`Deli & sandwiches`,taco:`Tacos & Mexican`,slice:`Pizza by the slice`,boba:`Bubble tea`,donut:`Donuts`,liquor:`Wine & liquor`,clothes:`Clothing & shoes`,optician:`Eyeglasses`,phones:`Phones & electronics`,bikes:`Bike shop`,pets:`Pets & vets`,salon:`Hair & beauty`,laundry:`Laundry & dry cleaning`,doctor:`Doctor`,garage:`Auto repair`,gas:`Gas station`,carwash:`Car wash`},ms=e=>ps[e]??e[0].toUpperCase()+e.slice(1),hs=e=>e.normalize(`NFD`).replace(/[̀-ͯ]/g,``).replace(/[’'`]/g,``).toLowerCase().replace(/[^a-z0-9]+/g,` `).trim(),gs={coffee:[`coffee`,`cafe`],cafe:[`cafe`,`coffee`],bookstore:[`books`],bookstores:[`books`],bookshop:[`books`],books:[`books`],drinks:[`bar`,`pub`],cocktails:[`bar`,`cocktail`],beer:[`beer`,`pub`,`brewery`,`biergarten`],breakfast:[`bagel`,`cafe`,`bakery`,`breakfast`],brunch:[`brunch`,`cafe`],tacos:[`taco`,`mexican`],taco:[`taco`,`mexican`],noodles:[`noodle`,`ramen`,`pho`],ramen:[`ramen`],sushi:[`sushi`,`japanese`],dumplings:[`dumpling`,`dim sum`],bbq:[`barbecue`,`bbq`],movies:[`cinema`],movie:[`cinema`],theater:[`theatre`,`theater`],theatre:[`theatre`,`theater`],art:[`gallery`,`arts centre`,`art`,`museum`],museums:[`museum`],groceries:[`supermarket`,`greengrocer`,`market`,`grocery`],grocery:[`supermarket`,`greengrocer`,`grocery`],music:[`music`,`jazz`,`concert`],icecream:[`ice cream`],bakeries:[`bakery`],bars:[`bar`,`pub`],restaurants:[`restaurant`],pharmacy:[`pharmacy`],hotels:[`hotel`],bagels:[`bagel`],burgers:[`burger`],parks:[`park`],gardens:[`garden`],galleries:[`gallery`],food:[`restaurant`,`fast food`],bodega:[`bodega`,`convenience`],bodegas:[`bodega`,`convenience`],slice:[`slice`,`pizza`],slices:[`slice`,`pizza`],donuts:[`donut`],boba:[`boba`,`bubble tea`],doctor:[`doctor`,`clinic`],doctors:[`doctor`,`clinic`],dentist:[`dentist`],vet:[`veterinary`],drugstore:[`pharmacy`,`chemist`],gas:[`gas`,`fuel`],mechanic:[`garage`,`car repair`],auto:[`garage`,`car repair`,`car parts`],tires:[`tyres`,`garage`],laundromat:[`laundry`],barber:[`barber`],haircut:[`barber`,`hairdresser`],nails:[`nails`,`beauty`],gym:[`gym`,`fitness`],liquor:[`alcohol`,`wine`,`liquor`],wine:[`wine`,`alcohol`],flowers:[`florist`],glasses:[`optician`],shoes:[`shoes`],clothes:[`clothes`],bank:[`bank`]},_s=e=>{let t=e.replace(/_/g,` `).replace(/;\s*/g,`, `);return t?t[0].toUpperCase()+t.slice(1):``},vs=class{scene;net;cards;hoods;mpw;base;version;events;index=[];gone=[];tours=[];plans=[];ready=null;areas;constructor(e,t,n,r,i,a,o,s){this.scene=e,this.net=t,this.cards=n,this.hoods=r,this.mpw=i,this.base=a,this.version=o,this.events=s,this.areas=[...r,...e.labels.filter(e=>e.kind===`hood`).map(e=>({name:e.text,x:e.x,y:e.y}))]}on(e,t){let{events:n}=this;if(!n())return[];let r=t.some(e=>/^(events?|happenings?|whats)$/.test(e)),i=t.filter(e=>!/^(events?|happenings?|whats|on|this|week|weekend|today|tonight|now|nyc)$/.test(e));return n().coming().flatMap(({n:t,e:a,run:o},s)=>{let c=` ${hs(a.name)} `,l=` ${hs(`${a.place} ${a.kind} ${a.when}`)} `,u=i.filter(e=>c.includes(` ${e}`)).length;return(!r||i.length)&&!(i.length&&i.every(e=>c.includes(` ${e}`)||l.includes(` ${e}`)))?[]:[{key:a.id,name:a.name,sub:`${Gt(o,n().now)} · ${a.place}`,x:t.home[0],y:t.home[1],score:r?100-s:c.trim()===e?7:1.6+u,node:t}]})}load(){return this.ready??=(async()=>{let e=await(await fetch(`${this.base}/pois.json?v=${this.version}`)).json();for(let e of this.scene.nodes){let t=e.data,n=this.cards[t.id];if(e.temporary||e.local||t.kind===`ghost`||t.kind===`planned`||e.home)continue;let r=t.station===void 0?null:this.net.stations[t.station],i=t.kind===`station`?`${r.kind===`ferry`?`Ferry landing`:`Station`} · ${r.routes.map(e=>this.net.routes.get(e)?.name??e).join(` `)}`:t.kind===`landmark`?`Landmark`:t.venue?ms(t.venue):``;this.index.push({hit:{key:t.id,name:t.name,sub:i,x:t.x,y:t.y,score:0,node:e},name:hs(t.name),what:hs([t.venue??``,...n?.tags??[],n?.hood??``,t.kind===`landmark`?`landmark`:``].join(` `)),boost:t.kind===`station`?.6:1.3})}for(let e of this.hoods)this.index.push({hit:{key:`h-${e.name}`,name:e.name,sub:`${e.town?`Town`:`Neighborhood`} · ${e.borough}`,x:e.x,y:e.y,score:0,hood:e},name:hs(e.name),what:``,boost:1.6});e.items.forEach(([t,n,r,i,a],o)=>{let s=e.kinds[n],c=e.details[r],l=fs(s,c,t);this.index.push({hit:{key:e.ids[o],name:t,sub:c?_s(c):l===`shop`||l===`garden`?_s(s):ms(l),x:i,y:a,score:0,poi:{kind:s,detail:c,pin:l,website:e.sites[o]??``,address:e.addresses[o]??``}},name:hs(t),what:hs(`${s} ${c} ${l} ${ms(l)}`),boost:0})})})()}run(e,t,n,r){let i=hs(e);if(i.length<2)return[];if(this.gone.length||(this.gone=this.scene.nodes.filter(e=>e.data.kind===`ghost`).map(e=>({hit:{key:e.data.id,name:e.data.name,sub:`Gone`,x:e.data.x,y:e.data.y,score:0,node:e},name:hs(e.data.name),what:``,boost:-.5}))),!this.plans.length){let e=this.scene.nodes.filter(e=>e.data.kind===`planned`);this.plans=e.map(e=>({hit:{key:e.data.id,name:e.data.name,sub:`Planned station · Light rail`,x:e.data.x,y:e.data.y,score:0,node:e},name:hs(e.data.name),what:`ibx interborough express`,boost:-4}));let t=e[e.length>>1]?.data;t&&this.plans.push({hit:{key:`ibx`,name:`Interborough Express`,sub:`Planned · Light rail · Brooklyn to Queens`,x:t.x,y:t.y,score:0,planned:!0},name:`interborough express`,what:`ibx light rail`,boost:1.6})}this.tours.length||(this.tours=this.scene.nodes.filter(e=>e.tour).map(e=>({hit:{key:e.data.id,name:e.data.name,sub:e.tour.sub,x:e.tour.at?.[0]??e.data.x,y:e.tour.at?.[1]??e.data.y,score:0,node:e},name:hs(e.data.name),what:hs(e.tour.words),boost:1.8})));let a=i.split(` `),o=this.on(i,a),s=a.map(e=>gs[e]??gs[e.replace(/s$/,``)]??[e]);for(let e of this.scene.ghosts?[...this.index,...this.tours,...this.gone,...this.plans]:[...this.index,...this.tours]){let c=e.boost,l=s.every(t=>t.some(t=>` ${e.what} `.includes(` ${t}`)));if(l&&(c+=2.6),e.name===i)c+=l?3:6;else if(`${e.name} `.startsWith(`${i} `))c+=3;else if(` ${e.name} `.includes(` ${i} `))c+=2.2;else if(e.name.startsWith(i))c+=1.4;else if(!l){let t=!0;for(let n=0;n<a.length&&t;n++)` ${e.name}`.includes(` ${a[n]}`)?c+=.9:s[n].some(t=>` ${e.what}`.includes(` ${t}`))?c+=1.1:t=!1;if(!t)continue}let u=Math.hypot(e.hit.x-t,e.hit.y-n)/r;c-=Math.min(4,u*.9),o.push({...e.hit,score:c})}o.sort((e,t)=>t.score-e.score);let c=o.slice(0,48);for(let e of c)e.hood||e.planned||e.node?.home||(e.sub=[e.sub,e.node&&this.cards[e.key]?.hood||this.area(e.x,e.y),e.poi?.address??this.cards[e.key]?.address?.split(`,`)[0]].filter(Boolean).join(` · `));let l=new Map,u=e=>`${hs(e.name)}|${e.sub}`;for(let e of c)l.set(u(e),(l.get(u(e))??0)+1);let d=new Set(c.filter(e=>l.get(u(e))>1));for(let e of d)e.sub+=` · ${(Math.hypot(e.x-t,e.y-n)*this.mpw/1609).toFixed(1)} mi away`;return c}area(e,t){let n=``,r=1e-4;for(let i of this.areas){let a=Math.hypot(i.x-e,i.y-t);a<r&&(r=a,n=i.name)}if(n)return n;r=4e-4;for(let i of this.scene.labels)if(i.kind===`city`){let a=Math.hypot(i.x-e,i.y-t);a<r&&(r=a,n=i.text)}return n}},ys=()=>innerWidth<=640,bs=matchMedia(`(prefers-reduced-motion: reduce)`),xs=(e,t,n)=>Math.max(t,Math.min(n,e)),Ss=class{el;onDismiss=()=>{};at=null;room=null;drag=null;constructor(e){this.el=e,e.addEventListener(`pointerdown`,this.down),e.addEventListener(`pointermove`,this.move),e.addEventListener(`pointerup`,this.up),e.addEventListener(`pointercancel`,this.up),addEventListener(`resize`,()=>this.place())}get open(){return!this.el.hidden}hide(){this.el.hidden=!0}box(){let e=this.el;return{left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight,width:e.offsetWidth}}show(e,t,n){let r=!this.open;this.el.innerHTML=`<header>${e}</header><div class="body">${t}</div>`,this.el.hidden=!1,this.place(),this.pop(r,n)}pop(e,t){if(bs.matches)return;let n=this.box(),r=t?xs(t[0]-n.left,-60,n.width+60):n.width/2,i=t?xs(t[1]-n.top,-60,n.bottom-n.top+60):n.bottom-n.top;this.el.style.transformOrigin=`${r}px ${i}px`,this.el.getAnimations().forEach(e=>e.cancel()),e?this.el.animate([{transform:`scale(.62)`,opacity:0},{opacity:1,offset:.3},{transform:`scale(1.035)`,offset:.55},{transform:`scale(.992)`,offset:.78},{transform:`none`,opacity:1}],{duration:420,easing:`cubic-bezier(.25,.8,.4,1)`}):this.el.animate([{transform:`scale(.975)`},{transform:`scale(1.006)`,offset:.55},{transform:`none`}],{duration:240,easing:`ease-out`})}place(){let e=this.el.style;if(ys()||!this.at){e.left=e.top=e.bottom=e.right=e.maxHeight=``;let t=innerHeight*.78;this.el.classList.toggle(`shut`,ys()&&this.room===0),e.setProperty(`--room`,this.room===null?``:`${xs(this.room,0,t)}px`);return}e.right=`auto`;let t=this.el.offsetWidth;this.at.x=xs(this.at.x,8-t*.5,innerWidth-t*.5),this.at.y=xs(this.at.y,8,Math.max(8,innerHeight-70)),e.left=`${this.at.x}px`,e.top=`${this.at.y}px`,e.bottom=`auto`,e.maxHeight=`${Math.min(560,Math.max(180,innerHeight-this.at.y-12))}px`}down=e=>{let t=e.target;if(e.button!==0||!t.closest(`header`)||t.closest(`button, label, a`))return;e.preventDefault(),this.el.setPointerCapture(e.pointerId);let n=this.box(),r=this.el.querySelector(`.body`);this.drag={id:e.pointerId,px:e.clientX,py:e.clientY,x:n.left,y:n.top,room:r.offsetHeight,natural:r.scrollHeight,lastY:e.clientY,lastT:e.timeStamp,v:0},this.el.getAnimations().forEach(e=>e.finish()),this.el.classList.add(`dragging`)};move=e=>{let t=this.drag;if(t&&e.pointerId===t.id){if(ys()){let n=t.room-(e.clientY-t.py),r=Math.max(1,e.timeStamp-t.lastT);t.v=t.v*.6+(e.clientY-t.lastY)/r*.4,t.lastY=e.clientY,t.lastT=e.timeStamp;let i=this.el.querySelector(`.body`);i.style.height=`${xs(n,0,Math.min(t.natural,innerHeight*.78))}px`,i.style.maxHeight=`none`,i.style.padding=`2px 18px 0`,this.el.style.transform=n<0?`translateY(${-n}px)`:``}else this.at={x:t.x+e.clientX-t.px,y:t.y+e.clientY-t.py},this.place()}};up=e=>{let t=this.drag;if(!t||e.pointerId!==t.id||(this.drag=null,this.el.classList.remove(`dragging`),!ys()||Math.abs(e.clientY-t.py)<4&&Math.abs(t.v)<.05))return;let n=this.el.querySelector(`.body`),r=t.room-(e.clientY-t.py),i=n.offsetHeight,a=innerHeight,o=r-t.v*160;if(n.style.height=n.style.maxHeight=n.style.padding=``,this.el.style.transform=``,o<-70||r<40&&t.v>.5){this.onDismiss();return}let s=[0,Math.min(t.natural,a*.34),Math.min(t.natural,a*.78)];this.room=s.reduce((e,t)=>Math.abs(t-o)<Math.abs(e-o)?t:e),this.place();let c=n.offsetHeight;!bs.matches&&i!==c&&n.animate([{height:`${i}px`,maxHeight:`none`},{height:`${c}px`,maxHeight:`none`}],{duration:220,easing:`cubic-bezier(.2,.9,.3,1)`})}},W=e=>document.querySelector(e),G=e=>e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),Cs={art:`Art`,film:`Film location`,tv:`TV location`,photo:`Famous photo`,record:`Music history`,writing:`Literary landmark`},ws=class{city;r;cam;input;live;skies;dirty;travel;searching;sheet=new Ss(W(`#sheet`));box=W(`#q`);list=W(`#results`);tip=W(`#tip`);selected=null;station=null;reach=null;hovered=null;mouse=null;toasting=0;pending=0;search;hits=[];ticking=null;mpw;focus=0;constructor(e,t,n,r,i,a,o,s,c,l){this.city=e,this.r=n,this.cam=r,this.input=i,this.live=a,this.skies=o,this.dirty=s,this.travel=c,this.searching=l,this.mpw=O(n.manifest.center[1]),this.search=this.enter(n,t),i.onTap=(e,t)=>this.tap(e,t),i.onDoubleTap=()=>clearTimeout(this.pending),i.onHover=(e,t,n)=>{n===`mouse`&&this.hover(e,t)},W(`#map`).addEventListener(`pointerleave`,()=>{this.tip.hidden=!0,this.mouse=null}),this.box.onfocus=()=>{this.search.load().then(()=>this.query()),this.searching().then(()=>{document.activeElement===this.box&&this.query()})},this.box.oninput=()=>this.query(),this.box.onkeydown=e=>{e.key===`Enter`&&this.hits[0]&&(this.open(this.hits[0]),this.box.blur()),e.key===`Escape`&&this.clearSearch()},W(`#clear`).onclick=()=>this.clearSearch(),this.list.onclick=e=>{let t=e.target.closest(`[data-i]`);t&&(this.open(this.hits[+t.dataset.i]),this.box.blur())},addEventListener(`keydown`,e=>{e.key===`Escape`&&this.close(),e.key!==`k`||e.metaKey||e.ctrlKey||e.target.closest?.(`input`)||this.copyId()}),this.sheet.el.onclick=e=>this.sheetClick(e),this.sheet.el.addEventListener(`error`,e=>{e.target instanceof HTMLImageElement&&e.target.remove()},!0),this.sheet.onDismiss=()=>this.close(),setInterval(()=>this.tick(),4e3),this.skyPanel(),this.cityPanel(),this.yearPanel()}enter(e,t){e!==this.r&&(this.close(),this.hovered=null,this.mouse=null,this.hits=[],this.list.hidden=!0,this.box.value=``),this.r=e,this.asked=``;let n=e.manifest;return this.search=new vs(e.scene,e.net,n.cards,n.hoods,this.mpw,t,n.version,()=>e.events),this.restoreMarks(),W(`#skybtn`).hidden=!!e.era,this.openPanel(null),this.year(),this.search}tap(e,t){this.tip.hidden=!0,clearTimeout(this.pending),this.openPanel(null),this.list.hidden=!0;let n=this.r.pickLabel(e,t);if(n?.kind===`number`||n?.kind===`here`)return this.onNumber(Number(n.text)-1);let r=n&&n.kind!==`hood`&&n.kind!==`park`&&n.kind!==`city`?this.r.nodeOf(n):null,i=this.mover(e,t),a=this.r.scene.pick(e,t)??(n||i?null:this.r.scene.pick(e,t,18));if(r)return this.select(r);if(i&&(!a||i.d<9))return this.ride(i.v,e,t);if(a)return this.select(a);let o=this.r.tracks,s=this.cam.toMercator(e,t),c=!a&&o?n?.kind===`stop`?{station:o.station(n),lines:o.lines(o.station(n))}:o.pick(s[0],s[1],1/this.cam.worldSize,this.cam.zoom):null;if(c)return this.showTrack(c.station?.name??null,c.lines);if(n?.kind===`planned`||this.onPlan(e,t))return this.showPlan();if(n?.kind===`hood`){let e=this.r.manifest.hoods.find(e=>e.name===n.text);return e?this.showHood(e):this.showArea(n)}if(n?.kind===`park`)return this.showArea(n);if(this.selected||this.sheet.open){this.close();return}let[l,u]=this.cam.toMercator(e,t);this.pending=window.setTimeout(()=>this.drop(l,u),280)}hover(e,t){this.mouse=[e,t];let n=this.r.scene.pick(e,t);n!==this.hovered&&(this.hovered&&(this.hovered.hovered=!1),this.hovered=n,n&&(n.hovered=!0),this.dirty());let r=``,i=n?null:this.mover(e,t),a=!n&&!i&&this.onPlan(e,t);if(W(`#map`).style.cursor=n||i||a?`pointer`:``,n&&this.reach&&n.data.station!==void 0&&n.data.station!==this.station)r=`<b>${G(n.data.name)}</b>${this.trip(this.reach.get(n.data.station))}`;else if(n)r=n.selected?``:`<b>${G(n.data.name)}</b>`;else if(i){let e=i.v.kind===`train`?this.trainCalls(i.v.id):null;r=e?.length?`<b>${G(i.v.label)}</b><span>to ${G(e[e.length-1].name)}</span><span>${G(e[0].name)} ${this.eta(e[0].t)}</span>`:`<b>${G(i.v.label)}</b>`}else a&&(r=`<b>${G(this.r.ibx.plan.name)}</b><span>Planned</span>`);if(this.tip.hidden=!r,r){this.tip.innerHTML=r;let n=this.tip.offsetWidth;this.tip.style.transform=`translate(${Math.min(e+14,innerWidth-n-8)}px, ${Math.max(8,t-this.tip.offsetHeight-12)}px)`}}idAt(e,t){let n=this.r.scene.pick(e,t),r=n?null:this.mover(e,t)?.v;if(n)return`${n.data.kind}:${n.data.id}`;if(r)return r.id.startsWith(`${r.kind}:`)?r.id:`${r.kind}:${r.id}`;let i=this.r.pickThing(this.cam,e,t);return i?`${i.name}@${i.lat.toFixed(6)},${i.lon.toFixed(6)}`:``}async copyId(){let e=this.mouse&&this.idAt(...this.mouse);e&&this.toast(await navigator.clipboard.writeText(e).then(()=>`Copied ${e}`,()=>`Couldn’t copy ${e}`))}say(e){W(`#say`).textContent=e}toast(e,t=1800){let n=W(`#toast`);n.hidden=!0,n.offsetWidth,n.textContent=e,n.hidden=!1,clearTimeout(this.toasting),this.toasting=window.setTimeout(()=>{n.hidden=!0},t)}mover(e,t){let n=null;for(let r of this.r.life.drawn)for(let i=0;i<r.cars.length;i+=2){let[a,o]=this.screen(r.cars[i],r.cars[i+1],r.up),s=Math.max(0,Math.hypot(a-e,o-r.top*.35-t)-r.reach*.5);s<11&&(!n||s<n.d)&&(n={v:r,d:s})}return n}screen(e,t,n=0){let[r,i]=w(this.cam.viewProj(!1),e,t,this.cam.heightAt(e,t)+n,this.cam.width,this.cam.height);return[r,i]}trip(e){if(!e)return`<span>No connection found</span>`;let t=e.legs.map(e=>this.bullet(e.route)).join(`<i>›</i>`);return`<span>about ${Math.max(1,Math.round(e.minutes))} min · ${e.stops} stop${e.stops===1?``:`s`} · ${e.transfers?`${e.transfers} transfer${e.transfers>1?`s`:``}`:`direct`}</span><span class="bullets">${t}</span>`}bullet(e){let t=this.r.net.routes.get(e);if(!t)return``;let n=parseInt(t.color.slice(1),16),r=(n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11;return`<em class="${t.mode}" style="background:${t.color};color:${r>178?`#26252c`:`#fff`}"><span>${G(t.name)}</span></em>`}deselect(){this.selected&&(this.selected.selected=!1),this.selected=null,this.r.life.selected=null,this.ticking=null,this.station!==null&&(this.station=null,this.reach=null,this.r.focusStation(null),this.focus=0)}onTour=()=>{};onNumber=()=>{};card(e,t,n,r){this.deselect(),r&&(this.selected=r,r.selected=!0),this.show(e,t,n,null,r?.seen?[r.sx,(r.sy+r.top)/2]:null),r&&requestAnimationFrame(()=>this.reveal(r.data.x,r.data.y)),this.dirty()}close(){this.deselect(),this.sheet.hide(),this.tip.hidden=!0,this.dirty()}told(){let e=this.selected;e&&this.untold===e&&this.r.manifest.cards[e.data.id]&&this.select(e)}untold=null;select(e){if(e.tour)return this.onTour(e.data.id.slice(5));let t=this.reach,n=this.station;this.deselect(),this.selected=e,e.selected=!0;let r=e.data,i=this.r.manifest.cards[r.id],a=``,o=``;if(this.untold=i?null:e,r.station!==void 0){this.station=r.station,this.reach=this.r.net.reach(r.station),this.r.focusStation(r.station),this.focus=1;let e=this.r.net.stations[r.station];o=this.city.stations[e.kind];let i=[...this.reach].filter(([,e])=>e.transfers===0&&e.stops).length,s=[...this.reach].filter(([,e])=>e.minutes<=30).length-1;if(a+=`<p class="bullets big">${e.routes.map(e=>this.bullet(e)).join(``)}</p>${this.before(r)}`,t&&n!==null&&n!==r.station){let e=t.get(r.station);a+=`<p class="trip">From <b>${G(this.r.net.stations[n].name)}</b> ${this.trip(e)}</p>`}let c=r.station,l=this.city.id===`sf`?e.routes.filter(e=>e.length>2):[];l.length&&(a+=`<p>BART ${G(l.join(`, `))}</p>`),this.city.live&&(this.ticking=()=>this.arrivals(c),a+=`<div class="live">${this.arrivals(c)}</div>`),a+=`<p class="note">${i} stations on a one-seat ride (bright lines), ${s} within 30 minutes. Fainter lines are one change away.${this.city.live?``:` Times come from the timetable.`}<span class="hover"> Point at any stop for travel time.</span></p>`}else if(r.kind===`event`){let e=this.r.events.of(r.id),t=Ht(e.runs,this.r.events.now);o=`Event · ${t?Gt(t,this.r.events.now):`over`}`,a+=`<p class="status"><b>${G(e.when)}</b><br>${G(e.place)}</p>`}else r.kind===`planned`?(o=`Planned station · Light rail`,a+=this.plannedStop(r)):o=r.kind===`ghost`?`Gone · ${this.r.gone(r.id).years}`:i?.work?[i.hood,Cs[i.work.kind]].filter(Boolean).join(` · `):r.kind===`landmark`?i?.built?`Landmark · ${i.built}`:`Landmark`:r.id.startsWith(`drop-`)?`Dropped pin`:[i?.hood,r.venue?ms(r.venue):``].filter(Boolean).join(` · `);if(i){let e=i.work,t=e&&i.links[0]?.image?i.links[0]:null;t&&(a+=`<a class="still" href="${G(t.url)}" target="_blank" rel="noopener noreferrer"><img src="${G(t.image)}" alt="" referrerpolicy="no-referrer"><span>${G(t.source)}</span></a>`),e&&(a+=`<p class="work"><b>${G(e.title)}</b> ${G(e.by)}, ${G(e.year)}</p>`),a+=`<p>${G(i.blurb)}</p>`,a+=this.before(r),i.address&&(a+=`<p class="note">${G(i.address)}</p>`);let n=r.kind===`ghost`?this.r.gone(r.id):null,o=n&&pe.find(e=>e.id===n.era);o&&(a+=`<p class="away"><button class="then" data-year="${o.id}" data-open="${G(n.as)}">See it in ${o.year}</button></p>`),r.kind===`event`?a+=this.placeLinks({...r,name:this.r.events.of(r.id).place},``,``):n||(a+=this.placeLinks(r,i.address??``,i.website??``)),a+=this.lodgers(r)+this.soon(r),i.links.length&&(a+=`<ul class="links">${i.links.map(e=>`<li><a href="${G(e.url)}" target="_blank" rel="noopener noreferrer">${e.image&&e!==t?`<img src="${G(e.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:``}<b>${G(e.title)}</b><span>${G(e.source)}</span></a></li>`).join(``)}</ul>`)}else r.station===void 0&&r.kind!==`planned`&&(a+=this.before(r),r.id.startsWith(`p-`)?a+=`${r.address?`<p>${G(r.address)}</p>`:``}${this.placeLinks(r,r.address??``,r.website??``)}<p class="note">Listed in OpenStreetMap.</p>`:a+=this.placeLinks(r,``,``),a+=this.lodgers(r)+this.around(r.x,r.y,r.id));this.show(o,r.name,a,r.kind===`ghost`||r.kind===`planned`||e.home?null:e,e.seen?[e.sx,(e.sy+e.top)/2]:null),requestAnimationFrame(()=>this.reveal(r.x,r.y)),this.dirty()}onPlan(e,t){return!!this.r.ibx?.hit(this.cam,this.cam.viewProj(!1),e,t)}sources(e){return`<ul class="links">${e.map(e=>`<li><a href="${G(e.url)}" target="_blank" rel="noopener noreferrer"><b>${G(e.title)}</b><span>${G(e.source)}</span></a></li>`).join(``)}</ul>`}plannedStop(e){let{plan:t}=this.r.ibx,n=this.r.ibx.of(e.id),{stations:r,nodes:i}={stations:this.r.net.stations,nodes:this.r.manifest.nodes},a=[...(n.subway??``).matchAll(/([^()]+?) \(([^)]+)\)(?:, )?/g)].map(([,e,t])=>{let a=t.split(`, `),o=r.filter(e=>a.some(t=>e.routes.includes(t))).sort((e,t)=>Math.hypot(e.x-n.x,e.y-n.y)-Math.hypot(t.x-n.x,t.y-n.y))[0];return`<li${o?` data-node="${G(i[o.node].id)}"`:``}><b>${G(e)}</b><span class="bullets">${a.map(e=>this.bullet(e)).join(``)}</span></li>`});return n.other&&a.push(`<li><b>${G(n.other)}</b></li>`),`<p>A stop on the <button class="link" data-plan>${G(t.name)}</button>, a light rail line the MTA plans between Brooklyn and Queens. The entrance would be ${G(n.door)}.</p>${n.note?`<p>${G(n.note)}</p>`:``}${a.length?`<h3>Close to</h3><ul class="near">${a.join(``)}</ul>`:``}${this.sources(t.links)}`}showPlan(){let{plan:e}=this.r.ibx;this.card(`Planned · Light rail`,e.name,`<p>${G(e.blurb)}</p><p class="note">${G(e.trains)}</p><h3>Stations</h3><ul class="near">${[...e.stations].reverse().map(e=>`<li data-node="${G(e.id)}"><b>${G(e.name)}</b></li>`).join(``)}</ul>${this.sources(e.links)}`,null)}get showing(){return this.sheet.open}openId(e){let t=this.r.scene.byId.get(e);t&&this.select(t)}before(e){return this.r.before(e).map(({ghost:e,beside:t})=>`<p class="before">${t?`Stood beside it once`:`Stood here before`}: <button class="link" data-node="${G(e.id)}">${G(e.name)}</button>, ${G(e.years)}</p>`).join(``)}soon(e){let{events:t}=this.r;if(!t||e.kind===`event`)return``;let n=t.coming().filter(({n:t})=>Math.hypot(t.home[0]-e.x,t.home[1]-e.y)*this.mpw<130).slice(0,4);return n.length?`<h3>Coming up here</h3><ul class="near">${n.map(({e,run:n})=>`<li data-node="${G(e.id)}"><b>${G(e.name)}</b><i>${G(Gt(n,t.now))}</i></li>`).join(``)}</ul>`:``}lodgers(e){let t=this.r.scene.occupants(e),n=([e,t,n])=>`<li data-node="${G(e)}"><b>${G(t)}</b><i>${G(ms(n))}</i></li>`;return t.length?`<h3>${e.kind===`landmark`?`Inside`:`Also in this building`}</h3><ul class="near">${t.slice(0,8).map(n).join(``)}</ul>${t.length>8?`<details><summary>${t.length-8} more</summary><ul class="near">${t.slice(8).map(n).join(``)}</ul></details>`:``}`:``}placeLinks(e,t,n){let r=`${fe(e.y).toFixed(6)},${L(e.x).toFixed(6)}`,i=e.id.startsWith(`drop-`),a=[...this.r.manifest.hoods].sort((t,n)=>Math.hypot(t.x-e.x,t.y-e.y)-Math.hypot(n.x-e.x,n.y-e.y))[0],o=this.city.locality(a?.borough??``,L(e.x),fe(e.y)),s=t&&!/,/.test(t)?`${t}, ${o}`:t||o,c=`${e.name}, ${s}`,l=i?r:c,u=i?`ll=${r}&q=Dropped%20pin`:`q=${encodeURIComponent(e.name)}&sll=${r}${t?`&address=${encodeURIComponent(s)}`:``}`,d=``;try{d=new URL(n).host.replace(/^www\./,``)}catch{}let f=(e,t)=>`<a href="${G(e)}" target="_blank" rel="noopener noreferrer">${G(t)}</a>`;return this.r.era?``:`<p class="away">${d?f(n,d):``}${f(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l)}`,`Google Maps`)}${f(`https://maps.apple.com/?${u}`,`Apple Maps`)}</p>`}reveal(e,t){if(this.input.flying||!this.sheet.open)return;let[n,r]=this.cam.toWorld(e,t),[i,a]=this.screen(n,r),o=this.sheet.box(),s=this.cam.width,c=this.cam.height,l=i>o.left-40&&i<o.right+40&&a>o.top-40&&a<o.bottom+40,u=i<40||i>s-40||a<90||a>c-40;(l||u)&&this.go(e,t,this.cam.zoom)}go(e,t,n,r){this.input.flyTo(...this.aim(e,t,n,r))}aim(e,t,n,r){let i=this.uncovered(),a=Math.max(this.cam.minZoom,Math.min(this.cam.maxZoom,n)),o=i.x1-i.x0,s=i.y1-i.y0,c=r?.data.host,l=r?this.r.scene.hosted(r.data,a):0;if(r&&(c||r.data.base!==void 0)){let n=(l?ve:3.1)*this.r.scene.unit(r,a,this.mpw)/(512*2**a);e-=Math.sin(r.data.rot)*n,t-=Math.cos(r.data.rot)*n}let u=c&&l?Math.min(s*.3,(y(c,a,this.mpw).roof+3*this.r.scene.unit(r,a,this.mpw))*Math.sin(this.cam.pitch)):r&&!r.data.span?Math.min(s*.22,r.data.height*this.r.scene.unit(r,a,this.mpw)*Math.sin(this.cam.pitch)/2):0,[d,f]=this.cam.centerFor([e,t],a,i.x0+o/2,i.y0+s/2+u);return[d,f,a]}middle(){let e=this.uncovered();return[(e.x0+e.x1)/2,(e.y0+e.y1)/2]}uncovered(){let e=this.cam.width,t=this.cam.height,n=(document.documentElement.hasAttribute(`data-flying`)?[]:[W(`#bar`),this.list]).filter(e=>!e.hidden).map(e=>{let t=e.getBoundingClientRect();return{left:t.left,top:t.top,right:t.right,bottom:t.bottom}});if(this.sheet.open)n.push(this.sheet.box());else{let e=W(`#tour`);e&&!e.hidden&&n.push({left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight})}let r=[0,e,...n.flatMap(e=>[e.left,e.right])],i=[0,t,...n.flatMap(e=>[e.top,e.bottom])],a={x0:0,y0:0,x1:e,y1:t},o=0;for(let e of r)for(let t of r)for(let r of i)for(let s of i){let i=Math.max(0,t-e)*Math.max(0,s-r);i>o&&!n.some(n=>n.left<t&&n.right>e&&n.top<s&&n.bottom>r)&&(o=i,a={x0:e,y0:r,x1:t,y1:s})}return a}arrivals(e){let t=this.r.net.stations[e],n=this.live.data.now(),r=[],i=new Set(t.stops.flatMap(e=>[`${e}N`,`${e}S`]));for(let t of this.live.data.trips)for(let a of t.stops)if(i.has(a.id)&&a.arr>n-20&&a.arr<n+1800){let i=t.stops[t.stops.length-1].id.replace(/[NS]$/,``),o=this.r.net.stationOf.get(i);r.push({r:t.route===`FX`?`F`:t.route.replace(`X`,``),t:(a.arr-n)/60,to:o===void 0||o===e?`Last stop`:this.r.net.stations[o].name})}return r.sort((e,t)=>e.t-t.t),r.length?`<table>${r.slice(0,6).map(e=>`<tr><td>${this.bullet(e.r)}</td><td>${G(e.to)}</td><td>${e.t<.7?`now`:`${Math.round(e.t)} min`}</td></tr>`).join(``)}</table>`:``}around(e,t,n=``){let r=this.mpw,i=n=>Math.hypot(n.x-e,n.y-t)*r,a=[...this.r.manifest.hoods].sort((e,t)=>i(e)-i(t))[0],o=this.r.scene.labels.filter(e=>e.kind===`park`).sort((e,t)=>i(e)-i(t))[0],s=this.r.net.stations.map(e=>({s:e,d:i(e)})).sort((e,t)=>e.d-t.d).slice(0,3).filter(e=>e.d<1800),c=this.r.scene.nodes.filter(e=>!e.temporary&&!e.local&&e.data.kind!==`station`&&e.data.kind!==`ghost`&&e.data.kind!==`planned`&&!e.home&&e.data.id!==n).map(e=>({n:e,d:i(e.data)})).sort((e,t)=>e.d-t.d).slice(0,5).filter(e=>e.d<900),l=``;return a&&i(a)<2500&&(l+=`<p>In or near <button class="link" data-hood="${G(a.name)}">${G(a.name)}</button>${o&&i(o)<300?`, by ${G(o.text)}`:``}.</p>`),s.length&&(l+=`<ul class="near">${s.map(e=>`<li data-node="${this.r.manifest.nodes[e.s.node].id}"><b>${G(e.s.name)}</b><span class="bullets">${e.s.routes.slice(0,7).map(e=>this.bullet(e)).join(``)}</span><i>${Math.max(1,Math.round(e.d/80))} min walk</i></li>`).join(``)}</ul>`),c.length&&(l+=`<ul class="near">${c.map(e=>`<li data-node="${G(e.n.data.id)}"><b>${G(e.n.data.name)}</b><i>${Math.max(1,Math.round(e.d/80))} min walk</i></li>`).join(``)}</ul>`),l||`<p class="note">Nothing notable nearby.</p>`}drop(e,t){let n=this.r.scene.add(`drop-${e.toFixed(8)}-${t.toFixed(8)}`,`Dropped pin`,`pin-drop`,e,t);this.select(n)}showHood(e){this.deselect();let t=this.mpw,n=this.r.scene.nodes.filter(e=>!e.temporary&&!e.local&&e.data.kind!==`station`&&e.data.kind!==`ghost`&&e.data.kind!==`planned`&&!e.home).map(n=>({n,d:Math.hypot(n.data.x-e.x,n.data.y-e.y)*t,named:this.r.manifest.cards[n.data.id]?.hood===e.name})).filter(e=>e.named||e.d<900).sort((e,t)=>Number(t.named)-Number(e.named)||e.n.data.rank-t.n.data.rank||e.d-t.d).slice(0,7),r=`<p>${G(e.blurb)}</p>`;for(let t of e.facts)r+=`<p class="fact">${G(t)}</p>`;n.length&&(r+=`<ul class="near">${n.map(e=>`<li data-node="${G(e.n.data.id)}"><b>${G(e.n.data.name)}</b><i>${G(e.n.data.kind===`landmark`?`Landmark`:e.n.data.venue?ms(e.n.data.venue):``)}</i></li>`).join(``)}</ul>`),e.links?.length&&(r+=`<ul class="links">${e.links.map(e=>`<li><a href="${G(e.url)}" target="_blank" rel="noopener noreferrer"><b>${G(e.title)}</b><span>${G(e.source)}</span></a></li>`).join(``)}</ul>`),this.show(`${e.town?`Town`:`Neighborhood`} · ${e.borough}`,e.name,r,null,null),this.dirty()}showTrack(e,t){let n=this.r.era?.year??``,r={subway:`Subway`,el:`Elevated railway`,rail:`Railroad`,street:+n<1900?`Horsecar line`:+n<1930?`Streetcar line`:`Trolley line`,road:`Road`}[t[0].kind];this.deselect(),this.show(e?`Station · ${n}`:`${r} · ${n}`,e??t[0].name,t.map(t=>`<p class="status">${e?`<b>${G(t.name)}</b><br>`:``}${G(t.note)}</p>`).join(``),null,null),this.dirty()}showArea(e){this.deselect(),this.show(e.kind===`park`?`Park`:`Neighborhood`,e.text,this.around(e.x,e.y),null,null),this.dirty()}show(e,t,n,r,i){this.sheet.show(`<div class="titles"><small>${G(e)}</small><h2>${G(t)}</h2></div><button class="x" aria-label="Close">×</button>`,`${r?`<label class="mark"><input type="checkbox" ${r.marked?`checked`:``}><span></span>Mark</label>`:``}${n}`,i);let a=this.sheet.el.querySelector(`.mark input`);a&&r&&(a.onchange=()=>{r.marked=a.checked,this.saveMarks(),this.dirty()})}tick(){let e=this.sheet.el.querySelector(`.live`);if(!this.ticking||!e||!this.sheet.open||document.hidden)return;let t=this.ticking();e.innerHTML!==t&&(e.innerHTML=t)}eta(e){let t=(e-this.live.data.now())/60;return t<.7?`now`:`${Math.round(t)} min`}clock(e){return new Date(e*1e3).toLocaleTimeString([],{hour:`numeric`,minute:`2-digit`,timeZone:this.city.timeZone})}stopName(e){let t=this.r.net.stationAt(e);return t===void 0?``:this.r.net.stations[t].name}trainCalls(e){let t=this.live.data.trips.find(t=>t.id===e),n=this.live.data.now();return t?t.stops.filter(e=>Math.max(e.arr,e.dep)>n).map(e=>({name:this.stopName(e.id),t:Math.max(e.arr,0),stop:e.id})).filter(e=>e.name):[]}calls(e,t,n=40){return`<ol class="calls">${e.slice(0,n).map((e,n)=>{let r=e.stop?this.r.net.stationAt(e.stop):void 0,i=r===void 0?null:this.r.net.stations[r],a=i?i.routes.filter(e=>e!==t).slice(0,6).map(e=>this.bullet(e)).join(``):``;return`<li${i?` data-node="${G(this.r.manifest.nodes[i.node].id)}"`:``}${n===0?` class="next"`:``}><b>${G(e.name)}</b><span class="bullets">${a}</span><i>${this.eta(e.t)}</i><time>${this.clock(e.t)}</time></li>`}).join(``)}</ol>${e.length>n?`<p class="note">and ${e.length-n} more stops, ending at ${G(e[e.length-1].name)}</p>`:``}`}ride(e,t,n){this.deselect(),this.r.life.selected=e.id;let r=this.r.net.routes.get(e.route)?.color??`#2464b0`,i=(e,i,a)=>this.show(e,i,`<div class="live" style="--route:${r}">${a}</div>`,null,[t,n]),a=t=>{let n=()=>t().then(t=>{this.r.life.selected===e.id&&(r=t,this.tick())}).catch(()=>{this.r.life.selected===e.id&&(r=`<p class="note">Couldn’t reach the live feed just now.</p>`,this.tick())}),r=`<p class="note">Looking up its stops…</p>`,i=performance.now();return this.ticking=()=>(performance.now()-i>2e4&&(i=performance.now(),n()),r),n(),r};if(e.kind===`bygone`)i(`${this.r.era?.year??``}`,e.label,`<p class="status">${G(e.note??``)}</p>`);else if(e.kind===`planned`){let{ibx:t}=this.r,{plan:n}=t;this.ticking=()=>{let r=t.trip(e.id,Date.now()/1e3);if(!r)return`<p class="note">This train has finished its run.</p>`;let i=n.stations[r.next],a=Math.round(r.eta/60);return`<p class="status">${r.stands?`At`:`Next stop`} <b>${G(i.name)}</b>${r.stands?``:a?` in ${a} min`:` in less than a minute`}</p><p>A train of the <button class="link" data-plan>${G(n.name)}</button>, which isn’t built yet.</p><p class="note">${G(n.trains)}</p>`},i(`Planned · Light rail`,e.label,this.ticking())}else if(e.kind===`plane`){let t=null,n=this.live.planeInfo.get(e.id)?.call??``;this.live.route(n).then(n=>{n&&this.r.life.selected===e.id&&(t=n,this.tick())}).catch(()=>{}),this.ticking=()=>{let n=this.live.data.vehicles.get(e.id),r=this.live.planeInfo.get(e.id);if(!n||!r)return`<p class="note">This plane has flown out of range.</p>`;let i=e=>`<b>${G(e.place)}</b>${e.code&&e.code!==e.place?` (${G(e.code)})`:``}`,a=t&&co(t,r.at)?`<p class="status">From ${i(t.from)} to ${i(t.to)}</p>`:``,o=[`north`,`northeast`,`east`,`southeast`,`south`,`southwest`,`west`,`northwest`][Math.round(r.track/45)%8];return`${a}<p class="status">${n.up?`<b>${(Math.round(n.up/100)*100).toLocaleString(`en-US`)} ft</b> up, heading ${o} at ${Math.round(r.knots*1.15078)} mph`:`On the ground`}</p>${r.type?`<p>${G(r.type)}</p>`:``}<p class="note">Live from <a href="https://www.adsb.lol" target="_blank" rel="noopener">adsb.lol</a>, <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>${a?`. Route is the usual one for this flight number, from <a href="https://www.adsbdb.com" target="_blank" rel="noopener">adsbdb</a>`:``}</p>`},i(`Plane`,e.label,this.ticking())}else if(e.kind===`train`){let t=this.trainCalls(e.id),n=this.r.net.routes.get(e.route),r=t[t.length-1]?.name;this.ticking=()=>{let t=this.trainCalls(e.id);if(!t.length)return`<p class="note">This train has finished its run.</p>`;let n=this.live.data.trips.find(t=>t.id===e.id),r=this.live.data.now(),i=n.stops.findIndex(e=>Math.max(e.arr,e.dep)>r),a=i>=0&&n.stops[i].arr<=r;return`<p class="bullets big">${this.bullet(e.route)}</p><p class="status">${a?`At`:`Next`} <b>${G(t[0].name)}</b>${a?``:`, ${this.eta(t[0].t)===`now`?`arriving now`:`in ${this.eta(t[0].t)}`}`}</p>${this.calls(t,e.route)}`},i(`Subway train`,`${n?.name??e.route} train${r?` to ${r}`:``}`,this.ticking())}else if(e.id.startsWith(`si:`)){let t=e.id.slice(3);this.ticking=()=>{let n=this.live.data.now(),r=n/60%30,i=n+(25-r)*60,a=n+(30-r)*60,o=this.stopName(t),s=this.stopName(t===`fStGeorge`?`fWhitehall`:`fStGeorge`),c=r<25?[{name:o,t:i,stop:t}]:[];return`<p class="status">${r<25?`Crossing to <b>${G(o)}</b>`:`Docked at <b>${G(o)}</b>, leaving in ${this.eta(a)}`}</p>${this.calls([...c,{name:s,t:a+1500,stop:t===`fStGeorge`?`fWhitehall`:`fStGeorge`}],e.route)}<p class="note">There is no live feed for this boat. Times assume a departure every half hour.</p>`},i(`Ferry`,`Staten Island Ferry`,this.ticking())}else{let t=e.kind===`bus`,n=this.live.data.vehicles.get(e.id),r=this.r.net.routes.get(e.route),o=n?a(async()=>{let r=this.live.data.now();if(t){let e=(await this.live.busCalls(n)).filter(e=>e.t>r-20);return e.length?`<p class="status">Next <b>${G(e[0].name)}</b></p>${this.calls(e,``,14)}`:`<p class="note">No stops are predicted for this bus right now.</p>`}let{calls:i,scheduled:a}=await this.live.ferryCalls(n,e=>this.stopName(e)),o=i.filter(e=>e.t>r-60&&e.name);if(o.length)return`<p class="status">Next <b>${G(o[0].name)}</b></p>${this.calls(o,e.route)}${a?`<p class="note">Timetable times; live predictions aren’t available for this trip.</p>`:``}`;let s=this.r.net.stations.filter(t=>t.routes.includes(e.route));return s.length?`<p class="note">No stop times are published for this boat right now. Its route calls at:</p><ul class="near">${s.map(e=>`<li data-node="${G(this.r.manifest.nodes[e.node].id)}"><b>${G(e.name)}</b></li>`).join(``)}</ul>`:`<p class="note">This boat isn’t running a listed route right now.</p>`}):``;i(t?`Bus`:`NYC Ferry`,t?e.label:r?.name??e.label,o)}requestAnimationFrame(()=>this.reveal(this.cam.x+e.x/this.cam.worldSize,this.cam.y-e.y/this.cam.worldSize)),this.dirty()}sheetClick(e){let t=e.target;if(t.closest(`.x`))return this.close();let n=t.closest(`[data-year]`);if(n)return this.close(),this.travel(pe.find(e=>e.id===n.dataset.year)??null,n.dataset.open);let r=t.closest(`[data-tour]`);if(r)return this.onTour(r.dataset.tour,Number(r.dataset.stop));if(t.closest(`[data-plan]`))return this.showPlan();let i=t.closest(`[data-hood]`);if(i){let e=this.r.manifest.hoods.find(e=>e.name===i.dataset.hood);e&&this.showHood(e);return}let a=t.closest(`[data-node]`);if(a){let e=a.dataset.node,t=this.selected?.data,n=t&&!this.r.scene.byId.has(e)?this.r.scene.occupants(t).find(t=>t[0]===e):void 0,r=n?this.r.scene.occupant(n,t):this.r.scene.byId.get(e);r&&(this.select(r),this.go(r.data.x,r.data.y,Math.max(this.cam.zoom,15.6),r))}}get marks(){return`clay-map-marks${this.city.id===`nyc`?``:`-${this.city.id}`}${this.r.era?`-${this.r.era.id}`:``}`}saveMarks(){let e=this.r.scene.nodes.filter(e=>e.marked).map(e=>e.temporary||e.local?{id:e.data.id,name:e.data.name,model:this.r.manifest.models[e.data.model].name,x:e.data.x,y:e.data.y,extra:{venue:e.data.venue,base:e.data.base,tint:e.data.tint,rot:e.data.rot,height:e.data.height,scale:e.data.scale,host:e.data.host,along:e.data.along,website:e.data.website,address:e.data.address}}:{id:e.data.id,name:e.data.name});try{localStorage.setItem(this.marks,JSON.stringify(e))}catch{}}restoreMarks(){let e=[];try{e=JSON.parse(localStorage.getItem(this.marks)??`[]`)}catch{}for(let t of e){let e=t.model&&t.x!==void 0?this.r.scene.add(t.id,t.name,t.model,t.x,t.y,t.extra):this.r.scene.byId.get(t.id);e&&(e.marked=!0)}}query(){let e=this.box.value.trim();W(`#clear`).hidden=!e;for(let e of this.r.scene.nodes)e.matched=!1;if(e.length<2)this.hits=[],this.list.hidden=!0,this.r.scene.searching=!1,this.dirty();else{this.hits=this.search.run(e,this.cam.x,this.cam.y,Math.min(this.cam.width,this.cam.height)/this.cam.worldSize*.7);for(let e of this.hits)e.hood||(this.nodeFor(e).matched=!0);this.r.scene.searching=!0,this.openPanel(null),this.list.hidden=!1,this.list.innerHTML=this.hits.length?this.hits.slice(0,24).map((e,t)=>`<li data-i="${t}"><b>${G(e.name)}</b><i>${G(e.sub)}</i></li>`).join(``):`<li class="none">No matches</li>`,this.dirty()}}nodeFor(e){return e.node?e.node:this.r.scene.byId.get(e.key)||this.r.scene.add(e.key,e.name,`pin-${e.poi.pin}`,e.x,e.y,{venue:e.poi.pin,website:e.poi.website,address:e.poi.address,scale:.85,...this.localLook(e.x,e.y)})}localLook(e,t){let n=null,r=1e9;for(let i of this.r.scene.nodes)if(!i.temporary&&i.data.base!==void 0){let a=Math.hypot(i.data.x-e,i.data.y-t);a<r&&(r=a,n=i)}return n?{base:n.data.base,tint:n.data.tint,rot:n.data.rot,height:n.data.height}:{}}open(e){if(this.list.hidden=!0,e.planned){this.showPlan(),this.go(e.x,e.y,11.6);return}if(e.hood){this.showHood(e.hood),this.go(e.x,e.y,14.8);return}let t=this.nodeFor(e);this.select(t),this.go(e.x,e.y,Math.max(this.cam.zoom,15.8,t.data.kind===`ghost`?t.data.birth+.4:0),t)}asked=``;invite(){let{x:e,y:t,zoom:n}=this.cam,r=`${e},${t},${n}`;if(r===this.asked)return;this.asked=r;let i=(n,r)=>{let i=null,a=r/this.mpw;for(let r of n){let n=Math.hypot(r.x-e,r.y-t);n<a&&(a=n,i=r)}return i},a=``;n>=13.8&&(a=i(this.r.scene.labels.filter(e=>e.kind===`hood`),1600)?.text??``),!a&&n>=12.2&&(a=(i(this.r.manifest.hoods,6e3)?.borough??``).replace(/^The /,`the `));let o=a?`Search ${a} and beyond…`:`Search ${this.city.name}…`;this.box.placeholder!==o&&(this.box.placeholder=o)}clearSearch(){this.box.value=``,this.box.blur(),this.query()}painting=[];sky(){for(let e of this.painting)e();this.dirty()}skyPanel(){let e=W(`#sky`),t=(t,n,r,i)=>{let a=document.createElement(`div`);a.className=`seg`,a.innerHTML=`<small>${t}</small><div>${n.map(([e,t])=>`<button data-v="${e}">${t}</button>`).join(``)}</div>`;let o=()=>a.querySelectorAll(`button`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.v===r())));this.painting.push(o),a.onclick=e=>{let t=e.target.closest(`button`);t&&(i(t.dataset.v),o(),this.dirty())},o(),e.append(a)};t(`Time`,[[`auto`,`Now`],[`day`,`Day`],[`golden`,`Golden`],[`night`,`Night`]],()=>this.skies.time,e=>{this.skies.time=e}),t(`Weather`,[[`auto`,`Live`],[`clear`,`Clear`],[`cloudy`,`Cloudy`],[`rain`,`Rain`],[`snow`,`Snow`],[`fog`,`Fog`]],()=>this.skies.weather,e=>{this.skies.weather=e}),W(`#skybtn`).onclick=()=>this.openPanel(`sky`),W(`#setbtn`).onclick=()=>this.openPanel(`settings`)}cityPanel(){let e=W(`#citybtn`),t=e=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#city-${e.id}"/></svg><b>${G(e.name)}</b>`,n=Object.values(oa).filter(e=>e.listed||e===this.city);e.hidden=n.length<2,e.innerHTML=`${t(this.city)}<svg class="more" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>`,e.onclick=()=>this.openPanel(`cities`),W(`#cities`).innerHTML=n.map(e=>`<a href="/${e.path}"${e===this.city?` aria-current="page"`:``}>${t(e)}</a>`).join(``),W(`#cities`).onclick=e=>{e.target.closest(`[aria-current]`)&&(e.preventDefault(),this.openPanel(null))},W(`#credits`).innerHTML=this.city.credits.map(e=>` · ${typeof e==`string`?G(e):`<a href="${e[1]}">${G(e[0])}</a>`}`).join(``)}yearPanel(){W(`#yearbtn`).onclick=()=>this.openPanel(`years`),W(`#years`).onclick=e=>{let t=e.target.closest(`[data-era]`);if(!t)return;let n=pe.find(e=>e.id===t.dataset.era)??null;n===this.r.era&&this.openPanel(null),this.travel(n)};let e=e=>`<button data-era="${e?.id??``}"><b>${e?.year??`Today`}</b><span><strong>${G(e?.title??this.city.name)}</strong>${G(e?.blurb??`The city as it is now, with live trains and weather.`)}</span></button>`;W(`#years`).innerHTML=[...pe,null].map(e).join(``)+`<p>An experiment. Shores, streets and buildings of past years are partly guesswork.</p>`}way(e){return document.documentElement.style.setProperty(`--way`,e.toFixed(2)),e}year(e){let t=this.r.era,n=W(`#yearbtn`);n.hidden=this.city.id!==`nyc`,n.setAttribute(`aria-busy`,String(e!==void 0));let r=(e===void 0?t:e)?.year??`Today`;n.title=e===void 0?`Year: ${r}`:`Going to ${r}…`,n.setAttribute(`aria-label`,n.title);for(let n of W(`#years`).querySelectorAll(`[data-era]`)){let r=e=>e!==void 0&&n.dataset.era===(e?.id??``);n.toggleAttribute(`aria-current`,r(t)),r(t)&&n.setAttribute(`aria-current`,`true`),n.setAttribute(`aria-busy`,String(r(e)))}e===void 0?this.say(``):(W(`#toast`).hidden=!0,this.say(`Loading ${e?.year??`today’s city`}`),matchMedia(`(max-width: 640px), (max-height: 500px)`).matches&&!W(`#years`).hidden&&(this.openPanel(null),n.focus({preventScroll:!0}))),W(`#past`).hidden=!t,W(`#credits`).hidden=W(`#sources`).hidden=!!t}openPanel(e){for(let[t,n]of[[`sky`,`skybtn`],[`settings`,`setbtn`],[`cities`,`citybtn`],[`years`,`yearbtn`]]){let r=e===t&&W(`#${t}`).hidden;W(`#${t}`).hidden=!r,W(`#${n}`).setAttribute(`aria-expanded`,String(r))}e&&(this.list.hidden=!0)}},Ts=new Date().getFullYear(),Es=e=>e*e*(3-2*e),Ds=class{still;el=document.createElement(`div`);wheels;title=document.createElement(`p`);bar=document.createElement(`u`);from=Ts;to=Ts;year=Ts;since=0;timer=0;constructor(e){this.still=e,this.el.id=`when`,this.el.hidden=!0,this.el.setAttribute(`aria-hidden`,`true`),this.el.innerHTML=`<div>${`<span><i>${[...`01234567890`].map(e=>`<b>${e}</b>`).join(``)}</i></span>`.repeat(4)}</div>`,this.el.append(this.title,this.bar),this.wheels=[...this.el.querySelectorAll(`i`)],document.body.append(this.el)}dock(e,t=null){this.docked!==!!e&&(this.docked=!!e,clearTimeout(this.timer),this.el.classList.toggle(`docked`,this.docked),this.el.classList.remove(`there`,`gone`,`wait`),(e??document.body).append(this.el),e&&!this.since&&(this.year=this.to=t?.year??Ts,this.write()),this.el.hidden=!e)}docked=!1;set(e,t){clearTimeout(this.timer),this.docked||!this.el.hidden&&this.since||(this.year=e?.year??Ts),this.from=this.year,this.to=t?.year??Ts,this.title.textContent=`Loading ${t?.year??`today`}…`,this.el.classList.remove(`there`,`gone`),this.el.classList.add(`wait`),this.still&&(this.year=this.to),this.write(),this.el.hidden=!1,this.since=performance.now(),this.still||this.wait()}wait=()=>{if(!this.since)return;let e=(performance.now()-this.since)/1e3;this.year=this.from+(this.to-this.from)*.22*(1-1/(1+e*e*.25)),this.write(),requestAnimationFrame(this.wait)};at(e){this.since&&(this.since=0,this.from=this.year,this.el.classList.remove(`wait`)),this.year=this.from+(this.to-this.from)*Es(Math.min(1,e/.86)),this.write()}land(e,t,n){this.since=0,this.title.textContent=e?.title??`${t} today`,this.el.classList.remove(`wait`),this.el.classList.add(`there`),this.leave(n?1100:1500,n)}stay(){this.since&&(this.since=0,this.leave(0))}leave(e,t){clearTimeout(this.timer),this.docked?(this.el.classList.remove(`there`,`wait`),t&&(this.timer=window.setTimeout(t,e))):this.timer=window.setTimeout(()=>{this.el.classList.add(`gone`),t?.(),this.timer=window.setTimeout(()=>{this.el.hidden=!0},350)},e)}write(){let e=this.year;for(let t=3;t>=0;t--){let n=(e%10+10)%10;this.wheels[t].style.translate=`0 ${-n/11*100}%`,e=Math.floor(e/10)+Math.max(0,n-9)}}},Os=`modulepreload`,ks=function(e){return`/`+e},As={},js={},Ms=function(e){return e.pathname.endsWith(`.css`)},Ns=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Ps=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=ks(t,n);let r=s(t),i=Ms(r);return Ns(As,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?js[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Os,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete js[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(js[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},K=sa(location.pathname),Fs=e=>`/tiles/${K.id}${e?`-${e.id}`:``}`,Is=e=>{document.title=`${K.name}${e?` in ${e.year}`:``} · Clay Map`},Ls=document.querySelector(`#map`),Rs=document.querySelector(`#compass`),zs=document.querySelector(`#debug`),q=new URLSearchParams(location.search),Bs=K.id===`nyc`?F(q.get(`year`)):null;Is(Bs);var Vs=new wa,Hs=matchMedia(`(pointer: coarse)`).matches,Us=matchMedia(`(prefers-reduced-motion: reduce)`).matches||q.has(`still`);document.documentElement.dataset.theme=!Bs&&(q.has(`time`)?q.get(`time`)===`night`:es(K.center)<-.04)?`night`:`day`,document.fonts.load(`600 16px "Quicksand Variable"`);var Ws=devicePixelRatio||1,J=new za({...Ei,shadow:Hs?1536:2048},Ws,()=>Mc(),Ma),Gs=J.ratio,Ks=new Ba(Gs,J.s.auto);await Na();var qs=new ia(Ls,J.s.msaa);qs.onLost=()=>Fa(()=>(Hc(),{time:lc.time,weather:lc.weather}));var Js=K.hills&&!q.has(`flat`)?ya().catch(e=>{console.warn(`no terrain`,e)}):void 0,Ys=(e,t,n,r)=>Gi.create(qs,Fs(e),ko,Math.min(3,Ws),J.s,K,t,e,n,r,la),Y=new ce;Y.width=innerWidth,Y.height=innerHeight;async function Xs(e,t){Js&&(Y.elevation=await Js);let n=2**t.minLevel,r=1.7,i=e.roots.map(e=>e.x),a=e.roots.map(e=>e.y);Y.bounds={x0:(Math.min(...i)+r)/n,x1:(Math.max(...i)+1-r)/n,y0:(Math.min(...a)+r)/n,y1:(Math.max(...a)+1-r)/n},Qs(Bs),e.ask(Y)}var Zs,X=await Ys(Bs,e=>Vs.at(.1+.6*e),void 0,(e,t)=>(Zs=Xs(e,t)).then(()=>Y.zoom>13));await Zs,Y.elevation&&X.setElevation(Y.elevation);function Qs(e=X.era){let t=location.hash.slice(1).split(`/`).map(Number);if(t.length>=3&&t.every(Number.isFinite))Y.zoom=t[0],Y.y=ue(t[1]),Y.x=N(t[2]),Y.bearing=t[3]??0,Y.tilt=t[4]??0;else{let t=e?.opens??{...K.opens,zoom:K.opens.zoom[+!!Hs]};Y.x=N(t.lon),Y.y=ue(t.lat),Y.zoom=t.zoom}Y.clampCenter()}var $s=!1,ec=0,tc=0,nc=!0,rc=0;function Z(){nc=!0,ic()}function ic(){$s||($s=!0,requestAnimationFrame(Rc))}var ac=new WeakMap;function oc(e,t=4){let n=e.finer;return e.finer=null,n&&ac.set(e,n().then(()=>{e===X&&Q.told(),Z()},r=>{e===Sc?.r?e.finer=n:(e===X||e===$)&&(console.warn(r),t>1&&setTimeout(()=>{e.finer=n,oc(e,t-1)},8e3))})),ac.get(e)??Promise.resolve()}var sc=new Sa(Ls,Y,Z);ss(sc);var cc=new po(K,Fs(null),Z),lc=new is(K.center,Z);(q.has(`time`)||ja.time)&&(lc.time=ja.time??q.get(`time`)),(q.has(`weather`)||ja.weather)&&(lc.weather=ja.weather??q.get(`weather`));var uc=K.id===`nyc`?new va(qs,`/ghosts/ibx.json`,Z):null,dc=K.id===`nyc`?new _a(qs,`/ghosts/${K.id}.bin`,Z):null,fc=K.id===`nyc`?new da(qs,`/extras/${K.id}.bin`,q.get(`date`),Z):null,pc=new Qo(()=>{X.relabel(),Z()},e=>{sc.turning&&!e.turning&&(Y.bearing=0,Y.tilt=0),sc.turning=e.turning,X.miniature=q.has(`miniature`)?`always`:e.miniature,X.scene.ghosts=e.ghosts,X.everyday=e.buildings,X.calm=Us,Z()});await pc.apply();var Q=new ws(K,Fs(Bs),X,Y,sc,cc,lc,Z,(e,t)=>void Oc(e,t),async()=>{X.era||(await Promise.all([fc?.fetch(),pc.view.ghosts&&dc?.fetch()]),fc?.lend(X),dc&&pc.view.ghosts&&!X.era&&dc.look(X,Y.zoom))});mc();function mc(e){let{era:t}=X;if(Y.towers=X.towers,X.tiles.onLoad=Z,vo(X.net.routes),lc.still=!!t,e){let{look:t,...n}=e;Object.assign(X.env,n)}else Object.assign(X.env,lc.target());cc.stop(),t?X.life.show.cars=t.year>1920:(X.life.live=cc.data,K.live&&!q.has(`nolive`)&&cc.start(Vs.gone))}var hc=0,gc=null,$=null,_c=null,vc,yc,bc=!0,xc=new Ds(Us),Sc=null;function Cc(){let e=Sc;Sc=null,e?.stop.abort(),e?.r?.dispose()}var wc=e=>Object.assign(new ce,{bounds:Y.bounds,elevation:Y.elevation,width:Y.width,height:Y.height},e);function Tc(e,t){if(Sc&&Sc.era===e||(Cc(),e===void 0||e===X.era||_c||gc))return;let n=new AbortController,r=wc(t),i={era:e,stop:n,at:()=>{},making:Ys(e,e=>i.at(e),n.signal,e=>e.ask(r))};Sc=i,i.making.then(async e=>{if(n.signal.aborted)return e.dispose();for(e.setQuality(J.s),i.r=e,r.zoom>Dc&&oc(e);Sc===i&&e.prepare(r)&&!e.tiles.lost;)await new Promise(e=>setTimeout(e,50));Sc===i&&e.tiles.lost&&Cc()}).catch(()=>{Sc===i&&(Sc=null)})}var Ec=20,Dc=14.3;async function Oc(e,t){if(_c){vc=e,_c.passage.hurry(),Q.way(0),Q.year(e);return}let n=++hc,r=gc;$?.dispose(),$=gc=null,r?.abort();let i=Sc?.era===e?Sc:null;if(i?Sc=null:Cc(),e===X.era){Q.year(),xc.stay(),r&&Q.say(`Staying in ${e?.year??`today’s city`}`);return}Q.year(e);let a=(e?.year??1/0)>(X.era?.year??1/0);xc.set(X.era,e);let o=gc=i?.stop??new AbortController,{signal:s}=o,c,l=0,u=0,d=0,f=e=>{e!==u&&(d=0),u=e,e>l&&n===hc&&(l=Q.way(e))};Q.way(0);let p=window.setInterval(()=>{++d>Ec&&o.abort(Error(`nothing more arrives`))},1e3);try{let t=e=>f(e<=.35?e*.15:.05+(e-.35));i&&(i.at=t);let r=i?.making??Ys(e,t,s,e=>e.ask(Y));r.then(e=>{s.aborted&&e.dispose()},()=>{}),c=await Promise.race([r,new Promise((e,t)=>s.addEventListener(`abort`,()=>t(s.reason)))]),c.setQuality(J.s),$=c,bc=!0,Y.zoom>Dc&&await Promise.race([oc(c),new Promise((e,t)=>s.addEventListener(`abort`,()=>t(s.reason)))]),Z();for(let e=0,t=0;n===hc&&(c.prepare(Y)||!e||bc&&t++<60&&!Us&&!document.hidden);e++){if(c.tiles.lost)throw Error(`${c.tiles.lost} tiles didn’t come`);f(.7+.3*c.tiles.part),await new Promise(e=>setTimeout(e,50)),s.throwIfAborted()}if(c.tiles.lost&&n===hc)throw Error(`${c.tiles.lost} tiles didn’t come`)}catch(t){if(n!==hc)return;console.warn(t),$?.dispose(),$=gc=null,Q.year(),xc.stay(),Q.toast(navigator.onLine?`${e?.year??`Today`} didn’t load. Try again in a moment.`:`You’re offline. ${e?.year??`Today`} has to be downloaded first.`,4e3);return}finally{clearInterval(p)}if(n!==hc)return;$=gc=null;let m=X;oc(c),c.miniature=m.miniature,c.scene.ghosts=pc.view.ghosts,c.everyday=pc.view.buildings,c.calm=Us,Us&&jc(),X=c,mc(Us?void 0:m.env),X.env.time=m.env.time,Q.enter(X,Fs(e)),yc=t,Is(e),Q.say(document.title.split(` · `)[0]),e?q.set(`year`,e.id):q.delete(`year`),history.replaceState(null,``,`${location.pathname}${q.size?`?${q}`:``}${location.hash}`),Us?(m.dispose(),kc(t)):(_c={was:m,passage:new Ee(m,X,Y.x,Y.y,a)},lc.race(X.env,2300,a?1:-1)),Z()}function kc(e){let t=X,n=()=>{e&&X===t&&!gc&&!Q.showing&&Q.openId(e)};e&&matchMedia(`(max-width: 640px)`).matches?xc.land(X.era,K.name,n):(xc.land(X.era,K.name),n())}function Ac(e){let{was:t,passage:n}=_c,{env:r}=X,{look:i,focus:a}=t.env;Object.assign(t.env,r,{look:i,focus:a*.9}),xc.at(n.part);let o=n.step(Y,e),s=I(0,1,n.part);if(Y.towers=(e,n)=>g(t.towers(e,n),X.towers(e,n),s),o)return!0;if(Y.towers=X.towers,t.dispose(),_c=null,kc(vc===void 0?yc:void 0),yc=void 0,vc!==void 0){let e=vc;vc=void 0,Oc(e)}return!1}function jc(){X.render(Y,Gs,0);let e=document.createElement(`canvas`);e.width=Ls.width,e.height=Ls.height,e.className=`was`,e.getContext(`2d`).drawImage(Ls,0,0),Ls.after(e),e.animate([{opacity:1},{opacity:0}],{duration:300,delay:60,fill:`both`}).onfinish=()=>e.remove()}function Mc(){for(let e of[X,_c?.was,$,Sc?.r])e?.setQuality(J.s);Gs=J.ratio,Ks=new Ba(Gs,J.s.auto),Uc()}var Nc=``,Pc=!1,Fc=0,Ic=new Map,Lc=(e,t,n)=>{Ic.get(e)!==t&&(Ic.set(e,t),n(t))};function Rc(e){$s=!1;let t=ec?e-ec:16;if(!nc&&t<1e3/(J.s.idle||1)-4){ic();return}let n=Math.min(t,50);ec=e;let r=nc;nc=!1;let i=X.env;Us||(i.time+=n/1e3);let a=sc.step(n);a=zc?.step(n)||a,a=lc.step(i,n,Us)||a;let o=Q.focus-i.focus;Math.abs(o)>.004?(i.focus+=o*(1-Math.exp(-n/90)),a=!0):i.focus=Q.focus;let s=`${Y.x},${Y.y},${Y.zoom},${Y.bearing},${Y.tilt}`,c=s!==Nc;Nc=s,c&&(Fc=e);let l=Ks.next(t,c&&Pc,e-Fc);Pc=c,l!==Gs&&(Gs=l,Uc()),dc&&pc.view.ghosts&&!X.era&&dc.look(X,Y.zoom),uc&&!X.era&&uc.look(X),fc?.lend(X),$&&fc?.lend($);let u=performance.now(),d=_c&&Ac(n)?_c.was:null;if($&&!Us){let{look:e,...t}=i;Object.assign($.env,t),$.miniature=X.miniature,$.everyday=X.everyday,vo($.net.routes),bc=$.warm(Y,Gs),vo(X.net.routes),a=!0}a=X.render(Y,Gs,n,d)||a;let f=performance.now()-u;Vs.tiles(X.tiles.missing),X.finer&&!X.tiles.missing&&oc(X),X.tiles.missing||(fc?.fetch(),Vc()),Lc(`theme`,ee(i)>.5?`night`:`day`,e=>{document.documentElement.dataset.theme=e}),Lc(`compass`,Math.abs(Y.bearing)>.5||Math.abs(Y.tilt)>.5?`grid`:`none`,e=>{Rs.style.display=e}),Lc(`bearing`,`${-Y.bearing}deg`,e=>Rs.style.setProperty(`--b`,e)),Lc(`zoom`,`z ${Y.zoom.toFixed(2)}`,e=>{zs.textContent=e}),Q.invite(),qs.timing=J.open,J.frame({t:e,gap:t,cpu:f,gpu:qs.gpuMs,acting:r,text:()=>`${qs.stats.draws} draws · ${(qs.stats.triangles/1e3).toFixed(0)}k triangles · ${Ls.width}×${Ls.height} (${Gs}×)\n${X.tiles.visible.length} tiles at level ${[...new Set(X.tiles.visible.map(e=>e.z))].sort().join(`, `)} · ${cc.data.trips.length} trains · ${cc.data.vehicles.size} buses and boats · ${lc.realName.toLowerCase()}`}),clearTimeout(tc),tc=window.setTimeout(Hc,250),a?Z():document.hidden||(clearTimeout(rc),Us||!J.s.idle?rc=window.setTimeout(Z,1e3):ic())}var zc=null,Bc=null;function Vc(){if(K.id===`nyc`)return Bc??=Ps(()=>import(`./tours-SIka_eZy.js`).then(e=>{fc?.fetch(),zc=new e.Tours({years:xc,get renderer(){return X},get busy(){return!!(gc||_c)},cam:Y,input:sc,ui:Q,skies:lc,calm:Us,params:q,ahead:Tc,peek:e=>X.prepare(wc(e)),dirty:Z,travel:e=>void Oc(e),address(){history.replaceState(null,``,`${location.pathname}${q.size?`?${q}`:``}${location.hash}`),Hc()}});let t=q.get(`tour`);t&&zc.open(t,q.get(`stop`)),Z()}),__vite__mapDeps([0,1,2])).catch(e=>{console.warn(`no tours`,e),setTimeout(()=>{Bc=null},3e4)})}function Hc(){history.replaceState(null,``,`${location.search}#${Y.zoom.toFixed(2)}/${fe(Y.y).toFixed(5)}/${L(Y.x).toFixed(5)}/${Y.bearing.toFixed(0)}/${Y.tilt.toFixed(0)}`)}function Uc(){Y.width=innerWidth,Y.height=innerHeight,qs.resize(Math.round(innerWidth*Gs),Math.round(innerHeight*Gs)),Z()}Rs.onclick=()=>{Y.bearing=0,Y.tilt=0,Z()},zs.onclick=()=>{J.toggle(),Z()},addEventListener(`keydown`,e=>{e.key===`d`&&!e.target.closest?.(`input`)&&(zs.hidden=!zs.hidden,J.toggle(!1))}),addEventListener(`resize`,Uc),addEventListener(`hashchange`,()=>{Qs(),Z()}),document.addEventListener(`visibilitychange`,()=>{document.hidden||(ec=0,Z())}),q.has(`tour`)&&await Vc(),Mc(),q.has(`debug`)&&J.toggle(!0),Object.assign(window,{map:{get renderer(){return X},get passing(){return!!_c},travel:e=>Oc(F(e)),cam:Y,invalidate:Z,ui:Q,live:cc,skies:lc,input:sc,perf:J}});