import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync,readdirSync,unlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const cli=fileURLToPath(new URL('../scripts/check.mjs',import.meta.url))
function setup(t, ...options) {
  const cwd=mkdtempSync(join(tmpdir(),'skill check '))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const env={...process.env,HOME:cwd,USERPROFILE:cwd}
  delete env.NODE_TEST_CONTEXT
  function run(action,status,args=options,id='nav') {
    const r=spawnSync(process.execPath,[cli,action,id,...args],{cwd,env,encoding:'utf8'})
    assert.equal(r.status,status,r.stdout+r.stderr)
    return r.stdout+r.stderr
  }
  const set=src=>writeFileSync(join(cwd,'sample.mjs'),src)
  const tests=src=>set("import {test} from 'node:test'\n"+src)
  return {run,set,tests,cwd}
}
test('baseline survives a regression, repair and repeat attempt',t=>{
  const {set,run}=setup(t,'--','node','sample.mjs')
  set('process.exit(0)')
  run('before',0)
  set('process.exit(1)')
  assert.match(run('before',2),/already exists/)
  assert.match(run('after',1),/REGRESSION/)
  assert.equal(JSON.parse(run('report',1,['--json'])).after.exit,1)
  set('process.exit(0)')
  assert.match(run('after',0),/PRESERVED/)
})
test('existing failure remains visible and can be fixed',t=>{
  const {run,set}=setup(t,'--','node','sample.mjs')
  set('process.exit(3)')
  run('before',2)
  assert.match(run('after',2),/STILL FAILING/)
  set('')
  assert.match(run('after',0),/FIXED/)
})
test('exact mode catches silent output drift with two successful commands',t=>{
  const {run,set}=setup(t,'--exact','--','node','sample.mjs')
  set("console.log('menu')")
  run('before',0)
  set("console.log('footer')")
  assert.match(run('after',1),/stdout bytes/)
  assert.doesNotMatch(run('report',1,['--json']),/footer|menu/)
})
test('arguments stay private and a changed command never runs',t=>{
  const {run,cwd}=setup(t,'--','node','-e',"console.log('private-value')")
  run('before',0)
  assert.match(run('after',2,['--','node','-e',"require('fs').writeFileSync('bad','x')"]),/arguments/)
  assert.ok(!readdirSync(cwd).includes('bad'))
  run('after',0)
  assert.doesNotMatch(run('report',0,['--json']),/private-value/)
})
test('missing programs, invalid IDs and missing baselines stop safely',t=>{
  const {run}=setup(t,'--','nonexistent-test-tool-13592')
  assert.match(run('before',2),/did not complete/)
  assert.match(run('after',2),/missing/)
  run('before',2,['--','node','-v'],'../unsafe')
  run('report',2,[])
})
test('removing and skipping checks both block a clean result',t=>{
  const {run,tests}=setup(t,'--tests','sample.mjs')
  tests("test('one',()=>{});test('two',()=>{})")
  run('before',0)
  tests("test.skip('one',()=>{})")
  const s=run('after',1)
  assert.match(s,/pass -> skip/)
  assert.match(s,/pass -> missing/)
  assert.match(s,/REVIEW/)
})
test('new failure detected even if the suite was already red',t=>{
  const {run,tests}=setup(t,'--tests','sample.mjs')
  tests("test('old',()=>{throw Error()});test('other',()=>{})")
  run('before',2)
  tests("test('old',()=>{throw Error()});test('other',()=>{throw Error()})")
  const s=run('after',1)
  assert.match(s,/STILL FAILING .*old/)
  assert.match(s,/REGRESSION .*other/)
})
test('editing assertions requires review even when all tests pass',t=>{
  const {run,tests,cwd}=setup(t,'--tests','sample.mjs')
  tests("test('a',()=>{if(2+2!==4)throw Error()})")
  run('before',0)
  tests("test('a',()=>{})")
  assert.match(run('after',2),/REVIEW .*test file contents/)
  unlinkSync(join(cwd,'sample.mjs'))
  run('after',2)
  assert.match(run('report',2,[]),/did not complete/)
})
test('ambiguous duplicate names do not create a baseline',t=>{
  const {run,tests}=setup(t,'--tests','sample.mjs')
  tests("test('x',()=>{});test('x',()=>{})")
  assert.match(run('before',2),/duplicate/)
})
test('skip-only baseline is unusable',t=>{
  const {run,tests}=setup(t,'--tests','sample.mjs')
  tests("test.skip('x',()=>{})")
  run('before',2)
})
test('demo detects exactly two regressions and a clean repair',()=>{
  const env={...process.env}
  delete env.NODE_TEST_CONTEXT
  const r=spawnSync(process.execPath,[fileURLToPath(new URL('./demo.mjs',import.meta.url))],{env,encoding:'utf8'})
  assert.equal(r.status,0,r.stdout+r.stderr)
  assert.match(r.stdout,/Demo passed/)
})
