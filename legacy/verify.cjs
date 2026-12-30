const { chromium } = require(require.resolve('@playwright/test',{paths:[process.cwd(),require('node:path').resolve('../../foldform')]}));
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = 'http://127.0.0.1:4631';
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try {
    const p=await b.newPage({viewport:{width:1300,height:860},deviceScaleFactor:0.65});
    p.setDefaultTimeout(30000);
    const failures=[];
    p.on('pageerror',e=>failures.push(e.message));
    p.on('response',r=>{if (r.status()>=400 && r.status()!==409) failures.push(r.url()+' '+r.status())});
    for (const [path,tag] of [['/','home'],['/apply','apply'],['/staff','staff'],['/programmes','programmes']]){
      const r=await p.goto(base+path,{timeout:90000});
      assert.equal(r.status(),200);
      await p.locator('.comparison a').waitFor();
      assert.equal(await p.locator('.comparison a').getAttribute('href'),'http://127.0.0.1:4630'+path);
      for (const width of [1300,768,390,320]){
        await p.setViewportSize({width,height:width>=768?860:844});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+tag+' '+width);
        if ([1300,390].includes(width)) await p.screenshot({path:'.runtime/'+tag+width+'.png'});
      }
      if (tag==='home'){
        await p.getByRole('button',{name:'Next slide'}).click();
        await p.getByText('Student life in Lahore').waitFor();
      }
      if (tag==='apply'){
        await p.getByRole('button',{name:'Test an interruption'}).click();
        await p.locator('#result.error').waitFor();
        assert.match(await p.locator('#result').textContent(),/discarded/);
        await p.getByRole('button',{name:'Submit application'}).click();
        await p.locator('#result.success').waitFor();
        console.log('receipt',await p.locator('#result').textContent());
      }
      if(tag==='staff'){
        assert.equal(await p.locator('tbody tr').count(),13);
        await p.fill('#search','Zoya Ahmed');
        assert.equal(await p.locator('tbody tr:visible').count(),1);
        const isolated=await b.newPage();
        await isolated.goto(base+'/staff');
        assert.equal(await isolated.locator('tbody tr').count(),12);
        await isolated.close();
      }
      console.log(tag,'OK');
    }
    assert.deepEqual(failures,[]);
    const data=JSON.parse(fs.readFileSync('../shared/export.json','utf8'));
    const source=JSON.parse(fs.readFileSync('../shared/content.json','utf8'));
    assert.deepEqual(data.pages,source);
    assert.equal(data.applications.length,12);
    assert.equal(data.staff.length,2);
    console.log('Export verified.');
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

