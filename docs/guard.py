# guard: runs before every zip. Compares with the last version and names what is missing.  python3 guard.py OLD NEW
import re,os,sys,glob,json
O,N=sys.argv[1:3]; bad=[]
rd=lambda p:open(p,errors='ignore').read()
rel=lambda R:{os.path.relpath(f,R) for f in glob.glob(R+'/public/**/*',recursive=True) if os.path.isfile(f)}
for f in sorted(rel(O)-rel(N)): bad.append('file is gone: '+f)
code=lambda R:'\n'.join(rd(f) for f in glob.glob(R+'/public/**/*',recursive=True) if f.endswith(('.js','.html')))
new,old=code(N),code(O)
for i in sorted(set(re.findall(r'\bid="([\w-]+)"',old))-set(re.findall(r'\bid="([\w-]+)"',new))-{'aboutSize','olderEdit','wide','back','change','story'}): bad.append('button or part is gone: '+i)
for g in ('1d7a46','17653a','e2f1e8','edf7f0','eef7f1','f3f7f4','e3f3e8','dff1e5'):
    if g in new: bad.append('green is back: #'+g)
for f in glob.glob(N+'/public/**/*.js',recursive=True):
    n=rd(f).count('\n'); 
    if n>300 and os.path.basename(f) not in('studio.js','viewer.js','body880.js'): bad.append(f'over 300 lines: {f} {n}')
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
# LOCKED rules
def lock(no,ok,what):
    if not ok: bad.append(f'LOCK {no} is broken: {what}')
src=lambda f:rd(N+'/public/'+f)
rail,look,theme,store,cl=src('phone/rail.js'),src('phone/look.js'),src('theme/theme.js'),src('parts/onlinestore.js'),src('client/client.js')
lock(1,"'touch-action', on.level ? 'pan-y' : 'none', 'important'" in rail and 'on.finger(true)' in rail and 'preventDefault' not in rail.replace("contextmenu', e => e.preventDefault()",''),'turning with the finger')
for t in ('3D view','Flat view','Keyline','Compare size','Background','Download detailed PDF','Send feedback','How it will look in an online store','Client link','Copy link','Open link'): lock(4,t in new,'text '+t)
o=lambda q:int(re.search(re.escape(q)+r'[^}]*?order:(\d)',look).group(1))
lock(5,o('#gallery,#gallery.large')<o('#thumbs{')<o('#bgPart{')<o('#info,#clientSide{')<o('#storeLine{'),'order on the phone')
lock(6,'--pick:#f5dc8c' in theme and '--pickline:#e3c25a' in theme,'yellow')
lock(7,not re.search(r'[₹€£]|Add to cart|Buy now|amazon',store,re.I),'sign of a country or a buying word') if '--store' in sys.argv else None
# points that came back: now the check stops me
html,all_=rd(N+'/public/index.html'),{f:rd(f) for f in glob.glob(N+'/public/**/*.js',recursive=True) if not f.endswith('history.js')}
for f,t in list(all_.items())+[('index.html',html)]:
    t=t.replace('-webkit-text-stroke:.35px var(--ink)','')
    for m in re.findall(r'[^{}]*aria-pressed=true\][^{}]*\{[^}]*(?:background|border-color|outline|box-shadow)[^}]*var\(--(?:go|ink|main)\)[^}]*\}',t):
        if re.search(r'(?:background|border-color):var\(--(?:go|ink|main)\)|(?:solid|px) var\(--(?:go|ink|main)\)',m): bad.append('chosen is black, not yellow: '+f[-22:]+' '+m.strip()[:60])
    if 'Loading in 3D' in t: bad.append('loading without a product name: '+f[-22:])
rows=[f for f,t in all_.items() if re.search(r"className: '(item|line|round)'",t)]
if rows: bad.append('a product row is written again, use parts/row.js: '+', '.join(r[-20:] for r in rows))
nx=re.search(r'NEXT = \[(.*?)\]',rd(N+'/public/history.js')).group(1)
if 'side by side' in nx: bad.append('a finished thing is still in Coming next')
own=[f for f in all_ if re.search(r"SIDE_NAMES\)\.map|makeLoader",all_[f]) and os.path.basename(f) not in('studio.js','loader.js','link.js','share.js','sides.js')]
if own: bad.append('a screen brings its own side buttons or loading, use parts/middle.js: '+', '.join(o[-20:] for o in own))
if '✕' in html: bad.append('an own cross, use the one with the line')
# on a phone it is an app
big=src('phone/big.js'); lk=src('phone/look.js')
if 'visualViewport' in big or 'viewport' in big: bad.append('the large photo uses the zoom of the whole page')
for t,w in (('overscroll-behavior:none','pulling down reloads the page'),('touch-action:pan-x pan-y','two fingers enlarge the whole page'),('-webkit-tap-highlight-color:transparent','a tap flashes')):
    if t not in html: bad.append(w)
if 'scrollbar-width:none' not in lk: bad.append('a scrollbar on the phone')
if re.search(r'\.length > 1[0-9]\b',src('parts/compare.js')): bad.append('a fixed number of letters for a name')
if "'Version ' + p.version" in cl or 'Version ' in src('client/link.js'): bad.append('the client sees a version number')
print('GUARD OK' if not bad else 'GUARD STOPS\n- '+'\n- '.join(bad))
