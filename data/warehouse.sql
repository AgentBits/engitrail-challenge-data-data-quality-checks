-- A small copy of the shop's warehouse. Every person and address here is made up.
-- Timestamps are ISO 8601 in UTC (YYYY-MM-DDTHH:MM:SSZ), so text order is time order.
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  email TEXT,
  country TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  status TEXT,
  amount_cents INTEGER,
  created_at TEXT
);

CREATE TABLE refunds (
  refund_id TEXT PRIMARY KEY,
  order_id INTEGER,
  amount_cents INTEGER NOT NULL
);

INSERT INTO customers (customer_id, email, country, created_at) VALUES
  (1, 'ana.lima@example.com', 'GB', '2026-10-01T09:00:00Z'),
  (2, 'ben.carter@example.com', 'GB', '2026-10-03T14:20:00Z'),
  (3, NULL, 'IE', '2026-10-05T08:45:00Z'),
  (4, 'dev.patel@example.com', 'UK', '2026-10-09T17:30:00Z'),
  (5, 'ana.lima@example.com', 'GB', '2026-11-02T10:10:00Z'),
  (6, 'eve.turner@example.com', 'IE', '2026-11-12T12:00:00Z'),
  (7, 'finn.walsh@example.com', NULL, '2026-11-20T19:05:00Z'),
  (8, NULL, 'GB', '2026-12-01T07:55:00Z');

INSERT INTO orders (order_id, customer_id, status, amount_cents, created_at) VALUES
  (101, 1, 'paid', 2599, '2026-12-01T10:00:00Z'),
  (102, 2, 'shipped', 4999, '2026-12-02T11:30:00Z'),
  (103, 99, 'paid', 1250, '2026-12-03T09:15:00Z'),
  (104, NULL, 'placed', 899, '2026-12-04T16:40:00Z'),
  (105, 4, 'shiped', 3400, '2026-12-05T13:05:00Z'),
  (106, 6, 'paid', -500, '2026-12-06T08:20:00Z'),
  (107, 7, 'cancelled', 0, '2026-12-07T18:00:00Z'),
  (108, 1, 'paid', 2500000, '2026-12-08T09:45:00Z'),
  (109, 2, NULL, 1999, '2026-12-08T22:15:00Z'),
  (110, 5, 'placed', NULL, '2026-12-08T20:00:00Z');

INSERT INTO refunds (refund_id, order_id, amount_cents) VALUES
  ('R-001', 102, 4999),
  ('R-002', 142, 1250),
  ('R-003', 105, 3400);
