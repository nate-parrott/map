// Hand-sculpted landmarks.
import { archShape, Clay, ellipse, ngon, rect, type V2, type V3 } from '../../clay.ts';
import { add, bridge, P } from '../landmark.ts';

add({ id: 'coit', name: 'Coit Tower', lon: -122.4058, lat: 37.8024, rank: 1, front: 180, scale: 1, unitMeters: 5 }, c => {
  c.color(P.limestone).cyl(3, 0, 1).cyl(1.45, 1, 10);
  c.color(P.slate).cyl(1.52, 10, 1.5);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.at(1.45 * Math.cos(a), 1.45 * Math.sin(a), 0, () => c.color(P.cream).cyl(0.19, 1, 10.6));
  }
  c.color(P.limestone).cyl(1.8, 11.5, 0.7);
});
add({ id: 'pyramid', name: 'Transamerica Pyramid', lon: -122.4039, lat: 37.7952, rank: 1, front: 170, scale: 1.3, unitMeters: 12 }, c => {
  c.color(P.cream).cone(4, 0, 21, 4, 0.08);
  for (const x of [-1.4, 1.4]) c.at(x, 0, 0, () => c.color(P.limestone).box(0.85, 1.6, 5, 9));
});
add({ id: 'salesforce', name: 'Salesforce Tower', lon: -122.3969, lat: 37.7897, rank: 1, front: 135, scale: 1.25, unitMeters: 15 }, c => {
  c.color(P.glass).lathe([[2.3,0],[2.3,9],[2,16],[1.65,19]], 20);
  for (let i=1; i<19; i++) c.color(P.steel).cyl(2.36 - Math.max(0,i-9)*0.055,i,0.09);
  c.color(P.white).cyl(1.66,19,1.8);
});
bridge({ id: 'golden-gate', name: 'Golden Gate Bridge', rank: 1, span: { road: 'Golden Gate Bridge', main: 1280, total: 2050, ends: [[-122.4775, 37.8107], [-122.47966, 37.8291]] } }, { tower: '#cf472a', deck: '#b84227', cable: '#ed643b', towerH: 12, width: 3 });

add({ id: 'ferry', name: 'Ferry Building', lon: -122.3933, lat: 37.7955, rank: 2, front: 239, scale: 1.15, unitMeters: 10, snap: false }, c => {

  c.color(P.cream).box(18,4,0,2.3,{win:[1,1.5]});
  c.color(P.slate).hip(18.4,4.4,2.2,1.2,4);
  c.color(P.sand).box(2.3,2.3,0,8,{win:[1,2]});
  c.color(P.cream).box(2.7,2.7,6.2,2.3);
  for(let i=0;i<4;i++) c.with(()=>{c.rotZ(90*i).at(0,-1.36,7.35).rotX(90); c.color(P.dark).cyl(0.94,0,0.15); c.color(P.white).cyl(0.8,0.14,0.1); c.color(P.dark).box(0.14,1,0.23,0.1);});
  c.color(P.slate).hip(2.9,2.9,8.5,2.5,4); c.color(P.gold).cyl(0.1,11,1);
});

add({ id: 'palace', name: 'Palace of Fine Arts', lon: -122.4484, lat: 37.8029, rank: 2, front: 100, scale: 1.15, unitMeters: 6, snap: false }, c => {

  c.color(P.sand).cyl(5,0,0.55);
  for(let i=0;i<8;i++) c.at(3.65*Math.cos(i*Math.PI/4),3.65*Math.sin(i*Math.PI/4),0,()=>c.color(P.limestone).cyl(0.57,0,6).cyl(0.8,5.5,0.7));
  c.color(P.sand).cyl(4.7,6,1.5);
  c.color(P.terracotta).lathe([[4.55,7.5],[4.1,8.6],[3,9.6],[1.6,10.2],[0,10.4]],24);
});

add({ id: 'city-hall', name: 'City Hall', lon: -122.4193, lat: 37.7793, rank: 2, front: 80, scale: 1.15, unitMeters: 10, snap: false }, c => {

  c.color(P.limestone).box(14,7,0,3.3,{win:[1.4,1.6]});
  c.color(P.slate).box(14.3,7.3,3.2,0.5);
  for(let x=-3;x<=3;x++) c.at(x,-4,0,()=>c.color(P.cream).cyl(0.31,0,3.9));
  c.at(0,-4,3.7,()=>c.color(P.cream).slab([[-4,0],[4,0],[0,1.6]],1.7));
  c.color(P.sand).cyl(3,3.5,2.6).cyl(3.25,6,0.45);
  c.color(P.slate).lathe([[3,6.4],[2.75,8],[2,9.4],[0.8,10.2],[0,10.3]],20);
  c.color(P.gold).cyl(0.6,10,1.45); c.at(0,0,11.6,()=>c.ball(0.5,0));
});

