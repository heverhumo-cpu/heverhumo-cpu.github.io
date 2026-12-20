create table if not exists public.user_progress_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id text not null check (length(event_id) between 1 and 300),
  xp integer not null check (xp between 1 and 10000),
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

alter table public.user_progress_events enable row level security;

drop policy if exists user_progress_events_select_own on public.user_progress_events;
create policy user_progress_events_select_own
  on public.user_progress_events for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists user_progress_events_insert_own on public.user_progress_events;
create policy user_progress_events_insert_own
  on public.user_progress_events for insert to authenticated
  with check ((select auth.uid()) = user_id);

revoke all privileges on table public.user_progress_events from anon, authenticated;
grant select, insert on table public.user_progress_events to authenticated;

create or replace function public.cze_merge_progress_jsonb(p_left jsonb, p_right jsonb)
returns jsonb
language plpgsql
immutable
set search_path = pg_catalog, public
as $$
declare
  v_result jsonb;
  v_key text;
  v_left jsonb;
  v_right jsonb;
begin
  if p_left is null then return p_right; end if;
  if p_right is null then return p_left; end if;

  if jsonb_typeof(p_left) = 'object' and jsonb_typeof(p_right) = 'object' then
    v_result := '{}'::jsonb;
    for v_key in
      select key from jsonb_object_keys(p_left) as left_keys(key)
      union
      select key from jsonb_object_keys(p_right) as right_keys(key)
    loop
      v_left := p_left -> v_key;
      v_right := p_right -> v_key;
      if p_left ? v_key and p_right ? v_key then
        v_result := v_result || jsonb_build_object(
          v_key, public.cze_merge_progress_jsonb(v_left, v_right)
        );
      elsif p_left ? v_key then
        v_result := v_result || jsonb_build_object(v_key, v_left);
      else
        v_result := v_result || jsonb_build_object(v_key, v_right);
      end if;
    end loop;
    return v_result;
  end if;

  if jsonb_typeof(p_left) = 'array' and jsonb_typeof(p_right) = 'array' then
    select coalesce(jsonb_agg(value order by first_seen), '[]'::jsonb)
      into v_result
    from (
      select value, min(position) as first_seen
      from (
        select value, ordinality as position
        from jsonb_array_elements(p_left) with ordinality
        union all
        select value, 1000000000 + ordinality as position
        from jsonb_array_elements(p_right) with ordinality
      ) items
      group by value
    ) unique_items;
    return v_result;
  end if;

  if jsonb_typeof(p_left) = 'number' and jsonb_typeof(p_right) = 'number' then
    return to_jsonb(greatest((p_left #>> '{}')::numeric, (p_right #>> '{}')::numeric));
  end if;

  if jsonb_typeof(p_left) = 'boolean' and jsonb_typeof(p_right) = 'boolean' then
    return to_jsonb((p_left = 'true'::jsonb) or (p_right = 'true'::jsonb));
  end if;

  return p_right;
end;
$$;

create or replace function public.sync_user_progress(
  p_progress jsonb,
  p_events jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid := auth.uid();
  v_remote jsonb := '{}'::jsonb;
  v_merged jsonb;
  v_item jsonb;
  v_event_id text;
  v_event_xp integer;
  v_pending_xp bigint := 0;
  v_added_xp bigint := 0;
  v_inserted_xp integer;
  v_local_xp bigint := 0;
  v_remote_xp bigint := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_progress is null or jsonb_typeof(p_progress) <> 'object' then
    raise exception 'Progress must be a JSON object';
  end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then
    raise exception 'Events must be a JSON array';
  end if;

  if coalesce(p_progress ->> 'xp', '') ~ '^[0-9]+$' then
    v_local_xp := (p_progress ->> 'xp')::bigint;
  end if;

  insert into public.user_progress (user_id, progress, updated_at)
  values (v_user_id, '{}'::jsonb, now())
  on conflict (user_id) do nothing;

  select progress into v_remote
  from public.user_progress
  where user_id = v_user_id
  for update;

  if coalesce(v_remote ->> 'xp', '') ~ '^[0-9]+$' then
    v_remote_xp := (v_remote ->> 'xp')::bigint;
  end if;

  for v_item in
    select event_value
    from (
      select distinct on (event_value ->> 'id') event_value, ordinality
      from jsonb_array_elements(p_events) with ordinality as supplied(event_value, ordinality)
      order by event_value ->> 'id', ordinality
    ) distinct_events
    order by ordinality
  loop
    if jsonb_typeof(v_item) <> 'object'
      or jsonb_typeof(v_item -> 'id') <> 'string'
      or length(v_item ->> 'id') not between 1 and 300
      or coalesce(v_item ->> 'xp', '') !~ '^[0-9]+$'
    then
      raise exception 'Invalid XP event';
    end if;

    v_event_id := v_item ->> 'id';
    v_event_xp := (v_item ->> 'xp')::integer;
    if v_event_xp < 1 or v_event_xp > 10000 then
      raise exception 'Invalid XP event amount';
    end if;

    v_pending_xp := v_pending_xp + v_event_xp;

    insert into public.user_progress_events (user_id, event_id, xp)
    values (v_user_id, v_event_id, v_event_xp)
    on conflict (user_id, event_id) do nothing
    returning xp into v_inserted_xp;

    if found then
      v_added_xp := v_added_xp + v_inserted_xp;
    end if;
  end loop;

  v_merged := public.cze_merge_progress_jsonb(v_remote, p_progress);
  v_merged := jsonb_set(
    v_merged,
    '{xp}',
    to_jsonb(greatest(v_remote_xp, greatest(0, v_local_xp - v_pending_xp)) + v_added_xp),
    true
  );

  update public.user_progress
  set progress = v_merged, updated_at = now()
  where user_id = v_user_id;

  return v_merged;
end;
$$;

revoke all on function public.cze_merge_progress_jsonb(jsonb, jsonb) from public, anon;
grant execute on function public.cze_merge_progress_jsonb(jsonb, jsonb) to authenticated;

revoke all on function public.sync_user_progress(jsonb, jsonb) from public, anon;
grant execute on function public.sync_user_progress(jsonb, jsonb) to authenticated;
