"""Inventory vendor dependencies."""
from pathlib import Path
import argparse
import json
import sys

def require(condition, reason):
    if not condition:
        raise ValueError(reason)

def read_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))

def emit(data, review=False):
    print(json.dumps(data, indent=2, ensure_ascii=True, allow_nan=False))
    return 1 if review else 0

import os

def sources(base, suffixes):
    base = Path(base)
    require(base.is_dir(), 'Expected a project directory')
    ignored = {'.git','.svn','node_modules','vendor','dist','build','coverage',
               '.next','.venv','venv','__pycache__','.opencode','.agents','.claude'}
    def fail(err):
        raise err
    for directory, dirs, files in os.walk(base, onerror=fail):
        dirs[:] = sorted(d for d in dirs if d not in ignored and not (Path(directory)/d).is_symlink())
        for filename in sorted(files):
            f = Path(directory)/filename
            if f.is_symlink() or filename.startswith('.env') or not f.is_file():
                continue
            if f.suffix.lower() not in suffixes or f.stat().st_size > 2_000_000:
                continue
            yield f.relative_to(base).as_posix(), f.read_text(encoding='utf-8-sig', errors='replace')

code = {'.js','.jsx','.ts','.tsx','.cjs','.mjs','.vue','.svelte','.html','.py'}

parser = argparse.ArgumentParser(description=__doc__)
import re
parser.add_argument('project')
parser.add_argument('--vendor',action='append',default=[])
parser.add_argument('--reports')
providers = {
    'Supabase':r'\bsupabase\b|\bauth\.uid\(',
    'Firebase':r'\bfirebase\b|\bfirestore\b',
    'AWS':r'\baws-sdk\b|amazonaws\.com|\bboto3\b|\bAWS_',
    'Vercel':r'\bvercel\b', 'Cloudflare':r'\bcloudflare\b|\bwrangler\b',
    'Stripe':r'\bstripe\b', 'Clerk':r'\bclerk\b', 'Auth0':r'\bauth0\b',
    'Google Cloud':r'google-cloud|googleapis\.com', 'Azure':r'\bazure\b',
    'OpenAI':r'\bopenai\b', 'Twilio':r'\btwilio\b', 'Render':r'onrender\.com|render\.yaml',
}
def main(a):
    for name in a.vendor:
        require(re.fullmatch(r'[a-zA-Z0-9_.-]{2,64}',name),'Use a literal vendor name')
        providers[name] = re.escape(name)
    rows, count = [], 0
    for file,content in sources(a.project,code|{'.json','.toml','.yaml','.yml','.sql','.go','.rb','.java','.rs','.tf'}):
        if Path(file).name in ('package-lock.json','pnpm-lock.yaml'):
            continue
        count += 1
        for i,line in enumerate(content.splitlines(),1):
            for vendor,pattern in providers.items():
                if re.search(pattern,line.replace('_','-'),re.I) or re.search(pattern,line,re.I):
                    kind = ('manifest' if Path(file).name=='package.json' else
                            'policy' if file.endswith('.sql') else
                            'identity' if re.search('auth|login|session',line,re.I) else
                            'storage' if re.search('storage|bucket|upload',line,re.I) else
                            'reference')
                    rows.append(dict(provider=vendor,file=file,line=i,kind=kind))
    require(count,'No supported source files to inspect')
    names=sorted(set(x['provider'] for x in rows))
    if a.reports:
        folder=Path(a.reports)
        folder.mkdir(mode=0o700)
        inventory='\n'.join('- {provider} | {kind} | {file}:{line}'.format(**r) for r in rows)
        # Turn observed integration types into concrete questions for the migration.
        gates=[]
        for provider in names:
            refs=[row for row in rows if row['provider']==provider]
            families=set(row['kind'] for row in refs)
            gate=[f'## {provider}', '', f'Candidate references found — {len(refs)}. Verify runtime reachability before estimating cost.']
            if 'identity' in families or provider in ('Supabase','Firebase','Clerk','Auth0'):
                gate.append('- Map stable user IDs to owners. Rehearse login, expired sessions and denial to a second account.')
            if 'storage' in families or provider in ('AWS','Supabase','Firebase','Cloudflare'):
                gate.append('- Check whether exports contain object bytes or expiring URLs. Compare object counts and content digests.')
            if 'policy' in families or provider=='Supabase':
                gate.append('- Recreate row and tenant rules. Test allowed reads and writes as well as cross-tenant denials.')
            if provider in ('Stripe','Twilio'):
                gate.append('- Use sandbox events to test callback delivery and deduplication before switching endpoints.')
            if provider in ('Vercel','Render','Cloudflare'):
                gate.append('- Inventory routes, build settings, scheduled jobs, redirects and deployment rollback.')
            if provider in ('OpenAI','Google Cloud'):
                gate.append('- Compare response schemas, regional settings, rate limits and retry costs with representative requests.')
            gates.append('\n'.join(gate))
        sections={
          'VENDOR_AUDIT':inventory or 'No known patterns matched. Check custom providers and external configuration.',
          'MIGRATION_PLAN':'Map each reference to a verified equivalent. Test allowed and denied operations. Keep a single writer. Reconcile the snapshot and replay changes before switching.\n\n'+'\n\n'.join(gates),
          'DATA_PORTABILITY':'Record stable IDs, tenant mappings and export coverage. Verify object bytes separately from URLs. Compare keys, totals and permissions.',
          'ROLLBACK_PLAN':'Hold cutover on mismatched records or unauthorized access. Preserve the old writer and journal new writes. Rehearse restore and reconcile before reverting.'}
        for label,section in sections.items():
            result='# '+label.replace('_',' ').title()+'\n\nDraft for review. Detected candidates include '+(', '.join(names) or 'none')+'.\n\n'+section+'\n'
            (folder/(label+'.md')).write_text(result,encoding='utf-8')
    return emit(dict(scanned=count,providers=names,references=rows),bool(rows))

if __name__ == '__main__':
    try:
        sys.exit(main(parser.parse_args()))
    except (OSError, ValueError, TypeError, KeyError, IndexError, ArithmeticError, RuntimeError) as error:
        print('Incomplete check:', str(error)[:300], file=sys.stderr)
        sys.exit(2)
