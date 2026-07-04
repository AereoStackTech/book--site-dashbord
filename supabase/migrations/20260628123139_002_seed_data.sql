-- Seed Data for Antigravity

INSERT INTO categories (name, slug, description) VALUES
('Literature', 'literature', 'Curated luxury literary works for the discerning reader'),
('Outdoor Guides', 'outdoor-guides', 'Premium guides for wilderness exploration'),
('Reading Accessories', 'reading-accessories', 'Elite accessories for the outdoor bibliophile')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (title, slug, description, price, stock, category_id, theme_tags, images, author, genre, is_active)
SELECT
'The Deep Woods Anthology',
'the-deep-woods-anthology',
'A breathtaking collection of nature writing from the world''s finest authors, bound in artisan leather with gold-leaf accents. Each volume transports you to ancient forests and untamed wilderness.',
89.99,
24,
c.id,
ARRAY['Deep Woods', 'Trail Reading'],
ARRAY['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80'],
'Various Authors',
'Nature Writing',
true
FROM categories c WHERE c.slug = 'literature'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (title, slug, description, price, stock, category_id, theme_tags, images, author, genre, is_active)
SELECT
'Wilderness Survival Reader',
'wilderness-survival-reader',
'The definitive guide to reading and thriving in the wild. Features waterproof pages, integrated compass bookmark, and field-tested survival narratives.',
64.99,
18,
c.id,
ARRAY['Survival', 'Trail Reading'],
ARRAY['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80'],
'Elias Thornwood',
'Survival',
true
FROM categories c WHERE c.slug = 'outdoor-guides'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (title, slug, description, price, stock, category_id, theme_tags, images, author, genre, is_active)
SELECT
'Trail Reading Lantern',
'trail-reading-lantern',
'Hand-forged brass reading lantern with adjustable warm light. Perfect for evening chapters beneath the canopy stars.',
149.99,
8,
c.id,
ARRAY['Trail Reading', 'Deep Woods'],
ARRAY['https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80'],
NULL,
'Accessories',
true
FROM categories c WHERE c.slug = 'reading-accessories'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO discount_codes (code, description, discount_type, discount_value, min_order_amount, max_uses, is_active)
VALUES
('WELCOME15', 'Welcome discount for new customers', 'percentage', 15, 50, 100, true),
('TRAIL25', 'Trail season special', 'fixed', 25, 100, 50, true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO posts (title, slug, excerpt, content, cover_image, author_name, published, published_at)
VALUES
(
'Reading Beneath the Canopy',
'reading-beneath-the-canopy',
'Discover the art of trail reading and how nature enhances the literary experience.',
'There is something profoundly transformative about turning pages beneath a canopy of ancient trees. The filtered sunlight, the whisper of leaves, the distant call of birds — all conspire to deepen our connection with the written word.

At Antigravity, we believe that literature and wilderness are not opposing forces but complementary companions. The trail reader understands that a book read in the forest carries a different weight, a different resonance than one consumed in the fluorescent glow of urban life.

This guide explores the best practices for outdoor reading: choosing the right volume for your expedition, protecting your literary treasures from the elements, and finding those perfect moments when story and landscape merge into one unforgettable experience.',
'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80',
'Antigravity Editorial',
true,
NOW()
),
(
'The Survival Reader''s Essential Library',
'survival-readers-essential-library',
'Curating a collection that could save your life — and enrich your soul.',
'Every survivalist knows the importance of preparation. But beyond first aid kits and fire starters, there exists another essential tool: knowledge bound in paper and ink.

The survival reader''s library is a carefully curated collection of texts that serve dual purposes — practical guidance for wilderness challenges and literary nourishment for the soul during long nights under open skies.

From field guides to philosophical meditations on human resilience, these volumes form the backbone of any serious outdoor bibliophile''s pack. We present our definitive list, tested in conditions ranging from temperate rainforests to high alpine meadows.',
'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80',
'Elias Thornwood',
true,
NOW()
)
ON CONFLICT (slug) DO NOTHING;