// Usage: node scripts/audit-first-load.mjs LABEL URL [desktop|mobile] [3] [none|shaped]
// shaped = 1 MiB/s, 100 ms; ONLY_COLD=1 omits warm runs.
// BROWSER_DIRECT=1 bypasses proxies for this browser only; it does not change VPN settings.
// PRUNE_NONCRITICAL=1 is a diagnostic interception, not a production change.
// Set PLAYWRIGHT_MODULE to an installed playwright-core module when it is outside this project.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
import{writeFile,mkdir}from'node:fs/promises';
const [label,url,device='desktop',runs='3',throttle='none']=process.argv.slice(2),root=new URL('../captures/load-investigation',import.meta.url).pathname;
await mkdir(root,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--mute-audio',...(process.env.BROWSER_DIRECT==='1'?['--no-proxy-server']:[])]});
const results=[];
try {
for(let i=1;i<=Number(runs);i++){
 const ctx=await browser.newContext({viewport:device==='mobile'?{width:390,height:844}:{width:1440,height:900},isMobile:device==='mobile',hasTouch:device==='mobile',recordHar:{path:root+'/'+label+'-'+device+'-'+i+'.har',content:'omit',mode:'full'}});
 if(process.env.PRUNE_NONCRITICAL==='1')await ctx.route('**/*',r=>{const path=new URL(r.request().url()).pathname;if(path.includes('/foreground/')||/kage-(approach|lantern-court|moonwater)\.webp$/.test(path)||path.endsWith('.hdr'))return r.abort();return r.continue();});
 await ctx.addInitScript(()=>{
  window.__loadAudit={stages:[],gl:{compile:0,link:0,compileMs:0,linkMs:0},firstDraw:null,loaderDone:null};
  const a=window.__loadAudit;
  for(const ctor of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(ctor){for(const method of ['compileShader','linkProgram','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const original=ctor.prototype[method];if(!original)continue;ctor.prototype[method]=function(...args){const start=performance.now();const result=original.apply(this,args);if(method==='compileShader'){a.gl.compile++;a.gl.compileMs+=performance.now()-start;}else if(method==='linkProgram'){a.gl.link++;a.gl.linkMs+=performance.now()-start;}else if(a.firstDraw===null)a.firstDraw=performance.now();return result;};}}
  const watch=new MutationObserver(()=>{const pct=document.getElementById('pre-pct')?.textContent;if(pct!==undefined&&pct!==a.lastPct){a.lastPct=pct;a.stages.push({pct,time:performance.now()});}if(a.loaderDone===null&&document.getElementById('pre')?.classList.contains('done'))a.loaderDone=performance.now();});watch.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
 });
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);await cdp.send('Network.enable');
 if(throttle!=='none')await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:1024*1024,uploadThroughput:512*1024,connectionType:'wifi'});
 const events=[];p.on('console',m=>{if(['warning','error'].includes(m.type()))events.push({type:m.type(),text:m.text().slice(0,2000)});});p.on('pageerror',e=>events.push({type:'pageerror',text:e.message}));p.on('requestfailed',r=>events.push({type:'requestfailed',url:r.url(),error:r.failure()?.errorText}));
 for(const cache of process.env.ONLY_COLD?['cold']:['cold','warm']){
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:cache==='cold'});if(cache==='cold')await cdp.send('Network.clearBrowserCache');
  let failure=null;try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>__loadAudit.loaderDone!==null||window.__hue?.fallback,{timeout:120000});await p.waitForTimeout(2500);}catch(e){failure=e.message.slice(0,300);}
  const metrics=await p.evaluate(()=>({audit:__loadAudit,navigation:performance.getEntriesByType('navigation')[0]?.toJSON(),resources:performance.getEntriesByType('resource').map(r=>r.toJSON()),measures:performance.getEntriesByType('measure').map(e=>e.toJSON()),marks:performance.getEntriesByType('mark').map(e=>e.toJSON()),fallback:!!window.__hue?.fallback,language:document.documentElement.lang})).catch(()=>null);
  const result={label,device,run:i,cache,throttle,failure,metrics,events:[...events]};results.push(result);console.log(JSON.stringify({label,device,run:i,cache,loader:metrics?.audit.loaderDone,firstDraw:metrics?.audit.firstDraw,ttfb:metrics?.navigation?.responseStart,bytes:metrics?.resources.reduce((n,r)=>n+r.transferSize,0),failure,errors:events.filter(e=>e.type!=='warning').length}));
  if(i===1)await p.screenshot({path:root+'/'+label+'-'+device+'-'+cache+'.png',timeout:5000}).catch(()=>{});
 }
 await ctx.close();await writeFile(root+'/'+label+'-'+device+'.json',JSON.stringify(results,null,2));
}
} finally {await browser.close();}
