begin;

alter function public.s3_share_photo(text,text,text,text,text)
  rename to s3_share_photo_pre080;
revoke execute on function public.s3_share_photo_pre080(text,text,text,text,text)
  from public,anon,authenticated;

create function public.s3_share_photo(
  p_room_code text,
  p_session_token text,
  p_recipient_role text,
  p_source_item_key text,
  p_source_view text
) returns jsonb
language plpgsql security definer set search_path=public as $$
declare
  room text:=upper(trim(p_room_code));
  run public.game_runs%rowtype;
begin
  perform public.s1_get_player_by_session(room,p_session_token);
  run:=public.s2_get_active_run(room);
  if not exists(
    select 1 from public.s3b_run_state
    where run_id=run.run_id and party_physically_reunited
  ) then
    raise exception 'Photo sharing becomes available after all players reach the Library.';
  end if;
  return public.s3_share_photo_pre080(
    p_room_code,p_session_token,p_recipient_role,p_source_item_key,p_source_view
  );
end$$;

revoke all on function public.s3_share_photo(text,text,text,text,text) from public;
grant execute on function public.s3_share_photo(text,text,text,text,text) to anon,authenticated;

commit;
