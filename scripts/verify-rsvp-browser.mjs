// Local browser verification only. All registration responses and audio are mocked.
// PLAYWRIGHT_MODULE can point at an existing playwright-core install; no production dependency.
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/home/xiaoxigua/19-12 Digital Invitation/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist'] });
const base = 'http://localhost:4186';
await mkdir('captures/rsvp', { recursive: true });
const report = [];
async function ready(page) {
  await page.goto(base);
  await page.waitForFunction(() => window.__hue && window.HueExperience && !document.body.classList.contains('locked'), { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
}
async function position(page) {
  await page.evaluate(() => { const form = document.getElementById('rsvp-form'); scrollTo(0, form.getBoundingClientRect().top + scrollY - 110); });
  await page.waitForTimeout(700);
}
async function fill(page, email = 'guest@example.test') {
  await page.locator('[name=fullName]').fill('Nguyễn Thị Mai');
  await page.locator('[name=email]').fill(email);
  await page.locator('[name=phone]').fill('+84 912 345 678');
  await page.locator('[name=wechat]').fill('mai_hue');
  await page.locator('[name=question]').fill('Tôi có thể đến sớm không?');
}
async function send(page) {
  await page.locator('#rsvp-form').evaluate(form => form.requestSubmit());
  await page.waitForFunction(() => document.querySelector('#rsvp-form').getAttribute('aria-busy') === 'false');
}
try {
  for (const viewport of [{ width:1440,height:1000 }, { width:390,height:844 }]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage(); const errors=[];
    page.on('pageerror', e => errors.push(e.message));
    await ready(page);
    assert.equal(await page.locator('.music-control').isVisible(), false);
    assert.equal(await page.locator('.rsvp-submit').isDisabled(), true);
    for (const lang of ['vi','en','zh']) {
      await page.evaluate(lang => window.HueI18n.setLanguage(lang), lang); await position(page);
      const issues = await page.evaluate(() => {
        const keys = [...document.querySelectorAll('[data-i18n]')].map(el => el.dataset.i18n);
        const dict = window.HueI18n.dictionary;
        const missing=keys.filter(key=>!dict[window.HueI18n.language][key]);
        const overflow=[...document.querySelectorAll('.rsvp-field input,.rsvp-field textarea,.rsvp-field label,.rsvp-submit')].filter(el=>el.getBoundingClientRect().left<0 || el.getBoundingClientRect().right>innerWidth || el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.tagName);
        return { missing, overflow, pageOverflow:document.documentElement.scrollWidth>innerWidth };
      });
      assert.deepEqual(issues, { missing:[],overflow:[],pageOverflow:false });
      const file=`captures/rsvp/${viewport.width>800?'desktop':'mobile'}-${lang}.png`;
      await page.screenshot({ path:file });
      report.push({ viewport, lang, state:'unconfigured', screenshot:file, ...issues });
    }
    assert.deepEqual(errors, []); await context.close();
  }
  for (const viewport of [{width:1440,height:1000},{width:390,height:844}]) {
    const context = await browser.newContext({ viewport }); const page = await context.newPage();
    await page.route('**/secret-pathways-assets/site-config.js', route => route.fulfill({ contentType:'application/javascript',body:"window.HueSiteConfig={rsvpEndpoint:'/api/rsvp',musicSrc:'',musicVolume:0.18};" }));
    let mode='sent', requests=[], release;
    await page.route('**/api/rsvp', async route => {
      const data=route.request().postDataJSON();requests.push(data);
      if(mode==='hold') await new Promise(resolve=>{release=resolve;});
      const result=mode==='duplicate'?{ok:false,code:'already_registered',requestId:data.requestId}:mode==='unknown'?{ok:false,code:'unconfirmed'}:{ok:true,saved:true,code:'registered',emailStatus:mode==='hold'?'sent':mode,requestId:data.requestId};
      await route.fulfill({json:result});
    });
    for(const lang of ['vi','en','zh']) {
      await ready(page); await page.evaluate(l=>HueI18n.setLanguage(l),lang); await position(page);
      await send(page); assert.equal(requests.length,0); // Validation prevents network call.
      assert.equal(await page.locator('[name=fullName]').getAttribute('aria-invalid'),'true');
      await fill(page); mode='unknown'; await send(page); const first=requests.at(-1);
      assert.equal(await page.locator('[name=fullName]').inputValue(),'Nguyễn Thị Mai');
      const next=lang==='vi'?'en':'vi';
      const y=await page.evaluate(()=>scrollY);
      await page.evaluate(l=>HueI18n.setLanguage(l),next);
      assert.ok(Math.abs((await page.evaluate(()=>scrollY))-y)<3);
      mode='failed'; await send(page); assert.equal(requests.at(-1).requestId,first.requestId); assert.equal(requests.at(-1).language,first.language);
      assert.equal(await page.locator('#rsvp-status').textContent(),await page.evaluate(()=>HueI18n.t('rsvp.mailDelayed')));
      await page.evaluate(l=>HueI18n.setLanguage(l),lang); await position(page);
      await page.screenshot({path:`captures/rsvp/${viewport.width>800?'desktop':'mobile'}-${lang}-saved-mail-failed.png`});
      assert.equal(await page.locator('.rsvp-submit').isDisabled(),true);
      report.push({viewport,lang,validation:true,retrySameId:true,languagePreservesValuesAndScroll:true,mailFailedSaved:true});
      requests=[];
    }
    await ready(page);await fill(page);mode='duplicate';await send(page);
    assert.equal(await page.locator('#rsvp-status').textContent(),await page.evaluate(()=>HueI18n.t('rsvp.already_registered')));
    assert.equal(await page.locator('[name=email]').inputValue(),'guest@example.test');
    await ready(page);await fill(page);requests=[];mode='hold';
    await page.locator('#rsvp-form').evaluate(f=>{f.requestSubmit();f.requestSubmit();f.requestSubmit();});
    await page.waitForFunction(()=>document.querySelector('#rsvp-form').getAttribute('aria-busy')==='true');
    await page.waitForTimeout(150);assert.equal(requests.length,1);
    release();await page.waitForFunction(()=>document.querySelector('#rsvp-form').getAttribute('aria-busy')==='false');
    // Scroll down and back up without recreating the scene or losing fields.
    const state=await page.evaluate(()=>{window.__rsvpScene=__hue.scene;return document.querySelector('[name=fullName]').value;});
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(200);
    await position(page);assert.ok(await page.evaluate(()=>window.__rsvpScene===__hue.scene));assert.equal(await page.locator('[name=fullName]').inputValue(),state);
    await page.locator('[name=question]').evaluate(el=>{el.style.height='240px';});
    await page.waitForTimeout(1000);
    await page.waitForFunction(()=>__hue.anchors().at(-1)===Math.max(1,document.documentElement.scrollHeight-document.documentElement.clientHeight));
    assert.ok(await page.evaluate(()=>window.__rsvpScene===__hue.scene));
    await context.close();
  }
  const context=await browser.newContext();const page=await context.newPage();
  await page.addInitScript(()=>{
    window.__audioCalls={construct:0,play:0,load:0,fail:true};
    window.Audio=class extends EventTarget{
      constructor(){super();window.__audioCalls.construct++;this.attrs={};this.paused=true;}
      set src(v){this.attrs.src=v;}getAttribute(n){return this.attrs[n]||null;}
      load(){window.__audioCalls.load++;}
      async play(){window.__audioCalls.play++;if(window.__audioCalls.fail)throw Error('Mock blocked');this.paused=false;this.dispatchEvent(new Event('playing'));}
      pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}
    };
  });
  await page.route('**/secret-pathways-assets/site-config.js',route=>route.fulfill({contentType:'application/javascript',body:"window.HueSiteConfig={rsvpEndpoint:'',musicSrc:'assets/music/test-only.mp3',musicVolume:0.18};"}));
  await ready(page); assert.equal((await page.evaluate(()=>__audioCalls.play)),0);
  await page.locator('#music-toggle').click();assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'),'false');assert.ok(await page.locator('#music-status').textContent());
  await page.evaluate(()=>__audioCalls.fail=false);await page.locator('#music-toggle').click();assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'),'true');
  await page.evaluate(()=>HueI18n.setLanguage('zh'));assert.equal(await page.evaluate(()=>__audioCalls.play),2);assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'),'true');
  await page.locator('#music-toggle').click();assert.equal(await page.locator('#music-toggle').getAttribute('aria-pressed'),'false');
  report.push({music:'mocked',noAutoplay:true,playFailureTruthful:true,languageDoesNotRestart:true,pause:true});
  await context.close();
  await writeFile('captures/rsvp/verification.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify({passed:true,checks:report.length,screenshots:'captures/rsvp/',realEmailsSent:0},null,2));
} finally {await browser.close();}
