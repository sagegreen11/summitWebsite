-- Adds the Life Groups list without replacing existing text.
update ministries
set body = case when btrim(body) = '' then $g$Our Life Groups:
- Deep Dive: Going deeper into God's Word together
- Shape: Discovering your purpose in the Word
- Financial Wellness: Biblical stewardship
- Rooted: For students & youth

Information about these sessions will be coming soon.$g$ else rtrim(body) || E'\n\n' || $g$Our Life Groups:
- Deep Dive: Going deeper into God's Word together
- Shape: Discovering your purpose in the Word
- Financial Wellness: Biblical stewardship
- Rooted: For students & youth

Information about these sessions will be coming soon.$g$ end,
    updated_at = now()
where slug = 'life-groups' and body not like '%Deep Dive%';

update admin_notes
set body = 'The four Life Groups are listed, but session times and places are not yet available. Add them under Ministries → Life Groups and update the coming soon note.',
    updated_at = now()
where key = 'life_groups' and body like 'The old Life Groups page describes a past March-through-April season%';

-- Captions the first three uncaptioned placeholder frames in the 2026 gallery.
with target as (
  select id from galleries where year = 2026 order by sort_order, created_at limit 1
),
wanted as (
  select caption, row_number() over (order by n) as slot
  from (values (1, '2026 Trip to Belize'), (2, 'Christmas Productions'), (3, 'Tuscarora')) as w(n, caption)
  where not exists (
    select 1 from gallery_photos p join target t on p.gallery_id = t.id where p.caption = w.caption
  )
),
frames as (
  select p.id, row_number() over (order by p.sort_order, p.id) as slot
  from gallery_photos p join target t on p.gallery_id = t.id
  where btrim(p.caption) = '' and p.image_url = ''
)
update gallery_photos p
set caption = w.caption
from frames f join wanted w on w.slot = f.slot
where p.id = f.id;
