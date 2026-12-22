// A narrow LÖVE 0.7 platform adapter. All game rules remain in the original Lua.
(async () => {
  const canvas = document.getElementById('canvas');
  const context = canvas.getContext('2d', {alpha:false});
  if (!context) throw new Error('Canvas2D is unavailable');
  canvas.width = 1024;
  canvas.height = 768;
  context.imageSmoothingEnabled = false;
  const response = await fetch('game.love', {credentials:'same-origin'});
  const archive = fflate.unzipSync(new Uint8Array(await response.arrayBuffer()));
  const images = new Map();
  const urls = [];
  let color = [255,255,255,255];
  let running = true;
  let music;
  let autoplayBlocked = false;
  const reportError = error => {
    running = false;
    music?.pause();
    console.error(error);
    document.getElementById("spinner").className = "error";
  };
  const text = name => {
    if (!archive[name]) throw new Error('Missing original source: ' + name);
    return new TextDecoder().decode(archive[name]);
  };
  const blobURL = (bytes, type) => {
    const url = URL.createObjectURL(new Blob([bytes], {type}));
    urls.push(url);
    return url;
  };
  await Promise.all(Object.entries(archive).filter(([name])=>name.endsWith('.png')).map(async ([name, bytes]) => {
    const image = new Image();
    image.src = blobURL(bytes, 'image/png');
    await image.decode();
    images.set(name,image);
  }));
  const audioURL = blobURL(archive['DocSteppe.mp3'], 'audio/mpeg');
  const applyColor = () => {
    context.globalAlpha = Math.max(0,Math.min(1,color[3]/255));
    context.fillStyle = `rgb(${color[0]},${color[1]},${color[2]})`;
    context.strokeStyle = context.fillStyle;
  };
  window.dfgCanvas = {
    renderer:'canvas2d',
    source: name => text(name),
    newImage: name => {
      if (!images.has(name)) throw new Error('Missing original image: ' + name);
      return name;
    },
    setColor: (r,g,b,a=255) => { color=[r,g,b,a]; },
    rectangle: (mode,x,y,w,h) => {
      applyColor();
      if(mode==='fill') context.fillRect(x,y,w,h); else context.strokeRect(x,y,w,h);
    },
    draw: (image,x=0,y=0,rotation=0,sx=1,sy=sx,ox=0,oy=0) => {
      context.save();
      applyColor();
      context.translate(x,y);
      context.rotate(rotation);
      context.scale(sx,sy);
      context.drawImage(images.get(image),-ox,-oy);
      context.restore();
    },
    print: (value,x=0,y=0) => { applyColor();context.font='12px sans-serif';context.textBaseline='top';context.fillText(String(value),x,y); },
    newSource: () => { music = new Audio(audioURL);return 'DocSteppe.mp3'; },
    play: () => {
      music.play().then(()=>{autoplayBlocked=false;}).catch(error=>{
        if(error.name==='NotAllowedError') autoplayBlocked=true;
        else console.warn(error);
      });
    },
    quit: () => location.reload(),
  };
  const factory = new wasmoon.LuaFactory(new URL('vendor/glue.wasm',location.href).href);
  const lua = await factory.createEngine();
  window.dfgLua = lua;
  for (const [name,method] of Object.entries(window.dfgCanvas)) {
    if(typeof method==='function') lua.global.set('dfg_'+name,method);
  }
  lua.doStringSync(`
-- Lua 5.1 compatibility for the original 2011 source.
table.getn = function(t) return #t end
math.pow = function(a,b) return a^b end
love = {graphics={},audio={},event={}}
love.graphics.newImage = dfg_newImage
love.graphics.setColor = dfg_setColor
love.graphics.draw = dfg_draw
love.graphics.rectangle = dfg_rectangle
love.graphics.print = dfg_print
love.audio.newSource = dfg_newSource
love.audio.play = dfg_play
love.event.quit = dfg_quit
for _,name in ipairs({'bucketfill','map7'}) do
  package.preload[name] = assert(load(dfg_source(name..'.lua'),'@'..name..'.lua'))
end
assert(load(dfg_source('legacy/main.lua'),'@legacy/main.lua'))()
love.load()
`);
  const update = lua.doStringSync('return love.update');
  const draw = lua.doStringSync('return love.draw');
  const keypressed = lua.doStringSync('return love.keypressed');
  const mousereleased = lua.doStringSync('return love.mousereleased');
  const keys = {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'escape'};
  canvas.addEventListener('keydown', event => {
    if(event.key==='Tab'||event.ctrlKey||event.metaKey||event.altKey||['Shift','Control','Meta','Alt'].includes(event.key)||/^F\d+$/.test(event.key)) return;
    event.preventDefault();
    try { keypressed(keys[event.key] || event.key.toLowerCase()); } catch(error) { reportError(error); }
  });
  canvas.addEventListener('pointerdown', () => { canvas.focus();if(autoplayBlocked)window.dfgCanvas.play(music); });
  canvas.addEventListener('pointerup', event => {
    const bounds = canvas.getBoundingClientRect();
    try {
      mousereleased((event.clientX-bounds.left)*1024/bounds.width,(event.clientY-bounds.top)*768/bounds.height,event.button===0?'l':event.button===2?'r':'m');
    } catch(error) { reportError(error); }
  });
  addEventListener('pagehide',()=>{running=false;music?.pause();lua.global.close();urls.forEach(url=>URL.revokeObjectURL(url));});
  addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
  let previous = performance.now();
  function frame(now) {
    if(!running) return;
    context.globalAlpha = 1;
    context.fillStyle = '#000';
    context.fillRect(0,0,1024,768);
    try {
      update((now-previous)/1000);
      previous = now;
      draw();
    } catch(error) { reportError(error);return; }
    if(!window.dfgCanvasReady) {
      window.dfgCanvasReady = true;
      document.getElementById('spinner').className = '';
      canvas.focus();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})().catch(error=>{console.error(error);document.getElementById('spinner').className='error';});
