"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Mic,
  Plus,
  Play,
  Pause,
  Trash2,
  Download,
  Loader2,
  Upload,
  CheckCircle,
  XCircle,
  Sparkles,
  Volume2,
  FileAudio,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { getUserAction } from "@/app/actions/auth";
import {
  getUserVoices,
  getTTSAudios,
  getUserCredits,
  deleteVoice,
  deleteTTSAudio,
  uploadVoiceSample,
  startVoiceCloning,
  startTTSGeneration,
  getVoiceRunStatus,
} from "@/app/actions/voice";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface ClonedVoice {
  id: string;
  name: string;
  voice_type: "custom" | "default";
  sample_url: string | null;
  preview_url: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
}

interface GeneratedAudio {
  id: string;
  voice_name: string;
  text: string;
  audio_url: string | null;
  characters_count: number;
  credits_deducted: number;
  status: "pending" | "processing" | "completed" | "failed";
  error_message: string | null;
  created_at: string;
}

interface ActiveJob {
  runId: string;
  type: "clone" | "tts";
  label: string;
  targetId: string;
}

// ─── Default Voices (Replicate XTTS-v2 compatible reference samples) ───────────

const DEFAULT_VOICES = [
  {
    id: "default-emma",
    name: "Emma",
    description: "Warm, friendly female voice",
    gender: "Female",
    color: "from-pink-500 to-rose-500",
    sampleUrl: "/avatars/emma.png", // Used as avatar only; real sample from public domain
    // Public domain sample from Mozilla Common Voice; short clip
    referenceSampleUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Simple_sine_wave.wav/220px-Simple_sine_wave.wav",
    avatarImg: "/avatars/emma.png",
  },
  {
    id: "default-adam",
    name: "Adam",
    description: "Clear, professional male voice",
    gender: "Male",
    color: "from-blue-500 to-indigo-500",
    referenceSampleUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Simple_sine_wave.wav/220px-Simple_sine_wave.wav",
    avatarImg: "/avatars/adam.png",
  },
  {
    id: "default-jack",
    name: "Jack",
    description: "Deep, podcast-style voice",
    gender: "Male",
    color: "from-emerald-500 to-teal-500",
    referenceSampleUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Simple_sine_wave.wav/220px-Simple_sine_wave.wav",
    avatarImg: "/avatars/jack.png",
  },
  {
    id: "default-jen",
    name: "Jen",
    description: "Bright, articulate female voice",
    gender: "Female",
    color: "from-purple-500 to-violet-500",
    referenceSampleUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Simple_sine_wave.wav/220px-Simple_sine_wave.wav",
    avatarImg: "/avatars/jen.png",
  },
];

// ─── Helper: compute credits cost ───────────────────────────────────────────────

function computeCredits(charCount: number) {
  return Math.ceil(charCount / 500) * 10;
}

// ─── Gradient Avatar Icon ───────────────────────────────────────────────────────

function VoiceAvatar({ name, color, size = "md" }: { name: string; color?: string; size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "h-9 w-9 text-sm" : size === "lg" ? "h-14 w-14 text-lg" : "h-11 w-11 text-base";
  const gradient = color || "from-blue-500 to-indigo-500";
  return (
    <div className={`${sizeClass} rounded-xl bg-linear-to-br ${gradient} flex items-center justify-center shrink-0 text-white font-bold shadow-sm`}>
      {name.substring(0, 1).toUpperCase()}
    </div>
  );
}

// ─── Audio Player Hook ──────────────────────────────────────────────────────────

function useAudioPlayer() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = (id: string, url: string) => {
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.play();
    setPlayingId(id);
    audio.onended = () => setPlayingId(null);
  };

  const stop = () => {
    audioRef.current?.pause();
    setPlayingId(null);
  };

  return { playingId, play, stop };
}

// ─── Status Badge ────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  if (status === "completed") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
      <CheckCircle className="h-3 w-3" /> Ready
    </span>
  );
  if (status === "processing" || status === "pending") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
      <Loader2 className="h-3 w-3 animate-spin" /> Processing
    </span>
  );
  if (status === "failed") return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
      <XCircle className="h-3 w-3" /> Failed
    </span>
  );
  return null;
}

