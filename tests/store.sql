-- Run against a disposable, migrated DB as postgres.
begin;
do $$
declare
  buyer uuid:=gen_random_uuid();
  guest uuid:=gen_random_uuid();
  w uuid:=gen_random_uuid();
  o public.store_orders;
  duplicate public.store_orders;
  deadline timestamptz;
begin
  insert into auth.users(id) values (buyer);
  update public.store_prices set amount=49900,changed_by=buyer where sku='website:goa';
  if not exists(select from public.store_price_history where actor=buyer and old_amount=0 and new_amount=49900) then raise exception 'missing audit'; end if;
  begin
    insert into public.weddings(id,owner_id,revision,title,slug,invitation)
      values(w,buyer,gen_random_uuid(),'Test','test-unpaid','{"theme":"goa"}');
    raise exception 'unpaid site published';
  exception when others then if sqlerrm!='purchase required' then raise; end if; end;
  o:=public.store_reserve('website:goa',49900,'buyer@example.org',buyer,null,w);
  duplicate:=public.store_reserve('website:goa',49900,'buyer@example.org',buyer,null,w);
  if o.id<>duplicate.id then raise exception 'duplicate checkout'; end if;
  update public.store_orders set provider_order='order_test' where id=o.id;
  begin
    perform public.store_settle('order_test','pay_test',1,0);
    raise exception 'accepted wrong amount';
  exception when others then if sqlerrm!='payment mismatch' then raise; end if; end;
  o:=public.store_settle('order_test','pay_test',49900,0);
  if o.expires_at is not null then raise exception 'term started before publication'; end if;
  insert into public.weddings(id,owner_id,revision,title,slug,invitation)
    values(w,buyer,gen_random_uuid(),'Test','test-purchase','{"theme":"goa","order":["rsvp"]}') returning access_until into deadline;
  if deadline is distinct from now()+interval '12 months' then raise exception 'wrong expiry'; end if;
  update public.weddings set published=false where id=w;
  update public.weddings set published=true where id=w;
  if (select access_until from public.weddings where id=w) is distinct from deadline then raise exception 'term changed'; end if;
  perform public.store_settle('order_test','pay_test',49900,49900);
  o:=public.store_settle('order_test','pay_test',49900,0);
  if o.refunded<>49900 or (select published from public.weddings where id=w) then raise exception 'refund reversed'; end if;
  if public.wedding_reply('test-purchase',guest,'Test',true,1,'')<>'closed' then raise exception 'RSVP after refund'; end if;
  update public.store_prices set amount=4900,changed_by=buyer where sku='biodata:heirloom';
  o:=public.store_reserve('biodata:heirloom',4900,'buyer@example.org',null,'guest-a',null);
  duplicate:=public.store_reserve('biodata:heirloom',4900,'buyer@example.org',null,'guest-b',null);
  if o.id=duplicate.id then raise exception 'guest crossover'; end if;
  if has_table_privilege('anon','public.store_orders','SELECT') or has_table_privilege('authenticated','public.store_prices','UPDATE') or has_function_privilege('anon','public.store_settle(text,text,int,int)','EXECUTE') then raise exception 'public write or read'; end if;
end $$;
rollback;
