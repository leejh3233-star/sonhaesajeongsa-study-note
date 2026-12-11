-- 공부노트 기록 전용. 기존 강의 앱의 테이블과 인증 설정은 변경하지 않는다.
create table public.note_sync_v1 (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision > 0),
  body text not null check (octet_length(body) between 2 and 12582912)
);
alter table public.note_sync_v1 enable row level security;
revoke all on public.note_sync_v1 from public, anon, authenticated;
grant select, insert, update (body,revision) on public.note_sync_v1 to authenticated;

create policy note_read on public.note_sync_v1 for select to authenticated
  using (user_id = (select auth.uid()) and coalesce((select auth.jwt())->>'email','') <> '');
create policy note_insert on public.note_sync_v1 for insert to authenticated
  with check (user_id = (select auth.uid()) and coalesce((select auth.jwt())->>'email','') <> '');
create policy note_write on public.note_sync_v1 for update to authenticated
  using (user_id = (select auth.uid()) and coalesce((select auth.jwt())->>'email','') <> '')
  with check (user_id = (select auth.uid()) and coalesce((select auth.jwt())->>'email','') <> '');
