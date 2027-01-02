import unittest, tempfile, sys, json, subprocess
from pathlib import Path

script = Path(__file__).resolve().parents[1]/'scripts'/'check.py'

class Tests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)

    def write(self, name, data):
        file = self.root/name
        file.parent.mkdir(parents=True,exist_ok=True)
        file.write_text(data if isinstance(data,str) else json.dumps(data),encoding='utf-8')
        return file

    def git(self,*args):
        return subprocess.check_output(['git',*args],cwd=self.root,stderr=subprocess.PIPE,text=True).strip()

    def init(self):
        self.git('init','-q')
        self.git('config','user.email','fixture@example.invalid')
        self.git('config','user.name','Fixture')
        self.git('config','commit.gpgsign','false')
        self.git('commit','-qm','start','--allow-empty')

    def check(self,*args,exit=0):
        r = subprocess.run([sys.executable,str(script),*args],cwd=self.root,capture_output=True,text=True)
        self.assertEqual(r.returncode,exit,r.stdout+r.stderr)
        return json.loads(r.stdout) if exit in (0,1) else r.stderr

    def test_missing_arguments(self):
        self.check('--unknown-option',exit=2)

    def test_placeholders(self):
        self.write('a.html','<a href="#">Save</a><button disabled>Delete</button><button onclick="">OK</button>')
        rows=self.check('a.html',exit=1)['controls']
        self.assertEqual([r['status'] for r in rows],['placeholder link','gated','empty inline action'])

    def test_scope(self):
        self.write('a.html','<a href="/report">Export</a>')
        self.assertEqual(self.check('a.html')['mode'],'static only')
        self.check('--url','https://example.org/','--button','Save','--expect','#ok',exit=2)

if __name__ == '__main__':
    unittest.main()
