-- Craffé: a personal touch on everyone's profile.
--
-- Staff and customers can show a photo, or pick a colour for the circle that
-- holds their initials. Staff who run the back office can also choose where
-- signing in lands them. Photos live in a public `avatars` bucket (a profile
-- picture is not a secret); uploads happen server-side on the service role,
-- after the server has checked who is signed in, so no storage write policy is
-- needed, as with the `menu` bucket (0006_menu_images.sql).

alter table staff
  add column avatar_url text,
  add column avatar_color text
    check (avatar_color in ('coffee', 'sage', 'clay', 'plum', 'sky', 'ink')),
  -- null means the default: owners and managers open the board unless they
  -- choose the back office.
  add column home text check (home in ('board', 'admin'));

alter table profiles
  add column avatar_url text,
  add column avatar_color text
    check (avatar_color in ('coffee', 'sage', 'clay', 'plum', 'sky', 'ink'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152, -- 2 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;
