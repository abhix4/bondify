-- Access is via server handlers only. Run after both wedding migrations.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('template-editions','template-editions',false,1200000,array['image/webp']);

create table public.store_prices (
  edition uuid unique,
  sku text primary key,
  amount integer not null default 0 check (amount = 0 or amount between 100 and 10000000),
  changed_by uuid,
  updated_at timestamptz not null default now()
);
insert into public.store_prices(sku) values
('website:phulkari'),
('website:chandni'),
('website:palmgrove'),
('website:rajwada'),
('website:gulmohar'),
('website:editorial'),
('website:shubh'),
('website:kerala'),
('website:kolkata'),
('website:mehfil'),
('website:bollywood'),
('website:letter'),
('website:haldi'),
('website:himalayan'),
('website:mandap'),
('website:lotus'),
('website:storybook'),
('website:saanjh'),
('website:gulab'),
('website:shikara'),
('website:filmy'),
('website:noor'),
('website:mayil'),
('website:goa'),
('website:sangeet'),
('website:muhurtham'),
('website:jaipur'),
('website:baraat'),
('website:pichwai'),
('website:pheras'),
('website:udaipur'),
('website:genda'),
('website:romance'),
('biodata:heirloom'),
('biodata:jharokha'),
('biodata:bagru'),
('biodata:pichwai'),
('biodata:palace'),
('biodata:kolam'),
('biodata:kamal'),
('biodata:genda'),
('biodata:kantha'),
('biodata:kasavu'),
('biodata:basic'),
('biodata:floral-lily'),
('biodata:goth-border'),
('biodata:floral-border'),
('biodata:border3'),
('biodata:floral-lily-2'),
('biodata:bottom-flower'),
('biodata:petals'),
('biodata:flowers-border'),
('biodata:flowers-border2'),
('biodata:christmas'),
('biodata:minimal-flower'),
('biodata:mayura'),
('biodata:deccan'),
('biodata:nalini'),
('biodata:sweetpea'),
('biodata:malabar'),
('biodata:utsav'),
('biodata:gatsby'),
('biodata:chandni'),
('biodata:indigo'),
('biodata:terracotta'),
('video:bengali'),
('video:sikh'),
('video:tamil'),
('video:awadhi'),
('video:pinky-promise'),
('video:vrindavan'),
('video:mor-mahal'),
('video:sandstone'),
('video:pushpanjali'),
('video:rose-post'),
('video:hill-road'),
('video:platform'),
('video:rangoli-dance'),
('video:post-delivered'),
('video:tulsi-aangan'),
('video:kankotri'),
('video:haldi-noon'),
('video:jaipur'),
('video:jodhpur'),
('video:goan'),
('video:telugu'),
('video:marathi'),
('video:meitei'),
('video:gujarati'),
('video:malayali'),
('video:agni-pheras'),
('video:chitrakatha'),
('video:ganesh-yatra'),
('video:gulabi-talab'),
('video:varmala'),
('video:pranam'),
('video:shubh-vivah'),
('video:mangal-kalash'),
('video:kashmiri'),
('video:maithil'),
('video:khasi'),
('video:rajasthani'),
('video:assamese'),
('video:parsi'),
('video:mappila'),
('video:delhi'),
('video:amber-ghodi'),
('video:pichola'),
('video:goa-scooter'),
('video:mysore'),
('video:vows'),
('video:mirror'),
('video:palace'),
('video:lotus'),
('video:santal'),
('video:kannada'),
('video:jain'),
('video:ladakhi'),
('video:syrian'),
('video:gond'),
('video:odia'),
('video:bene'),
('video:dal'),
('video:mandawa'),
('video:thar'),
('video:kumarakom'),
('video:awadh'),
('video:chettinad'),
('video:party'),
('video:home'),
('video:moon'),
('video:garden'),
('video:kumaoni'),
('video:kodava'),
('video:sindhi'),
('video:buddhist'),
('video:pandit'),
('video:kangra'),
('video:ganga'),
('video:snowfall'),
('video:kutch'),
('video:chandni-ride'),
('video:island'),
('video:amber-doli'),
('video:panjim'),
('video:road'),
('video:bloom'),
('video:sunset'),
('video:letter'),
('video:mandap'),
('video:mountain'),
('video:mysore-royale'),
('video:kashmir'),
('video:peacock'),
('video:sonar'),
('video:alleppey'),
('video:lucknow'),
('video:madurai'),
('video:kashi'),
('video:cedar'),
('video:bhuj'),
('video:gulab'),
('video:mehfil-record'),
('video:patang');

create table public.store_price_history (
  sku text not null references public.store_prices,
  actor uuid not null,
  old_amount integer not null,
  new_amount integer not null,
  changed_at timestamptz not null default now()
);
create function public.store_audit_price() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  insert into public.store_price_history values
    (new.sku, new.changed_by, old.amount, new.amount, now());
  return new;
end $$;
create trigger record_price before update of amount on public.store_prices
for each row when (old.amount is distinct from new.amount)
execute function public.store_audit_price();

-- The captured order is also the right to use that SKU. No second write can be lost.
create table public.store_orders (
  id uuid primary key default gen_random_uuid(),
  sku text not null references public.store_prices,
  email text not null,
  owner_id uuid,
  guest_hash text,
  site uuid,
  amount integer not null check(amount>0),
  provider_order text unique,
  payment text unique,
  refunded integer not null default 0 check(refunded between 0 and amount),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  receipt_at timestamptz,
  delivered_at timestamptz,
  expires_at timestamptz,
  checked_at timestamptz,
  failed_at timestamptz,
  check ((site is not null) = (sku like 'website:%')),
  check (site is null or owner_id is not null),
  check (owner_id is not null or guest_hash is not null),
  check ((paid_at is null) = (payment is null))
);
create index store_orders_email on public.store_orders(email,sku);
create index store_orders_guest on public.store_orders(guest_hash,sku);
create index store_orders_site on public.store_orders(owner_id,site,sku);
create index store_orders_created on public.store_orders(created_at desc);
alter table public.store_prices enable row level security;
alter table public.store_price_history enable row level security;
alter table public.store_orders enable row level security;
revoke all on public.store_prices,public.store_price_history,public.store_orders from public, anon, authenticated;
grant select,insert,update on public.store_prices,public.store_orders to service_role;
grant select,insert on public.store_price_history to service_role;

