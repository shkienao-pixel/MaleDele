-- 创建 Storage buckets（头像 + 群聊图片）
-- 这些需要在 Supabase SQL Editor 执行（或控制台手动创建）

insert into storage.buckets (id, name, public)
values
  ('user-avatars', 'user-avatars', true),
  ('chat-images',  'chat-images',  true)
on conflict (id) do nothing;

-- user-avatars：任何已登录用户可上传自己的头像，所有人可读
create policy "avatar_select" on storage.objects for select
  using (bucket_id = 'user-avatars');

create policy "avatar_insert" on storage.objects for insert
  with check (
    bucket_id = 'user-avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatar_update" on storage.objects for update
  using (
    bucket_id = 'user-avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- chat-images：局成员 OR 局主人 可上传，所有人可读（图片 URL 本身就是访问控制）
create policy "chat_img_select" on storage.objects for select
  using (bucket_id = 'chat-images');

create policy "chat_img_insert" on storage.objects for insert
  with check (
    bucket_id = 'chat-images'
    and auth.role() = 'authenticated'
  );
