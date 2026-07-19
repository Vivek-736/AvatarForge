import { logger, task } from "@trigger.dev/sdk";
import { createClient } from "@insforge/sdk";

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
});

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN!;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;

export type GenerateTTSPayload = {
  audioId: string;
  userId: string;
  voiceId: string;
  voiceName: string;
  voiceType: "custom" | "default";
  sampleUrl: string;
  text: string;
  creditsDeducted: number;
};

export type GenerateTTSResult = {
  audioId: string;
  audioUrl: string;
  engine: "replicate" | "openrouter";
};

// ─── Helper: upload audio buffer to InsForge storage ─────────────────────────

async function uploadAudioToStorage(buffer: ArrayBuffer, mimeType: string) {
  const blob = new Blob([buffer], { type: mimeType });
  const { data, error } = await insforge.storage.from("voices").uploadAuto(blob);
  if (error || !data) throw new Error(`Storage upload failed: ${error?.message}`);
  return data;
}

// ─── Helper: restore credits on failure ──────────────────────────────────────

async function restoreCredits(userId: string, amount: number) {
  const { data } = await insforge.database
    .from("users")
    .select("credits")
    .eq("id", userId)
    .single();
  if (data) {
    await insforge.database
      .from("users")
      .update({ credits: (data as any).credits + amount })
      .eq("id", userId);
    logger.log("Credits restored", { amount });
  }
}

// ─── Replicate: XTTS-v2 TTS with reference voice ─────────────────────────────

async function ttsWithReplicate(text: string, sampleUrl: string): Promise<ArrayBuffer> {
  logger.log("Trying Replicate XTTS-v2 for TTS");

  const predictionResponse = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      Authorization: `Token ${REPLICATE_API_TOKEN}`,
      "Content-Type": "application/json",
      Prefer: "wait=5",
    },
    body: JSON.stringify({
      version: "684bc3855b37866c0c65add2ff39c78f3dea3f4ff103a436465326e0f438d55e",
      input: {
        text,
        speaker: sampleUrl,
        language: "en",
        cleanup_voice: false,
      },
    }),
  });

  if (!predictionResponse.ok) {
    const errBody = await predictionResponse.text();
    throw new Error(`Replicate TTS submission failed: ${predictionResponse.status} - ${errBody}`);
  }

  const prediction = await predictionResponse.json() as any;

  // Fast path: completed immediately
  if (prediction.status === "succeeded") {
    const outputUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
    if (outputUrl) {
      const audioRes = await fetch(outputUrl);
      if (!audioRes.ok) throw new Error(`Failed to download Replicate TTS audio: ${audioRes.status}`);
      return audioRes.arrayBuffer();
    }
  }

  const predictionUrl = prediction.urls?.get;
  if (!predictionUrl) {
    throw new Error(`No prediction URL from Replicate. Response: ${JSON.stringify(prediction)}`);
  }

  // Poll
  for (let i = 0; i < 48; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const poll = await fetch(predictionUrl, {
      headers: { Authorization: `Token ${REPLICATE_API_TOKEN}` },
    });
    if (!poll.ok) throw new Error(`Replicate poll failed: ${poll.status}`);
    const pollData = await poll.json() as any;
    logger.log(`Poll ${i + 1}: ${pollData.status}`);

    if (pollData.status === "succeeded") {
      const outputUrl = Array.isArray(pollData.output) ? pollData.output[0] : pollData.output;
      if (!outputUrl) throw new Error("Replicate returned no output URL");
      const audioRes = await fetch(outputUrl);
      if (!audioRes.ok) throw new Error(`Failed to download TTS audio: ${audioRes.status}`);
      return audioRes.arrayBuffer();
    }
    if (pollData.status === "failed" || pollData.status === "canceled") {
      throw new Error(`Replicate TTS prediction ${pollData.status}: ${pollData.error || "unknown"}`);
    }
  }
  throw new Error("Replicate TTS prediction timed out after 4 minutes");
}

// ─── OpenRouter fallback: Deepgram Aura-2 ────────────────────────────────────

// Map voice names to Deepgram Aura-2 voice IDs
const VOICE_MAP: Record<string, string> = {
  emma: "aura-2-luna-en",
  jen:  "aura-2-athena-en",
  adam: "aura-2-orion-en",
  jack: "aura-2-orpheus-en",
};

function pickOpenRouterVoice(voiceName: string): string {
  const key = voiceName.toLowerCase().trim();
  return VOICE_MAP[key] || "aura-2-luna-en";
}

async function ttsWithOpenRouter(text: string, voiceName: string): Promise<ArrayBuffer> {
  logger.log("Falling back to OpenRouter TTS (deepgram/aura-2)", { voiceName });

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
      input: text,
      voice: pickOpenRouterVoice(voiceName),
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`OpenRouter TTS fallback failed: ${response.status} - ${errBody}`);
  }

  return response.arrayBuffer();
}

// ─── Task ─────────────────────────────────────────────────────────────────────

export const generateTTSTask = task({
  id: "generate-tts",
  maxDuration: 360,
  run: async (payload: GenerateTTSPayload): Promise<GenerateTTSResult> => {
    logger.log("Starting TTS generation", {
      audioId: payload.audioId,
      voiceName: payload.voiceName,
      textLength: payload.text.length,
      voiceType: payload.voiceType,
    });

    // Mark as processing
    await insforge.database
      .from("generated_audios")
      .update({ status: "processing" })
      .eq("id", payload.audioId);

    let audioBuffer: ArrayBuffer;
    let engine: "replicate" | "openrouter" = "replicate";
    let mimeType = "audio/wav";

    try {
      // ── Primary: Replicate XTTS-v2 (works for both custom and default voices) ─
      try {
        audioBuffer = await ttsWithReplicate(payload.text, payload.sampleUrl);
        engine = "replicate";
        mimeType = "audio/wav";
        logger.log("Replicate TTS succeeded");
      } catch (replicateErr: any) {
        logger.warn("Replicate TTS failed, switching to OpenRouter fallback", {
          error: replicateErr.message,
        });
        // ── Fallback: OpenRouter TTS ──────────────────────────────────────────
        audioBuffer = await ttsWithOpenRouter(payload.text, payload.voiceName);
        engine = "openrouter";
        mimeType = "audio/mpeg";
        logger.log("OpenRouter TTS fallback succeeded");
      }

      logger.log("Uploading TTS audio to storage", { engine });
      const uploadData = await uploadAudioToStorage(audioBuffer!, mimeType);

      // Mark as completed
      await insforge.database
        .from("generated_audios")
        .update({
          status: "completed",
          audio_url: uploadData.url,
          audio_key: uploadData.key,
        })
        .eq("id", payload.audioId);

      logger.log("TTS generation complete", { audioId: payload.audioId, engine });

      return {
        audioId: payload.audioId,
        audioUrl: uploadData.url,
        engine,
      };
    } catch (err: any) {
      logger.error("TTS generation failed on both engines", { error: err.message });

      // Mark as failed
      await insforge.database
        .from("generated_audios")
        .update({
          status: "failed",
          error_message: err.message,
        })
        .eq("id", payload.audioId);

      // Restore credits
      await restoreCredits(payload.userId, payload.creditsDeducted);

      throw err;
    }
  },
});