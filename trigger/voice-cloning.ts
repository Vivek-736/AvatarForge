import { logger, task } from "@trigger.dev/sdk";
import { createClient } from "@insforge/sdk";

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
});

const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN!;

export type CloneVoicePayload = {
  voiceId: string;
  userId: string;
  sampleUrl: string;
  name: string;
};

export type CloneVoiceResult = {
  voiceId: string;
  previewUrl: string;
};

export const cloneVoiceTask = task({
  id: "clone-voice",
  maxDuration: 300,
  run: async (payload: CloneVoicePayload): Promise<CloneVoiceResult> => {
    logger.log("Starting voice cloning", { voiceId: payload.voiceId, name: payload.name });

    // Mark as processing in DB
    await insforge.database
      .from("cloned_voices")
      .update({ status: "processing" })
      .eq("id", payload.voiceId);

    let predictionUrl: string;

    try {
      logger.log("Step 1/3: Submitting voice cloning prediction to Replicate");

      // Submit prediction to Replicate XTTS-v2 model (community model — must use /v1/predictions with pinned version hash)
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
            text: "Hello! This is a preview of my AI cloned voice. It has been trained to sound like the original speaker with natural intonation and rhythm.",
            speaker: payload.sampleUrl,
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
      predictionUrl = prediction.urls?.get;

      if (!predictionUrl) throw new Error(`No prediction URL returned from Replicate. Response: ${JSON.stringify(prediction)}`);

      logger.log("Step 2/3: Polling Replicate for prediction result", { predictionUrl });

      // Poll for up to 4 minutes (48 polls × 5s)
      let output: string | null = null;
      for (let i = 0; i < 48; i++) {
        await new Promise((r) => setTimeout(r, 5000));

        const pollResponse = await fetch(predictionUrl, {
          headers: { "Authorization": `Token ${REPLICATE_API_TOKEN}` },
        });

        if (!pollResponse.ok) {
          throw new Error(`Polling failed: ${pollResponse.status}`);
        }

        const pollData = await pollResponse.json() as any;
        logger.log(`Poll ${i + 1}: status=${pollData.status}`);

        if (pollData.status === "succeeded") {
          output = Array.isArray(pollData.output) ? pollData.output[0] : pollData.output;
          break;
        } else if (pollData.status === "failed" || pollData.status === "canceled") {
          throw new Error(`Replicate prediction ${pollData.status}: ${pollData.error || "Unknown error"}`);
        }
      }

      if (!output) throw new Error("Prediction timed out after 4 minutes");

      logger.log("Step 3/3: Downloading and uploading preview audio");

      // Download the generated audio file
      const audioResponse = await fetch(output);
      if (!audioResponse.ok) throw new Error(`Failed to download generated audio: ${audioResponse.status}`);

      const audioBuffer = await audioResponse.arrayBuffer();
      const audioBlob = new Blob([audioBuffer], { type: "audio/wav" });

      // Upload preview audio to storage
      const { data: uploadData, error: uploadError } = await insforge.storage
        .from("voices")
        .uploadAuto(audioBlob);

      if (uploadError || !uploadData) {
        throw new Error(`Failed to upload preview audio: ${uploadError?.message}`);
      }

      // Update DB record to completed
      await insforge.database
        .from("cloned_voices")
        .update({
          status: "completed",
          preview_url: uploadData.url,
          preview_key: uploadData.key,
        })
        .eq("id", payload.voiceId);

      logger.log("Voice cloning completed successfully", { voiceId: payload.voiceId });

      return {
        voiceId: payload.voiceId,
        previewUrl: uploadData.url,
      };

    } catch (err: any) {
      logger.error("Voice cloning failed", { error: err.message });

      await insforge.database
        .from("cloned_voices")
        .delete()
        .eq("id", payload.voiceId);

      throw err;
    }
  },
});