const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve,join}=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const server='http://127.0.0.1:8631/';
const file=pathToFileURL(resolve('Navidad para ti.html')).href;
const net=process.argv.includes('web');
const basic=process.argv.includes('basic');
const sizes=[[412,873],[1440,900],[393,748],[360,640],[768,1024],[915,412],[375,800],[320,568],[1366,768],[412,915],[384,624],[1280,640]];
const output=join(__dirname,'pruebas');
fs.mkdirSync(output,{recursive:true});
async function check() {
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const errors=[];
 try {
  const context=await browser.newContext({isMobile:true,hasTouch:true,offline:!net,reducedMotion:process.argv.includes('anim')?'no-preference':'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(4500);
  page.on('pageerror',ex=>errors.push(ex.message));
  page.on('requestfailed',req=>errors.push(req.url().slice(0,80)+String(req.failure()?.errorText)));
  page.on('request',req=>{if(!net && /^https?:/.test(req.url())) errors.push('Red externa '+req.url())});
  for(const [width,height] of sizes.slice(0,process.argv.includes('anim')?1:basic?3:undefined)){
   const name=width+'x'+height;
   const foto=async stage=>page.screenshot({path:join(output,name+stage+'.png')});
   const tap=async selector=>page.locator(selector).first().tap();
   const ir=async (selector,id)=>{
    await tap(selector);
    await page.locator('#'+id+':target').waitFor();
    if(process.argv.includes('anim'))await page.waitForTimeout(550);
   };
   await page.setViewportSize({width,height});
   await page.goto(net?server:file);
   await page.evaluate(()=>document.fonts.ready);
   const hero=await page.evaluate(()=>{
    const img=document.querySelector('picture img');
    const title=document.querySelector('.dedicatoria').getBoundingClientRect();
    const btn=document.querySelector('.abrir').getBoundingClientRect();
    return [img.naturalWidth,...[title.x,title.y,title.bottom,btn.y,btn.bottom].map(Math.round)];
   });
   console.log(name,hero);
   assert.ok(hero[0]&&hero[1]>-1&&hero[2]>-1&&hero[5]<height);
   if(process.argv.includes('anim'))await page.waitForTimeout(1600);
   await foto('portada');
   if(width===412&&height===873){
    if(!await page.locator('.nieve i').count())await tap('#copos');
    await page.locator('#copos').tap();
    assert.equal(await page.locator('.nieve i').count(),0);
    await page.locator('#copos').tap();
    assert((await page.locator('.nieve i').count())>0);
    await page.locator('#musica').tap();
    await page.waitForFunction(()=>document.querySelector('audio').currentTime>.12);
    console.log('Duración',await page.locator('audio').evaluate(x=>x.duration));
    await page.locator('#musica').tap();
    assert(await page.locator('audio').evaluate(x=>x.paused));
   }
   await tap('.abrir');
   await page.waitForSelector('#carta:target');
   if(process.argv.includes('anim')){
    await page.waitForTimeout(290);
    await foto('sobre');
    await page.waitForTimeout(620);
    await foto('sobre2');
    await page.waitForTimeout(1120);
   }
   await page.evaluate(()=>document.fonts.ready);
   await foto('carta');
   await ir('.papel .boton','regalo');
   if(process.argv.includes('anim'))await page.waitForTimeout(670);
   await foto('regalo');
   await ir('.caja[href="#besos"]','besos');
   await foto('besos');
   await tap('#besito');
   assert.equal(await page.locator('#cuenta').textContent(),'2');
   await ir('#besos .siguiente','regalo');
   await ir('.caja:nth-child(2)[href="#vales"]','vales');
   await foto('vales');
   const vale=page.locator('#vales .vale');
   assert.equal(await vale.count(),1);
   assert.equal((await vale.locator('h3').innerText()).trim(),'Un juego de Roblox');
   const mensaje=(await vale.innerText()).replace(/\s+/g,' ');
   assert.match(mensaje,/Pídemelo/);
   assert.match(mensaje,/yo lo crearé para ti/);
   assert.equal(await page.locator('#otro-vale, #vales .indicadores').count(),0);
   await ir('#vales .siguiente','regalo');
   await foto('vistos');
   await ir('.caja[href="#cielo"]','cielo');
   await foto('cielo');
   for(const k of [1,3,4,8,6,7,5,2])await tap('.lucero:nth-of-type('+k+')');
   assert.equal(await page.locator('#lineas path').count(),8);
   if(process.argv.includes('anim'))await page.waitForTimeout(1850);
   await foto('corazon');
   await ir('#cielo .siguiente','final');
   if(process.argv.includes('anim'))await page.waitForTimeout(1980);
   await foto('final');
   await ir('#final .cerrar','regalo');
   assert.equal(await page.locator('.caja.visto').count(),3);
   await ir('.despedida','final');
   await tap('#final .volver');
   await page.locator('.abrir').waitFor();
  }
  console.log('Errores',errors);
  assert.equal(errors.length,0);
 } finally {await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
