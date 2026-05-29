-- NiyiTrust Supabase Schema
-- Run this in the Supabase SQL editor after creating your project.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Profiles ────────────────────────────────────────────────────────────────
CREATE TABLE profiles (
  id                  UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  role                TEXT NOT NULL CHECK (role IN ('applicant', 'institution')),
  email               TEXT,
  full_name           TEXT,
  nationality         TEXT,
  displacement_status TEXT,
  date_of_birth       DATE,
  gender              TEXT,
  languages           TEXT,
  phone               TEXT,
  current_address     TEXT,
  country_of_origin   TEXT,
  country_of_asylum   TEXT,
  institution_name    TEXT,
  institution_type    TEXT,
  share_token         UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Documents ───────────────────────────────────────────────────────────────
CREATE TABLE documents (
  id                  UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id             UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  document_type       TEXT NOT NULL
    CHECK (document_type IN ('passport','refugee_certificate','academic_transcript','employment_record','biometric_photo')),
  file_url            TEXT,
  file_name           TEXT,
  file_size           BIGINT,
  verification_status TEXT DEFAULT 'pending'
    CHECK (verification_status IN ('pending','verified','flagged','unverified')),
  confidence_score    NUMERIC(5,2),
  deepfake_score      NUMERIC(5,2),
  consistency_checks  JSONB DEFAULT '{}'::JSONB,
  flags               JSONB DEFAULT '[]'::JSONB,
  metadata            JSONB DEFAULT '{}'::JSONB,
  uploaded_at         TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at         TIMESTAMPTZ
);

CREATE INDEX documents_user_id ON documents(user_id);
CREATE INDEX documents_type ON documents(document_type);

-- ─── Trust Scores ─────────────────────────────────────────────────────────────
CREATE TABLE trust_scores (
  id                    UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id               UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  overall_score         NUMERIC(5,2) DEFAULT 0,
  breakdown             JSONB DEFAULT '{}'::JSONB,
  risk_flags            JSONB DEFAULT '[]'::JSONB,
  completeness_score    NUMERIC(5,2) DEFAULT 0,
  verified_count        INT DEFAULT 0,
  total_count           INT DEFAULT 0,
  last_calculated       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Institution Views (Audit Trail) ─────────────────────────────────────────
CREATE TABLE institution_views (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  institution_id  UUID REFERENCES profiles(id),
  applicant_id    UUID REFERENCES profiles(id),
  share_token     UUID,
  viewed_at       TIMESTAMPTZ DEFAULT NOW(),
  purpose         TEXT
);

CREATE INDEX institution_views_applicant ON institution_views(applicant_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE trust_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE institution_views ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/write their own
CREATE POLICY "Own profile" ON profiles FOR ALL USING (auth.uid() = id);
-- Institutions can read profiles by share_token (via join in app layer)
CREATE POLICY "Public profile read" ON profiles FOR SELECT USING (true);

-- Documents: owners only
CREATE POLICY "Own documents" ON documents FOR ALL USING (auth.uid() = user_id);

-- Trust scores: owners + institutions can read
CREATE POLICY "Own trust score" ON trust_scores FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Institution read trust scores" ON trust_scores FOR SELECT USING (true);

-- Institution views: institutions write, applicants read their own
CREATE POLICY "Institution write views" ON institution_views FOR INSERT WITH CHECK (auth.uid() = institution_id);
CREATE POLICY "Applicant read views" ON institution_views FOR SELECT USING (auth.uid() = applicant_id OR auth.uid() = institution_id);

-- ─── Storage Bucket ───────────────────────────────────────────────────────────
-- Run in Supabase dashboard > Storage:
-- Create bucket: "documents" (private)
-- Policy: allow authenticated users to upload to their own folder (user_id/*)

-- ─── Trigger: auto-create profile on signup ───────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'role', 'applicant'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
