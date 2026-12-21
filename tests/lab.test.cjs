/* Maintainer tests for the offline exercise. Read after your investigation. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','Terminal-Support-Lab.html'),'utf8');
const readScript=id=>html.split('<script id="'+id+'">')[1].split('</script>')[0];
const context=vm.createContext({TextEncoder,TextDecoder,Blob});
vm.runInContext(readScript('engine'),context);
const lab=context.createCase();
const failures=s=>s.rows.filter(r=>r.launch==='Failed');
const ids=s=>Array.from(failures(s),r=>r.id);
const baseline=lab.history[0];
assert.equal(baseline.rows.length,12);
assert.equal(failures(baseline).length,0);
const rollout=lab.deploy();
assert.equal(rollout.rows.filter(r=>r.heartbeat==='Online').length,12);
assert.equal(rollout.rows.filter(r=>r.build==='2.4.1').length,6);
assert.deepEqual(ids(rollout),['HAR-01','HAR-04','RID-02']);
assert.equal(new Set(failures(rollout).map(r=>r.site)).size,2);
assert.equal(lab.deploy(),undefined);
const saved=JSON.stringify(lab.history);
for(const id of ['HAR-01','HAR-02']){
  for(const build of ['2.4.0','2.4.1','2.4.2']){
    assert.equal(lab.test(id,build).code, (id==='HAR-01' && build==='2.4.1')?'CFG-17':'OK');
  }
}
assert.equal(JSON.stringify(lab.history),saved);
const snap=JSON.parse(JSON.stringify(lab.snapshot()));
assert.equal(snap.bench.length,6);
assert.deepEqual(snap.profiles[0].bytes.slice(3),snap.profiles[1].bytes);
assert.equal(context.launch('2.4.1',[123,255]).code,'CFG-19');
const back=lab.rollback();
assert.equal(failures(back).length,0);
assert.equal(back.rows.filter(r=>r.build==='2.4.1').length,3);
assert.deepEqual(Array.from(back.rows.filter((r,i)=>r.build!==rollout.rows[i].build),r=>r.id),ids(rollout));
assert.equal(failures(lab.check()).length,0);
assert.equal(lab.rollback(),undefined);
assert.equal(failures(lab.history[1]).length,3);
assert.equal(failures(lab.history[0]).length,0);
console.log('PASS  baseline, rollout scope, paired controls, patch, isolated rollback, recheck, history');
const elements={};
for(const match of html.matchAll(/ id="([^"]+)"/g)){
  const id=match[1];
  assert.ok(!elements[id]);
  elements[id]={value:'',className:'',scrollIntoView:()=>{}};
}
elements.filter.value='all';
const links=[];
let lastBlob;
Object.assign(context,{
 document:{getElementById:id=>elements[id],body:{appendChild(){}},
 createElement:()=>({click(){links.push({file:this.download,blob:lastBlob})},remove(){}})},
 confirm:()=>true,URL:{createObjectURL(blob){lastBlob=blob;return 'mock'},revokeObjectURL(){}},
 setTimeout:()=>{}
});
vm.runInContext(readScript('ui'),context);
const numRows=()=>elements.inventory.innerHTML.split('<tr ').length-1;
assert.equal(numRows(),12);
elements.deploy.onclick();
assert.equal(elements.failed.textContent,3);
for(const [f,n] of Object.entries({fail:3,old:6,new:6,all:12})){
  elements.filter.value=f;elements.filter.onchange();assert.equal(numRows(),n);
}
elements.inventory.onclick({target:{dataset:{id:'HAR-01'}}});
assert.match(elements.trace.textContent,/CFG-17/);
elements.test.onclick();
assert.match(elements.bench.innerHTML,/Failed/);
elements.export.onclick();elements.csv.onclick();elements.restore.onclick();elements.check.onclick();
assert.equal(elements.failed.textContent,0);
elements.export.onclick();
(async()=>{
 const incident=JSON.parse(await links[0].blob.text());
 const recovered=JSON.parse(await links[2].blob.text());
 assert.equal(links[0].file,'LAB-042-incident.json');
 assert.equal(links[2].file,'LAB-042-recovery.json');
 assert.equal(incident.history.length,2);
 assert.equal(incident.bench[0].code,'CFG-17');
 assert.equal((await links[1].blob.text()).trim().split('\n').length,13);
 assert.equal(recovered.history.length,4);
 assert.equal(failures(recovered.history[3]).length,0);
 console.log('PASS  simulated DOM actions, filters, trace selection, bench controls, CSV and JSON exports');
})().catch(err=>{console.error(err);process.exitCode=1});
