-- 修复：发起人（host）无法读写群聊消息的 RLS 问题
-- 原来只允许 lobby_members 里的成员读写消息，但 host 只在 lobbies.host_id，没有自动加入 lobby_members

drop policy if exists "msg_select" on public.messages;
drop policy if exists "msg_insert" on public.messages;

-- 局成员 OR 局主人 均可读消息
create policy "msg_select" on public.messages for select
  using (
    exists (
      select 1 from public.lobby_members
      where lobby_id = messages.lobby_id and user_id = auth.uid()
    )
    or
    exists (
      select 1 from public.lobbies
      where id = messages.lobby_id and host_id = auth.uid()
    )
  );

-- 局成员 OR 局主人 均可发消息
create policy "msg_insert" on public.messages for insert
  with check (
    auth.uid() = user_id
    and (
      exists (
        select 1 from public.lobby_members
        where lobby_id = new.lobby_id and user_id = auth.uid()
      )
      or
      exists (
        select 1 from public.lobbies
        where id = new.lobby_id and host_id = auth.uid()
      )
    )
  );
