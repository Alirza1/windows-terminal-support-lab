// Replay the transcribed case against the actual in-browser loader. No external packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const ctx = vm.createContext({ TextEncoder, TextDecoder });
vm.runInContext(read('Terminal-Support-Lab.html').split('<script id="engine">')[1].split('</script>')[0], ctx);
const lab = ctx.createCase();
const csv = name => read('data/'+name+'.csv').trim().split(/\r?\n/).slice(1).map(l => l.split(','));
lab.deploy();
const before = lab.check().rows;
const runs = csv('bench-runs');
assert.equal(runs.length,15);
function replay([run,id,build,launch,code]){
  const t = lab.test(id,build);
  assert.deepEqual([String(t.run), t.launch,t.code],[run,launch,code]);
}
runs.slice(0,9).forEach(replay);
lab.rollback();
const after = lab.check().rows;
runs.slice(9).forEach(replay);
assert.equal(csv('fleet-comparison').length,12);
for(const [id,site,v,h,l,c,t,newV,newL] of csv('fleet-comparison')){
  const a = before.find(r=>r.id===id), b = after.find(r=>r.id===id);
  assert.deepEqual([a.site,a.build,a.heartbeat,a.launch,a.code,a.trace,b.build,b.launch],[site,v,h,l,c,t,newV,newL]);
}
for(const [site,n,u,f,g,k] of csv('venue-summary')){
  const a = before.filter(r=>r.site===site), b = after.filter(r=>r.site===site);
  const updated = rows=>rows.filter(r=>r.build==='2.4.1').length;
  const failed = rows=>rows.filter(r=>r.launch==='Failed').length;
  assert.deepEqual([a.length,updated(a),failed(a),failed(b),updated(b)],[n,u,f,g,k].map(Number));
}
console.log('PASS  15 bench results, 12 terminal comparisons and three site summaries');
