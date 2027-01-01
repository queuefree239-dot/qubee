alter table public.businesses add column if not exists owner_photo text;

create or replace function public.set_owner_photo(url text)
returns void language sql security definer set search_path = public as $$
  update public.businesses set owner_photo = url
  where owner = auth.uid()
    and url like 'https://iiazdauhtouuqdfowmvm.supabase.co/storage/v1/object/public/photos/%';
$$;

revoke execute on function public.set_owner_photo(text) from public, anon;
grant execute on function public.set_owner_photo(text) to authenticated;
