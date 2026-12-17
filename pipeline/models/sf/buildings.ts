// San Francisco's houses, and its own kinds of station.
import { archShape, ngon } from '../../clay.ts';
import { body, building, prop, TINT } from '../prototypes.ts';

// Projecting bays, painted wood trim and a raised entry or street-level garage.
for (const gable of [true, false]) building(gable ? 'sfGable' : 'sfMarina', [8,14,10], (c,w,d,h) => {
  body(c,w,d,h);
  const trim = '#fff2d9';
  c.anchor(0,-1,'s').at(1,-d/2+0.45,0,() => {
    c.color(TINT,0.9).prism(ngon(8,2.35,Math.PI/8),2.5,h-2.5,{win:[1.6,3.2],bevel:0.16});
    for (const z of [2.5,6.1,9.8]) c.color(trim).prism(ngon(8,2.5,Math.PI/8),z,0.32,{bevel:0.08});
  });
  c.anchor('s',-1,1).at(0,-d/2,0,()=>c.color(trim).box(w+0.45,1,h-0.25,0.7));
  c.anchor(0,-1,0).at(-2.45,-d/2,0,()=>{
    c.color('#445466').slab(archShape(1.55,3.5,8),0.6);
    for(let i=0;i<4;i++) c.at(0,-0.35-i*0.45,0,()=>c.color(trim).box(1.9,0.55,0,1.5-i*0.35));
  });
  if(gable) {
    c.anchor('s','s',1).color('#665864').hip(w+0.6,d+0.5,h,2.6,2);
    c.anchor(0,-1,1).at(1,-d/2-0.55,h,()=>{
      c.color(trim).slab([[-2.6,0],[2.6,0],[0,2.6]],1.2);
      c.color(TINT,0.92).slab([[-2,0.15],[2,0.15],[0,2.15]],1.35);
      c.color('#536479').box(0.83,1.45,0.42,0.86);
    });
  } else {
    c.anchor(0,-1,0).at(1,-d/2,0,()=>c.color('#ead8bd').box(4.1,0.65,0,2.5));
    c.anchor('s','s',1).color('#b76a52').box(w+0.4,d+0.3,h,0.55);
  }
});

// Subway wayfinding pylons and small red Muni stop flags.
prop('station-under', c => {
  c.color('#344958').box(1.7,1.1,0,5.6,{ bevel: 0.19 });
  c.color('#fff9e6').box(2,1.3,3.6,1.7,{ bevel: 0.2 });
  c.color('#288ccc').box(2,1.3,5.1,0.65,{ bevel: 0.14 });
}, 3);
prop('station-cut', c => {
  c.color('#455662').cyl(0.23,0,4.9).cyl(0.47,0,0.4);
  c.color('#fff6df').box(2.6,0.54,3.1,2.0,{ bevel: 0.18 });
  c.color('#d83b32').box(2.64,0.58,3.9,1.3,{ bevel: 0.19 });
}, 2);
