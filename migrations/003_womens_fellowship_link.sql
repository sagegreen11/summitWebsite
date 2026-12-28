-- The old website's Women's Fellowship button pointed at the Men's Fellowship form.
update ministries
set connect_url = 'mailto:info@thesummitnj.org?subject=Women%27s%20Fellowship', updated_at = now()
where slug = 'womens-fellowship' and connect_url = 'https://forms.gle/bJ6cCmFePv62ti1U6';

update events
set registration_url = 'mailto:info@thesummitnj.org?subject=Women%27s%20Fellowship', updated_at = now()
where title = 'Women''s Meeting' and registration_url = 'https://forms.gle/bJ6cCmFePv62ti1U6';
