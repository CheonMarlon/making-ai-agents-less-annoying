import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const cli=fileURLToPath(new URL('../scripts/check.mjs',import.meta.url))
const cwd=mkdtempSync(join(tmpdir(),'navbar demo '))
const env={...process.env, HOME:cwd, USERPROFILE:cwd}
delete env.NODE_TEST_CONTEXT
function check(action,expected) {
  const r=spawnSync(process.execPath,[cli,action,'navbar','--tests','menu.test.mjs'],{cwd,env,encoding:'utf8'})
  console.log((r.stdout+r.stderr).split('\n').filter(s=>s && !s.includes('saved:')).join('\n'))
  assert.equal(r.status,expected,r.stderr || r.stdout)
  return r.stdout
}
try {
  cpSync(new URL('./navbar/',import.meta.url),cwd,{recursive:true})
  const path=join(cwd,'menu.mjs')
  const original=readFileSync(path,'utf8')
  console.log('\n1. Record the original behavior\n')
  check('before',0)
  console.log('\n2. Introduce two bugs in the temporary copy\n')
  writeFileSync(path,original.replace("role === 'member'","true").replace("key === 'Escape'","key === 'Esc'"))
  const broken=check('after',1)
  assert.match(broken,/REGRESSION .*Guest cannot see Billing/)
  assert.match(broken,/REGRESSION .*Escape closes/)
  assert.equal((broken.match(/^PRESERVED/gm)||[]).length,3)
  console.log('\n3. Repair the copy and compare against the SAME baseline\n')
  writeFileSync(path,original)
  assert.equal(check('after',0).match(/^PRESERVED/gm).length,5)
  console.log('\nDemo passed. The two intentional regressions were detected and repaired.')
} finally {rmSync(cwd,{force:true,recursive:true})}
