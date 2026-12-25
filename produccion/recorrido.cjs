// Registra una visita real a la postal con Edge en un perfil temporal sin red.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const {execFileSync} = require('node:child_process');

async function grabar(){
  const ffmpeg = process.argv[2];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'navidad-toma-'));
  const url = pathToFileURL(path.resolve('Navidad para ti.html')).href;
  const browser = await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
  const frames = [];
  const hechos = [];
  try {
    const page = await browser.newPage({viewport:{width:432,height:960},deviceScaleFactor:1.5,offline:true,hasTouch:true,isMobile:true});
    const dev = await page.context().newCDPSession(page);
    await page.goto(url);
    await page.evaluate(()=>document.fonts.ready);
    dev.on('Page.screencastFrame',({data,metadata,sessionId})=>{
      dev.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
      const name = 'toma'+frames.length+'.jpg';
      frames.push({name,second:metadata.timestamp});
      fs.writeFileSync(path.join(dir,name),Buffer.from(data,'base64'));
    });
    await dev.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:648,maxHeight:1440,everyNthFrame:1});
    const ruta=[
      [1,'.ositos'],[2.65,'.abrir'],[8.45,'.papel .boton'],
      [10.52,'.caja:first-child'],[12.9,'#besito'],[14.3,'#besos .siguiente'],
      [15.6,'.caja:nth-child(2)'],
      [20.37,'#vales .siguiente'],[21.60,'.caja:nth-child(3)'],
      ...Array.from({length:8},(_,i)=>[23.23+i*.32,'.lucero:nth-of-type('+(i+1)+')']),
      [27.83,'#cielo .siguiente']
    ];
    const t0 = performance.now();
    for(const [seg,selector] of ruta){
      await page.waitForTimeout(Math.max(0,seg*1000-(performance.now()-t0)));
      await page.locator(selector).evaluate(el=>el.click());
      hechos.push([selector,Math.round(performance.now()-t0)]);
    }
    await page.waitForTimeout(Math.max(1000,33800-(performance.now()-t0)));
    await dev.send('Page.stopScreencast');
    console.log('Grabación',frames.length,dir,hechos);
    if(!page.url().endsWith('#final')) throw new Error('Falta el cierre');
  } finally {await browser.close()}
  const lista = frames.map((f,i)=>{
    const d = i===frames.length-1 ? .1 : Math.max(.001,frames[i+1].second-f.second);
    return "file '"+f.name+"'\noption framerate 120\nduration "+d.toFixed(5);
  });
  const txt = path.join(dir,'video.ffconcat');
  fs.writeFileSync(txt,lista.join('\n'));
  execFileSync(ffmpeg,['-loglevel','error','-n','-safe','0','-f','concat','-i',txt,
    '-i',path.resolve('navidad-contigo/dist/assets/nochebuena.mp3'),'-vf','fps=30,format=yuv420p',
    '-c:v','libx264','-crf','18','-preset','veryfast','-threads','4','-c:a','aac','-b:a','160k',
    '-t','33.6','-movflags','+faststart',path.join(dir,'Vista animada.mp4')],{windowsHide:true});
  fs.copyFileSync(path.join(dir,'Vista animada.mp4'),path.resolve('Vista animada.mp4'));
}
grabar().catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1});
