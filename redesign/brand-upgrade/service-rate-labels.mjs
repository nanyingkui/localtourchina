// Use the same published service units as the guide and online support forms.
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('../../catalog-site/catalog.json',import.meta.url),'utf8'));

export function guideRate(lang){
  const p=catalog['local-guide'].pricing;
  const price='₩'+p.standard_daily_krw.toLocaleString('en-US');
  return {
    ko:`한국어 가이드 1명 · ${p.included_hours}시간 ${price}`,
    zh:`1位韩语导游 · ${p.included_hours}小时 ${price}`,
    en:`One Korean-speaking guide · ${price} for ${p.included_hours} hours`,
  }[lang];
}

export function supportRate(lang){
  const p=catalog['online-guide'].pricing;
  const price='₩'+p.price.toLocaleString('en-US');
  return {
    ko:`한 팀 ${price} · 최대 ${p.max_days}일`,
    zh:`每团 ${price} · 最长${p.max_days}天`,
    en:`${price} per group · up to ${p.max_days} days`,
  }[lang];
}
