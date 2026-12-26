/* Original pixel landscape and standalone platformer, drawn entirely with Canvas 2D. */
(() => {
  'use strict';
  const W = 480;
  const H = 256;
  const layouts = [
    [[0,.735,.238],[.278,.665,.13],[.454,.724,.138],[.632,.614,.13],[.818,.673,.182]],
    [[0,.76,.205],[.245,.69,.122],[.416,.59,.157],[.62,.65,.156],[.829,.58,.171]],
    [[0,.695,.215],[.26,.59,.147],[.46,.68,.134],[.64,.612,.119],[.806,.705,.194]]
  ];
  const palettes = {
    amethyst: {
      sky:['#211b40','#514575','#9174a0','#d7a6b1','#e6bcc2'],
      moon:'#f2caba',moonShade:'#e1b7ae', moonLight:'#ffe1c1',
      cloud:'#baa1b8', dusk:'#9c7f9e', far:'#877896',mid:'#6a607f',
      back:'#554d6d',stone:'#49425c',deep:'#312e46',shadow:'#201e35',void:'#17172b',
      grass:'#b6a59f',moss:'#8a8396',lilac:'#cf9aff',gem:'#ad67fb',spark:'#ffe0ff',water:'#afa0d2'
    },
    ember: {
      sky:['#331f3c','#713e56','#be756e','#e7a77e','#ffce96'],
      moon:'#ffd79e',moonShade:'#edbb8a',moonLight:'#ffe7b5',
      cloud:'#dda18e',dusk:'#bc817b',far:'#aa767e',mid:'#865968',
      back:'#684551',stone:'#5f454d',deep:'#3b2a3a',shadow:'#2a1c2b',void:'#1d1524',
      grass:'#d6aa83',moss:'#aa786a',lilac:'#ffc582',gem:'#ff905d',spark:'#fff2b6',water:'#d8ad93'
    },
    jade: {
      sky:['#172d43','#335460','#688784','#a4b7a0','#d0cda7'],
      moon:'#e6ddae',moonShade:'#c8cba6',moonLight:'#faf0bc',
      cloud:'#9eb4a9',dusk:'#7f9a96',far:'#6d8988',mid:'#546f74',
      back:'#415a62',stone:'#3d5159',deep:'#2a3c46',shadow:'#1b2c35',void:'#15242b',
      grass:'#a2b69c',moss:'#718f81',lilac:'#99f3dc',gem:'#54dcbf',spark:'#e2ffe6',water:'#94cbbe'
    }
  };
  const clamp = (v,a,b) => Math.max(a, Math.min(b,v));
  function rng(seed) {
    let n = (Number(seed) || 1) >>> 0;
    return () => {
      n = (n + 0x6D2B79F5) >>> 0;
      let t = Math.imul(n ^ (n >>> 15), 1 | n);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rect(c,x,y,w,h,fill) {
    if (w <= 0 || h <= 0) return;
    c.fillStyle = fill;
    c.fillRect(Math.floor(x),Math.floor(y),Math.max(1,Math.ceil(w)),Math.max(1,Math.ceil(h)));
  }
  // Pixel scan conversion keeps cliffs, spires and clouds sharp at every zoom.
  function polygon(c, points, fill) {
    const ys = points.map(p => p[1]);
    const low = Math.max(0,Math.floor(Math.min(...ys)));
    const high = Math.min(H,Math.ceil(Math.max(...ys)));
    c.fillStyle = fill;
    for(let y=low; y<high; y++) {
      const intersections=[];
      for(let i=0,j=points.length-1;i<points.length;j=i++) {
        const a=points[i], b=points[j], line=y+.5;
        if((a[1]<=line && b[1]>line)||(b[1]<=line && a[1]>line))
          intersections.push(a[0]+(line-a[1])*(b[0]-a[0])/(b[1]-a[1]));
      }
      intersections.sort((a,b)=>a-b);
      for(let i=0;i+1<intersections.length;i+=2) {
        const x = Math.round(intersections[i]);
        c.fillRect(x,y,Math.max(1,Math.round(intersections[i+1])-x),1);
      }
    }
  }
  function disc(c,x,y,r,color) {
    for(let yy=-Math.floor(r);yy<=r;yy++) {
      const dx=Math.sqrt(Math.max(0,r*r-yy*yy));
      rect(c,Math.round(x-dx),y+yy,Math.round(dx)*2,1,color);
    }
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function spruce(c,x,floor,h,color) {
    rect(c,x,floor-h+2,1,h-2,color);
    for(let i=0;i<4;i++) {
      const top=floor-h+h*i*.15, half=h*(.115+i*.018);
      polygon(c,[[x,top],[x-half,top+h*.38],[x-1,top+h*.34],[x+half,top+h*.39]],color);
    }
  }
  function clouds(c,r,p) {
    for(let i=0;i<22;i++) {
      const x=r()*W,y=18+r()*105, w=14+r()*60;
      c.globalAlpha=.11+r()*.15;
      for(let k=0;k<5;k++) {
        const dx=(r()-.5)*w*.72;
        rect(c,x+dx,y+k*1.5,w*(.2+r()*.56),1+r()*2,p.cloud);
      }
    }
    c.globalAlpha=1;
  }
  function mountain(c,peaks,base,color,r,jagged=2) {
    const edge=[];
    for(let i=1;i<peaks.length;i++) {
      const a=peaks[i-1],b=peaks[i],steps=Math.max(1,Math.ceil((b[0]-a[0])/4));
      for(let k=0;k<steps;k++) {
        const t=k/steps;
        edge.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+(r()-.5)*jagged]);
      }
    }
    edge.push(peaks.at(-1));
    polygon(c,[...edge,[W+5,base],[-5,base]],color);
  }
  function castle(c,x,y,s,p) {
    const shape = (points,col) => polygon(c,points.map(([a,b])=>[x+a*s,y+b*s]),col);
    const block=(a,b,w,h,col)=>rect(c,x+a*s,y+b*s,w*s,h*s,col);
    function spire(a,b,w,h) {
      block(a-w/2,b-h*.52,w,h*.52,p.back);
      block(a-w*.65,b-h*.55,w*1.30,h*.06,p.back);
      shape([[a,b-h],[a+w*.10,b-h*.82],[a+w*.58,b-h*.56],[a-w*.60,b-h*.56]],p.back);
      block(a-1,b-h*1.13,1,h*.17,p.back);
      if(w>=8) {
        block(a-w*.22,b-h*.45,1,h*.13,p.mid);
        block(a+w*.12,b-h*.45,1,h*.13,p.mid);
      }
    }
    shape([[-45,0],[-42,-3],[-31,-5],[-26,-4],[-16,-9],[8,-11],[28,-4],[35,-5],[45,-1],[53,8],[-45,8]],p.back);
    spire(-29,-4,5,28);spire(-18,-5,7,44);
    block(-21,-20,28,16,p.back);
    shape([[-21,-20],[-7,-30],[4,-23],[9,-19]],p.back);
    spire(2,-5,12,67);spire(14,-3,6,36);spire(22,-2,8,48);
    shape([[-7,-28],[-2,-40],[7,-27]],p.back);
    for(let i=0;i<5;i++) block(-17+i*4,-15,1,5,p.mid);
  }
  function backdrop(p, seed) {
    const layer=document.createElement('canvas');layer.width=W;layer.height=H;
    const c=layer.getContext('2d'),r=rng(seed+13579);
    const gradient=c.createLinearGradient(0,0,0,H*.80);
    p.sky.forEach((col,i)=>gradient.addColorStop(i/4,col));
    c.fillStyle=gradient;c.fillRect(0,0,W,H);
    const mx=325+(seed%17), my=64;
    for(let i=0;i<112;i++) {
      const x=r()*W,y=r()*124;
      c.globalAlpha=(1-y/145)*(.32+r()*.6);
      rect(c,x,y,1,1,p.spark);
      if(i%21===0){rect(c,x-1,y,3,1,p.spark);rect(c,x,y-1,1,3,p.spark);}
    }
    c.globalAlpha=1;
    glow(c,mx,my,64,p.moon+'57');
    disc(c,mx,my,33,p.moon);
    c.save();c.beginPath();c.arc(mx,my,32.5,0,2*Math.PI);c.clip();
    for(let i=0;i<53;i++) {
      const x=mx+(r()-.5)*69,y=my+(r()-.5)*69;
      c.globalAlpha=.24+r()*.33;
      rect(c,x,y,r()*12+1,1+r()*3,p.moonShade);
      if(i%4===0)rect(c,x+1,y+2,4,1,p.moonLight);
    }
    c.restore();clouds(c,r,p);
    mountain(c,[[-5,127],[21,118],[48,123],[75,108],[102,111],[125,94],[133,99],[145,86],[152,87],[167,73],[174,80],[181,81],[196,95],[212,98],[236,113],[264,102],[284,106],[309,91],[322,94],[342,82],[352,88],[365,80],[385,101],[411,93],[430,98],[467,81],[485,87]],H,p.far,r);
    c.globalAlpha=.34;
    polygon(c,[[130,107],[167,73],[175,83],[169,81],[163,86],[160,85],[151,94],[150,92]],p.cloud);
    polygon(c,[[334,99],[365,80],[374,91],[369,89],[366,85],[362,90]],p.cloud);
    c.globalAlpha=1;
    mountain(c,[[-4,92],[14,101],[33,100],[55,116],[70,118],[94,136],[129,140],[149,136],[180,149],[201,147],[238,164],[275,151],[296,153],[331,135],[348,136],[372,122],[393,123],[422,106],[448,111],[472,96],[486,100]],H,p.mid,r,5);
    const mists=[[4,132,87],[120,125,54],[183,138,120],[267,124,69],[329,112,53],[403,125,69]];
    c.globalAlpha=.3;
    for(const [x,y,width] of mists) {
      rect(c,x,y,width,1,p.cloud);rect(c,x+15,y+2,width*.67,2,p.cloud);
      rect(c,x-11,y+5,width*.82,1,p.cloud);
    }
    c.globalAlpha=1;
    castle(c,89,145,.86,p);
    castle(c,398,132,.52,p);
    mountain(c,[[-4,139],[23,134],[55,144],[86,142],[106,140],[123,152],[153,159],[180,179],[203,185],[232,194],[260,190],[287,177],[316,169],[335,152],[366,147],[396,137],[420,140],[442,129],[465,131],[484,119]],H,p.back,r,4);
    // A broken aqueduct bridges the misty ravine under the abbey.
    for(let i=0;i<5;i++){
      const x=128+i*13, y=156+i*2;
      rect(c,x,y,13,3,p.back);rect(c,x,y+3,3,31,p.back);
      rect(c,x+3,y+3,2,3,p.back);rect(c,x+10,y+3,3,2,p.back);
    }
    for(let i=0;i<70;i++){
      const x=r()*W, f=170+17*Math.sin((x-109)*.016);
      spruce(c,x,f,7+r()*18,p.back);
    }
    const fog=c.createLinearGradient(0,155,0,H);
    fog.addColorStop(0,p.cloud+'00');fog.addColorStop(.65,p.cloud+'52');fog.addColorStop(1,p.cloud+'15');
    c.fillStyle=fog;c.fillRect(0,155,W,H-155);
    for(let i=0;i<17;i++) {
      c.globalAlpha=.10+r()*.12;
      rect(c,r()*W,165+r()*70,14+r()*71,1+r()*1.3,p.cloud);
    }
    c.globalAlpha=1;
    return layer;
  }
  function readLayout(project) {
    if(Array.isArray(project.layout) && project.layout.length>=2 && project.layout.length<=32) {
      const usable=project.layout.every(v=>v && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.w) && v.x>=0 && v.x<.99 && v.w>=.035 && v.y>=.12 && v.y<=.95);
      if(usable)return project.layout.map(v=>({x:v.x,y:v.y,w:Math.min(1-v.x,v.w)})).sort((a,b)=>a.x-b.x);
    }
    const number = Math.abs(Math.trunc(Number(project.seed) || 0)) % layouts.length;
    return layouts[number].map(([x,y,w])=>({x,y,w}));
  }
  function terrain(layout,p,seed) {
    const layer=document.createElement('canvas');layer.width=W;layer.height=H;
    const c=layer.getContext('2d'),r=rng(seed+2027);
    layout.forEach(({x,y,w},i)=>{
      // Small remains on the playable islands place the ruins in the same world as the avatar.
      if(i===Math.floor(layout.length/2) && w>=36) {
        const left=x+6, right=x+w-9;
        for(const [base,height] of [[left,13],[right,20]]) {
          rect(c,base-1,y-height,5,height,p.back);
          rect(c,base-1,y-height,1,height,p.moss);
          rect(c,base-2,y-height+3,7,2,p.stone);
          rect(c,base-2,y-2,7,2,p.moss);
          for(let k=6;k<height-1;k+=4) rect(c,base,y-height+k,4,1,p.stone);
        }
        rect(c,right-4,y-22,7,2,p.back);rect(c,right-6,y-23,5,1,p.moss);
        rect(c,right+1,y-22,2,2,p.moss);
      }
      if(w>46 && i%2===0){
        const ax=x+w*.77;
        for(let k=0;k<3;k++) {
          const lx=ax+k*2, ht=3+r()*4;
          polygon(c,[[lx,y],[lx-2,y-ht*.6],[lx-3,y-ht],[lx,y-ht*.6],[lx+1,y-1],[lx+3,y-ht*.6],[lx+3,y-2]],p.moss);
        }
      }
      const depth=i===0||i===layout.length-1?H-y+14:18+Math.min(32,w*.42);
      const bottom=[];
      for(let k=0;k<=8;k++) {
        const frac=k/8, taper=Math.sin(frac*Math.PI);
        bottom.push([x+w*frac,y+4+depth*(.18+.78*taper)+r()*7]);
      }
      if(x<=1)bottom[0][1]=H+9;
      if(x+w>=W-1)bottom.at(-1)[1]=H+9;
      polygon(c,[[x,y+1],[x+w,y+1],...bottom.reverse()],p.deep);
      for(let j=0;j<Math.max(3,Math.floor(w/11));j++) {
        const lx=x+r()*(w-8), width=3+r()*7;
        const frac=(lx-x)/w, height=depth*(.12+.49*Math.sin(Math.PI*frac));
        polygon(c,[[lx,y+3],[lx+width,y+3],[lx+width-1,y+height*.44],[lx+width*.3,y+height+3],[lx+width*.2,y+height*.64],[lx-1,y+height*.65]],r()>.5?p.stone:p.shadow);
      }
      for(let j=0;j<w*.06;j++) {
        const lx=x+w*(.15+r()*.65), ly=y+5+depth*(.12+r()*.18);
        const length=2+Math.floor(r()*7);
        rect(c,lx,ly,length,1,p.shadow);
        if(j%2===0)rect(c,lx+length,ly-1,2,1,p.shadow);
      }
      for(let j=0;j<w*.23;j++){
        const lx=x+r()*w,ly=y+4+r()*depth*.29;
        rect(c,lx,ly,1+r()*3,1,r()>.6?p.back:p.shadow);
      }
      let off=0;
      while(off<w-1){
        const tile=Math.min(w-off,4+Math.floor(r()*9)), h=2+Math.floor(r()*3);
        rect(c,x+off,y,tile,h,p.stone);rect(c,x+off,y,tile-1,1,p.grass);
        rect(c,x+off,y+1,tile*(.28+r()*.67),1,p.moss);
        if(r()>.77) rect(c,x+off+1,y+2,1,h,p.moss);
        off+=tile;
      }
      for(let j=0;j<w*.21;j++) {
        const xx=x+2+r()*(w-4),height=1+r()*3;
        rect(c,xx,y-height,1,height,p.moss);
        if(j%5===0)rect(c,xx-1,y-height-1,2,1,p.grass);
      }
      if(i%2===1 && w>24) {
        for(let j=0;j<3;j++) {
          const xx=x+4+j*2,h=6+r()*15;
          rect(c,xx,y+5,1,h,p.moss);rect(c,xx-1,y+h*.67,2,1,p.moss);
        }
      }
    });
    return layer;
  }
  function gate(c,p,x,y,opened,t) {
    const col=opened?p.spark:p.lilac;
    glow(c,x,y-15,26,opened?p.gem+'85':p.gem+'45');
    polygon(c,[[x-8,y],[x-8,y-17],[x-5,y-21],[x,y-27],[x+5,y-21],[x+8,y-17],[x+8,y]],p.shadow);
    polygon(c,[[x-5,y],[x-5,y-16],[x,y-23],[x+5,y-16],[x+5,y]],opened?p.gem:p.deep);
    rect(c,x-8,y-15,2,15,p.stone);rect(c,x+7,y-15,2,15,p.stone);
    for(let i=0;i<4;i++) {
      rect(c,x-8+i*2,y-17-i*2,3,2,p.moss);rect(c,x+5-i*2,y-17-i*2,3,2,p.moss);
    }
    rect(c,x-5,y-15,1,14,col);rect(c,x+4,y-15,1,14,col);
    for(let i=0;i<4;i++)rect(c,x-3+(i%3)*2,y-3-(Math.floor(t*5)+i*4)%15,1,1,col);
    rect(c,x-11,y-1,22,1,p.grass);
    rect(c,x-1,y-26,2,2,col);
  }
  function crystal(c,p,x,y,t,idx) {
    const cy=Math.round(y+Math.sin(t*2.2+idx*1.7)*1.4);
    glow(c,x,cy,12,p.gem+'54');
    polygon(c,[[x,cy-6],[x+4,cy],[x,cy+6],[x-4,cy]],p.gem);
    polygon(c,[[x,cy-6],[x+1,cy],[x,cy+5],[x-3,cy]],p.lilac);
    rect(c,x,cy-4,1,4,p.spark);
    if(Math.sin(t*3+idx)>0.74) {
      rect(c,x+5,cy-5,3,1,p.spark);rect(c,x+6,cy-6,1,3,p.spark);
    }
  }
  const hero = [
    '     hhh    ',
    '    hHHhh   ',
    '    hHHHhh  ',
    '     wfww   ',
    '     fffo   ',
    '    ssssf   ',
    '   ssCDD    ',
    '   cCCDLf   ',
    '   cCCDb    ',
    '    BBDD    ',
    '    bb b    ',
    '    bb bb   '
  ];
  function character(c,x,y,face,running,t) {
    const ink={h:'#5d494f',H:'#d2b79d',w:'#fae5ba',f:'#d9a987',o:'#463c42',s:'#e18b70',c:'#556178',C:'#9ba7ac',D:'#58647b',L:'#d8c2aa',B:'#76585c',b:'#382e41'};
    const frame=running?Math.floor(t*9)%2:0;
    for(let line=0;line<hero.length;line++) {
      const str=hero[line];
      for(let col=0;col<str.length;col++) {
        const color=ink[str[col]];if(!color)continue;
        let step=0;
        if(line>9 && running)step=col<6?frame:-frame;
        rect(c,x+(col-6+step)*face,y-14+line,1,1,color);
      }
    }
    rect(c,x-4*face,y-9,3,1,ink.s);
    rect(c,x-6*face,y-8+(Math.floor(t*3)%2),2,1,ink.s);
    rect(c,x+2*face,y-2,2,2,'#382e41');
    rect(c,x-2*face,y-2,2,2,'#382e41');
  }
  function atmosphere(c,p,time,seed,amount) {
    for(let i=0;i<amount;i++) {
      const x=((i*73.13+seed%71+time*(2+(i%4))+.75*W)%(W+16)+W+16)%(W+16)-8;
      const y=72+((i*29.7+Math.sin(i+time*.64)*3+Math.cos(time*.28+i)*2)%152);
      c.globalAlpha=.22+.5*((1+Math.sin(time*1.5+i))/2);
      rect(c,x,y,i%9===0?2:1,1,i%4?p.spark:p.grass);
    }
    c.globalAlpha=1;
  }
  function mount(canvas,project={},options={}) {
    if(!canvas || typeof canvas.getContext!=='function') throw new TypeError('需要 Canvas 画布');
    project=project||{};
    const c=canvas.getContext('2d');
    const p=palettes[project.theme]||palettes.amethyst;
    const seed=Number.isFinite(Number(project.seed))?Math.trunc(Number(project.seed)):0;
    const normalized=readLayout(project);
    const layout=normalized.map(v=>({x:v.x*W,y:v.y*H,w:v.w*W}));
    const sky=backdrop(p,seed), earth=terrain(layout,p,seed);
    const play=!!options.play, keys=new Set(),touches=new Map(), bursts=[];
    const profile={calm:{move:112,jump:181,gravity:336},normal:{move:115,jump:177,gravity:364},expert:{move:120,jump:178,gravity:395}}[project.difficulty]||{move:115,jump:177,gravity:364};
    const rate=clamp((Number(project.speed)||100)/100,.1,2);
    const intensity=clamp(Number(project.intensity??70),0,100);
    const kind=typeof project.effect==='string'?project.effect:'rift';
    const officialId=typeof project.pixelEffect==='string' ? project.pixelEffect : '';
    const focusPlatform=layout[Math.floor(layout.length/2)];
    const officialOptions={
      id:officialId,x:Math.round(focusPlatform.x+focusPlatform.w*.5),y:Math.round(focusPlatform.y),
      scale:1.25,intensity,seed,flip:project.pixelFlip===true,palette:project.pixelPalette
    };
    const coarse=typeof window.matchMedia==='function' && window.matchMedia('(pointer:coarse)').matches;
    const start=layout[0],last=layout.at(-1);
    const exitX=last.x+last.w*.73;
    const gems=layout.slice(1,-1).map((a,i)=>({x:a.x+a.w*(i%2?.61:.44),y:a.y-12,found:false}));
    if(!gems.length) gems.push({x:last.x+last.w*.24,y:last.y-12,found:false});
    const avatar={};
    const notify=()=>options.onStatus?.({collected:gems.filter(g=>g.found).length,total:gems.length,won,deaths});
    let won=false,deaths=0,clock=0,effectStart=-.35,frame=0,lastAt=0,stopped=false,jumpQueued=0,coyote=0;
    const originalTab=canvas.getAttribute('tabindex'),originalTouch=canvas.style.touchAction;
    const originalLabel=canvas.getAttribute('aria-label');
    canvas.width=W;canvas.height=H;
    canvas.style.imageRendering='pixelated';
    if(play){canvas.tabIndex=0;canvas.style.touchAction='none';canvas.setAttribute('aria-label','游戏画面。方向键或 A D 移动，空格、W 或上方向键跳跃。');}
    function resetPosition() {
      Object.assign(avatar,{x:start.x+Math.min(start.w*.36,26),y:start.y,vx:0,vy:0,ground:true,face:1});
      jumpQueued=0;coyote=.1;
    }
    function restart() {
      gems.forEach(g=>{g.found=false;});bursts.length=0;keys.clear();touches.clear();
      won=false;deaths=0;effectStart=clock-.35;resetPosition();notify();render();
    }
    function burst(x,y) {
      if(x===undefined || y===undefined) {
        effectStart=clock;
        x=officialId?officialOptions.x:exitX;
        y=officialId?officialOptions.y-8:last.y-15;
      }
      const random=rng(seed+Math.round(clock*100)+bursts.length);
      for(let i=0;i<19;i++) {
        const a=random()*Math.PI*2,v=12+random()*33,l=.36+random()*.55;
        bursts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-8,l,max:l});
      }
    }
    function move(dt) {
      if(won)return;
      const left=keys.has('ArrowLeft')||keys.has('KeyA')||Array.from(touches.values()).includes('left');
      const right=keys.has('ArrowRight')||keys.has('KeyD')||Array.from(touches.values()).includes('right');
      const dir=Number(right)-Number(left);
      if(dir)avatar.face=dir;
      avatar.vx=dir*profile.move;
      avatar.x=clamp(avatar.x+avatar.vx*dt,3,W-3);
      if(avatar.ground)coyote=.095;else coyote=Math.max(0,coyote-dt);
      if(jumpQueued>0 && coyote>0) {
        avatar.vy=-profile.jump;avatar.ground=false;coyote=0;jumpQueued=0;
      }
      jumpQueued=Math.max(0,jumpQueued-dt);
      const previous=avatar.y;
      avatar.vy+=profile.gravity*dt;avatar.y+=avatar.vy*dt;avatar.ground=false;
      if(avatar.vy>=0) {
        for(const plat of layout) {
          if(previous<=plat.y+.1 && avatar.y>=plat.y && avatar.x+2>plat.x && avatar.x-2<plat.x+plat.w) {
            avatar.y=plat.y;avatar.vy=0;avatar.ground=true;break;
          }
        }
      }
      if(avatar.y>H+16){deaths++;resetPosition();notify();return;}
      for(const g of gems) {
        if(!g.found && Math.abs(avatar.x-g.x)<8 && Math.abs(avatar.y-7-g.y)<12) {
          g.found=true;burst(g.x,g.y);notify();
        }
      }
      if(gems.every(g=>g.found) && Math.abs(avatar.x-exitX)<9 && Math.abs(avatar.y-last.y)<12) {
        won=true;burst(exitX,last.y-12);notify();
      }
    }
    function controls() {
      const buttons=[[W*.045,'◀'],[W*.27,'▶'],[W*.81,'▲']];
      c.font='13px sans-serif';c.textAlign='center';c.textBaseline='middle';
      for(const [x,symbol] of buttons){
        rect(c,x,H-38,Math.round(W*.14),30,'#191528bb');
        c.strokeStyle='#e0d2e19e';c.strokeRect(Math.floor(x)+.5,H-37.5,Math.round(W*.14)-1,29);
        c.fillStyle='#f6edf5';c.fillText(symbol,x+W*.07,H-22);
      }
    }
    function render() {
      c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=false;
      c.drawImage(sky,0,0);
      const t=clock*rate;
      c.drawImage(earth,0,0);
      gate(c,p,exitX,last.y,gems.every(g=>g.found),t);
      const fxX=exitX,fxY=last.y-16;
      if(intensity>0 && officialId && window.PixelFX?.has?.(officialId)){
        c.save();
        window.PixelFX.draw(c,{...officialOptions,time:Math.max(0,(clock-effectStart)*rate)});
        c.restore();
      } else if(window.LumenFX?.draw && intensity>0) {
        c.save();
        window.LumenFX.draw(c,{x:fxX,y:fxY,time:t,kind,intensity,scale:.43,seed});
        c.restore();
      }
      for(let i=0;i<gems.length;i++){const g=gems[i];if(!g.found)crystal(c,p,g.x,g.y,t,i);}
      character(c,Math.round(avatar.x),Math.round(avatar.y),avatar.face,!!avatar.vx&&avatar.ground&&!won,t);
      atmosphere(c,p,t,seed,10+Math.round(intensity*.30));
      for(const b of bursts){
        c.globalAlpha=clamp(b.l/b.max,0,1);
        rect(c,b.x,b.y,2,1,p.spark);
      }
      c.globalAlpha=1;
      if(play && coarse)controls();
    }
    function tick(now) {
      if(stopped)return;
      const dt=lastAt?Math.min(.05,(now-lastAt)/1000):0;lastAt=now;
      clock+=dt;
      if(play && dt){
        const steps=Math.ceil(dt/(1/100));
        for(let i=0;i<steps;i++)move(dt/steps);
      }
      for(let i=bursts.length-1;i>=0;i--){
        const b=bursts[i];b.l-=dt;
        if(b.l<=0)bursts.splice(i,1);
        else {b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=24*dt;}
      }
      render();frame=window.requestAnimationFrame(tick);
    }
    const gameCodes=new Set(['ArrowLeft','ArrowRight','ArrowUp','KeyA','KeyD','KeyW','Space']);
    function keyDown(e) {
      if(!gameCodes.has(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;
      const target=e.target;
      if(target?.closest?.('input,textarea,select,[contenteditable=true],button'))return;
      if(target!==canvas && target!==document.body && target!==document.documentElement)return;
      e.preventDefault();keys.add(e.code);
      if(!e.repeat && ['Space','KeyW','ArrowUp'].includes(e.code))jumpQueued=.12;
    }
    const keyUp=e=>{keys.delete(e.code);};
    function touchZone(e) {
      const b=canvas.getBoundingClientRect();
      const x=(e.clientX-b.left)/b.width;
      return x<.24?'left':x<.50?'right':'jump';
    }
    function pointerDown(e) {
      canvas.focus({preventScroll:true});
      if(e.pointerType==='mouse')return;
      e.preventDefault();const zone=touchZone(e);touches.set(e.pointerId,zone);
      canvas.setPointerCapture?.(e.pointerId);
      if(zone==='jump')jumpQueued=.14;
    }
    function pointerMove(e) {
      if(!touches.has(e.pointerId))return;
      const zone=touchZone(e),prev=touches.get(e.pointerId);
      touches.set(e.pointerId,zone);if(zone==='jump'&&prev!==zone)jumpQueued=.14;
    }
    const pointerUp=e=>touches.delete(e.pointerId);
    const clear=()=>{keys.clear();touches.clear();jumpQueued=0;};
    const listeners=[];
    function listen(target,type,fn){target.addEventListener(type,fn);listeners.push([target,type,fn]);}
    if(play){
      listen(window,'keydown',keyDown);listen(window,'keyup',keyUp);listen(window,'blur',clear);
      listen(canvas,'pointerdown',pointerDown);listen(canvas,'pointermove',pointerMove);
      listen(canvas,'pointerup',pointerUp);listen(canvas,'pointercancel',pointerUp);
      listen(canvas,'lostpointercapture',pointerUp);listen(canvas,'blur',clear);
      listen(document,'visibilitychange',clear);
    }
    restart();frame=window.requestAnimationFrame(tick);
    return {
      restart,burst,getLayout:()=>normalized.map(a=>({...a})),
      dispose() {
        stopped=true;window.cancelAnimationFrame(frame);
        for(const [target,type,fn] of listeners)target.removeEventListener(type,fn);
        if(play) {
          if(originalTab===null)canvas.removeAttribute('tabindex');else canvas.setAttribute('tabindex',originalTab);
          if(originalLabel===null)canvas.removeAttribute('aria-label');else canvas.setAttribute('aria-label',originalLabel);
          canvas.style.touchAction=originalTouch;
        }
      }
    };
  }
  window.LumenGame={mount};
})();
