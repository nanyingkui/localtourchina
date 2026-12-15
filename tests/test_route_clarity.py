"""Regression checks for route summaries, complete day lists and fee conditions."""
import json
from pathlib import Path
import re
import sys
import unittest
from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'catalog-site'))
from catalog_registry import records
from journey_design import contents
from product_view import CATALOG
from route_clarity import highlights, package_fees
from storefront_view import product_path


def notebook_page(record, lang):
    return (ROOT / product_path(record, lang).lstrip('/')).read_text()


def notebook_data(html, script, assignment):
    """Read the JSON literal from the exact version of the script loaded by this page."""
    paths = re.findall(r'<script\b[^>]*\bsrc="(/assets/notebook/[^/"]+/' + re.escape(script) + r')"', html)
    path, = paths
    source = (ROOT / path.lstrip('/')).read_text()
    payload = re.split(re.escape(assignment) + r'\s*=\s*', source, maxsplit=1)[1]
    return json.JSONDecoder().raw_decode(payload)[0]


class DayLists(HTMLParser):
    def __init__(self):
        super().__init__()
        self.counts = []
        self.in_timeline = False

    def handle_starttag(self, tag, attrs):
        if tag == 'ol' and dict(attrs).get('class') == 'jd-timeline':
            self.in_timeline = True
            self.counts.append(0)
        if tag == 'li' and self.in_timeline:
            self.counts[-1] += 1

    def handle_endtag(self, tag):
        if tag == 'ol':
            self.in_timeline = False


