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
# These URLs are navigation only. Both quote and entitlement stay on the studio server.
checkout_text = {
 'zh':('选择积分包','支付宝付款','国际卡付款','先选套餐，登录后确认金额。首次购买请先保存本人声音。','单句重配按新增及改动句的时间段合计，每秒 2 点，向上取整秒，至少 1 秒。仅删除句子或调整效果后导出按 1 秒计算。使用试用时，每次成功生成用 1 次。'),
 'en':('Choose a credit pack','Pay with Alipay','Pay by card','Select a pack and sign in to confirm. Save your own voice before your first purchase.','Retakes cost 2 credits per second of new or changed lines combined, rounded up to whole seconds. The minimum is 1 second, including edits that only remove lines or change effects. A successful trial retake uses one try.'),
 'ko':('크레딧 팩 선택','알리페이 결제','카드 결제','상품을 선택한 후 로그인하고 결제 금액을 확인하세요. 처음 구매하기 전에 본인 목소리를 저장해 주세요.','다시 더빙할 때는 추가하거나 바꾼 문장의 구간을 합산해 초 단위로 올림하고 1초당 2크레딧을 차감합니다. 삭제나 효과만 바꾸는 경우를 포함해 최소 1초가 적용됩니다. 무료 체험은 생성 성공 시 1회 차감됩니다.'),
 'ja':('クレジットを購入','Alipayで支払う','カードで支払う','プランを選び、ログイン後に金額をご確認ください。初回購入前にご本人の声の登録が必要です。','再生成は追加・変更した区間の合計を秒単位に切り上げ、毎秒2クレジット。削除や効果の変更だけでも最低1秒です。無料体験は生成成功ごとに1回消費します。'),
 'es':('Elige un paquete','Pagar con Alipay','Pagar con tarjeta','Elige un paquete e inicia sesión para confirmar. Guarda tu propia voz antes de la primera compra.','Al repetir, se suman los intervalos nuevos o editados y se redondea al segundo superior. Son 2 créditos/s, mínimo 1 s incluso si solo quitas líneas o cambias efectos. Cada generación de prueba completada consume un intento.'),
 'fr':('Choisir un forfait','Payer via Alipay','Payer par carte','Choisissez un forfait et connectez-vous pour confirmer. Enregistrez votre voix avant le premier achat.','Les reprises coûtent 2 crédits/s sur la durée cumulée des lignes ajoutées ou modifiées, arrondie à la seconde supérieure. Minimum 1 s, même pour une suppression ou un effet seul. Chaque génération réussie en essai utilise un essai.'),
 'de':('Paket auswählen','Mit Alipay zahlen','Mit Karte zahlen','Paket auswählen und zum Bestätigen anmelden. Vor dem ersten Kauf die eigene Stimme speichern.','Bei Änderungen kosten neue und bearbeitete Abschnitte zusammen 2 Credits/s, auf volle Sekunden aufgerundet. Mindestens 1 s, auch bei Löschungen oder Effekten. Jede erfolgreiche Testausgabe zählt als ein Versuch.'),
 'it':('Scegli un pacchetto','Paga con Alipay','Paga con carta','Scegli un pacchetto e accedi per confermare. Salva la tua voce prima del primo acquisto.','Le modifiche costano 2 crediti/s sul totale degli intervalli nuovi o modificati, arrotondato per eccesso. Minimo 1 s anche per sole eliminazioni o effetti. Ogni generazione di prova riuscita usa un tentativo.'),
 'pt':('Escolha um pacote','Pagar com Alipay','Pagar com cartão','Selecione um pacote e entre para confirmar. Salve sua própria voz antes da primeira compra.','Novos trechos e alterações custam 2 créditos/s sobre a duração total, arredondada para cima. Mínimo de 1 s, mesmo para exclusões ou ajustes de efeitos. Cada geração de teste concluída usa uma tentativa.'),
 'ru':('Выберите пакет','Оплатить Alipay','Оплатить картой','Выберите пакет и войдите для подтверждения. Перед первой покупкой сохраните свой голос.','Повторная озвучка стоит 2 кредита/с за суммарную длительность изменённых или новых фраз с округлением вверх. Минимум 1 с даже при удалении или смене эффектов. Успешная пробная озвучка расходует одну попытку.')
}
def checkout_cards(raw,lang,pricing):
    title,ali,card,hint,retake=map(escape,checkout_text[lang])
    order=['CNY','USD'] if lang=='zh' else ['USD','CNY']
    def actions(i):
        key=['try','create','studio'][i]
        prices={'CNY':(ali,['¥35','¥105','¥245'][i]),'USD':(card,['US$4.99','US$14.99','US$34.99'][i])}
        def link(method):
            text,value=prices[method]
            href=f'https://voice.localtourchina.com/?lang={lang}&amp;action=checkout&amp;pack={key}&amp;via={method}#wallet'
            return f'<a class="buyNow" href="{href}"><strong>{text}</strong> <bdi>{value} →</bdi></a>'
        return '<span class="buyActions">'+''.join(link(channel) for channel in order)+'</span>'
    if pricing:
        raw=re.sub(r'<div class="jump"><a class="action" href="https://voice[.]localtourchina[.]com/[?]action=international[^>]*>.*?</div>', '', raw, count=1, flags=re.S)
        packs=iter(range(3))
        raw=re.sub(r'<article class="pack">.*?</article>',lambda m:m[0][:-10]+actions(next(packs))+'</article>',raw,flags=re.S)
        raw=raw.replace('<div class="packs">',f'<p class="retakeCost">{retake}</p><div class="packs">',1)
    else:
        qty=['900','3,600','9,600']
        opts=''.join(f'<span class="purchaseTier"><strong><bdi>{q}</bdi> {escape(docs[lang][12])}</strong>{actions(i)}</span>' for i,q in enumerate(qty))
        note=re.search(r'<span class="priceNotes">.*?</a>',raw,flags=re.S)[0][:-4]
        new=f'''<section class="priceLine" id="packs"><header class="buyHead"><h2>{title}</h2><a href="{url(lang,True)}">{escape(docs[lang][0])} ↗</a></header>
        <p class="buyIntro">{escape(docs[lang][7])} · {hint}</p>
        <span class="packList">{opts}</span>{note}<p class="retakeCost">{retake}</p></section>'''
        raw=re.sub('<a class="priceLine".*?</a>',lambda _:new,raw,count=1,flags=re.S)
    assert raw.count('class="buyNow"')==6,lang
    css="""<style>
    .priceLine#packs{display:block;padding:32px 0 24px}
    #packs .buyHead{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:none;position:static;padding:0;height:auto;border:0}
    #packs .buyHead h2{margin:0;font-size:clamp(24px,3vw,34px);letter-spacing:-.03em;line-height:1.25}
    #packs .buyHead a{font-weight:650;color:#5034ca;text-decoration:underline;text-underline-offset:4px}
    #packs .buyIntro,.retakeCost{color:#56556b;font-size:14px;line-height:1.65;margin:12px 0}
    #packs .packList{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:16px;margin:24px 0}
    #packs .packList .purchaseTier,.pricing .packs .pack{display:flex;flex-direction:column;align-items:stretch;min-width:0;white-space:normal}
    #packs .purchaseTier{background:#fff;border-radius:19px;border:1px solid #deddec;box-shadow:0 3px 12px #17152806;padding:22px;gap:8px}
    #packs .purchaseTier:nth-child(2){box-shadow:inset 0 3px #694bfa;border-color:#bcb1fc}
    #packs .purchaseTier>strong{font-size:17px;line-height:1.4;color:#252137;font-weight:620}
    #packs .purchaseTier>strong bdi{font-weight:730;font-size:32px;letter-spacing:-.03em}
    #packs .yearOffer{display:block;margin:16px 0}#packs .purchaseTier .yearGift{order:1;align-self:flex-start;margin:0 0 4px}
    #packs .priceNotes{max-width:100%}
    #packs .buyActions,.packs .buyActions{display:grid;grid-template-columns:minmax(0,1fr);order:2;margin-top:auto;gap:9px;padding-top:14px}
    #packs a.buyNow,.packs .pack a.buyNow{box-sizing:border-box;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2px 8px;padding:12px 14px;min-height:49px;border-radius:12px;background:#5336d9;color:white;line-height:1.38;text-decoration:none;font-size:15px;font-weight:660;letter-spacing:0;border:1px solid transparent;overflow-wrap:anywhere}
    #packs a.buyNow bdi,.packs .buyNow bdi{white-space:nowrap;font-weight:650}
    #packs a.buyNow+a.buyNow,.packs .pack a.buyNow+a.buyNow{background:#f2efff;color:#39269f;border-color:#dbd5fe}
    #packs a.buyNow:hover,.packs .pack a.buyNow:hover,#packs a.buyNow+a.buyNow:hover,.packs .pack a.buyNow+a.buyNow:hover{background:#211947;color:#fff}
    #packs a.buyNow:focus-visible,.pack a.buyNow:focus-visible{outline:3px solid #cc581b;outline-offset:3px}
    @media(max-width:850px){#packs .packList,.pricing .packs{grid-template-columns:minmax(0,1fr)}#packs .purchaseTier{padding:18px}#packs .purchaseTier>strong bdi{font-size:26px}}
    </style>"""
    return raw.replace('</head>',css+'</head>',1)

