// Coordinates in the unscaled artwork. The canvas shares its layout with the picture.
(() => {
  const wide = {"size":[1600,1000],
    "hearth":[202,575,0.986],
    "cup":[1345,609,1.18],
    "window":[440,-42,1160,504],
    "candles":[[68,186],[111,165],[335,182],[375,204],[137,503]],
    "lights":[[494,12],[615,16],[642,26],[740,12],[771,26],[853,12],[912,19],[1000,5],
      [292,93],[283,174],[241,232],[135,149],[289,156],[229,54],[51,295],[147,299],
      [186,297],[269,308],[293,297],[414,296],[1409,265],[1429,283],[1346,369],[1383,184],
      [1317,372],[1324,106],[1331,348],[1459,316],[1247,228],[1327,180],[1386,134],[1335,112],
      [1218,384],[1326,195],[1329,164],[1388,107],[1397,157],[1289,141],[1281,179],[1413,400],
      [1347,361],[1440,343],[1342,124],[1397,248],[1276,156],[1342,313],[1308,264],[1305,176],
      [1263,378],[1362,148],[1280,195],[1374,238],[1395,239],[1225,315],[1244,312],[1400,301],
      [1427,290],[1208,346],[1261,374],[1385,398],[1408,406],[1462,400],[1480,403],[1526,432],
      [1350,65]]};
  const tall = {"size":[780,1540],
    "hearth":[96,830,0.87],
    "cup":[774,906,0.78],
    "window":[12,-32,768,588],
    "candles":[[-22,487],[16,468],[213,483],[248,502],[-5,886]],
    "lights":[[56,13],[126,4],[190,34],[264,16],[373,35],[399,23],[457,34],[528,28],
      [603,20],[179,451],[162,406],[35,409],[24,454],[177,460],[167,419],[135,600],
      [199,578],[264,589],[304,572],[569,549],[668,541],[735,641],[694,381],[666,435],
      [513,699],[647,376],[613,461],[624,676],[589,482],[727,461],[508,662],[733,507],
      [744,576],[513,691],[610,657],[676,340],[656,583],[656,325],[583,677],[764,499],
      [655,340],[584,492],[667,379],[701,376],[724,467],[757,462],[680,548],[715,540],
      [530,570],[552,574],[606,605],[636,610],[753,696]]};
  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  const picture = document.querySelector('.picture');
  const canvas = picture.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const title = document.querySelector('.title');
  const name = document.querySelector('.name');
  const envelope = document.querySelector('.envelope');
  let art, frame, last, time = 0;

  function fit() {
    const width = picture.clientWidth;
    const height = picture.clientHeight;
    // Fit the lettering within the illustrated window and the triangular flap.
    const span = width * (portrait.matches ? .655 : .305);
    title.style.setProperty('--fit', Math.min(1, span / title.offsetWidth, height * .126 / title.offsetHeight));
    name.style.setProperty('--fit', Math.min(1, envelope.clientWidth * .465 / name.offsetWidth));
    art = portrait.matches ? tall : wide;
    const ratio = Math.min(1.5, devicePixelRatio, 1680 / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width / art.size[0], 0, 0, canvas.height / art.size[1], 0, 0);
    draw(time);
  }

  function halo(color) {
    const img = document.createElement('canvas');
    img.width = img.height = 128;
    const b = img.getContext('2d');
    const g = b.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,color);
    g.addColorStop(.28,color + '88');
    g.addColorStop(1,color + '00');
    b.fillStyle = g;
    b.fillRect(0,0,128,128);
    return img;
  }
  const gold = halo('#ffc03d');
  const heat = halo('#fc6317');
  function shine(sprite, x, y, r, strength) {
    ctx.globalAlpha = strength;
    ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
  }
  function snowfall(t) {
    const [left,top,right,bottom] = art.window;
    const margin = art === tall ? 108 : 96;
    const width = right-left-2*margin;
    const y0 = top + (bottom-top)*.219;
    ctx.save();
    if (art === tall) {
      ctx.beginPath();
      ctx.moveTo(104,100); ctx.lineTo(670,100); ctx.lineTo(670,225);
      ctx.lineTo(520,570); ctx.lineTo(295,570); ctx.lineTo(104,335);
      ctx.clip();
    }
    ctx.fillStyle = '#f1faff';
    for (let i=1; i<124; i++) {
      const z = (i * .754877) % 1;
      const x = left+margin + (i*37.137)%width + Math.sin(t*.8+i)*9;
      const y = y0 + (i*81.63+t*(12+z*29))%(bottom-12-y0);
      ctx.globalAlpha = (.26 + z*.62) * Math.min(1,(y-y0)/15,(bottom-12-y)/16);
      ctx.beginPath();
      ctx.arc(x,y,.48+z*1.62,0,2*Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
  function fire(t) {
    const [x,y,scale] = art.hearth;
    ctx.save();
    if (art === wide) {
      ctx.beginPath();
      ctx.rect(0,0,...art.size);
      ctx.rect(100,465,74,132);
      ctx.clip('evenodd');
    }
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    const pulse = .6 + .11*Math.sin(t*4) + .09*Math.sin(8*t) + .05*Math.sin(17*t);
    shine(heat,0,-65,216,pulse*.53);
    for (let i=-2; i<=2; i++) {
      const flame = 54+Math.sin(t*4+i*2)*12 + (2-Math.abs(i))*17;
      const dx = i*34;
      ctx.globalAlpha = pulse*.46;
      ctx.fillStyle = '#ff9f19';
      ctx.beginPath();
      ctx.moveTo(dx-13,-12);
      ctx.bezierCurveTo(dx-28,-41,dx+15,-54,dx+16*Math.sin(t*3+i),-flame);
      ctx.quadraticCurveTo(dx+32,-50,dx+12,-12);
      ctx.fill();
      shine(gold,dx,-flame*.66,56,pulse*.51);
    }
    ctx.fillStyle = '#ffce73';
    for (let i=0;i<19;i++) {
      const age = (t*.41+i*.632)%1;
      ctx.globalAlpha = Math.sin(age*Math.PI)*.9;
      ctx.fillRect(85*Math.sin(i*8.61)+Math.sin(t*3+i)*9,-24-age*145,1.7,3);
    }
    ctx.restore();
  }
  function steam(t) {
    const [x,y,s] = art.cup;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(s,s);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff6e8';
    for (let i=0;i<3;i++) {
      const a = (t*.26+i/3)%1;
      const dx = (i-1)*18;
      const dy = -104*a;
      const wind = Math.sin(4*a+i*3)*16;
      ctx.beginPath();
      ctx.moveTo(dx,dy+10);
      ctx.bezierCurveTo(dx+wind+24,dy-18,dx-wind-39,dy-38,dx+wind,dy-79);
      for (const w of [2,5,10,16]) {
        ctx.lineWidth = w;
        ctx.globalAlpha = .066*Math.sin(a*Math.PI);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function draw(t) {
    ctx.clearRect(0,0,...art.size);
    snowfall(t);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    fire(t);
    art.lights.forEach(([x,y],i) => {
      const b = .5 + .5*Math.sin(t*(1.3+i%4*.46)+i*1.73);
      shine(gold,x,y,12+b*14,.06+.55*b*b);
      if (b>.88 && i%3===0) {
        ctx.globalAlpha = (b-.88)*6;
        ctx.fillStyle = '#ffffc6';
        ctx.fillRect(x-8,y,16,.8);
        ctx.fillRect(x,y-11,.8,22);
      }
    });
    art.candles.forEach(([x,y],i) => shine(heat,x+Math.sin(i+t*6),y,42,.48+.19*Math.sin(t*5+i)));
    steam(t);
    ctx.restore();
  }
  function animate(now) {
    if (now-last>=1000/32) {
      time += Math.min(.08,(now-last)/1000);
      last = now;
      draw(time);
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!document.hidden && !document.body.classList.contains('still')) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  const observer = new ResizeObserver(fit);
  [picture,title,name,envelope].forEach(el => observer.observe(el));
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('scenechange',sync);
  portrait.addEventListener('change',fit);
  fit();
  sync();
})();
