alter table gallery_photos add column if not exists alt_text text not null default '';

-- Adds the seven church photos supplied for 2026 to the 2026 gallery.
-- The Belize, Christmas Productions, and Tuscarora frames stay as they are.
-- Each photo is added only if that file is not already in the gallery.
with target as (
  select id from galleries where year = 2026 order by sort_order, created_at limit 1
),
photos(n, file, caption, alt_text, taken_on) as (
  values
    (1, '01-group-outdoors-aug4.jpg', 'Together outdoors at night', 'Eight people standing together outdoors at night in front of a building with palm trees', date '2026-08-04'),
    (2, '02-worship-hands-raised-oct3.jpg', 'Worship at The Summit Church', 'Congregation members standing with raised hands during worship', date '2026-10-03'),
    (3, '03-worship-prayer-oct3.jpg', 'Prayer during worship', 'A man praying with clasped hands during worship', date '2026-10-03'),
    (4, '04-worship-congregation-oct3.jpg', 'The congregation in worship', 'Congregation members praying with hands raised during worship', date '2026-10-03'),
    (5, '05-group-indoors-nov22.jpg', 'Friends gathered indoors', 'Five people smiling together indoors', date '2026-11-22'),
    (6, '06-thirstmission-group-aug7.jpg', 'Group in matching shirts', 'A large group wearing matching turquoise shirts and backpacks', date '2026-08-07'),
    (7, '07-missions-group-aug7.jpg', 'Missions group on the steps', 'A large group in matching navy shirts standing on steps', date '2026-08-07')
)
insert into gallery_photos (gallery_id, image_url, caption, alt_text, taken_on, sort_order, placeholder)
select t.id, '/images/2026/' || p.file, p.caption, p.alt_text, p.taken_on,
       (select coalesce(max(g.sort_order), 0) from gallery_photos g where g.gallery_id = t.id) + p.n,
       false
from target t cross join photos p
where not exists (
  select 1 from gallery_photos g where g.gallery_id = t.id and g.image_url = '/images/2026/' || p.file
);

-- Fills Prayer and Giving only while those slots are still empty.
update site_content set value = '/images/2026/03-worship-prayer-oct3.jpg', updated_at = now()
where key = 'img_prayer' and value = '';
update site_content set value = 'A man praying with clasped hands during worship', updated_at = now()
where key = 'img_prayer_alt' and value = 'Prayer at The Summit Church';

update site_content set value = '/images/2026/02-worship-hands-raised-oct3.jpg', updated_at = now()
where key = 'img_giving' and value = '';
update site_content set value = 'Congregation members standing with raised hands during worship', updated_at = now()
where key = 'img_giving_alt' and value = 'Worship at The Summit Church';

update admin_notes
set body = 'Seven 2026 photographs are in the Year in Review gallery. The Belize, Christmas Productions, and Tuscarora frames are still waiting for photographs. Upload those under Year in Review, then remove any remaining empty slots.',
    updated_at = now()
where key = 'year_in_review'
  and body = 'The 2026 gallery starts with empty photo slots. Upload church photographs under Year in Review. Once real photos are added, remove any remaining empty slots.';

update admin_notes
set body = 'The Serve page and the default event and audio sermon images still use branded placeholders. Replace them under Images.',
    updated_at = now()
where key = 'image_slots'
  and body = 'The Prayer, Serve, and Giving pages and the default event and audio sermon images use branded placeholders. Replace them under Images.';
