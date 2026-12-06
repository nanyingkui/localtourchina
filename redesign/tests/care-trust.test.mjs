import test from 'node:test';
import assert from 'node:assert/strict';
import {renderCarePrivacy} from '../care/privacy.mjs';
import {renderCarePage} from '../care/render.mjs';

test('Care privacy identifies the same operator in both languages without routing medical intake to travel terms', () => {
  for (const language of ['ko','zh']) {
    const html = renderCarePrivacy(language);
    const home = language === 'zh' ? '/care/zh/' : '/care/';
    assert.ok(html.includes(`href="${home}"`));
    assert.ok(html.includes(`href="https://localtourchina.com${home}privacy/"`));
    assert.match(html, /로컬투어차이나/);
    assert.match(html, /696-34-01557/);
    assert.match(html, /Supabase Pte\. Ltd\./);
    assert.match(html, /90/);
    assert.doesNotMatch(html, /张家界湘西国际旅行社有限公司|type="file"|<form|<script|google-analytics|googletagmanager|access_token/);
    const landing = renderCarePage(language);
    assert.ok(landing.includes(`href="${home}privacy/"`));
    assert.ok(!landing.includes('href="/privacy.html"'));
    assert.ok(!landing.includes('href="/zh/privacy.html"'));
  }
});

test('public Care keeps personal documents out of the first request and retains the single approved chat destination', () => {
  for (const language of ['ko','zh']) {
    const html = renderCarePage(language);
    const form = html.match(/<form id="care-request-form"[\s\S]*?<\/form>/)?.[0];
    assert.ok(form);
    assert.match(form, /id="care-request-arrival"/);
    assert.match(form, /id="care-request-departure"/);
    assert.match(form, /id="care-request-trip-unknown"/);
    assert.doesNotMatch(form, /type="file"|name="(?:passport|customer_name|email|medical|hotel|phone)"/);
    for (const [,href] of html.matchAll(/href="([^\"]*kakao[^\"]*)"/g)) assert.equal(href, 'https://pf.kakao.com/_hvrmn/chat');
    assert.doesNotMatch(html, /supplier[_ -]?cost|purchase[_ -]?cost|profit[_ -]?margin|供应成本|采购成本|利润率/i);
    assert.match(html, /id="delivery"/);
    assert.match(html, /id="faq"/);
  }
});
