BEGIN;

INSERT INTO roadmap (roadmap_name, slug)
VALUES ('Frontend', 'frontend')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO projects
  (roadmap_id, project_title, slug, project_desc, project_img,
   project_difficulty, project_path, sort_order, created_at)
SELECT
  r.id, v.project_title, v.slug, v.project_desc, v.project_img,
  v.project_difficulty, v.project_path, v.sort_order, v.created_at
FROM roadmap r
CROSS JOIN (VALUES
  ('Changelog Component', 'changelog',
   'Create changelog component using HTML and CSS Tailwind',
   '/img/changelog.JPG', 'beginner',
   '/projects/changelog/changelog.html',
   1, '2026-10-25 20:38+07'::timestamptz),

  ('Testimonial Cards', 'testimonialcards',
   'Create testimonial cards using HTML and CSS Tailwind',
   '/img/testimonialcards.JPG', 'beginner',
   '/projects/testimonialcards/testimonialcards.html',
   2, '2026-10-25 20:48+07'),

  ('Date Picker', 'datepicker',
   'My personal design for date picker',
   '/img/datepicker.JPG', 'beginner',
   '/projects/datepicker/datepicker.html',
   3, '2026-10-25 20:58+07'),

  ('Accessible Form UI', 'accessibleformui',
   'My personal design for Form UI',
   '/img/accessibleformui.JPG', 'beginner',
   '/projects/accessibleformui/accessibleformui.html',
   4, '2026-10-25 21:08+07'),

  ('Image Grid Layout', 'imagegrid',
   'Responsive Image Grid Layout Design.',
   '/img/imagegrid.JPG', 'beginner',
   '/projects/imagegrid/imagegrid.html',
   5, '2026-10-25 21:18+07'),

  ('Tooltip UI', 'tooltipui',
   'A tooltip is a small pop-up box that provides additional information about a navigation item when a user hovers over it.',
   '/img/tooltipui.JPG', 'beginner',
   '/projects/tooltipui/tooltipui.html',
   6, '2026-10-25 21:28+07'),

  ('Tabs', 'tabs',
   'Simple Tabs with basic Javascript',
   '/img/tabs.JPG', 'beginner',
   '/projects/tabs/tabs.html',
   7, '2026-10-25 21:38+07'),

  ('Cookies Consent', 'cookiesconsent',
   'Cookies modal appear when you first landing on a page',
   '/img/cookiesconsent.JPG', 'beginner',
   '/projects/cookiesconsent/cookiesconsent.html',
   8, '2026-10-25 21:48+07'),

  ('Restricted Textarea', 'restrictedtextarea',
   'A Textarea that has character limits. Once it reach it limits users will not be able to input more letter and the border turn red.',
   '/img/restrictedtextarea.JPG', 'beginner',
   '/projects/restrictedtextarea/restrictedtextarea.html',
   9, '2026-10-25 21:58+07'),

  ('Accordion', 'accordion',
   'A component that displays a list of questions or headings.',
   '/img/accordion.JPG', 'beginner',
   '/projects/accordion/accordion.html',
   10, '2026-10-25 22:08+07'),

  ('Age Calculator', 'agecalculator',
   'Calculator to tell your age based on your birth date',
   '/img/agecalculator.JPG', 'beginner',
   '/projects/agecalculator/agecalculator.html',
   11, '2026-10-25 22:18+07'),

  ('Flashcards', 'flashcards',
   'Interactive flashcards that flip to reveal the answer.',
   '/img/flashcards.JPG', 'beginner',
   '/projects/flashcards/flashcards.html',
   12, '2026-10-25 22:28+07'),

  ('Pricing Comparison Table', 'pricingcomparisontable',
   'Comparison table of pricing list. Made by HTML and Tailwind CSS.',
   '/img/pricingcomparisontable.JPG', 'beginner',
   '/projects/pricingcomparisontable/pricingcomparisontable.html',
   13, '2026-10-25 22:38+07')
) AS v(project_title, slug, project_desc, project_img,
       project_difficulty, project_path, sort_order, created_at)
WHERE r.slug = 'frontend'
ON CONFLICT (slug) DO UPDATE SET
  roadmap_id         = EXCLUDED.roadmap_id,
  project_title      = EXCLUDED.project_title,
  project_desc       = EXCLUDED.project_desc,
  project_img        = EXCLUDED.project_img,
  project_difficulty = EXCLUDED.project_difficulty,
  project_path       = EXCLUDED.project_path,
  sort_order         = EXCLUDED.sort_order,
  created_at         = EXCLUDED.created_at;

COMMIT;