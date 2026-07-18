-- Create avatars table for storing user-generated AI avatars
CREATE TABLE IF NOT EXISTS avatars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'My Avatar',
  style TEXT NOT NULL DEFAULT 'casual',
  prompt TEXT,
  source_image_url TEXT,
  source_image_key TEXT,
  preview_16x9_url TEXT,
  preview_16x9_key TEXT,
  preview_9x16_url TEXT,
  preview_9x16_key TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS
ALTER TABLE avatars ENABLE ROW LEVEL SECURITY;

-- Policy: users can only see their own avatars
CREATE POLICY "Users can view own avatars"
  ON avatars FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: users can insert their own avatars
CREATE POLICY "Users can insert own avatars"
  ON avatars FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: users can update their own avatars
CREATE POLICY "Users can update own avatars"
  ON avatars FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: users can delete their own avatars
CREATE POLICY "Users can delete own avatars"
  ON avatars FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_avatars_updated_at
  BEFORE UPDATE ON avatars
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
