import {parseArgs} from 'node:util'
import {join, resolve} from 'node:path'
import {readdirSync, readFileSync, existsSync, mkdirSync, lstatSync, copyFileSync, constants, realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

// A partial daily checkout has no shared tooling or unpublished catalog.
const root = fileURLToPath(new URL('../',import.meta.url))
const skills = join(root,'skills')
function available() {
  const names=readdirSync(skills,{withFileTypes:true})
    .filter(entry=>entry.isDirectory() && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.name))
    .map(entry=>entry.name).filter(name=>existsSync(join(skills,name,'SKILL.md')))
  const path=join(root,'catalog.json')
  const listed=existsSync(path) ? JSON.parse(readFileSync(path,'utf8')) : []
  return names.map(name=>{
    const item=listed.find(s=>s.name===name)
    if (item) return item
    const readme=join(skills,name,'README.md')
    const text=existsSync(readme)?readFileSync(readme,'utf8'):''
    const day=Number(text.match(/^# (\d+) /)?.[1] || 0)
    const summary=readFileSync(join(skills,name,'SKILL.md'),'utf8').match(/^# (.+)$/m)?.[1] || ''
    return {day,name,summary}
  }).sort((a,b)=>a.day-b.day)
}
function select(key) {
  const items=catalog.filter(s=>s.name===key || (/^\d+$/.test(key) && s.day>0 && s.day===Number(key)))
  if (items.length!==1) throw Error('Choose an available skill by name. Run node tools/install.mjs --list')
  return items[0]
}
let catalog
function main(fn) {
  try { catalog=available(); fn() } catch (err) {console.error(err.message);process.exitCode=1}
}

const help = `node tools/install.mjs <name|day|all> --project <existing-folder> --client <opencode|codex|claude> [--dry-run]
node tools/install.mjs --list`
const stat = p => lstatSync(p, {throwIfNoEntry:false})

main(() => {
  const {values, positionals} = parseArgs({allowPositionals:true, options:{
    client:{type:'string'}, project:{type:'string'}, list:{type:'boolean'},
    'dry-run':{type:'boolean'}, help:{type:'boolean'}
  }})
  if (values.help) return console.log(help)
  if (values.list) return catalog.forEach(s=>console.log(String(s.day).padStart(2,'0'),s.name,'—',s.summary))
  const client = new Map([['opencode','.opencode'],['codex','.agents'],['claude','.claude']]).get(values.client)
  if (!client || !values.project || positionals.length !== 1) throw Error(help)
  const base = realpathSync(resolve(values.project))
  const jobs = positionals[0] === 'all' ? catalog : [select(positionals[0])]
  const parent = join(base,client,'skills')
  for (const folder of [base,join(base,client),parent]) {
    const info = stat(folder)
    if (info && !info.isDirectory()) throw Error('Expected a directory, refusing symlinks or files at '+folder)
  }
  const work = jobs.map(({name}) => {
    const dest = join(parent,name)
    if (stat(dest)) throw Error('Already exists, nothing overwritten at '+dest)
    const files = ['SKILL.md']
    if (values.client === 'codex') files.push('agents/openai.yaml')
    const src = join(root,'skills',name)
    const scripts=join(src,'scripts')
    if (stat(scripts)) {
      if (!stat(scripts).isDirectory()) throw Error('Expected a regular scripts directory')
      for (const filename of readdirSync(scripts)) {
        if (filename.endsWith('.mjs')) files.push(join('scripts',filename))
      }
    }
    for (const file of files) {
      const path = join(src,file)
      if (!stat(path)?.isFile() || realpathSync(path) !== join(realpathSync(root),'skills',name,file))
        throw Error('Expected a regular local source file at '+path)
    }
    return {src,dest,files}
  })
  for (const {src,dest,files} of work) {
    if (values['dry-run']) { console.log('Would create',dest); continue }
    mkdirSync(parent,{recursive:true})
    mkdirSync(dest)
    if (values.client==='codex') mkdirSync(join(dest,'agents'))
    if (files.some(f=>f.startsWith('scripts'))) mkdirSync(join(dest,'scripts'))
    for (const file of files) copyFileSync(join(src,file),join(dest,file),constants.COPYFILE_EXCL)
    console.log('Created',dest)
  }
})
