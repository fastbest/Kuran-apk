const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>e.push('C:'+m.text()));
await p.addInitScript(()=>{window.KDL={insets:()=>"0,0",bars:()=>{},icon:()=>{},keepOn:()=>{}};localStorage.clear()});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2000);
await p.evaluate(()=>tools());await p.click('#tl6');await p.waitForTimeout(6000);
console.log('HDR',await p.evaluate(()=>$("krn").textContent));
for(const name of ['tablawi','afasy','alafasi','husary']){await p.fill('#krq',name);await p.waitForTimeout(300);
 const r=await p.evaluate(()=>[...document.querySelectorAll('.krr b')].slice(0,3).map(x=>x.textContent));console.log(name,JSON.stringify(r));}
await p.fill('#krq','tablawi');await p.waitForTimeout(300);await p.click('.krr');await p.waitForTimeout(500);
await p.click('.krsu');await p.waitForTimeout(8000);
console.log('QA',await p.evaluate(()=>JSON.stringify({src:KAUD.src,err:KAUD.error&&KAUD.error.code,msg:KAUD.error&&KAUD.error.message,t:KAUD.currentTime,d:KAUD.duration,paused:KAUD.paused,rs:KAUD.readyState,ns:KAUD.networkState})));
console.log(e.slice(0,15).join('\n'));await b.close()})()
