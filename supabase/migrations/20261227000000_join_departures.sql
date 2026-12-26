-- Only explicitly enrolled entries on existing orders count. No new order store.
create or replace function ltc_private.join_departures_2027()
returns jsonb language sql stable security definer
set search_path = ''
as $func$
  with ctx as (
    select (now() at time zone 'Asia/Shanghai')::date today,
      case when auth.uid() is null then false else coalesce(public.is_admin(),false) end staff
  ), eligible as (
    select j.key route,j.value->>'date' as day,
           case when j.value->>'pax' ~ '^[1-9][0-9]?$' then (j.value->>'pax')::int end pax,
           coalesce(j.value->'open' = 'true'::jsonb,false) can_list
    from public.inquiries i cross join lateral jsonb_each(
      case when jsonb_typeof(i.admin_data->'join_2027')='object' then i.admin_data->'join_2027' else '{}'::jsonb end
    ) j
    where i.service in ('daytour','combo','guide') and i.status='confirmed'
      and i.supplier_confirmed is true and i.crm_stage is distinct from 'closed'
      and nullif(i.admin_data->>'archived_at','') is null
      and not (i.admin_data ? 'release_qa')
      and not public.crm_inquiry_is_test(i.customer_name,i.contact,i.admin_data)
      and (i.payment_received is true or not jsonb_typeof(i.admin_data->'payments')='array'
           or i.admin_data->'payments' is null or i.admin_data->'payments'='[]'::jsonb)
      and j.key in ('forest','tianmen','canyon','furong')
      and (j.value->>'date') ~ '^2027-((0[13578]|1[02])-(0[1-9]|[12][0-9]|3[01])|(0[469]|11)-(0[1-9]|[12][0-9]|30)|02-(0[1-9]|1[0-9]|2[0-8]))$'
  ), counts as (
    select route,day,sum(pax) as pax,
      bool_and(can_list and pax is not null) and sum(pax)>=2
      and day >= to_char(ctx.today+case route when 'furong' then 7 else 2 end,'YYYY-MM-DD') ready
    from eligible cross join ctx where day>=to_char(ctx.today,'YYYY-MM-DD')
    group by route,day,ctx.today having sum(pax)>0
  ), ranked as (
    select *, ready and row_number() over(partition by route,ready order by day)<=3 listed from counts
  )
  select jsonb_build_object('today',ctx.today,'tours',coalesce((
    select jsonb_agg(jsonb_build_object('route',route,'day',day,'pax',pax,'listed',listed) order by day,route)
    from ranked where listed or ctx.staff
  ),'[]'::jsonb)) from ctx;
$func$;
revoke all on function ltc_private.join_departures_2027() from public,anon,authenticated;
grant execute on function ltc_private.join_departures_2027() to anon,authenticated;
create or replace function public.ltc_join_2027()
returns jsonb language sql stable security invoker set search_path = ''
as $func$ select ltc_private.join_departures_2027() $func$;
revoke all on function public.ltc_join_2027() from public,anon,authenticated;
grant execute on function public.ltc_join_2027() to anon,authenticated;
notify pgrst, 'reload schema';
