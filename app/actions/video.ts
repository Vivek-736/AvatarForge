"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@insforge/sdk/ssr";
import { tasks, runs } from "@trigger.dev/sdk";
import type { generateAvatarVideoTask } from "@/trigger/generate-avatar-video";

const insforgeConfig = {
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
};

// VIDEO_CREDIT_COSTS is imported from @/lib/video-constants (not exported here
// because "use server" files can only export async functions)

// ─── Fetch all video generations for a user ───────────────────────────────────
export async function getUserVideoGenerations(userId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("video_generations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return { videos: [], error: error.message };
  return { videos: (data || []) as any[], error: null };
}

// ─── Fetch single video generation ───────────────────────────────────────────
export async function getVideoGeneration(id: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("video_generations")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return { video: null, error: error?.message || "Not found" };
  return { video: data as any, error: null };
}

// ─── Delete video generation ──────────────────────────────────────────────────
export async function deleteVideoGeneration(id: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Fetch record to get storage keys
  const { data } = await insforge.database
    .from("video_generations")
    .select("video_key")
    .eq("id", id)
    .single();

  if (data && (data as any).video_key) {
    await insforge.storage.from("videos").remove((data as any).video_key);
  }

  const { error } = await insforge.database
    .from("video_generations")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };
  return { error: null };
}

// ─── AI script generation ─────────────────────────────────────────────────────
export async function generateScriptWithAI(topic: string, tone: string) {
  const toneDescriptions: Record<string, string> = {
    professional: "formal, authoritative, and business-focused",
    friendly: "warm, conversational, and approachable",
    energetic: "dynamic, enthusiastic, and exciting",
    educational: "informative, clear, and instructional",
    promotional: "persuasive, compelling, and action-oriented",
  };

  const toneDesc = toneDescriptions[tone] || "professional";

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://avatarforge.app",
      "X-Title": "AvatarForge",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a professional scriptwriter for AI avatar videos. Write short, engaging scripts that work well when spoken aloud. Keep scripts between 50-200 words. Do not include stage directions, speaker labels, or markdown formatting. Write only the spoken words.`,
        },
        {
          role: "user",
          content: `Write a ${toneDesc} video script about: "${topic}". The script should sound natural when spoken by an AI avatar presenter.`,
        },
      ],
      max_tokens: 300,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    return { script: null, error: `AI script generation failed: ${err}` };
  }

  const data = await response.json() as any;
  const script = data.choices?.[0]?.message?.content?.trim();
  if (!script) return { script: null, error: "No script returned" };
  return { script, error: null };
}

// ─── Start video generation (no credit system) ────────────────────────────────
export async function startVideoGeneration(params: {
  userId: string;
  title: string;
  script: string;
  avatarId: string | null;
  avatarName: string;
  avatarImageUrl: string;
  voiceId: string;
  voiceName: string;
  voiceType: "custom" | "default";
  voiceSampleUrl: string;
  screenRatio: "16:9" | "9:16";
  durationSeconds: number;
}) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  // Insert pending record
  const { data: record, error: dbError } = await insforge.database
    .from("video_generations")
    .insert([{
      user_id: params.userId,
      title: params.title,
      script: params.script,
      avatar_id: params.avatarId,
      avatar_name: params.avatarName,
      avatar_image_url: params.avatarImageUrl,
      voice_id: params.voiceId,
      voice_name: params.voiceName,
      voice_type: params.voiceType,
      screen_ratio: params.screenRatio,
      duration_seconds: params.durationSeconds,
      credits_deducted: 0,
      status: "pending",
    }])
    .select()
    .single();

  if (dbError || !record) {
    return { error: dbError?.message || "Failed to create video record" };
  }

  const videoRecord = record as any;

  // Trigger background task
  try {
    const handle = await tasks.trigger<typeof generateAvatarVideoTask>(
      "generate-avatar-video",
      {
        videoId: videoRecord.id,
        userId: params.userId,
        title: params.title,
        script: params.script,
        avatarName: params.avatarName,
        avatarImageUrl: params.avatarImageUrl,
        voiceName: params.voiceName,
        voiceType: params.voiceType,
        voiceSampleUrl: params.voiceSampleUrl,
        screenRatio: params.screenRatio,
        durationSeconds: params.durationSeconds,
      }
    );

    return { videoId: videoRecord.id, runId: handle.id, error: null };
  } catch (err: any) {
    // Clean DB record on trigger failure
    await insforge.database
      .from("video_generations")
      .delete()
      .eq("id", videoRecord.id);
    return { error: err.message || "Failed to start video generation" };
  }
}


// ─── Poll run status ──────────────────────────────────────────────────────────
export async function getVideoRunStatus(runId: string) {
  try {
    const run = await runs.retrieve(runId);
    return {
      status: run.status,
      isCompleted: run.status === "COMPLETED",
      isFailed: run.status === "FAILED" || run.status === "CANCELED",
      output: run.output as any,
      error: null,
    };
  } catch (err: any) {
    return { 
      status: "FAILED", 
      isCompleted: false, 
      isFailed: true, 
      output: null, 
      error: err.message 
    };
  }
}