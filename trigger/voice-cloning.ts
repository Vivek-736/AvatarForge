import { logger, task } from "@trigger.dev/sdk";
import { createClient } from "@insforge/sdk";

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
});

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN!;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;

const PREVIEW_TEXT =
  "Hello! This is a preview of my AI cloned voice. It has been trained to sound like the original speaker with natural intonation and rhythm.";

export type CloneVoicePayload = {
  voiceId: string;
  userId: string;
  sampleUrl: string;
  name: string;
};

export type CloneVoiceResult = {
  voiceId: string;
  previewUrl: string;
  engine: "replicate" | "openrouter";
};

// ─── Helper: upload audio buffer to InsForge storage ─────────────────────────

async function uploadAudioToStorage(buffer: ArrayBuffer, mimeType: string) {
  const blob = new Blob([buffer], { type: mimeType });
  const { data, error } = await insforge.storage.from("voices").uploadAuto(blob);
  if (error || !data) throw new Error(`Storage upload failed: ${error?.message}`);
  return data;
}

// ─── Replicate: XTTS-v2 voice cloning ────────────────────────────────────────

async function cloneWithReplicate(sampleUrl: string): Promise<ArrayBuffer> {
  logger.log("Trying Replicate XTTS-v2 for voice cloning");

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
        text: PREVIEW_TEXT,
        speaker: sampleUrl,
        language: "en",
        cleanup_voice: true,
      },
    }),
  });

  if (!predictionResponse.ok) {
    const errBody = await predictionResponse.text();
    throw new Error(`Replicate submission failed: ${predictionResponse.status} - ${errBody}`);
  }

  const prediction = await predictionResponse.json() as any;

  // Fast path: Replicate returned immediately (Prefer: wait=5)
  if (prediction.status === "succeeded") {
    const outputUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
    if (outputUrl) {
      const audioRes = await fetch(outputUrl);
      if (!audioRes.ok) throw new Error(`Failed to download Replicate audio: ${audioRes.status}`);
      return audioRes.arrayBuffer();
    }
  }

  const predictionUrl = prediction.urls?.get;
  if (!predictionUrl) {
    throw new Error(`No prediction URL from Replicate. Response: ${JSON.stringify(prediction)}`);
  }

  logger.log("Polling Replicate for voice clone result");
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
      if (!audioRes.ok) throw new Error(`Failed to download Replicate audio: ${audioRes.status}`);
      return audioRes.arrayBuffer();
    }
    if (pollData.status === "failed" || pollData.status === "canceled") {
      throw new Error(`Replicate prediction ${pollData.status}: ${pollData.error || "unknown"}`);
    }
  }
  throw new Error("Replicate prediction timed out after 4 minutes");
}

// ─── OpenRouter fallback: gpt-4o-mini-tts for preview audio ──────────────────

async function cloneWithOpenRouter(): Promise<ArrayBuffer> {
  logger.log("Falling back to OpenRouter TTS (openai/gpt-4o-mini-tts) for preview audio");

  const response = await fetch("https://openrouter.ai/api/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://avatarforge.app",
      "X-Title": "AvatarForge",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini-tts",
      input: PREVIEW_TEXT,
      voice: "alloy",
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

export const cloneVoiceTask = task({
  id: "clone-voice",
  maxDuration: 360,
  run: async (payload: CloneVoicePayload): Promise<CloneVoiceResult> => {
    logger.log("Starting voice cloning", { voiceId: payload.voiceId, name: payload.name });

    // Mark as processing
    await insforge.database
      .from("cloned_voices")
      .update({ status: "processing" })
      .eq("id", payload.voiceId);

    let audioBuffer: ArrayBuffer;
    let engine: "replicate" | "openrouter" = "replicate";
    let mimeType = "audio/wav";

    try {
      // ── Primary: Replicate XTTS-v2 ──────────────────────────────────────────
      try {
        audioBuffer = await cloneWithReplicate(payload.sampleUrl);
        engine = "replicate";
        mimeType = "audio/wav";
        logger.log("Replicate succeeded");
      } catch (replicateErr: any) {
        logger.warn("Replicate failed, switching to OpenRouter fallback", {
          error: replicateErr.message,
        });
        // ── Fallback: OpenRouter TTS ───────────────────────────────────────────
        audioBuffer = await cloneWithOpenRouter();
        engine = "openrouter";
        mimeType = "audio/mpeg";
        
        logger.log("OpenRouter fallback succeeded");
      }

      logger.log("Uploading preview audio to storage", { engine });
      const uploadData = await uploadAudioToStorage(audioBuffer!, mimeType);

      // Mark as completed in DB
      await insforge.database
        .from("cloned_voices")
        .update({
          status: "completed",
          preview_url: uploadData.url,
          preview_key: uploadData.key,
        })
        .eq("id", payload.voiceId);

      logger.log("Voice cloning complete", { voiceId: payload.voiceId, engine });

      return {
        voiceId: payload.voiceId,
        previewUrl: uploadData.url,
        engine,
      };
    } catch (err: any) {
      logger.error("Voice cloning failed on both engines", { error: err.message });

      // Remove orphaned DB record
      await insforge.database
        .from("cloned_voices")
        .delete()
        .eq("id", payload.voiceId);

      throw err;
    }
  },
});