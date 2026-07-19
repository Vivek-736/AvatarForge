import { logger, task } from "@trigger.dev/sdk";
import { createClient } from "@insforge/sdk";

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
});

const DID_API_KEY = process.env.DID_API_KEY!;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;

// ─── Reliable public portrait images for default avatars ──────────────────────
// D-ID needs a fully-public URL — relative paths like /avatars/emma.png won't work
const DEFAULT_AVATAR_PUBLIC_URLS: Record<string, string> = {
  emma: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=512&h=512&fit=crop&crop=face",
  jen:  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=512&h=512&fit=crop&crop=face",
  adam: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=512&h=512&fit=crop&crop=face",
  jack: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=512&h=512&fit=crop&crop=face",
};

// ─── TTS voice maps ────────────────────────────────────────────────────────────
// Gemini 3.1 Flash TTS — confirmed available on OpenRouter
const GEMINI_VOICE_MAP: Record<string, string> = {
  emma: "Aoede",   // soft, warm female
  jen:  "Leda",    // expressive female
  adam: "Puck",    // clear male
  jack: "Fenrir",  // deep male
};

// Deepgram Aura-2 fallback voice map
const DEEPGRAM_VOICE_MAP: Record<string, string> = {
  emma: "aura-2-luna-en",
  jen:  "aura-2-athena-en",
  adam: "aura-2-orion-en",
  jack: "aura-2-orpheus-en",
};

export type GenerateAvatarVideoPayload = {
  videoId: string;
  userId: string;
  title: string;
  script: string;
  avatarImageUrl: string;
  avatarName: string;
  voiceName: string;
  voiceType: "custom" | "default";
  voiceSampleUrl: string;
  screenRatio: "16:9" | "9:16";
  durationSeconds: number;
};

export type GenerateAvatarVideoResult = {
  videoId: string;
  videoUrl: string;
};

// ─── Helper: update DB status ─────────────────────────────────────────────────
async function updateStatus(videoId: string, status: string, extra: Record<string, any> = {}) {
  await insforge.database
    .from("video_generations")
    .update({ status, ...extra })
    .eq("id", videoId);
}

// ─── Helper: resolve avatar image URL for D-ID ────────────────────────────────
// D-ID needs a fully public HTTPS URL. Relative paths won't work.
function resolveAvatarUrl(avatarImageUrl: string, avatarName: string): string {
  // Already a full https URL (custom avatar stored in InsForge)
  if (avatarImageUrl.startsWith("https://") || avatarImageUrl.startsWith("http://")) {
    return avatarImageUrl;
  }
  // Relative path — use our reliable public fallback by avatar name
  const key = avatarName.toLowerCase().trim();
  return DEFAULT_AVATAR_PUBLIC_URLS[key] || DEFAULT_AVATAR_PUBLIC_URLS.emma;
}

// ─── Step 1a: TTS via Google Gemini 3.1 Flash TTS (primary) ──────────────────
async function ttsWithGemini(script: string, voiceName: string): Promise<ArrayBuffer> {
  const voice = GEMINI_VOICE_MAP[voiceName.toLowerCase()] || "Aoede";
  logger.log("TTS via google/gemini-3.1-flash-tts-preview", { voice });

  const response = await fetch("https://openrouter.ai/api/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://avatarforge.app",
      "X-Title": "AvatarForge",
    },
    body: JSON.stringify({
      model: "google/gemini-3.1-flash-tts-preview",
      input: script,
      voice,
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini TTS failed: ${response.status} - ${errText}`);
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength === 0) throw new Error("Gemini TTS returned empty audio");
  return buffer;
}

// ─── Step 1b: TTS via Deepgram Aura-2 (fallback) ─────────────────────────────
async function ttsWithDeepgram(script: string, voiceName: string): Promise<ArrayBuffer> {
  const voice = DEEPGRAM_VOICE_MAP[voiceName.toLowerCase()] || "aura-2-luna-en";
  logger.log("TTS fallback via deepgram/aura-2", { voice });

  const response = await fetch("https://openrouter.ai/api/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://avatarforge.app",
      "X-Title": "AvatarForge",
    },
    body: JSON.stringify({
      model: "deepgram/aura-2",
      input: script,
      voice,
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Deepgram TTS failed: ${response.status} - ${errText}`);
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength === 0) throw new Error("Deepgram TTS returned empty audio");
  return buffer;
}

// ─── Step 1: Generate TTS with fallback chain ─────────────────────────────────
async function generateVoiceAudio(script: string, voiceName: string): Promise<ArrayBuffer> {
  try {
    return await ttsWithGemini(script, voiceName);
  } catch (err: any) {
    logger.warn("Gemini TTS failed, trying Deepgram", { error: err.message });
    return ttsWithDeepgram(script, voiceName);
  }
}

// ─── Step 2: Upload audio to InsForge storage ─────────────────────────────────
async function uploadAudio(audioBuffer: ArrayBuffer): Promise<{ url: string; key: string }> {
  logger.log("Uploading voice audio to storage", { bytes: audioBuffer.byteLength });
  const blob = new Blob([audioBuffer], { type: "audio/mpeg" });
  const { data, error } = await insforge.storage.from("voices").uploadAuto(blob);
  if (error || !data) throw new Error(`Audio upload failed: ${error?.message}`);
  logger.log("Audio uploaded", { url: data.url });
  return { url: data.url, key: data.key };
}

