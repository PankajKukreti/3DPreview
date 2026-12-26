# tidy: run after every update.  python3 docs/tidy.py   1. every file loads at the same time (index.html)  2. MAP.md is written from the real files  3. no document names a file that does not exist
import re,os,json,glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); P='public/'; rd=lambda p:open(p,errors='ignore').read()
def put(p,t):
    if not os.path.exists(p) or rd(p)!=t: open(p,'w').write(t)
files=sorted(os.path.relpath(f,P) for f in glob.glob(P+'**/*.js',recursive=True)); ex=[x.strip('/') for x in json.loads(rd(P+'_routes.json'))['exclude']]
free=lambda p:p in ex or any(x.endswith('/*') and p.startswith(x[:-1]) for x in ex)
def needs(p):
    t=rd(P+p); a=re.findall(r"""(?:^|\n|;)\s*(?:import|export)\s*(?:[^'";]*?from\s*)?['"](\.[^'"]+)['"]""",t)
    return [os.path.normpath(os.path.join(os.path.dirname(p),m)) for m in dict.fromkeys(a+re.findall(r"\(\) => import\('(\.[^']+)'\)",t))]
def walk(p,seen):
    if p not in seen:
        seen.append(p)
        for q in needs(p): walk(q,seen)
    return seen
link=walk('client/link.js',[]); tool=walk('studio.js',walk('live/door.js',[])); U='https://cdn.jsdelivr.net/npm/three@0.170.0/'
addons=sorted({a for p in link+tool for a in re.findall(r"from 'three/addons/([^']+)",rd(P+p))}); q=lambda l:'"'+' '.join(l)+'"'; bad=[]
s=rd(P+'index.html'); a='<script>/* every file'; assert a in s; i=s.index(a); j=s.index('</script>',i)+9
s=s[:i]+'<script>/* every file is asked for at the same moment, the 3D first. Written by docs/tidy.py */(()=>{const get=(l,x)=>l.split(" ").forEach(u=>{if(u)document.head.append(Object.assign(document.createElement("link"),{rel:"modulepreload",href:u,...x}))});get('+q([U+'build/three.module.min.js']+[U+'examples/jsm/'+x for x in addons])+',{crossOrigin:"anonymous",fetchPriority:"high"});get('+q([p for p in link if p in tool])+');get(window.CLIENT_LINK?'+q([p for p in link if p not in tool])+':'+q([p for p in tool if p not in link and free(p)])+');window.OWN_FILES=()=>get('+q([p for p in tool if not free(p)])+')})()</script>'+s[j:]
put(P+'index.html',s); bad+=['the client link needs a file behind the sign-in: '+p for p in link if not free(p)]
# the map
def first(t):
    for l in t.split('\n')[:4]:
        if l.startswith('//') and 'VERSION' not in l: return re.sub(r'^//\s*(\S+\.js:)?\s*','',l).strip()
    return ''
def parts(t): return [f'{m.group(1)} {n}' for n,l in enumerate(t.split('\n'),1) for m in [re.match(r'\s{0,2}(?:export )?(?:async )?(?:function|const|let) ([A-Za-z_]\w+)',l)] if m]
where=lambda p:'link and tool' if p in link and p in tool else 'link' if p in link else 'tool' if p in tool else 'when needed'
LAY=[('1. Base: change seldom, look at everything afterwards',['store.js','viewer.js','panels.js','studio.js','shapes.js','kinds.js','alone.js','parts.js','sides.js','artwork.js','pictures.js','report.js','loader.js','words.js','live/door.js','theme/fresh.js']),('2. Products: one file each',['can.js','bottle.js','book.js','drum.js','booth.js','marks.js','names.js','keyline.js']),('3. Shared look',['theme/theme.js','theme/glide.js','icons.js']),('4. Phone only',[f for f in files if f.startswith('phone/')]),('5. Computer only',[f for f in files if f.startswith('computer/')]),('6. Client link',[f for f in files if f.startswith('client/')]),('7. Parts: one feature each',[f for f in files if f.startswith('parts/')])]
got={f for _,l in LAY for f in l}; LAY.append(('8. Edit, light, files and the rest',[f for f in files if f not in got]))
m='# MAP: every file, what it is for, and where to look\n\n**Written by `docs/tidy.py` from the real files. Do not edit by hand.** First look in `START HERE.md`. Come here only for the line number.\n\n**Used in:** *link* = the client link, *tool* = Edit and your Client page, *when needed* = loaded only when it is opened.\n'
for n,l in LAY:
    m+=f'\n## {n}\n\n| File | What it is for | Used in | Where to look (name and line) |\n|---|---|---|---|\n'
    for f in l:
        t=rd(P+f); m+=f"| `{f}` | {first(t).replace('|','/')} | {where(f)} | {', '.join(parts(t)[:14]) or 'styles only'} |\n"
f='functions/[[path]].js'; m+=f"\n## 9. Server\n\n| File | What it is for | Where to look |\n|---|---|---|\n| `{f}` | {first(rd(f)).replace('|','/')} | {', '.join(parts(rd(f)))} |\n"
put('docs/MAP.md',m)
for d in glob.glob('docs/**/*.md',recursive=True):
    if '/archive/' in d or d.endswith(('MAP.md','STORY.md')): continue
    for n in set(re.findall(r'`([\w/.\- \[\]]+\.(?:js|md|py|html|json|txt|jpg))`',rd(d))):
        if not any(os.path.exists(x+n) for x in ('','public/','docs/','docs/products/','docs/pages/')) and '…' not in n: bad.append(f'{d} names a file that does not exist: {n}')
print('TIDY OK' if not bad else 'TIDY STOPS\n- '+'\n- '.join(bad))
