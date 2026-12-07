-- 006: single die-cut stickers for the Stick here playground (scrapbook.html)
-- Prices are placeholders (£1.50): change them in Admin → Products.
insert into public.products (id, name, price, category, icon, color, is_new, description, image, sort) values
  ('st-eye', 'Watching eye sticker', 1.50, 'stickers', 'sparkle', 'blush', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/eye.webp', 100),
  ('st-flower-shop', 'Take me to the flower shop sticker', 1.50, 'stickers', 'sparkle', 'pink', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/flower-shop.webp', 101),
  ('st-croissant', 'Pink croissant sticker', 1.50, 'stickers', 'heart', 'butter', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/croissant.webp', 102),
  ('st-coffee', 'Latte art cup sticker', 1.50, 'stickers', 'heart', 'mint', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/coffee.webp', 103),
  ('st-kitten', 'Bow kitten sticker', 1.50, 'stickers', 'heart', 'blush', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/kitten.webp', 104),
  ('st-vanilla', 'Vanilla syrup sticker', 1.50, 'stickers', 'sparkle', 'pink', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/vanilla.webp', 105),
  ('st-moka-pot', 'Moka pot café sticker', 1.50, 'stickers', 'sparkle', 'mint', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/moka-pot.webp', 106),
  ('st-rose', 'Dusky rose sticker', 1.50, 'stickers', 'heart', 'pink', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/rose.webp', 107),
  ('st-hibiscus', 'Hibiscus sticker', 1.50, 'stickers', 'sparkle', 'pink', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/hibiscus.webp', 108),
  ('st-teapot-jug', 'Rosy milk jug sticker', 1.50, 'stickers', 'heart', 'mint', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/teapot-jug.webp', 109),
  ('st-souls-for-sale', 'Souls for sale sticker', 1.50, 'stickers', 'heart', 'apple', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/souls-for-sale.webp', 110),
  ('st-222', 'Angel number 222 sticker', 1.50, 'stickers', 'star', 'butter', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/222.webp', 111),
  ('st-macaron', 'Strawberry macaron sticker', 1.50, 'stickers', 'heart', 'pink', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/macaron.webp', 112),
  ('st-orange', 'Orange slice sticker', 1.50, 'stickers', 'sparkle', 'butter', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/orange.webp', 113),
  ('st-book-bloom', 'Blooming book sticker', 1.50, 'stickers', 'star', 'mint', true, 'A single glossy die-cut sticker. Try it out on the Stick here page.', 'images/stickers/book-bloom.webp', 114)
on conflict (id) do nothing;
