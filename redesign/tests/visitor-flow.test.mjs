import test from 'node:test';
import assert from 'node:assert/strict';
import {farePicker} from '../brand-upgrade/fare-picker.mjs';
import {getPlan,DURATION_IDS,TIER_IDS} from '../brand-upgrade/product-range-data.mjs';
import {serviceShortcuts} from '../brand-upgrade/journey-navigation.mjs';
import {renderServicesHub,shortTrips,shortTripPath} from '../brand-upgrade/services-hub.mjs';

for (const language of ['ko','zh','en']) {
  test(language+' prices combine duration and tier in one control with the published fare',()=>{
    const html=farePicker(language);
    assert.deepEqual([...html.matchAll(/data-group-count="(\d+)"/g)].map(m=>Number(m[1])),Array.from({length:11},(_,i)=>i+1));
    assert.equal(html.match(/data-fare-tier="/g).length,9);
    for (const n of DURATION_IDS) for (const tier of TIER_IDS) {
      const plan=getPlan(language,n,tier);
      const selected=n===4 && tier==='select';
      assert.ok(html.includes(`data-fare-nights="${n}" data-fare-tier="${tier}" aria-pressed="${selected}" data-fare-label="${plan.title}">${plan.display.short}</button>`));
    }
    assert.ok(html.includes('data-copy-fallback hidden readonly'));
  });
  test(language+' common tasks point at localized controllers and all short trips have direct quote links',()=>{
    const prefix=language==='ko'?'/':'/'+language+'/';
    const links=[...serviceShortcuts(language).matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(links,['day-tours.html','airport-transfer.html#service-config','day-charter.html#service-config',
      language==='en'?'tickets.html#inquiry':'tickets.html#reservation',
      language==='ko'?'korean-guide.html#service-config':'local-guide.html#quote'].map(path=>prefix+path));
    const hub=renderServicesHub(language,{dayToursOnly:true});
    for (const trip of shortTrips) assert.ok(hub.includes(shortTripPath(language,trip.id)+'#quote'));
  });
}
