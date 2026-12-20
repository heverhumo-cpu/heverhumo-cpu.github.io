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
  v_item jsonb;
  v_existing jsonb;
  v_identity text;
  v_index integer;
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
        v_result := v_result || jsonb_build_object(v_key, public.cze_merge_progress_jsonb(v_left, v_right));
      elsif p_left ? v_key then
        v_result := v_result || jsonb_build_object(v_key, v_left);
      else
        v_result := v_result || jsonb_build_object(v_key, v_right);
      end if;
    end loop;
    return v_result;
  end if;

  if jsonb_typeof(p_left) = 'array' and jsonb_typeof(p_right) = 'array' then
    v_result := '[]'::jsonb;
    for v_item in
      select value
      from (
        select value, ordinality as position
        from jsonb_array_elements(p_left) with ordinality
        union all
        select value, 1000000000 + ordinality as position
        from jsonb_array_elements(p_right) with ordinality
      ) items
      order by position
    loop
      v_identity := null;
      if jsonb_typeof(v_item) = 'object' then
        v_identity := coalesce(v_item ->> 'id', v_item ->> 'key', v_item ->> 'lessonId', v_item ->> 'activityId', v_item ->> 'stampId');
      end if;

      if v_identity is not null then
        select ordinality::integer into v_index
        from jsonb_array_elements(v_result) with ordinality as current_items(value, ordinality)
        where jsonb_typeof(value) = 'object'
          and coalesce(value ->> 'id', value ->> 'key', value ->> 'lessonId', value ->> 'activityId', value ->> 'stampId') = v_identity
        limit 1;
      else
        select ordinality::integer into v_index
        from jsonb_array_elements(v_result) with ordinality as current_items(value, ordinality)
        where value = v_item
        limit 1;
      end if;

      if found then
        select value into v_existing
        from jsonb_array_elements(v_result) with ordinality as current_items(value, ordinality)
        where ordinality = v_index;
        v_result := jsonb_set(
          v_result,
          ARRAY[(v_index - 1)::text],
          public.cze_merge_progress_jsonb(v_existing, v_item),
          false
        );
      else
        v_result := v_result || jsonb_build_array(v_item);
      end if;
    end loop;
    return v_result;
  end if;

  if jsonb_typeof(p_left) = 'string' and jsonb_typeof(p_right) = 'string' then
    begin
      v_left := (p_left #>> '{}')::jsonb;
      v_right := (p_right #>> '{}')::jsonb;
      if jsonb_typeof(v_left) in ('object', 'array')
        and jsonb_typeof(v_left) = jsonb_typeof(v_right) then
        return to_jsonb(public.cze_merge_progress_jsonb(v_left, v_right)::text);
      end if;
    exception when others then
      null;
    end;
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