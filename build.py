from pathlib import Path
import subprocess,os,shutil
B=Path(__file__).parent;D=B/'game'
e=os.environ.get('ESBUILD') or shutil.which('esbuild')
if not e:raise SystemExit('Install esbuild on PATH or set ESBUILD to its executable.')
t=D/'.build110.tmp'
subprocess.run([e,str(B/'source/hollow-hearth.js'),'--minify-whitespace','--legal-comments=none','--charset=utf8','--log-level=error','--banner:js=/* Esmaru 1.10 · Neighbours and Common Ground. Names preserved. */','--outfile='+str(t)],check=True)
s=t.read_text();i=s.rfind('})();if(')
if i>=0:s=s[:i]+'\n})();\n\nif('+s[i+len('})();if('):]
i=s.find(';const $=')
if i>=0:s=s[:i]+';\nconst $='+s[i+len(';const $='):]
t.write_text(s);os.replace(t,D/'hollow-hearth.js')
print('Built Esmaru 1.10 from the canonical readable source.')

for module in (B/'source').glob('*.js'):
    if module.name!='hollow-hearth.js':shutil.copy2(module,D/module.name)
