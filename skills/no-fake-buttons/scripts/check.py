"""Check controls and their outcomes."""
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

from urllib.parse import urlsplit
from html.parser import HTMLParser

def local(url):
    parts=urlsplit(url)
    return (parts.scheme in ('http','https') and parts.hostname in ('localhost','127.0.0.1','::1')
            and not parts.username and not parts.password)

def browser_run(url, probe):
    require(local(url),'Use a trusted loopback test server only')
    try:
        from playwright.sync_api import sync_playwright, Error
    except ImportError:
        raise RuntimeError('Install optional Playwright and Chromium for browser checks')
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch()
            try:
                return probe(browser,url)
            finally:
                browser.close()
    except Error as e:
        raise RuntimeError('Browser check unavailable or timed out. Verify Chromium, selector and local URL.') from e

def page_at(browser,url,width,offline=False):
    origin=urlsplit(url).netloc
    ctx=browser.new_context(viewport={'width':width,'height':800},service_workers='block',
                            reduced_motion='reduce',accept_downloads=False)
    def guard(route):
        u=route.request.url
        if local(u) and urlsplit(u).netloc==origin:
            route.continue_()
        else:
            route.abort()
    ctx.route('**/*',guard)
    page=ctx.new_page()
    page.set_default_timeout(4000)
    response=page.goto(url,wait_until='domcontentloaded')
    require(response and response.ok,'Local page did not load successfully')
    if offline:
        ctx.set_offline(True)
    return ctx,page

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('html',nargs='?')
parser.add_argument('--url')
parser.add_argument('--button')
parser.add_argument('--expect')
parser.add_argument('--persist',action='store_true')

class Inventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag not in ('button','a') and a.get('role')!='button':
            return
        flag='inspect event binding'
        if 'disabled' in a or a.get('aria-disabled')=='true':
            flag='gated'
        elif tag=='a' and (a.get('href') or '').strip().lower() in ('','#','javascript:void(0)'):
            flag='placeholder link'
        elif 'onclick' in a and (a['onclick'] or '').strip() in ('','return false','return false;'):
            flag='empty inline action'
        self.rows.append(dict(line=self.getpos()[0],tag=tag,status=flag))

def probe(browser,url):
    rows=[]
    for method in ('click','Enter'):
        ctx,page=page_at(browser,url,375)
        try:
            button=page.get_by_role('button',name=args.button,exact=True)
            button.wait_for(state='visible')
            target=page.locator(args.expect)
            require(not target.is_visible(),'Expected result already visible before activation')
            if method=='click':
                button.click()
            else:
                button.press('Enter')
            from playwright.sync_api import TimeoutError as Deadline
            try:
                target.wait_for(state='visible')
                if args.persist:
                    page.reload(wait_until='domcontentloaded')
                    target.wait_for(state='visible')
                ok=True
            except Deadline:
                ok=False
            rows.append(dict(activation=method,observed=ok,reloaded=args.persist and ok))
        finally:
            ctx.close()
    return emit(rows,not all(r['observed'] for r in rows))

def main(a):
    global args
    args=a
    require(bool(a.html)!=bool(a.url),'Choose HTML or a loopback URL')
    if a.url:
        require(a.button and a.expect,'Provide --button and --expect')
        return browser_run(a.url,probe)
    require(not (a.expect or a.button or a.persist),'Browser flags require --url')
    inv=Inventory()
    inv.feed(Path(a.html).read_text(encoding='utf-8-sig'))
    inv.close()
    return emit({'mode':'static only','controls':inv.rows},any('placeholder' in r['status'] or 'empty' in r['status'] for r in inv.rows))

if __name__ == '__main__':
    try:
        sys.exit(main(parser.parse_args()))
    except (OSError, ValueError, TypeError, KeyError, IndexError, ArithmeticError, RuntimeError) as error:
        print('Incomplete check:', str(error)[:300], file=sys.stderr)
        sys.exit(2)
