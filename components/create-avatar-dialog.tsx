"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadAvatarSourceImage, getRunStatus } from "@/app/actions/avatar";
import { triggerAvatarGeneration } from "@/app/actions/trigger";
import {
  Upload,
  Sparkles,
  CheckCircle,
  Loader2,
  RefreshCw,
  ImageIcon,
  Mic,
  Monitor,
  Smile,
  Box,
  Wand2,
} from "lucide-react";

const AVATAR_STYLES = [
  { id: "podcast", label: "Podcast", icon: Mic, desc: "Professional studio look" },
  { id: "casual", label: "Casual", icon: Smile, desc: "Natural & relaxed" },
  { id: "3d-cartoon", label: "3D Cartoon", icon: Box, desc: "Pixar-inspired 3D" },
  { id: "stylized", label: "Stylized", icon: Monitor, desc: "Digital art style" },
] as const;

type Style = (typeof AVATAR_STYLES)[number]["id"];

interface Props {
  open: boolean;
  onClose: () => void;
  userId: string;
  onAvatarCreated: () => void;
}

type Step = "form" | "generating" | "result";

const PROGRESS_STEPS = [
  "Uploading your image to storage...",
  "Applying style and prompt...",
  "Generating 16:9 preview...",
  "Generating 9:16 preview...",
  "Saving avatar to library...",
];

