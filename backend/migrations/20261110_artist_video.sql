-- Extensão aditiva do armazenamento de mídia; não executar o bootstrap legado.
-- Revisar e aplicar manualmente depois de confirmar a migration artist_profile.
begin;

alter table public.artist_media drop constraint if exists artist_media_kind_check;
alter table public.artist_media add constraint artist_media_kind_check
  check (kind in ('photo','gallery','portfolio','video'));
alter table public.artist_media drop constraint if exists artist_media_mime_check;
alter table public.artist_media add constraint artist_media_mime_check
  check (mime in ('image/webp','application/pdf','video/mp4','video/webm'));

update storage.buckets
set allowed_mime_types = (
  select array_agg(distinct mime)
  from unnest(coalesce(allowed_mime_types, array[]::text[]) ||
    array['image/webp','application/pdf','video/mp4','video/webm']) as allowed(mime)
)
where id = 'artist-media';

create or replace function public.attach_artist_media(p_artist_id bigint, p_rows jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare kind_name text; current_count integer; new_count integer;
begin
  perform 1 from public.artistas where id=p_artist_id for update;
  if not found then raise exception 'artist_not_found'; end if;
  if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows)>11 then
    raise exception 'invalid_media_batch'; end if;
  foreach kind_name in array array['photo','gallery','portfolio','video'] loop
    select count(*) into current_count from public.artist_media
      where artist_id=p_artist_id and kind=kind_name;
    select count(*) into new_count from jsonb_array_elements(p_rows) r
      where r->>'kind'=kind_name;
    if current_count + new_count > (case when kind_name = 'gallery' then 8 else 1 end) then
      raise exception 'media_limit';
    end if;
  end loop;
  if exists(select 1 from jsonb_array_elements(p_rows) r
      where (r->>'artist_id')::bigint<>p_artist_id
      or r->>'object_path' not like 'artistas/'||p_artist_id||'/%'
      or (r->>'thumbnail_path' is not null
          and r->>'thumbnail_path' not like 'artistas/'||p_artist_id||'/%')) then
    raise exception 'invalid_media_owner';
  end if;
  insert into public.artist_media(id,artist_id,kind,object_path,thumbnail_path,name,mime,size,width,height)
    select id,artist_id,kind,object_path,thumbnail_path,name,mime,size,width,height
    from jsonb_to_recordset(p_rows) as x(id uuid,artist_id bigint,kind text,object_path text,
      thumbnail_path text,name text,mime text,size integer,width integer,height integer);
  update public.artistas set foto_url='/artistas/'||p_artist_id||'/arquivos/'||(r->>'id')||'?thumbnail=1'
    from jsonb_array_elements(p_rows) r
    where public.artistas.id=p_artist_id and r->>'kind'='photo';
end $$;

commit;
