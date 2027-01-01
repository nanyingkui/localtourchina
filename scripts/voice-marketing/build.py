"""Pre-render the standalone voice pages. Input templates remain unchanged."""
from pathlib import Path
from html import escape, unescape
from urllib.parse import urlsplit, urlunsplit, urlencode, parse_qsl
from xml.etree import ElementTree as ET
import base64, json, re, sys

base = Path(__file__).resolve().parent
target = Path(sys.argv[1]).resolve()
assert target.name == 'voice'
words = json.loads((base / 'locales.json').read_text())
labels = dict(en='English', zh='中文', ko='한국어', ja='日本語', es='Español', fr='Français',
              de='Deutsch', it='Italiano', pt='Português', ru='Русский')
assert set(words) == set(labels)
root = 'https://localtourchina.com/voice/'
home = (target/'index.html').read_text()
prices = (target/'pricing/index.html').read_text()
def take(source, name):
    return json.JSONDecoder().raw_decode(source.split("const "+name+"=",1)[1])[0]
copy, docs, translated = take(home,'copy'), take(home,'docNames'), take(prices,'extra')
assert set(copy) == set(docs) == set(words) == set(translated)|{'en'}

def url(lang, pricing=False):
    return root + (lang+'/' if lang!='en' else '') + ('pricing/' if pricing else '')

# Serve the existing labelled examples once from the same origin for every locale.
examples = target/'samples'
examples.mkdir(exist_ok=True)
for symbol in ('film','tracks'):
    data = take(home,symbol)
    def unpack(value, fn):
        name = 'samples/'+fn
        assert value.startswith('data:') and ';base64,' in value
        (target/name).write_bytes(base64.b64decode(value.split(',',1)[1],validate=True))
        return '/voice/'+name
    for lang in ['zh','en','ko']:
        prop, ext = ('video','mp4') if symbol=='film' else ('data','mp3')
        data[lang][prop] = unpack(data[lang][prop],lang+'.'+ext)
    if symbol=='film':
        data['poster']=unpack(data['poster'],'cover.jpg')
    replacement = 'const '+symbol+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';'
    home = re.sub('^const '+symbol+'=.*$',lambda m: replacement,home,flags=re.M)
home = re.sub(r"^    const file=format==='srt'.*?^    const url=URL.createObjectURL\(file\)",lambda m:
    """    const url=format==='srt'?URL.createObjectURL(new Blob(['\\uFEFF',clip.srt],{type:'application/x-subrip;charset=utf-8'})):clip.video""",home,flags=re.M|re.S)
home=home.replace('setTimeout(()=>URL.revokeObjectURL(url),30000)',"if(format==='srt')setTimeout(()=>URL.revokeObjectURL(url),30000)")
assert "clip.video.split" not in home
def localized_links(body,lang):
    def rewrite(m):
        href=unescape(m[1])
        u=urlsplit(href)
        if u.hostname=='voice.localtourchina.com':
            q=dict(parse_qsl(u.query));q['lang']=lang
            value=urlunsplit(u._replace(query=urlencode(q)))
        elif href.startswith(('./','../')):
            part=u.path.lstrip('./')
            value=(url(lang,part=='pricing/') if part in ('','pricing/') else root+part+'?lang='+lang)
        else: return m[0]
        return 'href="'+escape(value)+'"'
    return re.sub('href="([^"]+)"',rewrite,body)
def common(src,lang,pricing):
    data=words[lang]
    title,desc = (data['pricingTitle'],data['pricingDescription']) if pricing else (data['title'],data['description'])
    src=src.replace('<html lang="en">',f'<html lang="{lang}">',1)
    src=re.sub(r'<title>.*?</title>|<meta name="description"[^>]*>|<link rel="canonical"[^>]*>', '',src)
    link=url(lang,pricing)
    meta=f'''<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="{link}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(desc)}">
<meta property="og:url" content="{link}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="声屿 Voice Studio">
<meta property="og:image" content="{root}samples/cover.jpg">
<meta name="twitter:card" content="summary_large_image">'''
    paths={k:url(k,pricing) for k in labels}
    for code,href in {**paths,'x-default':paths['en']}.items():
        meta+=f'\n<link rel="alternate" hreflang="{code}" href="{href}">'
    # Honour an explicit language from previous links. Browser locale never overrides a shared URL.
    meta+='''<script>
const voicePages='''+json.dumps(paths)+''';
function switchVoicePage(code,replace=false){
 if(!Object.hasOwn(voicePages,code))return;
 const next=new URL(voicePages[code],location.href);
 const here=new URL(location.href);
 for(const [k,v] of here.searchParams)if(/^utm_(source|campaign|medium|content|term)$/.test(k))next.searchParams.set(k,v);
 next.hash=here.hash;
 if(replace)location.replace(next.href);else location.assign(next.href);
}
const explicitVoiceLang=new URL(location.href).searchParams.get("lang");
if(explicitVoiceLang && explicitVoiceLang!==document.documentElement.lang && location.hostname==="localtourchina.com")switchVoicePage(explicitVoiceLang,true);
</script>'''
    schema={'@context':'https://schema.org','@type':'WebPage','url':link,'name':title,'description':desc,'inLanguage':lang,
            'about':{'@type':'SoftwareApplication','name':'声屿 Voice Studio','applicationCategory':'MultimediaApplication',
                     'operatingSystem':'Web','url':url(lang)}}
    meta+='<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script>'
    src=src.replace('</head>',meta+'\n</head>')
    # Stable, ordinary links to all localizations, independent of JavaScript.
    menu='<div class="voiceLocales" aria-label="Languages" role="navigation">'+''.join(
        '<a lang="'+k+'" hreflang="'+k+'" href="'+paths[k]+'"'+(' aria-current="page"' if k==lang else '')+'>'+v+'</a>' for k,v in labels.items())+'</div>'
    src=src.replace('</style>',""".voiceLocales{width:min(1184px,89%);margin:0 auto;padding:1rem 0 2rem;display:flex;flex-wrap:wrap;gap:.4rem 1.15rem;font-size:14px;line-height:2}
.voiceLocales a{color:#59586e;text-decoration:none}.voiceLocales a:hover,.voiceLocales [aria-current]{color:#5138c8;text-decoration:underline;text-underline-offset:4px}
.voiceExample{display:grid;grid-template-columns:1fr 1.12fr;gap:7%;margin:1rem 0 3.5rem;padding:2rem 0;border-top:1px solid #dedee9;align-items:start}
.voiceExample h2{margin:0;font-size:clamp(23px,2.5vw,33px);line-height:1.28;text-wrap:balance;letter-spacing:-.03em}
.voiceExample p{font-size:17px;line-height:1.66;margin:0 0 10px;color:#4a495f}.voiceExample a{font-weight:650;color:#563dd0;text-decoration:underline;text-underline-offset:4px;line-height:1.8}
@media(max-width:700px){.voiceExample{display:block;margin:0 0 1.5rem}.voiceExample h2{margin:0 0 1rem}}
</style>""",1)
    return src.replace('</footer>','</footer>'+menu,1)