export function CreateAvatarDialog({ open, onClose, userId, onAvatarCreated }: Props) {
  const [step, setStep] = useState<Step>("form");
  const [selectedStyle, setSelectedStyle] = useState<Style>("podcast");
  const [prompt, setPrompt] = useState("");
  const [avatarName, setAvatarName] = useState("");
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [progressStep, setProgressStep] = useState(0);
  const [result, setResult] = useState<{ preview16x9Url: string; preview9x16Url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll Trigger.dev run status every 3 seconds
  useEffect(() => {
    if (step !== "generating" || !runId) return;

    let currentStep = 0;
    const stepInterval = setInterval(() => {
      currentStep = Math.min(currentStep + 1, PROGRESS_STEPS.length - 2);
      setProgressStep(currentStep);
    }, 8000);

    pollingRef.current = setInterval(async () => {
      const { status, output, error: runError } = await getRunStatus(runId);

      if (status === "COMPLETED" && output) {
        clearInterval(pollingRef.current!);
        clearInterval(stepInterval);
        setProgressStep(PROGRESS_STEPS.length - 1);
        setTimeout(() => {
          setResult({
            preview16x9Url: output.preview16x9Url,
            preview9x16Url: output.preview9x16Url,
          });
          setStep("result");
          onAvatarCreated();
        }, 800);
      } else if (["FAILED", "CRASHED", "CANCELED", "SYSTEM_FAILURE", "TIMED_OUT"].includes(status)) {
        clearInterval(pollingRef.current!);
        clearInterval(stepInterval);
        setError(runError || "Avatar generation failed. Please try again.");
        setStep("form");
      }
    }, 3000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      clearInterval(stepInterval);
    };
  }, [step, runId, onAvatarCreated]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewFile(URL.createObjectURL(file));
    setError(null);
  };

  const handleGenerate = useCallback(async () => {
    if (!selectedFile) {
      setError("Please upload an image first.");
      return;
    }
    setError(null);
    setProgressStep(0);
    setStep("generating");

    // Upload the source image to InsForge storage
    const fd = new FormData();
    fd.append("file", selectedFile);
    const uploadResult = await uploadAvatarSourceImage(fd);

    if ("error" in uploadResult && uploadResult.error) {
      setError(uploadResult.error);
      setStep("form");
      return;
    }

    setProgressStep(1);

    // Trigger the Trigger.dev task
    const { runId: newRunId, error: triggerError } = await triggerAvatarGeneration({
      userId,
      sourceImageUrl: (uploadResult as any).url,
      style: selectedStyle,
      prompt: prompt || undefined,
      avatarName: avatarName || undefined,
    });

    if (triggerError || !newRunId) {
      setError(triggerError || "Failed to start generation");
      setStep("form");
      return;
    }

    setRunId(newRunId);
  }, [selectedFile, selectedStyle, prompt, avatarName, userId]);

  const handleUploadAsIs = useCallback(async () => {
    if (!selectedFile) {
      setError("Please upload an image first.");
      return;
    }
    setError(null);
    setStep("generating");

    const fd = new FormData();
    fd.append("file", selectedFile);
    const uploadResult = await uploadAvatarSourceImage(fd);

    if ("error" in uploadResult && uploadResult.error) {
      setError(uploadResult.error);
      setStep("form");
      return;
    }

    const url = (uploadResult as any).url;
    setResult({ preview16x9Url: url, preview9x16Url: url });
    setStep("result");
    onAvatarCreated();
  }, [selectedFile, onAvatarCreated]);

  const handleReset = () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    setStep("form");
    setResult(null);
    setRunId(null);
    setError(null);
    setPreviewFile(null);
    setSelectedFile(null);
    setPrompt("");
    setAvatarName("");
    setSelectedStyle("podcast");
    setProgressStep(0);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[720px] max-w-[92vw] p-0 gap-0 rounded-2xl border border-border">
        <DialogHeader className="px-7 py-5 border-b border-border">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            {step === "form" && "Create New Avatar"}
            {step === "generating" && "Generating your Avatar..."}
            {step === "result" && "Your Avatar is Ready!"}
          </DialogTitle>
        </DialogHeader>

        {/* FORM STEP */}
        {step === "form" && (
          <div className="px-7 py-6 space-y-5">
            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {/* Avatar Name */}
            <div className="space-y-2">
              <label className="text-sm font-semibold pl-1.5 pb-2">
                Avatar Name <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                placeholder="e.g. My Podcast Avatar"
                value={avatarName}
                onChange={(e) => setAvatarName(e.target.value)}
                className="rounded-xl h-11"
              />
            </div>

            {/* Upload */}
            <div className="space-y-2">
              <label className="text-sm font-semibold pl-1.5 pb-2">
                Upload Your Photo <span className="text-destructive">*</span>
              </label>
              <div
                onClick={() => fileRef.current?.click()}
                className="relative cursor-pointer rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/40 transition-all flex flex-col items-center justify-center h-40 overflow-hidden"
              >
                {previewFile ? (
                  <>
                    <img src={previewFile} alt="Preview" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <p className="text-white text-sm font-medium">Click to change</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="h-11 w-11 rounded-full bg-muted flex items-center justify-center mb-2">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-medium">Click to upload your photo</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>

            {/* Style — 4 horizontal pills */}
            <div className="space-y-2">
              <label className="text-sm font-semibold pl-1.5 pb-2">Avatar Style</label>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_STYLES.map((style) => {
                  const Icon = style.icon;
                  const active = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border text-center transition-all ${
                        active
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/40 hover:bg-muted/50"
                      }`}
                    >
                      <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${active ? "bg-primary/10" : "bg-muted"}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold leading-tight">{style.label}</p>
                        <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{style.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt */}
            <div className="space-y-2">
              <label className="text-sm font-semibold pl-1.5 pb-2">
                Custom Prompt <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Add a warm smile, put me in a modern office background..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <Button
                onClick={handleGenerate}
                disabled={!selectedFile}
                className="flex-1 h-11 rounded-xl font-semibold gap-2"
              >
                <Sparkles className="h-4 w-4" />
                Generate with AI
              </Button>
              <Button
                onClick={handleUploadAsIs}
                disabled={!selectedFile}
                variant="outline"
                className="flex-1 h-11 rounded-xl font-semibold gap-2"
              >
                <ImageIcon className="h-4 w-4" />
                Upload as It Is
              </Button>
            </div>
          </div>
        )}

        {/* GENERATING STEP */}
        {step === "generating" && (
          <div className="p-8 flex flex-col items-center gap-6">
            <div className="relative">
              <div className="h-24 w-24 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="h-12 w-12 text-primary animate-pulse" />
              </div>
              <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                <Loader2 className="h-4 w-4 text-primary-foreground animate-spin" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold">Generating your AI Avatar</p>
              <p className="text-sm text-muted-foreground mt-1">This may take up to 60 seconds</p>
            </div>
            <div className="w-full max-w-sm space-y-3">
              {PROGRESS_STEPS.map((label, i) => {
                const isDone = i < progressStep;
                const isCurrent = i === progressStep;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isDone
                        ? "bg-primary"
                        : isCurrent
                        ? "bg-primary/20 border border-primary"
                        : "bg-muted border border-border"
                    }`}>
                      {isDone ? (
                        <CheckCircle className="h-3.5 w-3.5 text-primary-foreground" />
                      ) : isCurrent ? (
                        <Loader2 className="h-3 w-3 text-primary animate-spin" />
                      ) : null}
                    </div>
                    <p className={`text-sm ${isDone ? "text-foreground font-medium" : isCurrent ? "text-foreground" : "text-muted-foreground"}`}>
                      {label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RESULT STEP */}
        {step === "result" && result && (
          <div className="p-6 space-y-6">
            <div className="rounded-xl border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/30 px-4 py-3 flex items-center gap-3 text-green-700 dark:text-green-400">
              <CheckCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-semibold">Your avatar has been generated and saved to your library!</p>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="col-span-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">16:9 Landscape</p>
                <div className="rounded-xl overflow-hidden border border-border bg-muted w-full aspect-video">
                  <img src={result.preview16x9Url} alt="16:9 preview" className="h-full w-full object-cover" />
                </div>
              </div>
              <div className="col-span-2 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">9:16 Portrait</p>
                <div className="rounded-xl overflow-hidden border border-border bg-muted w-full" style={{ aspectRatio: "9/16" }}>
                  <img src={result.preview9x16Url} alt="9:16 preview" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleClose} className="flex-1 h-11 rounded-xl font-semibold">
                Save & Close
              </Button>
              <Button onClick={handleReset} variant="outline" className="h-11 rounded-xl gap-2">
                <RefreshCw className="h-4 w-4" />
                Generate New
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}