new_features = {
    'zh':'可为每句选声音，只重配改动句，也可以保留背景音乐。本人单人正脸视频可试用口型同步。',
    'en':'Choose a voice for each line, redo just the edits and keep the background music if you like. Try lip sync on a front-facing clip of yourself alone.',
    'ko':'문장마다 목소리를 고르고 수정한 부분만 다시 더빙하세요. 배경음악도 살릴 수 있어요. 혼자 정면을 보고 말하는 영상에서는 입 모양 맞추기도 써 보세요.',
    'ja':'セリフごとに声を選び、修正した部分だけを録り直せます。BGMを残す設定もあります。ご本人だけが正面を向いて映る動画では、リップシンクも試せます。',
    'es':'Elige una voz por frase, vuelve a doblar solo lo que cambies y conserva la música si quieres. Prueba la sincronización labial en un vídeo en el que solo aparezcas tú, de frente.',
    'fr':'Choisissez une voix par réplique et reprenez uniquement les phrases modifiées. Vous pouvez garder la musique et tester la synchronisation labiale sur une vidéo de vous, seul face caméra.',
    'de':'Wähle pro Satz eine Stimme, vertone nur die Änderungen neu und behalte auf Wunsch die Musik. Die Lippensynchronisation kannst du testen, wenn nur du frontal im Bild bist.',
    'it':'Scegli una voce per ogni battuta, doppia di nuovo solo le frasi modificate e conserva la musica se vuoi. Prova la sincronizzazione labiale in un video in cui appari solo tu, di fronte.',
    'pt':'Escolha uma voz por fala, refaça só as falas alteradas e mantenha a música se quiser. Teste a sincronização labial em um vídeo em que só você apareça, de frente.',
    'ru':'Выбирайте голос для каждой реплики, переозвучивайте только правки и при желании сохраняйте музыку. Синхронизацию губ можно попробовать на видео, где в кадре только вы и смотрите в камеру.',
}


def landing(lang):
    h=home
    raw,js=h.split('<script>',1)
    t=dict(copy[lang])
    original=t["f3"]
    sep="。" if lang in ("zh","ja") else ". "
    t["f3"]=original.rstrip("。").rsplit(sep,1)[0]+sep+new_features[lang]
    assert "MP4" in t["f3"] and "7" in t["f3"]
    js=js.replace("let locale=", "copy["+json.dumps(lang)+"].f3="+json.dumps(t["f3"])+";\nlet locale=",1)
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
    return common(checkout_cards(raw,lang,False)+'<script>'+js,lang,False)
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
    return common(checkout_cards(raw,lang,True)+'<script>'+js,lang,True)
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
