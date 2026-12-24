// The tiers differ in both stops and services. Keep this summary next to the
// chosen fare and use the same terms on the itinerary and enquiry screens.
export function tripScope(lang, nights, tier, pack, shared, upgrades) {
  const t=(ko,zh,en)=>({ko,zh,en})[lang];
  const route = nights===3
    ? t('천문산과 삼림공원을 하루씩, 마지막 날은 늦은 항공편 기준이에요.','天门山和森林公园各一天，末日行程按晚班机安排。','One day each at Tianmen and the Forest Park. The last day assumes a late flight.')
    : nights===4
      ? (pack ? t('황석채와 금편계에 보봉호 유람선까지 포함해요.','黄石寨、金鞭溪，另含宝峰湖游船。','Huangshizhai, Golden Whip Stream and a Baofeng Lake cruise.')
              : t('황석채와 금편계를 여유롭게 둘러봐요. 보봉호는 클래식에만 들어가요.','黄石寨和金鞭溪慢慢走。宝峰湖游船仅经典档包含。','More time at Huangshizhai and Golden Whip Stream. Only Classic includes the lake cruise.'))
      : (pack ? t('보봉호에서 배를 타고, 다른 날엔 부용진 야경을 봐요.','含宝峰湖游船和芙蓉镇夜游，分两天安排。','Enjoy a Baofeng Lake cruise and an evening in Furong on separate days.')
              : t('황석채를 본 뒤 여유로운 오후, 다른 날엔 부용진 야경을 즐겨요. 보봉호 유람선은 클래식에만 포함돼요.','黄石寨后留出轻松的下午，另一天看芙蓉镇夜景。宝峰湖游船仅经典档包含。','A slower afternoon after Huangshizhai and an evening in Furong on another day. Only Classic includes the lake cruise.'));
  const benefits=upgrades.filter(i=>['meals','show','massage'].includes(i.key)).map(i=>i.title);
  const included = [shared[0],shared[1],shared[2],...benefits].join(' · ');
  const separate=t('항공권, 비자, 여행자보험, 개인 경비와 별도로 요청한 선택 항목','机票、签证、旅行保险、个人消费及另选项目','Flights, visas, travel insurance, personal spending and optional extras');
  const check=t('성수기, 아동, 1인실은 별도 견적이에요. 객실과 조식, 날짜별 식사와 입장권, 귀국편 시간에 맞춰 총액을 확인해요.',
    '旺季、儿童、单人房需另核。按返程航班、房型和早餐、每日餐次及票种确认总价。',
    'Peak dates, children and single rooms need a separate quote. Confirm rooms, breakfast, daily meals, tickets and return flight time.');
  const change=pack ? pack.senior : t('특식은 포함된 식사를 바꿔요. 객실은 자동으로 업그레이드되지 않아요.','升级餐替换原有正餐，酒店房型不自动升级。','Upgraded meals replace included meals. Room upgrades are separate.');
  return {route,heading:t('포함 내역과 따로 드는 비용','包含哪些，哪些另付','What’s included and what costs extra'),
   rows:[[t('포함','包含','Included'),included],[t('별도','另付','Extra'),separate],
    [t('예약 전 확인','预订前确认','Before booking'),check],
    [pack?t('만 60세 이상','满60岁','Ages 60+'):t('업그레이드','升级规则','Upgrades'),change]]};
}
