import { logger, task } from "@trigger.dev/sdk";
import { createClient } from "@insforge/sdk";

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
});

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN!;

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
};

export const generateTTSTask = task({
  id: "generate-tts",
  maxDuration: 300,
  run: async (payload: GenerateTTSPayload): Promise<GenerateTTSResult> => {
    logger.log("Starting TTS generation", {
      audioId: payload.audioId,
      voiceName: payload.voiceName,
      textLength: payload.text.length,
    });

    // Mark as processing
    await insforge.database
      .from("generated_audios")
      .update({ status: "processing" })
      .eq("id", payload.audioId);

    try {
      logger.log("Step 1/3: Submitting TTS prediction to Replicate XTTS-v2");

      // Replicate XTTS-v2 uses a reference audio speaker to clone speech
      // Community model — must use /v1/predictions with pinned version hash
      const predictionResponse = await fetch("https://api.replicate.com/v1/predictions", {
        method: "POST",
        headers: {
          "Authorization": `Token ${REPLICATE_API_TOKEN}`,
          "Content-Type": "application/json",
          "Prefer": "wait=5",
        },
        body: JSON.stringify({
          version: "684bc3855b37866c0c65add2ff39c78f3dea3f4ff103a436465326e0f438d55e",
          input: {
            text: payload.text,
            speaker: payload.sampleUrl,
            language: "en",
            cleanup_voice: false,
          },
        }),
      });

      if (!predictionResponse.ok) {
        const errBody = await predictionResponse.text();
        throw new Error(`Replicate submission failed: ${predictionResponse.status} - ${errBody}`);
      }

      const prediction = await predictionResponse.json() as any;
      const predictionUrl = prediction.urls?.get;

      if (!predictionUrl) throw new Error("No prediction URL returned from Replicate");

      logger.log("Step 2/3: Polling for TTS result");

      // Poll up to 4 minutes
      let output: string | null = null;
      for (let i = 0; i < 48; i++) {
        await new Promise((r) => setTimeout(r, 5000));

        const pollResponse = await fetch(predictionUrl, {
          headers: { "Authorization": `Token ${REPLICATE_API_TOKEN}` },
        });

        if (!pollResponse.ok) throw new Error(`Polling failed: ${pollResponse.status}`);

        const pollData = await pollResponse.json() as any;
        logger.log(`Poll ${i + 1}: status=${pollData.status}`);

        if (pollData.status === "succeeded") {
          output = Array.isArray(pollData.output) ? pollData.output[0] : pollData.output;
          break;
        } else if (pollData.status === "failed" || pollData.status === "canceled") {
          throw new Error(`Replicate prediction ${pollData.status}: ${pollData.error || "Unknown error"}`);
        }
      }

      if (!output) throw new Error("TTS prediction timed out after 4 minutes");

      logger.log("Step 3/3: Downloading and uploading generated audio");

      // Download the generated audio file
      const audioResponse = await fetch(output);
      if (!audioResponse.ok) throw new Error(`Failed to download TTS audio: ${audioResponse.status}`);

      const audioBuffer = await audioResponse.arrayBuffer();
      const audioBlob = new Blob([audioBuffer], { type: "audio/wav" });

      // Upload to InsForge voices storage
      const { data: uploadData, error: uploadError } = await insforge.storage
        .from("voices")
        .uploadAuto(audioBlob);

      if (uploadError || !uploadData) {
        throw new Error(`Failed to upload TTS audio: ${uploadError?.message}`);
      }

      // Update DB record with completed status and audio URL
      await insforge.database
        .from("generated_audios")
        .update({
          status: "completed",
          audio_url: uploadData.url,
          audio_key: uploadData.key,
        })
        .eq("id", payload.audioId);

      logger.log("TTS generation completed successfully", { audioId: payload.audioId });

      return {
        audioId: payload.audioId,
        audioUrl: uploadData.url,
      };

    } catch (err: any) {
      logger.error("TTS generation failed", { error: err.message });

      // Mark record as failed (don't delete — user can see their failed generation)
      await insforge.database
        .from("generated_audios")
        .update({
          status: "failed",
          error_message: err.message,
        })
        .eq("id", payload.audioId);

      // Restore deducted credits
      const { data: userData } = await insforge.database
        .from("users")
        .select("credits")
        .eq("id", payload.userId)
        .single();

      if (userData) {
        await insforge.database
          .from("users")
          .update({ credits: (userData as any).credits + payload.creditsDeducted })
          .eq("id", payload.userId);
        logger.log("Credits restored", { amount: payload.creditsDeducted });
      }

      throw err;
    }
  },
});