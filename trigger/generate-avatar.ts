import { logger, task } from "@trigger.dev/sdk/v3";
import { createClient } from "@insforge/sdk";

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
});

export type GenerateAvatarPayload = {
  userId: string;
  sourceImageUrl: string;
  style: "podcast" | "casual" | "3d-cartoon" | "stylized";
  prompt?: string;
  avatarName?: string;
};

export type GenerateAvatarResult = {
  avatarId: string;
  preview16x9Url: string;
  preview9x16Url: string;
};

export const generateAvatarTask = task({
  id: "generate-avatar",
  maxDuration: 300,
  run: async (payload: GenerateAvatarPayload, { ctx }): Promise<GenerateAvatarResult> => {
    logger.log("Starting avatar generation", { userId: payload.userId, style: payload.style });

    // Step 1: Build the generation prompt
    const styleDescriptions: Record<string, string> = {
      podcast: "professional podcast host style, studio lighting, clean background, business casual",
      casual: "casual friendly style, natural lighting, relaxed environment",
      "3d-cartoon": "3D cartoon animation style, vibrant colors, exaggerated features, Pixar-inspired",
      stylized: "stylized digital art, modern illustration style, artistic rendering",
    };

    const basePrompt = `Transform this person into a high-quality AI avatar with a ${styleDescriptions[payload.style]} look. ${payload.prompt ? `Additional instructions: ${payload.prompt}.` : ""} Make it photorealistic and professional. Maintain the person's facial features.`;

    logger.log("Step 1/4: Generating 16:9 avatar preview");

    // Generate 16:9 ratio avatar
    const image16x9 = await insforge.ai.images.generate({
      model: "google/gemini-3-pro-image-preview",
      prompt: `${basePrompt} Output in 16:9 landscape aspect ratio.`,
      images: [{ url: payload.sourceImageUrl }],
    });

    logger.log("Step 2/4: Uploading 16:9 preview to storage");

    // Convert base64 to Blob and upload to storage
    const blob16x9 = base64ToBlob(image16x9.data[0].b64_json, "image/png");
    const { data: upload16x9, error: err16x9 } = await insforge.storage
      .from("avatars")
      .uploadAuto(blob16x9);

    if (err16x9 || !upload16x9) {
      throw new Error(`Failed to upload 16:9 preview: ${err16x9?.message}`);
    }

    logger.log("Step 3/4: Generating 9:16 avatar preview");

    // Generate 9:16 ratio avatar
    const image9x16 = await insforge.ai.images.generate({
      model: "google/gemini-3-pro-image-preview",
      prompt: `${basePrompt} Output in 9:16 portrait aspect ratio, suitable for mobile and vertical video.`,
      images: [{ url: payload.sourceImageUrl }],
    });

    logger.log("Step 4/4: Uploading 9:16 preview to storage");

    const blob9x16 = base64ToBlob(image9x16.data[0].b64_json, "image/png");
    const { data: upload9x16, error: err9x16 } = await insforge.storage
      .from("avatars")
      .uploadAuto(blob9x16);

    if (err9x16 || !upload9x16) {
      throw new Error(`Failed to upload 9:16 preview: ${err9x16?.message}`);
    }

    logger.log("Avatar generation complete", {
      preview16x9Url: upload16x9.url,
      preview9x16Url: upload9x16.url,
    });

    // Save avatar record to database
    const { data: avatarRecord, error: dbError } = await insforge.database
      .from("avatars")
      .insert([{
        user_id: payload.userId,
        name: payload.avatarName || `${payload.style} Avatar`,
        style: payload.style,
        prompt: payload.prompt || null,
        source_image_url: payload.sourceImageUrl,
        preview_16x9_url: upload16x9.url,
        preview_16x9_key: upload16x9.key,
        preview_9x16_url: upload9x16.url,
        preview_9x16_key: upload9x16.key,
        status: "completed",
      }])
      .select()
      .single();

    if (dbError || !avatarRecord) {
      throw new Error(`Failed to save avatar record: ${dbError?.message}`);
    }

    return {
      avatarId: (avatarRecord as any).id,
      preview16x9Url: upload16x9.url,
      preview9x16Url: upload9x16.url,
    };
  },
});

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = Buffer.from(base64, "base64");
  return new Blob([binary], { type: mimeType });
}