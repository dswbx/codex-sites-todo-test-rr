INSERT INTO users (id, name, email, password_hash, password_salt, created_at) VALUES
  ('seed-maya', 'Maya', 'maya@example.invalid', 'disabled', 'disabled', '2026-07-20T18:00:00.000Z'),
  ('seed-leo', 'Leo', 'leo@example.invalid', 'disabled', 'disabled', '2026-07-20T18:00:00.000Z');

INSERT INTO todos (id, owner_id, text, visibility, completed, created_at) VALUES
  ('seed-1', 'seed-maya', 'Send the neighborhood garden plan', 'public', 0, '2026-07-21T08:20:00.000Z'),
  ('seed-2', 'seed-leo', 'Book the cabin before Friday', 'public', 1, '2026-07-21T07:10:00.000Z'),
  ('seed-3', 'seed-maya', 'Learn three chords on the old guitar', 'public', 0, '2026-07-20T18:40:00.000Z');
