"""Fixed first-party destinations for retired, duplicated catalogue pages."""
import json
from html import escape

CATALOG_ALIASES = {
    **{prefix + name: (prefix + 'products.html', '')
       for prefix in ['/', '/zh/', '/en/']
       for name in ['booking.html', 'multi-booking.html']},
    '/sanya-catalog.html': ('/products.html', '#sanya'),
}


def render_catalog_redirect(path):
    target, default_hash = CATALOG_ALIASES[path]
    lang = 'zh' if path.startswith('/zh/') else 'en' if path.startswith('/en/') else 'ko'
    title, action, note = {
        'ko': ('여행 상품을 한 곳에서', '전체 상품 보기', '자동 이동이 꺼져 있어요. 위 링크를 눌러 계속하세요.'),
        'zh': ('在一个页面选择旅行产品', '查看全部产品', '自动跳转已关闭，请点击上方链接继续。'),
        'en': ('All travel products in one place', 'View all products', 'Automatic navigation is unavailable. Follow the link above to continue.'),
    }[lang]
    fragment = '(location.hash||' + json.dumps(default_hash) + ')' if default_hash else 'location.hash'
    script = 'location.replace(' + json.dumps(target) + '+location.search+' + fragment + ');'
    fallback = target + default_hash
    return '<!doctype html><html lang="' + ('zh-CN' if lang == 'zh' else lang) + '" data-compatibility-redirect><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>' + escape(title) + ' | LocalTour China</title><link rel="canonical" href="https://localtourchina.com' + target + '"><script>' + script + '</script></head><body><main><h1>' + escape(title) + '</h1><p><a href="' + fallback + '">' + escape(action) + '</a></p><noscript><p>' + escape(note) + '</p></noscript></main></body></html>'
