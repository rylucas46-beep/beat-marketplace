-- Seed data for Beat Marketplace

-- Insert admin user (password: admin123)
INSERT INTO users (id, name, email, password_hash, role, avatar_url) VALUES
('a0000000-0000-0000-0000-000000000001', 'Admin BeatMarket', 'admin@beatmarket.com', '$2a$10$Q23FmUlPup13Uf4wq/RluunTebpQGuL/Q3Zj61lg2A8gYZMaQJ616', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'),
('a0000000-0000-0000-0000-000000000002', 'DJ Produtor', 'dj@beatmarket.com', '$2a$10$Q23FmUlPup13Uf4wq/RluunTebpQGuL/Q3Zj61lg2A8gYZMaQJ616', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=dj');

-- Insert categories
INSERT INTO categories (id, name, slug, description, color) VALUES
('c0000000-0000-0000-0000-000000000001', 'Trap', 'trap', 'Beats de Trap pesados com 808s marcantes', '#8b5cf6'),
('c0000000-0000-0000-0000-000000000002', 'Drill', 'drill', 'Beats de Drill com batidas agressivas', '#ef4444'),
('c0000000-0000-0000-0000-000000000003', 'Boom Bap', 'boom-bap', 'Beats Boom Bap clássicos do hip hop', '#f59e0b'),
('c0000000-0000-0000-0000-000000000004', 'Funk', 'funk', 'Beats de Funk brasileiro', '#ec4899'),
('c0000000-0000-0000-0000-000000000005', 'R&B', 'rnb', 'Beats de R&B suaves e envolventes', '#06b6d4'),
('c0000000-0000-0000-0000-000000000006', 'Afro Beat', 'afro-beat', 'Beats Afro com grooves dançantes', '#10b981'),
('c0000000-0000-0000-0000-000000000007', 'Pop', 'pop', 'Beats Pop comerciais e radiofônicos', '#3b82f6'),
('c0000000-0000-0000-0000-000000000008', 'Reggaeton', 'reggaeton', 'Beats de Reggaeton latinos', '#d946ef');

-- Insert licenses
INSERT INTO licenses (id, name, slug, description, price_multiplier, usage_limits) VALUES
('f0000000-0000-0000-0000-000000000001', 'MP3 Lease', 'mp3-lease', 'Licença básica MP3 para uso não comercial', 1.00, '{"format": "MP3", "streams": 100000, "profit": false, "credit": true}'),
('f0000000-0000-0000-0000-000000000002', 'WAV Lease', 'wav-lease', 'Licença WAV com qualidade superior', 1.50, '{"format": "WAV", "streams": 500000, "profit": true, "credit": true}'),
('f0000000-0000-0000-0000-000000000003', 'Unlimited Lease', 'unlimited-lease', 'Licença ilimitada sem restrições de streaming', 2.50, '{"format": "WAV", "streams": -1, "profit": true, "credit": false}'),
('f0000000-0000-0000-0000-000000000004', 'Exclusive Rights', 'exclusive-rights', 'Direitos exclusivos da música (beat vendido)', 5.00, '{"format": "WAV+Stems", "streams": -1, "profit": true, "credit": false, "exclusive": true}');

-- Insert sample beats
INSERT INTO beats (id, title, slug, description, genre, bpm, key, price, audio_url, cover_url, tags, category_id, producer_id, is_featured, plays_count, likes_count) VALUES
('b0000000-0000-0000-0000-000000000001', 'Midnight Trap', 'midnight-trap', 'Beat trap escuro com 808s pesados e melodia atmosférica', 'Trap', 140, 'Cm', 29.99, '/uploads/midnight-trap.wav', 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300', ARRAY['trap', 'dark', '808', 'melodic'], 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', TRUE, 1520, 89),
('b0000000-0000-0000-0000-000000000002', 'Drill Kings', 'drill-kings', 'Beat drill agressivo para freestyle pesado', 'Drill', 150, 'Dm', 34.99, '/uploads/drill-kings.wav', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', ARRAY['drill', 'aggressive', 'uk-drill'], 'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', TRUE, 2340, 156),
('b0000000-0000-0000-0000-000000000003', 'Old School Flow', 'old-school-flow', 'Beat boom bap clássico com sample de jazz', 'Boom Bap', 90, 'Ebm', 24.99, '/uploads/old-school-flow.wav', 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300', ARRAY['boom-bap', 'jazz', 'classic', 'sample'], 'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', TRUE, 890, 67),
('b0000000-0000-0000-0000-000000000004', 'Funk Rio', 'funk-rio', 'Beat de funk carioca com graves potentes', 'Funk', 130, 'Am', 19.99, '/uploads/funk-rio.wav', 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300', ARRAY['funk', 'brazil', 'rj'], 'c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', FALSE, 3450, 234),
('b0000000-0000-0000-0000-000000000005', 'Neon Nights', 'neon-nights', 'Beat R&B suave para músicas românticas', 'R&B', 95, 'Fm', 39.99, '/uploads/neon-nights.wav', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300', ARRAY['rnb', 'smooth', 'romantic', 'chill'], 'c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', TRUE, 670, 45),
('b0000000-0000-0000-0000-000000000006', 'Afro Vibes', 'afro-vibes', 'Beat afrobeat dançante com percussão tribal', 'Afro Beat', 112, 'Gm', 32.99, '/uploads/afro-vibes.wav', 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300', ARRAY['afro', 'dance', 'percussion'], 'c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000002', FALSE, 1200, 78),
('b0000000-0000-0000-0000-000000000007', 'Pop Star', 'pop-star', 'Beat pop radiofônico pronto para hits', 'Pop', 120, 'C', 44.99, '/uploads/pop-star.wav', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', ARRAY['pop', 'commercial', 'mainstream'], 'c0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000002', TRUE, 4100, 312),
('b0000000-0000-0000-0000-000000000008', 'Dembow King', 'dembow-king', 'Beat reggaeton pesado para hits latinos', 'Reggaeton', 100, 'Bm', 29.99, '/uploads/dembow-king.wav', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300', ARRAY['reggaeton', 'latin', 'dance'], 'c0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000002', FALSE, 980, 56);