// ─── Step 3: Generate video via D-ID ─────────────────────────────────────────
async function generateWithDID(
  avatarImageUrl: string,
  audioUrl: string,
): Promise<string> {
  logger.log("Submitting to D-ID API", { avatarImageUrl, audioUrl });

  const body = {
    source_url: avatarImageUrl,
    script: {
      type: "audio",
      audio_url: audioUrl,
    },
    config: {
      fluent: true,
      pad_audio: 0.0,
      stitch: true,
    },
  };

  const createResponse = await fetch("https://api.d-id.com/talks", {
    method: "POST",
    headers: {
      Authorization: DID_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!createResponse.ok) {
    const errText = await createResponse.text();
    throw new Error(`D-ID submission failed: ${createResponse.status} - ${errText}`);
  }

  const createData = await createResponse.json() as any;
  const talkId = createData.id;
  if (!talkId) throw new Error(`D-ID returned no talk ID. Response: ${JSON.stringify(createData)}`);

  logger.log("D-ID talk submitted", { talkId, status: createData.status });

  // Poll for completion (up to 5 minutes, every 5s)
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 5000));

    const pollResponse = await fetch(`https://api.d-id.com/talks/${talkId}`, {
      headers: {
        Authorization: DID_API_KEY,
        Accept: "application/json",
      },
    });

    if (!pollResponse.ok) {
      const errText = await pollResponse.text();
      throw new Error(`D-ID polling failed: ${pollResponse.status} - ${errText}`);
    }

    const pollData = await pollResponse.json() as any;
    logger.log(`D-ID poll ${i + 1}`, { status: pollData.status });

    if (pollData.status === "done") {
      const resultUrl = pollData.result_url;
      if (!resultUrl) throw new Error("D-ID returned no result URL");
      logger.log("D-ID video ready", { resultUrl });
      return resultUrl;
    }

    if (pollData.status === "error" || pollData.status === "rejected") {
      const detail = pollData.error?.description || pollData.error || "Unknown D-ID error";
      throw new Error(`D-ID generation ${pollData.status}: ${detail}`);
    }
  }

  throw new Error("D-ID generation timed out after 5 minutes");
}

// ─── Step 4: Download video and upload to InsForge storage ────────────────────
async function downloadAndUploadVideo(videoUrl: string): Promise<{ url: string; key: string }> {
  logger.log("Downloading generated video", { videoUrl });

  const videoResponse = await fetch(videoUrl);
  if (!videoResponse.ok) throw new Error(`Failed to download video: ${videoResponse.status}`);

  const videoBuffer = await videoResponse.arrayBuffer();
  logger.log("Video downloaded", { bytes: videoBuffer.byteLength });

  const videoBlob = new Blob([videoBuffer], { type: "video/mp4" });
  const { data, error } = await insforge.storage.from("videos").uploadAuto(videoBlob);
  if (error || !data) throw new Error(`Video upload failed: ${error?.message}`);

  logger.log("Video uploaded to storage", { url: data.url });
  return { url: data.url, key: data.key };
}

// ─── Main Task ────────────────────────────────────────────────────────────────
export const generateAvatarVideoTask = task({
  id: "generate-avatar-video",
  maxDuration: 600,
  run: async (payload: GenerateAvatarVideoPayload): Promise<GenerateAvatarVideoResult> => {
    logger.log("Starting avatar video generation", {
      videoId: payload.videoId,
      title: payload.title,
      avatarName: payload.avatarName,
      voiceName: payload.voiceName,
    });

    await updateStatus(payload.videoId, "processing");

    try {
      // ── Step 1: Generate TTS audio ───────────────────────────────────────────
      logger.log("Step 1/4: Generating voice audio");
      const audioBuffer = await generateVoiceAudio(payload.script, payload.voiceName);

      // ── Step 2: Upload audio ─────────────────────────────────────────────────
      logger.log("Step 2/4: Uploading audio");
      const { url: audioUrl } = await uploadAudio(audioBuffer);

      // ── Step 3: Resolve avatar image URL ─────────────────────────────────────
      const resolvedAvatarUrl = resolveAvatarUrl(payload.avatarImageUrl, payload.avatarName);
      logger.log("Step 3/4: Generating avatar video with D-ID", { resolvedAvatarUrl });

      const rawVideoUrl = await generateWithDID(resolvedAvatarUrl, audioUrl);

      // ── Step 4: Upload video ─────────────────────────────────────────────────
      logger.log("Step 4/4: Uploading video to storage");
      const { url: videoUrl, key: videoKey } = await downloadAndUploadVideo(rawVideoUrl);

      // ── Complete ─────────────────────────────────────────────────────────────
      await updateStatus(payload.videoId, "completed", {
        video_url: videoUrl,
        video_key: videoKey,
        thumbnail_url: resolvedAvatarUrl,
      });

      logger.log("✓ Avatar video generation complete", { videoId: payload.videoId, videoUrl });
      return { videoId: payload.videoId, videoUrl };

    } catch (err: any) {
      logger.error("Avatar video generation failed", { error: err.message });
      await updateStatus(payload.videoId, "failed", { error_message: err.message });
      throw err;
    }
  },
});