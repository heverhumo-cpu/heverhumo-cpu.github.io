do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'user_progress'
  ) then
    alter publication supabase_realtime add table public.user_progress;
  end if;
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
  v_remote_progress jsonb := '{}'::jsonb;
  v_local_progress jsonb := '{}'::jsonb;
  v_merged_progress jsonb;
  v_item jsonb;
  v_event_id text;
  v_event_xp integer;
  v_pending_xp bigint := 0;
  v_added_xp bigint := 0;
  v_inserted_xp integer;
  v_local_xp bigint := 0;
  v_remote_xp bigint := 0;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_progress is null or jsonb_typeof(p_progress) <> 'object' then raise exception 'Progress must be a JSON object'; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then raise exception 'Events must be a JSON array'; end if;

  if jsonb_typeof(p_progress -> 'cze-amigo-progress-v1') = 'string' then
    begin
      v_local_progress := (p_progress ->> 'cze-amigo-progress-v1')::jsonb;
    exception when others then
      v_local_progress := '{}'::jsonb;
    end;
  end if;

  insert into public.user_progress (user_id, progress, updated_at)
  values (v_user_id, '{}'::jsonb, now())
  on conflict (user_id) do nothing;

  select progress into v_remote
  from public.user_progress
  where user_id = v_user_id
  for update;

  if jsonb_typeof(v_remote -> 'cze-amigo-progress-v1') = 'string' then
    begin
      v_remote_progress := (v_remote ->> 'cze-amigo-progress-v1')::jsonb;
    exception when others then
      v_remote_progress := '{}'::jsonb;
    end;
  end if;

  if coalesce(v_local_progress ->> 'xp', '') ~ '^[0-9]+$' then v_local_xp := (v_local_progress ->> 'xp')::bigint; end if;
  if coalesce(v_remote_progress ->> 'xp', '') ~ '^[0-9]+$' then v_remote_xp := (v_remote_progress ->> 'xp')::bigint; end if;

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
    then raise exception 'Invalid XP event'; end if;

    v_event_id := v_item ->> 'id';
    v_event_xp := (v_item ->> 'xp')::integer;
    if v_event_xp < 1 or v_event_xp > 10000 then raise exception 'Invalid XP event amount'; end if;

    v_pending_xp := v_pending_xp + v_event_xp;
    insert into public.user_progress_events (user_id, event_id, xp)
    values (v_user_id, v_event_id, v_event_xp)
    on conflict (user_id, event_id) do nothing
    returning xp into v_inserted_xp;

    if found then v_added_xp := v_added_xp + v_inserted_xp; end if;
  end loop;

  v_merged := public.cze_merge_progress_jsonb(v_remote, p_progress);
  v_merged_progress := public.cze_merge_progress_jsonb(v_remote_progress, v_local_progress);
  v_merged_progress := jsonb_set(
    v_merged_progress,
    '{xp}',
    to_jsonb(greatest(v_remote_xp, greatest(0, v_local_xp - v_pending_xp)) + v_added_xp),
    true
  );
  v_merged := jsonb_set(v_merged, ARRAY['cze-amigo-progress-v1'], to_jsonb(v_merged_progress::text), true);

  if v_merged is distinct from v_remote then
    update public.user_progress set progress = v_merged, updated_at = now()
    where user_id = v_user_id;
  end if;

  return v_merged;
end;
$$;