-- Serialize repeated taps across tabs. Never return a stranger's order on an email match.
create function public.store_reserve(item text, quoted int, buyer text, account uuid, browser text, project uuid)
returns public.store_orders language plpgsql set search_path='' as $$
declare
  result public.store_orders;
  price int;
begin
  perform pg_advisory_xact_lock(hashtextextended(coalesce(account::text,browser),0));
  select amount into price from public.store_prices where sku=item for share;
  if price is null or price=0 or price<>quoted then raise exception 'price changed'; end if;
  select * into result from public.store_orders
    where sku=item and email=buyer and site is not distinct from project
      and owner_id is not distinct from account and guest_hash is not distinct from browser
      and ((paid_at is null and amount=price and created_at>now()-interval '24 hours'
            and (provider_order is not null or created_at>now()-interval '45 seconds'))
        or (paid_at is not null and refunded<amount and (expires_at is null or expires_at>now())))
    order by paid_at desc nulls last,created_at desc limit 1;
  if found then return result; end if;
  if (select count(*) from public.store_orders
      where (email=buyer or guest_hash=browser or owner_id=account)
      and created_at>now()-interval '10 minutes') >= 15 then raise exception 'rate limited'; end if;
  insert into public.store_orders(sku,email,owner_id,guest_hash,site,amount)
    values(item,buyer,account,browser,project,price) returning * into result;
  return result;
end $$;

-- Replays and older provider responses cannot reset a refund or change payment identity.
create function public.store_settle(provider text, charge text, paid int, returned int)
returns public.store_orders language plpgsql set search_path='' as $$
declare result public.store_orders;
begin
  update public.store_orders set payment=charge,paid_at=coalesce(paid_at,now()),
    refunded=greatest(refunded,returned),checked_at=now(),failed_at=null
    where provider_order=provider and amount=paid and (payment is null or payment=charge)
    returning * into result;
  if not found then raise exception 'payment mismatch'; end if;
  if result.site is not null and result.refunded=result.amount then
    update public.weddings set published=false where id=result.site and store_order=result.id;
  end if;
  return result;
end $$;
revoke all on function public.store_reserve(text,int,text,uuid,text,uuid), public.store_settle(text,text,int,int) from public,anon,authenticated;
grant execute on function public.store_reserve(text,int,text,uuid,text,uuid), public.store_settle(text,text,int,int) to service_role;

alter table public.weddings add column free_theme text, add column store_order uuid references public.store_orders,
  add column access_until timestamptz;
update public.weddings set free_theme=invitation->>'theme';

-- Repeat the server's preflight in the write transaction. Only a successful first
-- publication starts the term. Editing, unpublishing and republishing never extend it.
create function public.store_publish() returns trigger language plpgsql set search_path='' as $$
declare
  item text := 'website:' || (new.invitation->>'theme');
  grant_id uuid;
  price integer;
begin
  if not new.published then return new; end if;
  select amount into price from public.store_prices where sku=item for share;
  if price is null then raise exception 'unknown theme'; end if;
  if price=0 and tg_op='INSERT' then new.free_theme:=new.invitation->>'theme'; end if;
  if price=0 or new.free_theme=new.invitation->>'theme' then
    new.store_order:=null;
    new.access_until:=null;
    return new;
  end if;
  select id into grant_id from public.store_orders
    where sku=item and site=new.id and owner_id=new.owner_id and refunded<amount
      and paid_at is not null and (expires_at is null or expires_at>now())
    order by paid_at desc limit 1 for update;
  if not found then raise exception 'purchase required'; end if;
  update public.store_orders set delivered_at=coalesce(delivered_at,now()),
      expires_at=coalesce(expires_at,now()+interval '12 months')
    where id=grant_id returning expires_at into new.access_until;
  new.store_order:=grant_id;
  return new;
end $$;
create trigger enforce_website before insert or update of invitation,published on public.weddings
for each row execute function public.store_publish();

-- Keep the previous RSVP validation and lock, adding a term check under that same lock.
alter function public.wedding_reply(text,uuid,text,boolean,int,text) rename to wedding_reply_unexpired;
create function public.wedding_reply(site text, submission uuid, guest_name text, coming boolean, party int, note text)
returns text language plpgsql set search_path='' as $$
begin
  perform 1 from public.weddings where slug=site and published
    and (access_until is null or access_until>now()) for update;
  if not found then return 'closed'; end if;
  return public.wedding_reply_unexpired(site,submission,guest_name,coming,party,note);
end $$;
revoke all on function public.wedding_reply(text,uuid,text,boolean,int,text) from public,anon,authenticated;
grant execute on function public.wedding_reply(text,uuid,text,boolean,int,text) to service_role;


create function public.store_sales()
returns table(sku text, orders bigint, gross bigint, refunds bigint, awaiting bigint)
language sql stable set search_path='' as $$
  select sku,count(*),sum(amount),sum(refunded),
    count(*) filter(where delivered_at is null and refunded<amount)
  from public.store_orders where paid_at is not null group by sku
$$;
revoke all on function public.store_sales() from public,anon,authenticated;
grant execute on function public.store_sales() to service_role;
