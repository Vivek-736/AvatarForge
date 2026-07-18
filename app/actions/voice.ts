"use server";

import { tasks } from "@trigger.dev/sdk";
import { createServerClient } from "@insforge/sdk/ssr";
import { cookies } from "next/headers";
import type { cloneVoiceTask } from "@/trigger/voice-cloning";
import type { generateTTSTask } from "@/trigger/voice-tts";

const insforgeConfig = {
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
};

// ─── Voice Fetching ───────────────────────────────────────────────────────────

export async function getUserVoices(userId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("cloned_voices")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { voices: [], error: error.message };
  return { voices: (data || []) as any[], error: null };
}

// ─── TTS Audios ───────────────────────────────────────────────────────────────

export async function getTTSAudios(userId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("generated_audios")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { audios: [], error: error.message };
  return { audios: (data || []) as any[], error: null };
}

// ─── Credits ─────────────────────────────────────────────────────────────────

export async function getUserCredits(userId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("users")
    .select("credits")
    .eq("id", userId)
    .single();

  if (error || !data) return { credits: 0, error: error?.message || "Not found" };
  return { credits: (data as any).credits as number, error: null };
}

export async function deductCreditsAction(userId: string, amount: number) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Fetch current credits first
  const { data: userData, error: fetchError } = await insforge.database
    .from("users")
    .select("credits")
    .eq("id", userId)
    .single();

  if (fetchError || !userData) return { error: "Failed to fetch credits" };

  const current = (userData as any).credits as number;
  if (current < amount) return { error: "Insufficient credits" };

  const { error } = await insforge.database
    .from("users")
    .update({ credits: current - amount })
    .eq("id", userId);

  if (error) return { error: error.message };
  return { newBalance: current - amount, error: null };
}

export async function restoreCreditsAction(userId: string, amount: number) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data: userData, error: fetchError } = await insforge.database
    .from("users")
    .select("credits")
    .eq("id", userId)
    .single();

  if (fetchError || !userData) return { error: "Failed to fetch credits" };

  const current = (userData as any).credits as number;

  const { error } = await insforge.database
    .from("users")
    .update({ credits: current + amount })
    .eq("id", userId);

  if (error) return { error: error.message };
  return { newBalance: current + amount, error: null };
}

// ─── Upload Voice Sample ──────────────────────────────────────────────────────

export async function uploadVoiceSample(formData: FormData) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const file = formData.get("file") as File;
  if (!file) return { error: "No file provided" };

  if (file.size > 20 * 1024 * 1024) return { error: "File too large (max 20MB)" };

  const { data, error } = await insforge.storage.from("voices").uploadAuto(file);
  if (error || !data) return { error: error?.message || "Upload failed" };

  return { url: data.url, key: data.key, error: null };
}

// ─── Delete Voice ─────────────────────────────────────────────────────────────

export async function deleteVoice(voiceId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Fetch the voice record to get storage keys
  const { data: voice, error: fetchError } = await insforge.database
    .from("cloned_voices")
    .select("sample_key, preview_key")
    .eq("id", voiceId)
    .single();

  if (!fetchError && voice) {
    const v = voice as any;
    // Delete files from storage if they exist
    if (v.sample_key) {
      await insforge.storage.from("voices").remove(v.sample_key);
    }
    if (v.preview_key) {
      await insforge.storage.from("voices").remove(v.preview_key);
    }
  }

  const { error } = await insforge.database
    .from("cloned_voices")
    .delete()
    .eq("id", voiceId);

  if (error) return { error: error.message };
  return { error: null };
}

// ─── Delete TTS Audio ─────────────────────────────────────────────────────────

export async function deleteTTSAudio(audioId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Fetch audio record to get storage key
  const { data: audio, error: fetchError } = await insforge.database
    .from("generated_audios")
    .select("audio_key")
    .eq("id", audioId)
    .single();

  if (!fetchError && audio) {
    const a = audio as any;
    if (a.audio_key) {
      await insforge.storage.from("voices").remove(a.audio_key);
    }
  }

  const { error } = await insforge.database
    .from("generated_audios")
    .delete()
    .eq("id", audioId);

  if (error) return { error: error.message };
  return { error: null };
}

// ─── Trigger Voice Cloning ────────────────────────────────────────────────────

export async function startVoiceCloning(
  userId: string,
  name: string,
  sampleUrl: string,
  sampleKey: string
) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Insert a pending voice record
  const { data: voiceRecord, error: dbError } = await insforge.database
    .from("cloned_voices")
    .insert([{
      user_id: userId,
      name,
      voice_type: "custom",
      sample_url: sampleUrl,
      sample_key: sampleKey,
      status: "pending",
    }])
    .select()
    .single();

  if (dbError || !voiceRecord) {
    return { error: dbError?.message || "Failed to create voice record" };
  }

  const record = voiceRecord as any;

  // Trigger background task
  try {
    const handle = await tasks.trigger<typeof cloneVoiceTask>("clone-voice", {
      voiceId: record.id,
      userId,
      sampleUrl,
      name,
    });
    return { voiceId: record.id, runId: handle.id, error: null };
  } catch (err: any) {
    // Clean up the DB record if triggering fails
    await insforge.database.from("cloned_voices").delete().eq("id", record.id);
    return { error: err.message || "Failed to start voice cloning" };
  }
}

// ─── Trigger TTS Generation ───────────────────────────────────────────────────

export async function startTTSGeneration(
  userId: string,
  voiceId: string,
  voiceName: string,
  voiceType: "custom" | "default",
  sampleUrl: string,
  text: string,
  charactersCount: number,
  creditsDeducted: number
) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Deduct credits first
  const deductResult = await deductCreditsAction(userId, creditsDeducted);
  if (deductResult.error) return { error: deductResult.error };

  // Insert pending audio record
  const { data: audioRecord, error: dbError } = await insforge.database
    .from("generated_audios")
    .insert([{
      user_id: userId,
      voice_id: voiceType === "custom" ? voiceId : null,
      voice_name: voiceName,
      text,
      characters_count: charactersCount,
      credits_deducted: creditsDeducted,
      status: "pending",
    }])
    .select()
    .single();

  if (dbError || !audioRecord) {
    // Restore credits if insert failed
    await restoreCreditsAction(userId, creditsDeducted);
    return { error: dbError?.message || "Failed to create audio record" };
  }

  const record = audioRecord as any;

  // Trigger background TTS task
  try {
    const handle = await tasks.trigger<typeof generateTTSTask>("generate-tts", {
      audioId: record.id,
      userId,
      voiceId,
      voiceName,
      voiceType,
      sampleUrl,
      text,
      creditsDeducted,
    });
    return { audioId: record.id, runId: handle.id, error: null };
  } catch (err: any) {
    await restoreCreditsAction(userId, creditsDeducted);
    await insforge.database.from("generated_audios").delete().eq("id", record.id);
    return { error: err.message || "Failed to start TTS generation" };
  }
}

// ─── Run Status ───────────────────────────────────────────────────────────────

export async function getVoiceRunStatus(runId: string) {
  const { runs } = await import("@trigger.dev/sdk");
  try {
    const run = await runs.retrieve(runId);
    return { status: run.status, output: run.output as any, error: null };
  } catch (err: any) {
    return { status: "FAILED", output: undefined, error: err.message };
  }
}