-- Clean existing data (Optional, handle with care in prod)
TRUNCATE TABLE metadata_rasa_kopi, stok_kopi CASCADE;

-- Insert 3 Coffee Types
-- 1. Light Roast (Fruity/Acidity)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-001', 'Gayo Vintage', 50.0, NOW());

INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-001', 'coffee-001', 4, 2, 'Tropical Fruit, Floral, Bright Acidity');

-- 2. Medium Roast (Balanced)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-002', 'Bali Kintamani', 35.0, NOW());

INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-002', 'coffee-002', 3, 3, 'Citrus, Brown Sugar, Balanced Body');

-- 3. Dark Roast (Bold/Body)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-003', 'Toraja Kalosi', 60.0, NOW());

INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-003', 'coffee-003', 1, 5, 'Dark Chocolate, Spicy, Syrupy Body');

-- 4. Luwu Latimojong (Medium Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-004', 'Luwu Latimojong', 20.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-004', 'coffee-004', 3, 4, 'Jackfruit, Herbal, Brown Spice');

-- 5. Colol Manggarai (Light Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-005', 'Colol Manggarai', 25.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-005', 'coffee-005', 4, 2, 'Lemongrass, Floral, Sweet Citrus');

-- 6. Sipirok Arabika (Medium Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-006', 'Sipirok Arabika', 30.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-006', 'coffee-006', 3, 3, 'Cedar, Sweet Tobacco, Dried Mango');

-- 7. Dempo Pagar Alam (Medium-Dark Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-007', 'Dempo Pagar Alam', 22.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-007', 'coffee-007', 2, 4, 'Dark Cherry, Nutty, Molasses');

-- 8. Papandayan Garut (Light Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-008', 'Papandayan Garut', 18.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-008', 'coffee-008', 5, 2, 'Green Apple, Black Tea, Honey');

-- 9. Pegunungan Bintang (Medium Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-009', 'Pegunungan Bintang', 15.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-009', 'coffee-009', 2, 4, 'Earthy, Dark Chocolate, Forest Floor');

-- 10. Sumbing-Sindoro (Medium Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-010', 'Sumbing-Sindoro', 28.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-010', 'coffee-010', 3, 3, 'Vanilla, Caramel, Hazelnut');

-- 11. Rejang Lebong (Medium-Dark Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-011', 'Rejang Lebong', 20.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-011', 'coffee-011', 2, 4, 'Clove, Cardamom, Cocoa Nib');

-- 12. Gunung Talang (Light-Medium Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-012', 'Gunung Talang', 25.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-012', 'coffee-012', 4, 2, 'Stone Fruit, Jasmine, Honeycomb');

-- 13. Bukit Kaba (Medium Roast)
INSERT INTO stok_kopi (coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting)
VALUES ('coffee-013', 'Bukit Kaba', 15.0, NOW());
INSERT INTO metadata_rasa_kopi (meta_id, coffee_id, level_acidity, level_body, tasting_notes)
VALUES ('meta-013', 'coffee-013', 3, 3, 'Berries, Milk Chocolate, Almond');

-- Insert Subscription Tier
INSERT INTO paket_langganan (tier_id, nama_tier, harga_bulanan, fitur_benefit)
VALUES 
('TIER-1', 'The Weekend Voyager', 189000, '2x 200g Coffee, Monthly Guide, Free Shipping'),
('TIER-2', 'The Daily Ritual', 289000, '4x 200g Coffee, Monthly Guide, Free Shipping, Priority Support'),
('TIER-3', 'The Curator''s Circle', 450000, 'Weekly Micro-lot, Includes Exclusive KAWA DAUN Heritage Pack, Direct Access to Roaster');

