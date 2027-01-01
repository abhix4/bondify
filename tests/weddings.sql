-- Run after the migration in a disposable Supabase project.
begin;
do $$
declare
  owner uuid := gen_random_uuid();
  wedding uuid := gen_random_uuid();
  submission uuid := gen_random_uuid();
  address text := wedding::text;
begin
  if has_table_privilege('anon','public.weddings','SELECT')
     or has_table_privilege('authenticated','public.wedding_responses','SELECT')
     or has_function_privilege('anon','public.wedding_reply(text,uuid,text,boolean,integer,text)','EXECUTE')
  then raise exception 'unexpected client privileges'; end if;
  insert into auth.users(id) values(owner);
  insert into public.weddings(id,owner_id,revision,slug,title,invitation)
    values(wedding,owner,gen_random_uuid(),address,'Sample','{"theme":"goa","order":["rsvp"]}');
  if public.wedding_reply(address,submission,'Guest',true,3,'') <> 'ok'
     then raise exception 'reply failed'; end if;
  perform public.wedding_reply(address,submission,'Guest',true,3,'');
  if (select count(*) from public.wedding_responses where wedding_id=wedding) <> 1
     then raise exception 'reply was duplicated'; end if;
  begin
    insert into public.weddings(id,owner_id,revision,slug,title,invitation)
      values(gen_random_uuid(),owner,gen_random_uuid(),address,'Other','{"theme":"goa"}');
    raise exception 'duplicate slug accepted';
  exception when unique_violation then null;
  end;
  update public.weddings set invitation='{"theme":"goa","order":["rsvp"],"rsvpLimit":2}' where id=wedding;
  if public.wedding_reply(address,gen_random_uuid(),'Guest',true,3,'') <> 'limit'
     then raise exception 'party limit ignored'; end if;
  update public.weddings set published=false where id=wedding;
  if public.wedding_reply(address,gen_random_uuid(),'Guest',false,0,'') <> 'closed'
     then raise exception 'offline invitation accepted a reply'; end if;
  update public.weddings set published=true, invitation='{"theme":"goa","order":[]}' where id=wedding;
  if public.wedding_reply(address,gen_random_uuid(),'Guest',false,0,'') <> 'closed'
     then raise exception 'disabled form accepted a reply'; end if;
  delete from public.weddings where id=wedding;
  if exists(select 1 from public.wedding_responses where wedding_id=wedding)
    then raise exception 'orphaned replies'; end if;
end $$;
rollback;
