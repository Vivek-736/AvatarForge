-- Add credits column to public.users (default 100 credits per user)
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS credits INTEGER NOT NULL DEFAULT 100;

-- Create cloned_voices table
CREATE TABLE IF NOT EXISTS cloned_voices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  voice_type TEXT NOT NULL DEFAULT 'custom' CHECK (voice_type IN ('custom', 'default')),
  sample_url TEXT,
  sample_key TEXT,
  preview_url TEXT,
  preview_key TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on cloned_voices
ALTER TABLE cloned_voices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own voices"
  ON cloned_voices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own voices"
  ON cloned_voices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own voices"
  ON cloned_voices FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own voices"
  ON cloned_voices FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to auto-update updated_at on cloned_voices
CREATE OR REPLACE FUNCTION update_voice_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_voices_updated_at
  BEFORE UPDATE ON cloned_voices
  FOR EACH ROW EXECUTE FUNCTION update_voice_updated_at();

-- Create generated_audios table
CREATE TABLE IF NOT EXISTS generated_audios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  voice_id UUID REFERENCES cloned_voices(id) ON DELETE SET NULL,
  voice_name TEXT NOT NULL,
  text TEXT NOT NULL,
  audio_url TEXT,
  audio_key TEXT,
  characters_count INTEGER NOT NULL DEFAULT 0,
  credits_deducted INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on generated_audios
ALTER TABLE generated_audios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own audios"
  ON generated_audios FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own audios"
  ON generated_audios FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own audios"
  ON generated_audios FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own audios"
  ON generated_audios FOR DELETE
  USING (auth.uid() = user_id);
