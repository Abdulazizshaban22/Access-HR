
-- Axis HR v14 P2 — base tables (Postgres)
CREATE TABLE IF NOT EXISTS hr_onboarding_task (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  title TEXT NOT NULL,
  due_date DATE,
  owner_role TEXT DEFAULT 'HR',
  status TEXT DEFAULT 'pending', -- pending | in_progress | done
  checklist JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hr_offboarding_task (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  title TEXT NOT NULL,
  due_date DATE,
  owner_role TEXT DEFAULT 'HR',
  status TEXT DEFAULT 'pending',
  checklist JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS perf_objective (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  cycle TEXT NOT NULL, -- e.g., 2025-Q4
  objective TEXT NOT NULL,
  owner TEXT NOT NULL, -- user id
  visibility TEXT DEFAULT 'team', -- company | team | private
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS perf_key_result (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id UUID REFERENCES perf_objective(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target NUMERIC,
  current NUMERIC DEFAULT 0,
  unit TEXT DEFAULT '',
  confidence INTEGER DEFAULT 70, -- 0..100
  weight NUMERIC DEFAULT 1,
  score NUMERIC DEFAULT 0, -- 0..1 Google-style scoring
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS perf_review (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  cycle TEXT NOT NULL,
  rater_id TEXT NOT NULL,
  relation TEXT NOT NULL, -- manager|peer|direct|self
  answers JSONB NOT NULL,
  submitted_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketplace_provider (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- training | insurance | benefits | legal | payroll add-on
  stripe_account_id TEXT, -- for payouts via Stripe Connect (optional)
  rating NUMERIC DEFAULT 5,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketplace_listing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES marketplace_provider(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  currency TEXT DEFAULT 'SAR',
  sku TEXT UNIQUE,
  features JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketplace_order (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES marketplace_listing(id),
  buyer_org_id TEXT NOT NULL,
  qty INTEGER DEFAULT 1,
  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER DEFAULT 0,
  total_cents INTEGER NOT NULL,
  status TEXT DEFAULT 'created', -- created|paid|fulfilled|refunded
  po_number TEXT,
  invoice_number TEXT,
  stripe_payment_intent TEXT,
  created_at TIMESTAMP DEFAULT now()
);