add({ id: 'sutro', name: 'Sutro Tower', lon: -122.4528, lat: 37.7552, rank: 2, front: 180, scale: 1.15, unitMeters: 19, snap: false }, c => {

  for (let i=0;i<3;i++) c.with(()=>{
    c.rotZ(i*120).at(0,2.35,0);
    for(let j=0;j<8;j++) c.color(j%2?P.red:P.white).cyl(j<6?0.36:0.19,j*2,2.04);
  });
  for(const z of [3,7,11]) c.color(P.red).prism(ngon(3,3,Math.PI/2),z,0.52);
});

add({ id: 'alcatraz', name: 'Alcatraz Island', lon: -122.423, lat: 37.8267, rank: 2, front: 155, scale: 1.15, unitMeters: 10, snap: false }, c => {

  c.color(P.sand).box(12,5,0,3.2,{win:[1,1]});
  c.color(P.slate).box(12.2,5.2,3.15,0.4);
  c.at(3,-3,0,()=>{c.color(P.cream).cyl(0.95,0,7,{top:0.6});c.color(P.dark).cyl(1,7,0.4).cyl(0.7,7.4,1.2);c.color(P.red).cone(1,8.6,0.75,12,0.1);});
  c.at(-5,3,0,()=>c.color(P.brick).cyl(0.42,0,6));
});

add({ id: 'conservatory', name: 'Conservatory of Flowers', lon: -122.4603, lat: 37.7726, rank: 2, front: 175, scale: 1.15, unitMeters: 6, snap: false }, c => {

  for(const x of [-5,-2.5,0,2.5,5]) c.at(x,0,0,()=>{
    const h=x===0?5:2;
    c.color(P.white).box(2.7,4,0,h,{win:[0.65,1.5],glass:true});
    c.color(P.glass).hip(2.8,4.2,h,1.45,4);
  });
  c.color(P.white).cyl(1.9,4.6,1.3);c.at(0,0,5.9,()=>c.color('#c7e5e6').ball(1.8,0));c.color(P.gold).cyl(0.12,7.5,1);
});

// Illustrated position along Fulton, facing across the park toward the default camera.
add({ id: 'painted', name: 'Painted Ladies', lon: -122.43455, lat: 37.77755, rank: 2, front: 171, scale: 1.25, unitMeters: 4, snap: false }, c => {
  [P.pink, P.sand, P.teal, P.cream, P.terracotta, P.glass, '#c5a2bf'].forEach((color, i) => {
    c.at((i - 3) * 2.25, 0, 0, () => {
      const h = 4.8 - i * 0.12;
      c.color(color).box(2.2, 3.4, 0, h, { win: [0.8, 1.5] });
      c.at(0, -1.6, 0, () => {
        c.color(color).prism(ngon(8, 0.95, Math.PI / 8), 0, h, { win: [0.72, 1.4], bevel: 0.06 });
        for (const z of [0.6, h / 2, h - 0.12]) c.color(P.white).prism(ngon(8, 1, Math.PI / 8), z, 0.16);
        c.at(0, -0.52, h, () => {
          c.color(P.cream).slab([[-1.11, 0], [1.11, 0], [0, 1.65]], 0.9);
          c.color(color).slab([[-0.87, 0.1], [0.87, 0.1], [0, 1.35]], 1);
          c.color(P.slate).box(0.42, 1.08, 0.25, 0.52);
        });
      });
      c.color(P.slate).hip(2.24, 4.35, h, 1.55, 2);
    });
  });
});

add({ id: 'peace-plaza', name: 'Japantown Peace Plaza', lon: -122.42977, lat: 37.78524, rank: 2, front: 171, scale: 1.2, unitMeters: 3, snap: false }, c => {
  c.color('#dfc7b6').box(11, 7, 0, 0.32, { bevel: 0.14, r: 1 });
  c.color(P.cream).cyl(3.2, 0.3, 0.34).cyl(2.6, 0.6, 0.38);
  c.color('#afa69e').cyl(0.8, 0.9, 8.4);
  // Five shallow concrete saucers with upturned rims and a ringed finial.
  for (let i = 0; i < 5; i++) {
    const r = 3.4 - i * 0.29, z = 2.35 + i * 1.58;
    c.color('#857e7c').cyl(1.12, z - 0.62, 0.68);
    c.color('#eee6d9').lathe([[0, z-0.3], [r*0.58, z-0.2], [r, z+0.24], [r, z+0.48], [r*0.7, z+0.25], [0, z+0.24]], 24);
  }
  c.color(P.gold).cyl(0.13, 9, 3.5);
  for (let i = 0; i < 7; i++) c.cyl(0.62 - i * 0.065, 9.25 + i * 0.38, 0.17);
  for (const side of [-1, 1]) c.at(side * 4.2, 1.65, 0.3, () => {
    c.color(P.brown).cyl(0.19, 0, 1.8);
    c.color('#efa9b1').ball(1.22, 2.1);
    c.at(side * 0.55, -0.55, 0, () => c.color('#ffd0cb').ball(0.82, 1.9));
  });
});