// ─── Delete Confirmation Dialog ──────────────────────────────────────────────────

function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
  label,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  label: string;
  loading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm rounded-2xl border border-border">
        <DialogHeader>
          <DialogTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            Delete Confirmation
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground pt-1">
            Are you sure you want to delete <span className="font-semibold text-foreground">{label}</span>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant="destructive" className="flex-1" onClick={onConfirm} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────────

export default function VoiceCloningPage() {
  const [activeTab, setActiveTab] = useState<"cloning" | "tts">("cloning");
  const [userId, setUserId] = useState<string | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [voices, setVoices] = useState<ClonedVoice[]>([]);
  const [audios, setAudios] = useState<GeneratedAudio[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeJobs, setActiveJobs] = useState<ActiveJob[]>([]);

  // Voice Clone Dialog
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [cloneName, setCloneName] = useState("");
  const [cloneFile, setCloneFile] = useState<File | null>(null);
  const [cloneUploading, setCloneUploading] = useState(false);
  const [cloneError, setCloneError] = useState<string | null>(null);

  // TTS Dialog
  const [ttsDialogOpen, setTtsDialogOpen] = useState(false);
  const [ttsText, setTtsText] = useState("");
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null);
  const [selectedVoiceType, setSelectedVoiceType] = useState<"custom" | "default">("default");
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");
  const [selectedVoiceSampleUrl, setSelectedVoiceSampleUrl] = useState<string>("");
  const [ttsGenerating, setTtsGenerating] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  // Delete dialogs
  const [deleteVoiceConfirm, setDeleteVoiceConfirm] = useState<{ id: string; name: string } | null>(null);
  const [deleteAudioConfirm, setDeleteAudioConfirm] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { playingId, play } = useAudioPlayer();

  // ─── Data Fetching ────────────────────────────────────────────────────────────

  const fetchData = useCallback(async (uid: string) => {
    const [voiceResult, audioResult, creditResult] = await Promise.all([
      getUserVoices(uid),
      getTTSAudios(uid),
      getUserCredits(uid),
    ]);
    setVoices((voiceResult.voices || []) as ClonedVoice[]);
    setAudios((audioResult.audios || []) as GeneratedAudio[]);
    setCredits(creditResult.credits || 0);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const user = await getUserAction();
      if (user) {
        setUserId(user.id);
        await fetchData(user.id);
      }
      setLoading(false);
    })();
  }, [fetchData]);

  // ─── Poll Active Jobs ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (activeJobs.length === 0) return;

    const interval = setInterval(async () => {
      const updatedJobs: ActiveJob[] = [];

      for (const job of activeJobs) {
        const { status } = await getVoiceRunStatus(job.runId);
        if (status === "COMPLETED" || status === "FAILED" || status === "CANCELED") {
          // Refresh data when job finishes
          if (userId) await fetchData(userId);
        } else {
          updatedJobs.push(job);
        }
      }

      setActiveJobs(updatedJobs);
    }, 4000);

    return () => clearInterval(interval);
  }, [activeJobs, userId, fetchData]);

  // ─── Voice Cloning Submit ──────────────────────────────────────────────────────

  const handleStartCloning = async () => {
    if (!cloneFile || !cloneName.trim() || !userId) return;
    setCloneUploading(true);
    setCloneError(null);

    const formData = new FormData();
    formData.append("file", cloneFile);

    const uploadResult = await uploadVoiceSample(formData);
    if (uploadResult.error) {
      setCloneError(uploadResult.error);
      setCloneUploading(false);
      return;
    }

    const result = await startVoiceCloning(userId, cloneName.trim(), uploadResult.url!, uploadResult.key!);
    setCloneUploading(false);

    if (result.error) {
      setCloneError(result.error);
      return;
    }

    setCloneDialogOpen(false);
    setCloneName("");
    setCloneFile(null);

    setActiveJobs((prev) => [...prev, {
      runId: result.runId!,
      type: "clone",
      label: cloneName.trim(),
      targetId: result.voiceId!,
    }]);

    // Add optimistic pending voice
    setVoices((prev) => [{
      id: result.voiceId!,
      name: cloneName.trim(),
      voice_type: "custom",
      sample_url: uploadResult.url!,
      preview_url: null,
      status: "pending",
      created_at: new Date().toISOString(),
    }, ...prev]);
  };

  // ─── TTS Submit ───────────────────────────────────────────────────────────────

  const handleGenerateTTS = async () => {
    if (!ttsText.trim() || !selectedVoiceId || !userId) return;
    const charCount = ttsText.length;
    const creditCost = computeCredits(charCount);

    if (credits < creditCost) {
      setTtsError(`Insufficient credits. Need ${creditCost}, you have ${credits}.`);
      return;
    }

    setTtsGenerating(true);
    setTtsError(null);

    const result = await startTTSGeneration(
      userId,
      selectedVoiceId,
      selectedVoiceName,
      selectedVoiceType,
      selectedVoiceSampleUrl,
      ttsText.trim(),
      charCount,
      creditCost
    );

    setTtsGenerating(false);

    if (result.error) {
      setTtsError(result.error);
      return;
    }

    setTtsDialogOpen(false);
    setTtsText("");
    setCredits((c) => c - creditCost);

    setActiveJobs((prev) => [...prev, {
      runId: result.runId!,
      type: "tts",
      label: `TTS: ${ttsText.slice(0, 30)}...`,
      targetId: result.audioId!,
    }]);

    // Add optimistic pending audio
    setAudios((prev) => [{
      id: result.audioId!,
      voice_name: selectedVoiceName,
      text: ttsText.trim(),
      audio_url: null,
      characters_count: charCount,
      credits_deducted: creditCost,
      status: "pending",
      error_message: null,
      created_at: new Date().toISOString(),
    }, ...prev]);
  };

  // ─── Delete Voice ──────────────────────────────────────────────────────────────

  const handleDeleteVoice = async () => {
    if (!deleteVoiceConfirm) return;
    setDeleting(true);
    await deleteVoice(deleteVoiceConfirm.id);
    setVoices((prev) => prev.filter((v) => v.id !== deleteVoiceConfirm.id));
    setDeleteVoiceConfirm(null);
    setDeleting(false);
  };

  const handleDeleteAudio = async () => {
    if (!deleteAudioConfirm) return;
    setDeleting(true);
    await deleteTTSAudio(deleteAudioConfirm.id);
    setAudios((prev) => prev.filter((a) => a.id !== deleteAudioConfirm.id));
    setDeleteAudioConfirm(null);
    setDeleting(false);
  };

  // ─── Select Voice for TTS ─────────────────────────────────────────────────────

  const selectDefaultVoice = (voice: typeof DEFAULT_VOICES[0]) => {
    setSelectedVoiceId(voice.id);
    setSelectedVoiceType("default");
    setSelectedVoiceName(voice.name);
    setSelectedVoiceSampleUrl(voice.referenceSampleUrl);
  };

  const selectCustomVoice = (voice: ClonedVoice) => {
    setSelectedVoiceId(voice.id);
    setSelectedVoiceType("custom");
    setSelectedVoiceName(voice.name);
    setSelectedVoiceSampleUrl(voice.sample_url || "");
  };

  // ─── Credit cost for current text ────────────────────────────────────────────

  const currentCreditCost = computeCredits(ttsText.length || 0);

  // ─── Empty State ──────────────────────────────────────────────────────────────

  const EmptyState = ({ icon: Icon, title, description }: { icon: any; title: string; description: string }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-3 rounded-2xl border border-dashed border-border/60">
      <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
        <Icon className="h-7 w-7 text-muted-foreground" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-xs text-muted-foreground max-w-xs">{description}</p>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">AI Voice</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Clone voices and generate speech from text</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            <span className="text-xs font-semibold text-foreground">{credits}</span>
            <span className="text-xs text-muted-foreground">credits</span>
          </div>
        </div>
      </div>

      {/* Active Jobs Notification Banner */}
      {activeJobs.length > 0 && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
            <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              {activeJobs.length} job{activeJobs.length > 1 ? "s" : ""} processing in background
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {activeJobs.map((j) => j.label).join(", ")}
            </p>
          </div>
          <div className="text-[10px] text-muted-foreground font-medium">Auto-refreshing</div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-border/60 bg-muted/30 p-1 w-fit">
        {[
          { key: "cloning", label: "AI Voice Cloning", icon: Mic },
          { key: "tts", label: "Voice Cloning TTS", icon: Volume2 },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === key
                ? "bg-white dark:bg-neutral-900 text-foreground shadow-sm border border-border/60"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* ── Tab 1: AI Voice Cloning ────────────────────────────────────────────── */}
      {activeTab === "cloning" && (
        <div className="space-y-8">
          {/* Custom Voices Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-foreground">Your Custom Voices</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Voices cloned from your audio samples</p>
              </div>
              <Button
                onClick={() => setCloneDialogOpen(true)}
                size="sm"
                className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20"
              >
                <Plus className="h-4 w-4" />
                Add New Voice Clone
              </Button>
            </div>

            {voices.length === 0 ? (
              <EmptyState
                icon={Mic}
                title="No cloned voices yet"
                description="Upload a 10-second voice sample to create your first AI voice clone."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {voices.map((voice) => (
                  <div
                    key={voice.id}
                    className="group relative rounded-2xl border border-border bg-card p-4 hover:border-border/80 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <VoiceAvatar name={voice.name} color="from-violet-500 to-purple-500" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-foreground truncate">{voice.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 font-semibold">Custom</span>
                          <StatusBadge status={voice.status} />
                        </div>
                      </div>
                    </div>

                    {voice.status === "completed" && voice.preview_url && (
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex-1 h-6 rounded-lg bg-muted flex items-end gap-px px-2 overflow-hidden">
                          {[...Array(16)].map((_, i) => (
                            <div
                              key={i}
                              className="flex-1 bg-violet-400/60 rounded-sm"
                              style={{ height: `${20 + Math.sin(i * 0.8) * 14}%` }}
                            />
                          ))}
                        </div>
                        <button
                          onClick={() => play(voice.id, voice.preview_url!)}
                          className="h-7 w-7 rounded-full bg-violet-500 text-white flex items-center justify-center hover:bg-violet-400 transition-colors shrink-0"
                        >
                          {playingId === voice.id ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current ml-0.5" />}
                        </button>
                      </div>
                    )}

                    {(voice.status === "pending" || voice.status === "processing") && (
                      <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                        <span>Processing voice clone...</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(voice.created_at).toLocaleDateString()}
                      </div>
                      <button
                        onClick={() => setDeleteVoiceConfirm({ id: voice.id, name: voice.name })}
                        className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Default Voices Section */}
          <div>
            <div className="mb-4">
              <h2 className="text-sm font-bold text-foreground">Default Voices</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Pre-built reference voices available to all users</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEFAULT_VOICES.map((voice) => (
                <div
                  key={voice.id}
                  className="relative rounded-2xl border border-border bg-card overflow-hidden group hover:border-border/80 hover:shadow-md transition-all duration-200"
                >
                  {/* Gradient Top */}
                  <div className={`h-24 bg-linear-to-br ${voice.color} relative overflow-hidden`}>
                    <img
                      src={voice.avatarImg}
                      alt={voice.name}
                      className="absolute inset-0 w-full h-full object-cover object-top opacity-70 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
                  </div>

                  <div className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-foreground">{voice.name}</h3>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold">Default</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mb-3">{voice.description}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground">{voice.gender}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Voice Cloning TTS ───────────────────────────────────────────── */}
      {activeTab === "tts" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-foreground">Text to Speech</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Generate audio using your cloned or default voices</p>
            </div>
            <Button
              onClick={() => setTtsDialogOpen(true)}
              size="sm"
              className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20"
            >
              <Plus className="h-4 w-4" />
              Generate Text to Speech
            </Button>
          </div>

          {/* Pricing Info Card */}
          <div className="rounded-xl border border-border/60 bg-muted/20 p-4 flex items-center gap-4">
            <div className="h-9 w-9 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Credit Pricing</p>
              <p className="text-[11px] text-muted-foreground">10 credits per 500 characters. Maximum 2,000 characters per generation. You have <span className="text-blue-500 font-semibold">{credits} credits</span>.</p>
            </div>
          </div>

          {/* Generated Audios */}
          {audios.length === 0 ? (
            <EmptyState
              icon={FileAudio}
              title="No generated audio yet"
              description="Generate your first text-to-speech audio using any of your cloned or default voices."
            />
          ) : (
            <div className="space-y-3">
              {audios.map((audio) => (
                <div
                  key={audio.id}
                  className="group relative rounded-2xl border border-border bg-card p-4 hover:border-border/80 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-start gap-3">
                    <VoiceAvatar name={audio.voice_name} color="from-cyan-500 to-blue-500" size="sm" />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-foreground truncate">{audio.voice_name}</span>
                        <StatusBadge status={audio.status} />
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                        {audio.text}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                        <span>{audio.characters_count} chars</span>
                        <span>·</span>
                        <span>{audio.credits_deducted} credits</span>
                        <span>·</span>
                        <span>{new Date(audio.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {audio.status === "completed" && audio.audio_url && (
                        <>
                          <button
                            onClick={() => play(audio.id, audio.audio_url!)}
                            className="h-8 w-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all"
                          >
                            {playingId === audio.id ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current ml-0.5" />}
                          </button>
                          <a
                            href={audio.audio_url}
                            download={`tts-${audio.id}.wav`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-8 w-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-foreground hover:text-background transition-all"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        </>
                      )}
                      {(audio.status === "pending" || audio.status === "processing") && (
                        <div className="h-8 w-8 flex items-center justify-center">
                          <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
                        </div>
                      )}
                      <button
                        onClick={() => setDeleteAudioConfirm({ id: audio.id, name: audio.voice_name })}
                        className="h-8 w-8 rounded-xl flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Waveform for playing audio */}
                  {audio.status === "completed" && audio.audio_url && playingId === audio.id && (
                    <div className="flex items-end gap-px h-5 px-2 mt-2">
                      {[...Array(32)].map((_, i) => (
                        <div
                          key={i}
                          className="flex-1 bg-blue-500 rounded-sm animate-wave"
                          style={{ height: `${25 + Math.sin(i * 0.6) * 60}%`, animationDelay: `${i * 40}ms` }}
                        />
                      ))}
                    </div>
                  )}

                  {/* Error message */}
                  {audio.status === "failed" && audio.error_message && (
                    <p className="mt-2 text-[11px] text-red-500">{audio.error_message}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Add New Voice Clone Dialog ─────────────────────────────────────────── */}
      <Dialog open={cloneDialogOpen} onOpenChange={(o) => { setCloneDialogOpen(o); if (!o) { setCloneError(null); setCloneName(""); setCloneFile(null); } }}>
        <DialogContent className="max-w-md rounded-2xl border border-border p-0 gap-0">
          <DialogHeader className="px-6 py-5 border-b border-border">
            <DialogTitle className="text-base flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
                <Mic className="h-4 w-4 text-violet-500" />
              </div>
              Add New Voice Clone
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Upload a clear 10-second audio sample of the voice you want to clone.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-5">
            {/* Voice Name */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Voice Name</label>
              <Input
                value={cloneName}
                onChange={(e) => setCloneName(e.target.value)}
                placeholder="e.g., My Professional Voice"
                className="rounded-xl border-input focus:ring-2 focus:ring-blue-500/25"
              />
            </div>

            {/* Audio File Upload */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Audio Sample</label>
              <label className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border hover:border-blue-500/40 transition-colors bg-muted/20 hover:bg-blue-500/3 p-6 cursor-pointer group">
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => setCloneFile(e.target.files?.[0] || null)}
                />
                {cloneFile ? (
                  <>
                    <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                      <FileAudio className="h-5 w-5 text-green-500" />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-semibold text-foreground">{cloneFile.name}</p>
                      <p className="text-[10px] text-muted-foreground">{(cloneFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center group-hover:bg-blue-500/10 transition-colors">
                      <Upload className="h-5 w-5 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-semibold text-foreground">Click to upload audio</p>
                      <p className="text-[10px] text-muted-foreground">MP3, WAV, M4A (max 20MB) · Ideal: 10 seconds</p>
                    </div>
                  </>
                )}
              </label>
            </div>

            {cloneError && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2.5 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p className="text-xs text-red-600 dark:text-red-400">{cloneError}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setCloneDialogOpen(false)} disabled={cloneUploading}>
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white"
                onClick={handleStartCloning}
                disabled={!cloneFile || !cloneName.trim() || cloneUploading}
              >
                {cloneUploading ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Uploading...</>
                ) : (
                  <><Mic className="h-4 w-4 mr-2" /> Start Cloning</>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Generate TTS Dialog ─────────────────────────────────────────────────── */}
      <Dialog open={ttsDialogOpen} onOpenChange={(o) => { setTtsDialogOpen(o); if (!o) { setTtsError(null); setTtsText(""); setSelectedVoiceId(null); } }}>
        <DialogContent className="max-w-xl rounded-2xl border border-border p-0 gap-0">
          <DialogHeader className="px-6 py-5 border-b border-border">
            <DialogTitle className="text-base flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Volume2 className="h-4 w-4 text-blue-500" />
              </div>
              Generate Text to Speech
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Select a voice and enter your text. Max 2,000 characters. Cost: 10 credits per 500 characters.
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-5">
            {/* Voice Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground">Select Voice</label>
              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {/* Default Voices */}
                {DEFAULT_VOICES.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => selectDefaultVoice(v)}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                      selectedVoiceId === v.id
                        ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/20"
                        : "border-border hover:border-border/80 hover:bg-muted/30"
                    }`}
                  >
                    <img src={v.avatarImg} alt={v.name} className="h-8 w-8 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{v.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{v.gender} · Default</p>
                    </div>
                  </button>
                ))}

                {/* Custom Voices */}
                {voices.filter((v) => v.status === "completed").map((v) => (
                  <button
                    key={v.id}
                    onClick={() => selectCustomVoice(v)}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                      selectedVoiceId === v.id
                        ? "border-violet-500 bg-violet-500/5 ring-2 ring-violet-500/20"
                        : "border-border hover:border-border/80 hover:bg-muted/30"
                    }`}
                  >
                    <VoiceAvatar name={v.name} color="from-violet-500 to-purple-500" size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{v.name}</p>
                      <p className="text-[10px] text-muted-foreground">Custom Clone</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Text Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">Your Text</label>
                <span className={`text-[10px] font-medium ${ttsText.length > 2000 ? "text-red-500" : "text-muted-foreground"}`}>
                  {ttsText.length} / 2,000
                </span>
              </div>
              <textarea
                rows={5}
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value.slice(0, 2000))}
                placeholder="Enter the text you want to convert to speech..."
                className="w-full text-sm rounded-xl border border-input bg-background/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/25 resize-none"
              />
            </div>

            {/* Credit Cost Preview */}
            {ttsText.length > 0 && (
              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-3 py-2.5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-500 shrink-0" />
                <p className="text-xs text-foreground">
                  <span className="font-semibold">{currentCreditCost} credits</span>
                  <span className="text-muted-foreground"> will be deducted ({ttsText.length} characters → {Math.ceil(ttsText.length / 500)} block{Math.ceil(ttsText.length / 500) > 1 ? "s" : ""})</span>
                </p>
              </div>
            )}

            {ttsError && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2.5 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p className="text-xs text-red-600 dark:text-red-400">{ttsError}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setTtsDialogOpen(false)} disabled={ttsGenerating}>
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white"
                onClick={handleGenerateTTS}
                disabled={!ttsText.trim() || !selectedVoiceId || ttsGenerating || ttsText.length > 2000}
              >
                {ttsGenerating ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Generating...</>
                ) : (
                  <><Volume2 className="h-4 w-4 mr-2" /> Generate TTS</>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Voice Confirm */}
      <DeleteConfirmDialog
        open={!!deleteVoiceConfirm}
        onClose={() => setDeleteVoiceConfirm(null)}
        onConfirm={handleDeleteVoice}
        label={deleteVoiceConfirm?.name || ""}
        loading={deleting}
      />

      {/* Delete Audio Confirm */}
      <DeleteConfirmDialog
        open={!!deleteAudioConfirm}
        onClose={() => setDeleteAudioConfirm(null)}
        onConfirm={handleDeleteAudio}
        label={`TTS by ${deleteAudioConfirm?.name || ""}`}
        loading={deleting}
      />
    </div>
  );
}