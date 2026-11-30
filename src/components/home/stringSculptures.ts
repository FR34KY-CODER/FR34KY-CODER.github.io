export type Point = [number,number,number];
const tau=Math.PI*2;

function polyline(points:Point[],t:number):Point {
  const u=t*(points.length-1), i=Math.min(points.length-2,Math.floor(u)), f=u-i;
  const a=points[i], b=points[i+1];
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
}

function globe(w:number,t:number):Point {
  const a=t*tau, r=.82;
  if(w<20){
    const longitude=Math.floor(w/2)*Math.PI/10+(w%2)*.012;
    return [r*Math.cos(a)*Math.cos(longitude),r*Math.sin(a),r*Math.cos(a)*Math.sin(longitude)];
  }
  const lat=(Math.floor((w-20)/2)-4.5)*.25+(w%2)*.008;
  return [r*Math.cos(lat)*Math.cos(a),r*Math.sin(lat),r*Math.cos(lat)*Math.sin(a)];
}

function penguin(w:number,t:number):Point {
  const a=t*tau, c=Math.cos(a), s=Math.sin(a);
  if(w<12){
    const lon=w*Math.PI/12+(w%2?1:-1)*.43*Math.sin(2*a);
    const width=.57*(1-.14*s-.17*Math.exp(-((s-.34)**2)/.027));
    return [width*c*Math.cos(lon),.82*s,.42*c*Math.sin(lon)];
  }
  if(w<18){
    const lat=(w-14.5)*.39, radius=Math.cos(lat);
    return [.53*(1-.22*Math.sin(lat))*radius*c,.82*Math.sin(lat),.42*radius*s];
  }
  if(w<24){
    // Pale bib floats just over the front of the pear-shaped outer coat.
    const phase=(w-18)*tau/6;
    const radius=.83+.17*Math.cos(4*a+phase);
    return [.365*radius*c,-.21+.48*radius*s,.40+.038*Math.cos(4*a+phase)];
  }
  if(w<28){
    const side=w<26?-1:1,inner=w%2;
    return [side*(.49+.13*s)+(.095-inner*.032)*c,-.08-.34*s,.035+.085*c];
  }
  if(w<32){
    const side=w<30?-1:1, pupil=w%2;
    return [side*.143+(pupil?.035:.119)*c,.38+(pupil?.047:.151)*s,.357+.028*c*side+(pupil?.047:0)];
  }
  if(w<35){
    const depth=(w-32)*.032;
    return polyline([[-.12,.236+depth,.40],[0,.158+depth,.48],[.12,.236+depth,.40],[0,.258+depth,.47],[-.12,.236+depth,.40]],t);
  }
  const side=w<38?-1:1;
  return [side*.245+.156*c,-.79+.052*s,.14+.11*s+(w%3)*.024];
}

function gear(w:number,t:number,small:boolean):Point {
  const r=small?.34:.51, cx=small?.31:-.43, cy=small?-.24:-.025;
  const teeth=small?8:12, a=t*tau+(small?.23:0);
  if(w<6){
    const tooth=(t*teeth)%1;
    const ramp=Math.max(0,Math.min(1,(tooth-.08)/.14,(.86-tooth)/.14));
    const edge=r*(.81+.19*ramp);
    return [cx+edge*Math.cos(a),cy+edge*Math.sin(a),(w-2.5)*.052];
  }
  if(w<9){
    const edge=r*(w===6?.65:w===7?.26:.18);
    return [cx+edge*Math.cos(a),cy+edge*Math.sin(a),.14];
  }
  const spoke=(w-9)*tau/5+(small?.2:0);
  const radius=r*(.26+.41*t);
  return [cx+radius*Math.cos(spoke),cy+radius*Math.sin(spoke),.14];
}

function machine(w:number,t:number):Point {
  if(w<28)return gear(w%14,t,w>=14);
  const cx=.70,cy=.48,a=t*tau;
  if(w<31){
    const c=Math.cos(a), s=Math.sin(a), neck=1-.45*Math.max(0,-s);
    return [cx+.22*c*neck,cy+.235*s,(w-29)*.067+.035*c];
  }
  if(w<33)return [cx+.091*Math.cos(a),cy-.225-(w-31)*.044+.017*Math.sin(a),.061*Math.sin(a)];
  if(w===33)return polyline([[cx-.042,cy-.21,.02],[cx-.085,cy+.006,.02],[cx-.026,cy-.055,.02],[cx,cy+.009,.02],[cx+.034,cy-.056,.02],[cx+.076,cy+.009,.02],[cx+.04,cy-.21,.02]],t);
  const ray=(w-34)*Math.PI/5;
  return [cx+(.27+.095*t)*Math.cos(ray),cy+(.29+.082*t)*Math.sin(ray),.02];
}

const mesh:Point[]=Array.from({length:24},(_,i)=>{
  const row=Math.floor(i/6), col=i%6;
  return [(col-2.5)*.43+.18*Math.sin(i*41.53),(row-1.5)*.43+.16*Math.cos(i*7.79),.42*Math.sin(i*5.09)];
});
function network(w:number,t:number):Point {
  const col=w%5,row=Math.floor(w/5)%3, start=row*6+col;
  if(w<30){
    const b=w<15?start+1:start+6;
    return polyline([mesh[start],mesh[b],mesh[start+7]],t);
  }
  const first=(w-30)%5 + ((w-30)<5?0:12);
  return polyline([mesh[first+6],mesh[first+1],mesh[first+8<24?first+8:first+2]],t);
}

export function sculpturePoint(shape:number,arm:number,fiber:number,t:number):Point {
  const w=arm*10+fiber;
  switch(shape){
    case 0:return globe(w,t);
    case 1:return penguin(w,t);
    case 2:return machine(w,t);
    case 3:return network(w,t);
    default:return [(t-.5)*6.8,(arm-1.5)*.035+(fiber-4.5)*.0028,0];
  }
}
export function filamentColor(shape:number,w:number){
  if(shape===1)return w>=32?"#ffad59":w>=28?"#fff4d6":w>=24?"#928cab":w>=18?"#ffefd4":"#aaa0bb";
  if(shape===2)return w>=28?"#ffd862":w<14?"#e5a986":"#aba9db";
  if(shape===3)return ["#98c8dd","#b5a9f3","#d89cae","#a8c3ed"][w%4];
  return shape===4?"#efdbc6":w>=20?"#bdb4de":"#c3d7ea";
}
