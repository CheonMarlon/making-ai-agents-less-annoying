#!/usr/bin/env node
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {existsSync,lstatSync,mkdirSync,readFileSync,realpathSync,writeFileSync,renameSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,relative,dirname} from 'node:path'

const usage = `dont-break-my-shit | Node 20+
  node check.mjs before <id> --tests test1.mjs [test2.mjs ...]
  node check.mjs after  <id> --tests test1.mjs [test2.mjs ...]
  node check.mjs before <id> [--exact] -- <program> [args ...]
  node check.mjs after  <id> [--exact] -- <program> [args ...]
  node check.mjs report <id> [--json]

Run from the target project. Use a fresh ID for each change and check.
Repeat the same arguments after editing. Only run trusted local commands.
Exit 0 = clean, 1 = regression, 2 = incomplete, existing failure or review needed.`

const hash = value => createHash('sha256').update(value).digest('hex')
const requireThat = (ok, message) => { if (!ok) throw Error(message) }
const project = realpathSync(process.cwd())
const store = join(homedir(), '.dont-break-my-shit', hash(project).slice(0,24))
const clean = value => String(value).replace(/[\x00-\x1f\x7f]/g, ' ').slice(0,500)

function command(args) {
  if (args[0] === '--tests') {
    const files = args.slice(1)
    requireThat(files.length && files.every(f => f && !f.startsWith('-')), 'Provide explicit Node test filenames.')
    return {mode:'tests', files, exe:process.execPath,
      argv:['--test','--test-reporter='+new URL('./reporter.mjs',import.meta.url).href, ...files]}
  }
  const exact = args[0] === '--exact'
  const [separator,bin,...argv] = args.slice(exact ? 1 : 0)
  requireThat(separator==='--' && bin, usage)
  let exe = bin === 'node' ? process.execPath : bin
  // Windows .cmd launchers require a shell. Use the Node entry point instead.
  if (process.platform==='win32' && bin==='npm') {
    const cli = join(dirname(process.execPath),'node_modules','npm','bin','npm-cli.js')
    requireThat(existsSync(cli), 'Cannot find npm-cli.js. Supply its path explicitly with -- node <path> ...')
    exe = process.execPath
    argv.unshift(cli)
  }
  return {mode:exact?'exact':'exit', files:[], exe, argv}
}

function testRows(output) {
  const rows = []
  const seen = new Set()
  for (const line of output.split('\n').filter(Boolean)) {
    let entry
    try { entry = JSON.parse(line) } catch { throw Error('Unreadable test reporter output. No result recorded.') }
    const {file,name,status} = entry
    requireThat(typeof name==='string' && ['pass','fail','skip','todo'].includes(status), 'Malformed test event.')
    const key = clean((file ? relative(project,file) + ' / ' : '') + name)
    requireThat(!seen.has(key), 'Ambiguous duplicate test name. Use unique names or separate runs.')
    seen.add(key)
    rows.push({key,status})
  }
  requireThat(rows.length, 'No test results. Check the test files and Node version.')
  return rows
}

function run(spec, isBaseline = false) {
  const fingerprint = () => spec.files.map(f => hash(readFileSync(f)))
  const files = fingerprint()
  const start = Date.now()
  const r = spawnSync(spec.exe, spec.argv, {
    cwd:project, shell:false, windowsHide:true, timeout:120000, maxBuffer:8*1024*1024,
    stdio:['ignore','pipe','pipe']
  })
  if (r.error) throw Error('Check did not complete ('+(r.error.code || 'launch error')+'). No comparison possible.')
  requireThat(r.status !== null && !r.signal, 'Check interrupted. No comparison possible.')
  requireThat(JSON.stringify(files)===JSON.stringify(fingerprint()), 'Test files changed during execution.')
  const rows = spec.mode==='tests' ? testRows(r.stdout.toString('utf8')) :
    [{key:'command exit',status:r.status===0?'pass':'fail'}]
  if (spec.mode==='tests') {
    requireThat(r.status===0 || rows.some(row=>row.status==='fail'), 'Runner failed outside individual tests.')
    requireThat(!isBaseline || rows.some(row=>['pass','fail'].includes(row.status)), 'All checks skipped or pending. No usable run.')
  }
  return {at:new Date().toISOString(),ms:Date.now()-start,exit:r.status,rows,files,
    stdout:spec.mode==='exact'?hash(r.stdout):null}
}