class RouteClarityTests(unittest.TestCase):
    def test_every_package_and_language_has_distinct_highlights(self):
        catalog = records()
        packages = {key for key, r in catalog.items() if r['discovery']['group'] == 'packages'}
        # experience45 has a standalone notebook instead of the arrival-plan template.
        self.assertEqual(set(CATALOG), packages - {'experience45'})
        self.assertEqual(set(highlights()), set(CATALOG))
        for lang in ('ko', 'zh', 'en'):
            titles = {highlights()[key][lang][0] for key in CATALOG}
            html = notebook_page(catalog['experience45'], lang)
            focus, = re.findall(r'<div class="design-reasons"><p><b>([^<]+)</b>', html)
            self.assertTrue(focus.strip())
            self.assertEqual(len(titles | {focus}), len(packages))

    def test_notes_do_not_create_extra_days_or_break_plan_tabs(self):
        catalog = records()
        for key in CATALOG:
            record = catalog[key]
            for lang in ('ko', 'zh', 'en'):
                html = contents(record, lang)
                parser = DayLists()
                parser.feed(html)
                self.assertEqual(parser.counts, [len(p['days']) for p in record['plans']])
                for plan in record['plans']:
                    self.assertIn('id="plan-' + plan['key'] + '"', html)
                self.assertIn('class="day-route-row"', html)
                self.assertIn('class="day-note"', html)

    def test_experience45_route_and_daily_notes(self):
        record = records()['experience45']
        plan, = record['plans']
        self.assertEqual(plan['key'], 'late_night')
        self.assertEqual([day['code'] for day in plan['days']],
                         ['arrival', 'forest', 'hike', 'tianmen', 'canyon_airport'])
        self.assertEqual(record['pricing']['nights'], 4)
        routes = {
            'ko': ('공항.*호텔', '십리화랑.*백룡.*원가계.*천자산', '황석채.*금편계',
                   '커피.*천문산.*마사지', '황룡동.*대협곡.*공항'),
            'zh': ('机场.*酒店', '十里画廊.*百龙天梯.*袁家界.*天子山', '黄石寨.*金鞭溪',
                   '咖啡.*天门山.*按摩', '黄龙洞.*大峡谷.*机场'),
            'en': ('airport.*hotel', 'Ten-Mile Gallery.*Bailong.*Yuanjiajie.*Tianzi',
                   'Huangshizhai.*Golden Whip Stream', 'coffee.*Tianmen.*massage',
                   'Huanglong Cave.*Grand Canyon.*airport'),
        }
        for lang, stops in routes.items():
            with self.subTest(lang=lang):
                html = notebook_page(record, lang)
                days = re.findall(r'<section class="day" id="([^"]+)">(.*?)</section>', html, re.S)
                self.assertEqual([key for key, _ in days], ['d1', 'd2', 'd3', 'd4', 'd5'])
                for n, (_, day) in enumerate(days, 1):
                    label = {'ko': f'{n}일차', 'zh': f'第{n}天', 'en': f'Day {n}'}[lang]
                    self.assertIn(f'<p class="day-number">{label}</p>', day)
                    route, = re.findall(r'<p class="route">([^<]+)</p>', day)
                    self.assertRegex(route, stops[n - 1])
                    self.assertRegex(day, r'<div class="day-foot pad"><p><b>[^<]+</b><span>[^<]+')

    def test_experience45_quote_and_inclusions(self):
        record = records()['experience45']
        self.assertEqual(record['pricing']['policy'], 'quote_required')
        self.assertTrue(record['pricing']['requires_manual_review'])
        rates = record['pricing']['rates']
        self.assertEqual(set(rates), {'2', '3', '4', '5', '6'})
        scope = {
            'ko': {
                'conditions': ('남는 한 분의 객실도 포함', '별도 견적', '7명 이상', '변경 금액을 먼저 안내'),
                'included': ('시내 호텔 4박', '12회 식사', '마사지 80분 1회', '7종 중 5종 이용권'),
                'excluded': ('왕복 항공권', '도착일 식사', '서비스 연장', '공연·부용진·봉황고성'),
            },
            'zh': {
                'conditions': ('包含单独一人的客房', '需另行报价', '7人以上', '先说明费用变化'),
                'included': ('市区酒店4晚', '12餐', '1次80分钟', '7项选5项体验票'),
                'excluded': ('往返机票', '抵达当天餐食', '服务延长', '不含演出、芙蓉镇、凤凰'),
            },
            'en': {
                'conditions': ('remaining guest’s room is included', 'separate quotes', 'groups of 7+',
                               'priced before proceeding'),
                'included': ('4 nights', '12 meals', 'one 80-minute', '5 of 7 activities'),
                'excluded': ('Return flights', 'Arrival-day meals', 'extended services', 'Shows, Furong, Fenghuang'),
            },
        }
        for lang, terms in scope.items():
            with self.subTest(lang=lang):
                html = notebook_page(record, lang)
                self.assertIn('data-price45-scope', html)
                data = notebook_data(html, 'data.js', 'window.NotebookData')
                self.assertEqual(data['catalog']['experience45'], record)
                product = notebook_data(html, f'{lang}/product-45.js', 'const product')
                self.assertEqual(product['id'], record['id'])
                self.assertEqual(len(product['daily']), 5)
                self.assertEqual(product['rates'], {
                    n: {'perPerson': rate, 'total': int(n) * rate, 'rooms': (int(n) + 1) // 2}
                    for n, rate in rates.items()
                })
                for field, expected in terms.items():
                    items = product[field]
                    descriptions = items if field == 'conditions' else [text for _, text in items]
                    for term in expected:
                        self.assertIn(term, '\n'.join(descriptions))
                self.assertNotRegex(str(product['excluded']), r'单房差|싱글 차지|single supplement')

    def test_room_and_overtime_conditions_remain_explicit(self):
        for key in highlights():
            html = package_fees(records()[key], 'zh')
            included, excluded = html.split('<h2>不包含与另付费用</h2>')
            self.assertIn('余下1人的单独客房已计入', included)
            self.assertNotIn('单房差', excluded)
            self.assertIn('₩20,000／小时', excluded)
            self.assertIn('每日约10小时', excluded)
            self.assertIn('不足1小时', excluded)
            self.assertIn('80分钟按摩一次', included)

    def test_route_specific_scope_is_preserved(self):
        catalog = records()
        for key in ('trek34', 'trek45', 'trek56'):
            self.assertIn('晚到方案不含黄龙洞与大峡谷', package_fees(catalog[key], 'zh'))
        phoenix = package_fees(catalog['56fh'], 'zh')
        self.assertIn('最后一晚住凤凰', phoenix)
        self.assertIn('沱江夜游船', phoenix)
        self.assertIn('高铁及凤凰九景联票', phoenix.split('<h2>不包含与另付费用</h2>')[1])

    def test_embedded_catalogue_and_published_prices_are_unchanged(self):
        self.assertEqual(records(), json.loads((ROOT / 'customer-catalog.json').read_text()))


if __name__ == '__main__':
    unittest.main()
