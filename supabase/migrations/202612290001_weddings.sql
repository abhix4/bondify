-- Next.js verifies the owner with Supabase Auth before accessing these tables.
-- Only the server role has direct access, including for published invitations.
create table public.weddings (
  id uuid primary key,
  owner_id uuid not null references auth.users on delete cascade,
  revision uuid not null,
  slug text unique not null check (char_length(slug) between 3 and 60 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  invitation jsonb not null,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index weddings_owner on public.weddings(owner_id);
create table public.wedding_responses (
  wedding_id uuid not null references public.weddings on delete cascade,
  request_id uuid not null,
  name text not null check (char_length(name) between 1 and 100),
  attending boolean not null,
  guests int not null check ((attending and guests between 1 and 20) or (not attending and guests=0)),
  message text not null check (char_length(message)<=500),
  created_at timestamptz not null default now(),
  primary key(wedding_id,request_id)
);
create index wedding_response_dates on public.wedding_responses(wedding_id,created_at);
alter table public.weddings enable row level security;
alter table public.wedding_responses enable row level security;
revoke all on public.weddings, public.wedding_responses from public, anon, authenticated;
grant select,insert,update,delete on public.weddings,public.wedding_responses to service_role;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('wedding-photos','wedding-photos',false,300000,array['image/webp']);

-- Serialize replies with edits and unpublishing. A retried submission counts once.
create function public.wedding_reply(site text, submission uuid, guest_name text, coming boolean, party int, note text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  target uuid;
begin
  select id into target from public.weddings
    where slug=site and published and (invitation->'order') ? 'rsvp' for update;
  if target is null then return 'closed'; end if;
  if exists(select 1 from public.wedding_responses where wedding_id=target and request_id=submission) then
    return 'ok';
  end if;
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