function compare(a,b) {
  const old = new Map(a.rows.map(r=>[r.key,r.status]))
  const now = new Map(b.rows.map(r=>[r.key,r.status]))
  const changes = []
  for (const key of new Set([...old.keys(),...now.keys()])) {
    const from=old.get(key) ?? 'absent', to=now.get(key) ?? 'missing'
    let result
    if (from==='pass' && to!=='pass') result='REGRESSION'
    else if (to==='fail') result=from==='fail'?'STILL FAILING':'NEW FAILURE'
    else if (to!=='pass') result='UNVERIFIED'
    else if (from==='fail') result='FIXED'
    else if (from==='pass') result='PRESERVED'
    else result='NEW PASS'
    changes.push({key,from,to,result})
  }
  if (a.stdout !== b.stdout && a.exit===0 && b.exit===0)
    changes.push({key:'stdout bytes',from:'baseline',to:'changed',result:'REGRESSION'})
  if (JSON.stringify(a.files)!==JSON.stringify(b.files))
    changes.push({key:'test file contents',from:'baseline',to:'changed',result:'REVIEW'})
  const has = (...results) => changes.some(c=>results.includes(c.result))
  const code = has('REGRESSION','NEW FAILURE') ? 1 : has('REVIEW','UNVERIFIED','STILL FAILING') ? 2 : 0
  return {changes,code}
}

function printReport(record,json=false) {
  if (json) console.log(JSON.stringify(record,null,2))
  else {
    console.log('Check '+record.id+' | '+record.mode+' | '+record.before.at+' -> '+record.after.at)
    for (const row of record.changes)
      console.log(row.result.padEnd(14)+' '+row.key+' ('+row.from+' -> '+row.to+')')
    console.log(['CLEAN','REGRESSION DETECTED','REVIEW NEEDED'][record.code])
  }
  process.exitCode=record.code
}

function main([action,id,...args]) {
  if (action==='--help' || !action) return console.log(usage)
  requireThat(['before','after','report'].includes(action) && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(id||''),usage)
  const dir=join(store,id)
  const base=join(dir,'before.json'), latest=join(dir,'latest.json')
  const update = record => {
    const tmp=join(dir,randomUUID()+'.json')
    writeFileSync(tmp,JSON.stringify(record,null,2)+'\n',{flag:'wx',mode:0o600})
    renameSync(tmp,latest)
  }
  if (action==='report') {
    requireThat(args.length===0 || (args.length===1 && args[0]==='--json'),usage)
    requireThat(existsSync(latest),'No completed comparison for '+id)
    const last=JSON.parse(readFileSync(latest,'utf8'))
    requireThat(!last.incomplete,'Last comparison did not complete. Rerun after.')
    return printReport(last,args.length>0)
  }
  const spec=command(args)
  const signature=hash(JSON.stringify([process.version,project,args]))
  if (action==='before') {
    requireThat(!existsSync(dir),'Baseline already exists. Choose a fresh ID or use after.')
    const before=run(spec,true)
    mkdirSync(store,{recursive:true,mode:0o700})
    mkdirSync(dir,{mode:0o700})
    writeFileSync(base,JSON.stringify({id,mode:spec.mode,signature,before}),{flag:'wx',mode:0o600})
    console.log('Baseline saved: '+base)
    for (const row of before.rows) console.log(row.status.toUpperCase().padEnd(6)+' '+row.key)
    if (before.rows.some(r=>r.status!=='pass')) {
      console.log('Baseline includes failures or pending checks. Investigate before editing.')
      process.exitCode=2
    }
    return
  }
  requireThat(existsSync(base) && lstatSync(base).isFile(),'Baseline missing. Run before from the same directory first.')
  const baseline=JSON.parse(readFileSync(base,'utf8'))
  requireThat(baseline.signature===signature, 'Command, arguments or Node version changed. Repeat the original check.')
  update({incomplete:true})
  const after=run(spec)
  const report={...baseline,after,...compare(baseline.before,after)}
  update(report)
  printReport(report)
  console.log('Report saved: '+latest)
}
try { main(process.argv.slice(2)) }
catch (err) { console.error('INCOMPLETE: '+clean(err.message)); process.exitCode=2 }