def landing(lang):
    h=home
    raw,js=h.split('<script>',1)
    t=copy[lang]
    for k,v in {**t,'again':t['trial'],'localName':labels[lang]}.items():
        if k=='languages':continue
        content=escape(v).replace('&lt;br&gt;','<br>') if k=='title' else escape(v)
        raw=re.sub(r'(<([a-z0-9]+) [^>]*?\bid="'+k+r'"[^>]*>).*?(</\2>)',lambda m:m[1]+content+m[3],raw,flags=re.S)
    raw=re.sub(r'(<[a-z0-9]+ [^>]*?data-doc="(\d+)"[^>]*>)[^<]*',lambda m:m[1]+escape(docs[lang][int(m[2])]),raw)
    raw=localized_links(raw,lang)
    a=words[lang]
    example=f"""<section class="voiceExample"><h2>{escape(a['headline'])}</h2>
<div><p>{escape(a['example'])}</p><p>{escape(a['tip'])}</p>
<a href="https://voice.localtourchina.com/?lang={lang}#dub">{escape(t['yourVideo'])}</a></div></section>"""
    raw=raw.replace('<a class="priceLine"',example+'\n<a class="priceLine"',1)
    js=re.sub('^let locale=.*$',"let locale='"+lang+"'",js,flags=re.M)
    js=re.sub("  document.title=.*?\n|  document.querySelector\\('meta\\[name=description\\]'\\).content=t.intro\n",'',js)
    js=re.sub(r"  for\(const link of document.querySelectorAll\('a'\)\)\{.*?\n  \}",'',js,flags=re.S)
    js=re.sub(r"el\('languages'\).onchange=.*?\nfunction select\(code\)", "el('languages').onchange=()=>switchVoicePage(el('languages').value)\nfunction select(code)",js,flags=re.S)
    return common(raw+'<script>'+js,lang,False)
def pricing(lang):
    raw,js=prices.split('<script>',1)
    if lang!='en':
        raw=re.sub(r'(<div id="doc" class="wrap">).*?(</div>\s*<footer)',lambda m:m[1]+translated[lang][0]+m[2],raw,flags=re.S)
    raw=localized_links(raw,lang)
    raw=raw.replace('value="'+lang+'">','value="'+lang+'" selected>',1)
    js='''const code=document.documentElement.lang;
const menu=document.getElementById("lang");menu.value=code;
menu.onchange=()=>switchVoicePage(menu.value);
''' + js[js.index('const showFirstTopUpOffer'):]
    return common(raw+'<script>'+js,lang,True)
ns='http://www.sitemaps.org/schemas/sitemap/0.9'
sitemap=ET.Element('urlset',xmlns=ns)
for lang in labels:
    for is_price,render in [(False,landing),(True,pricing)]:
        page=render(lang)
        path=target/url(lang,is_price).removeprefix(root)/'index.html'
        path.parent.mkdir(parents=True,exist_ok=True)
        assert 'US$4.99' in page and '<h1' in page and page.count('rel="alternate"')==11 and page.count('rel="canonical"')==1
        assert 'hreflang="x-default"' in page and 'voice.localtourchina.com/' in page
        path.write_text(page)
        ET.SubElement(ET.SubElement(sitemap,'url'),'loc').text=url(lang,is_price)
ET.ElementTree(sitemap).write(target/'sitemap.xml',encoding='utf-8',xml_declaration=True)
r=target.parent/'robots.txt'
line='Sitemap: '+root+'sitemap.xml'
if r.exists() and line not in r.read_text().splitlines():
    r.write_text(r.read_text().rstrip()+'\n'+line+'\n')
print('Voice Studio: rendered',len(sitemap),'independent public pages')
