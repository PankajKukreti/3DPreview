# guard: runs before every zip. Compares with the last version and names what is missing.  python3 guard.py OLD NEW
import re,os,sys,glob,json
O,N=sys.argv[1:3]; bad=[]
rd=lambda p:open(p,errors='ignore').read()
rel=lambda R:{os.path.relpath(f,R) for f in glob.glob(R+'/public/**/*',recursive=True) if os.path.isfile(f)}
for f in sorted(rel(O)-rel(N)): bad.append('file is gone: '+f)
code=lambda R:'\n'.join(rd(f) for f in glob.glob(R+'/public/**/*',recursive=True) if f.endswith(('.js','.html')))
new,old=code(N),code(O)
for i in sorted(set(re.findall(r'\bid="([\w-]+)"',old))-set(re.findall(r'\bid="([\w-]+)"',new))): bad.append('button or part is gone: '+i)
for g in ('1d7a46','17653a','e2f1e8','edf7f0','eef7f1','f3f7f4','e3f3e8','dff1e5'):
    if g in new: bad.append('green is back: #'+g)
for f in glob.glob(N+'/public/**/*.js',recursive=True):
    n=rd(f).count('\n'); 
    if n>300 and os.path.basename(f) not in('studio.js','viewer.js'): bad.append(f'over 300 lines: {f} {n}')
G=['/studio.js','/history.js','/products.js','/product.js','/backup.js','/share.js','/parts/share.js','/parts/settings.js','/parts/invite.js']; seen=set()
def go(f):
    if f in seen: return
    seen.add(f); p=N+'/public'+f
    if not os.path.exists(p): return bad.append('missing file: '+f)
    if f in G: bad.append('client page loads a locked file: '+f)
    for m in re.findall(r"(?:from|import)\s*\(?\s*['\"](\.[^'\"]+)['\"]",rd(p)): go(os.path.normpath(os.path.join(os.path.dirname(f),m)))
go('/client/link.js')
ex=json.load(open(N+'/public/_routes.json'))['exclude']
for g in G:
    if g in ex or any(e.endswith('/*') and g.startswith(e[:-1]) for e in ex): bad.append('locked file is open for everybody: '+g)
print('GUARD OK' if not bad else 'GUARD STOPS\n- '+'\n- '.join(bad))
