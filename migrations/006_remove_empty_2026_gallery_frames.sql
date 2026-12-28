-- Removes empty 2026 gallery frames, including the Belize, Christmas Productions,
-- and Tuscarora placeholders. Frames that already have a photograph stay.
delete from gallery_photos
where gallery_id in (select id from galleries where year = 2026)
  and coalesce(image_url, '') = ''
  and placeholder = true;

update admin_notes
set body = 'Seven 2026 photographs are in the Year in Review gallery. Add or replace photographs under Year in Review.',
    updated_at = now()
where key = 'year_in_review'
  and body in (
    'The 2026 gallery starts with empty photo slots. Upload church photographs under Year in Review. Once real photos are added, remove any remaining empty slots.',
    'Seven 2026 photographs are in the Year in Review gallery. The Belize, Christmas Productions, and Tuscarora frames are still waiting for photographs. Upload those under Year in Review, then remove any remaining empty slots.'
  );
