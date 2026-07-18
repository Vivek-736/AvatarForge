"use server";

import { tasks } from "@trigger.dev/sdk/v3";
import type { generateAvatarTask } from "@/trigger/generate-avatar";

export async function triggerAvatarGeneration(payload: {
  userId: string;
  sourceImageUrl: string;
  style: "podcast" | "casual" | "3d-cartoon" | "stylized";
  prompt?: string;
  avatarName?: string;
}) {
  try {
    const handle = await tasks.trigger<typeof generateAvatarTask>(
      "generate-avatar",
      payload
    );
    return { runId: handle.id, error: null };
  } catch (err: any) {
    return { runId: null, error: err.message || "Failed to trigger generation" };
  }
}