-- Keep party limits consistent with the editor, including concurrent invitation changes.
create or replace function public.wedding_reply(site text, submission uuid, guest_name text, coming boolean, party int, note text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  target uuid;
  party_limit integer;
begin
  select id,coalesce((invitation->>'rsvpLimit')::integer,20) into target,party_limit from public.weddings
    where slug=site and published and (invitation->'order') ? 'rsvp' for update;
  if target is null then return 'closed'; end if;
  if exists(select 1 from public.wedding_responses where wedding_id=target and request_id=submission) then
    return 'ok';
  end if;
  if party > party_limit then return 'limit'; end if;
  if (select count(*) from public.wedding_responses
      where wedding_id=target and created_at > now() - interval '1 minute') >= 60 then
    return 'busy';
  end if;
  insert into public.wedding_responses (wedding_id,request_id,name,attending,guests,message)
    values(target,submission,guest_name,coming,party,note);
  return 'ok';
end;
$$;
revoke all on function public.wedding_reply(text,uuid,text,boolean,int,text) from public, anon, authenticated;
grant execute on function public.wedding_reply(text,uuid,text,boolean,int,text) to service_role;
