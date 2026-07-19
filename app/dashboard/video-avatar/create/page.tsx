"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Monitor,
  Smartphone,
  Play,
  Pause,
  Loader2,
  CheckCircle,
  XCircle,
  Wand2,
  FileText,
  RefreshCw,
  ChevronRight,
  Volume2,
  CircleUser,
  Clock,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import { getUserAction } from "@/app/actions/auth";
import { getUserAvatars } from "@/app/actions/avatar";
import { getUserVoices } from "@/app/actions/voice";
import {
  generateScriptWithAI,
  startVideoGeneration,
  getVideoRunStatus,
} from "@/app/actions/video";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Avatar {
  id: string;
  name: string;
  style: string;
  preview_16x9_url: string;
  preview_9x16_url: string;
}

interface Voice {
  id: string;
  name: string;
  voice_type: "custom" | "default";
  sample_url: string | null;
  preview_url: string | null;
  status: string;
}

type ScreenRatio = "16:9" | "9:16";
type Duration = 5 | 10 | 20 | 30 | 60;
type ScriptMode = "manual" | "ai";
type Tone = "professional" | "friendly" | "energetic" | "educational" | "promotional";

// ─── Constants ────────────────────────────────────────────────────────────────
const DEFAULT_AVATARS = [
  { id: "default-emma", name: "Emma", style: "Casual", image: "/avatars/emma.png", isDefault: true },
  { id: "default-adam", name: "Adam", style: "Professional", image: "/avatars/adam.png", isDefault: true },
  { id: "default-jack", name: "Jack", style: "Podcast", image: "/avatars/jack.png", isDefault: true },
  { id: "default-jen", name: "Jen", style: "Stylized", image: "/avatars/jen.png", isDefault: true },
];

const DEFAULT_VOICES = [
  { id: "default-emma", name: "Emma", voice_type: "default" as const, sample_url: null, preview_url: null, status: "completed" },
  { id: "default-adam", name: "Adam", voice_type: "default" as const, sample_url: null, preview_url: null, status: "completed" },
  { id: "default-jack", name: "Jack", voice_type: "default" as const, sample_url: null, preview_url: null, status: "completed" },
  { id: "default-jen", name: "Jen", voice_type: "default" as const, sample_url: null, preview_url: null, status: "completed" },
];

const TONES: { id: Tone; label: string; emoji: string }[] = [
  { id: "professional", label: "Professional", emoji: "💼" },
  { id: "friendly", label: "Friendly", emoji: "😊" },
  { id: "energetic", label: "Energetic", emoji: "⚡" },
  { id: "educational", label: "Educational", emoji: "📚" },
  { id: "promotional", label: "Promotional", emoji: "🚀" },
];

const DURATIONS: { value: Duration; label: string }[] = [
  { value: 5, label: "5s" },
  { value: 10, label: "10s" },
  { value: 20, label: "20s" },
  { value: 30, label: "30s" },
  { value: 60, label: "60s" },
];

const GENERATION_STEPS = [
  { id: "voice", label: "Preparing voice audio" },
  { id: "upload", label: "Uploading audio" },
  { id: "video", label: "Generating avatar video" },
  { id: "storage", label: "Uploading to storage" },
  { id: "complete", label: "Completed" },
];

const VOICE_GRADIENT: Record<string, string> = {
  emma: "from-pink-500 to-rose-500",
  adam: "from-blue-500 to-indigo-500",
  jack: "from-emerald-500 to-teal-500",
  jen: "from-purple-500 to-violet-500",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getAvatarImageUrl(avatar: any): string {
  if (avatar.isDefault) return avatar.image;
  return avatar.preview_16x9_url || avatar.preview_9x16_url || "/avatars/emma.png";
}

function useAudioPlayer() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const play = (id: string, url: string) => {
    if (playingId === id) { audioRef.current?.pause(); setPlayingId(null); return; }
    audioRef.current?.pause();
    const a = new Audio(url); audioRef.current = a; a.play(); setPlayingId(id);
    a.onended = () => setPlayingId(null);
  };
  return { playingId, play };
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-bold text-foreground">{title}</h3>
      {children}
    </div>
  );
}

function StepIndicator({ label, state }: { label: string; state: "waiting" | "active" | "done" | "failed" }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold transition-all duration-300 ${state === "done" ? "bg-green-500 text-white" :
          state === "active" ? "bg-blue-500 text-white" :
            state === "failed" ? "bg-red-500 text-white" :
              "bg-muted text-muted-foreground"
        }`}>
        {state === "done" ? <CheckCircle className="h-3.5 w-3.5" /> :
          state === "active" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> :
            state === "failed" ? <XCircle className="h-3.5 w-3.5" /> : null}
      </div>
      <span className={`text-xs font-medium transition-colors duration-300 ${state === "done" ? "text-green-600 dark:text-green-400" :
          state === "active" ? "text-blue-600 dark:text-blue-400" :
            state === "failed" ? "text-red-500" :
              "text-muted-foreground"
        }`}>{label}</span>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function CreateVideoAvatarPage() {
  const router = useRouter();
  const { playingId, play } = useAudioPlayer();

  // ── User / Data ────────────────────────────────────────────────────────────
  const [userId, setUserId] = useState<string | null>(null);
  const [avatars, setAvatars] = useState<any[]>([]);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // ── Form state ─────────────────────────────────────────────────────────────
  const [title, setTitle] = useState("");
  const [script, setScript] = useState("");
  const [scriptMode, setScriptMode] = useState<ScriptMode>("manual");
  const [aiTopic, setAiTopic] = useState("");
  const [aiTone, setAiTone] = useState<Tone>("professional");
  const [generatingScript, setGeneratingScript] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<any | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  const [screenRatio, setScreenRatio] = useState<ScreenRatio>("16:9");
  const [duration, setDuration] = useState<Duration>(10);

  // ── Generation state ───────────────────────────────────────────────────────
  const [generating, setGenerating] = useState(false);
  const [runId, setRunId] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [genDone, setGenDone] = useState(false);
  const [finalVideoUrl, setFinalVideoUrl] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(-1);
  const [formError, setFormError] = useState<string | null>(null);

  // ─── Load user data ──────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const user = await getUserAction();
      if (!user) return;
      setUserId(user.id);

      const [avatarRes, voiceRes] = await Promise.all([
        getUserAvatars(user.id),
        getUserVoices(user.id),
      ]);

      const userAvatars = [
        ...DEFAULT_AVATARS,
        ...((avatarRes.avatars as Avatar[]) || []).map((a) => ({ ...a, isDefault: false })),
      ];
      setAvatars(userAvatars);

      const userVoices: Voice[] = [
        ...DEFAULT_VOICES,
        ...((voiceRes.voices as Voice[]) || []).filter((v) => v.status === "completed"),
      ];
      setVoices(userVoices);

      // Sensible defaults
      setSelectedAvatar(userAvatars[0]);
      setSelectedVoice(userVoices[0]);
      setDataLoading(false);
    })();
  }, []);

  // ─── Poll generation status ─────────────────────────────────────────────────
  useEffect(() => {
    if (!runId || !generating) return;

    const interval = setInterval(async () => {
      const result = await getVideoRunStatus(runId);

      // Map run status to step indicator
      if (result.status === "EXECUTING") setActiveStep(2);
      if (result.isCompleted && result.output?.videoUrl) {
        setFinalVideoUrl(result.output.videoUrl);
        setActiveStep(4);
        setGenDone(true);
        setGenerating(false);
        clearInterval(interval);
      }
      if (result.isFailed) {
        setGenError(result.error || "Video generation failed. Credits have been restored.");
        setGenerating(false);
        setActiveStep(-2); // failed state
        clearInterval(interval);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [runId, generating]);

  // ─── AI Script Generation ────────────────────────────────────────────────────
  const handleGenerateScript = async () => {
    if (!aiTopic.trim()) return;
    setGeneratingScript(true);
    const result = await generateScriptWithAI(aiTopic.trim(), aiTone);
    if (result.script) {
      setScript(result.script);
      if (!title) setTitle(`${aiTopic} — ${aiTone} video`);
    }
    setGeneratingScript(false);
  };

  // ─── Submit Generation ───────────────────────────────────────────────────────
  const handleGenerate = async () => {
    setFormError(null);
    if (!title.trim()) return setFormError("Please enter a video title.");
    if (!script.trim()) return setFormError("Please write or generate a script.");
    if (script.length > 2000) return setFormError("Script is too long (max 2000 characters).");
    if (!selectedAvatar) return setFormError("Please select an avatar.");
    if (!selectedVoice) return setFormError("Please select a voice.");
    if (!userId) return;

    setGenerating(true);
    setGenError(null);
    setActiveStep(0);

    const avatarImageUrl = selectedAvatar.isDefault
      ? selectedAvatar.image
      : selectedAvatar.preview_16x9_url || selectedAvatar.preview_9x16_url || "/avatars/emma.png";

    const result = await startVideoGeneration({
      userId,
      title: title.trim(),
      script: script.trim(),
      avatarId: selectedAvatar.isDefault ? null : selectedAvatar.id,
      avatarName: selectedAvatar.name,
      avatarImageUrl,
      voiceId: selectedVoice.id,
      voiceName: selectedVoice.name,
      voiceType: selectedVoice.voice_type,
      voiceSampleUrl: selectedVoice.sample_url || "",
      screenRatio,
      durationSeconds: duration,
    });

    if (result.error) {
      setGenError(result.error);
      setGenerating(false);
      setActiveStep(-1);
      return;
    }

    setRunId(result.runId!);
    setVideoId(result.videoId!);
    setActiveStep(1);
  };

  const canGenerate = title.trim() && script.trim() && selectedAvatar && selectedVoice && !generating;

  // ─── Preview Frame ───────────────────────────────────────────────────────────
  const PreviewFrame = () => {
    const isPortrait = screenRatio === "9:16";
    return (
      <div className="flex justify-center">
        <div className={`relative overflow-hidden rounded-2xl border-2 border-border shadow-xl bg-linear-to-br from-neutral-100 to-neutral-200 dark:from-neutral-800 dark:to-neutral-900 transition-all duration-500 ${isPortrait ? "w-44 aspect-9/16" : "w-full max-w-sm aspect-video"
          }`}>
          {selectedAvatar ? (
            <img
              src={selectedAvatar.isDefault
                ? selectedAvatar.image
                : (isPortrait ? selectedAvatar.preview_9x16_url : selectedAvatar.preview_16x9_url) || selectedAvatar.image
              }
              alt={selectedAvatar.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <CircleUser className="h-10 w-10 opacity-30" />
              <p className="text-[11px] text-center px-4 opacity-50">Select an avatar to preview</p>
            </div>
          )}

          {/* Overlay info */}
          {selectedAvatar && (
            <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-black/70 to-transparent p-3">
              <p className="text-white text-[11px] font-semibold">{selectedAvatar.name}</p>
              {selectedVoice && (
                <p className="text-white/70 text-[10px]">{selectedVoice.name} · {duration}s · {screenRatio}</p>
              )}
            </div>
          )}

          {/* Script preview ticker */}
          {script && (
            <div className="absolute top-2 inset-x-2 bg-black/50 backdrop-blur-sm rounded-lg p-2">
              <p className="text-white text-[9px] line-clamp-2 leading-relaxed">{script}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (dataLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/video-avatar">
          <Button variant="ghost" size="icon" className="rounded-xl h-9 w-9">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">Create AI Video Avatar</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Turn your script into a talking avatar video</p>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* ── Left: Form ─────────────────────────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-5">

          {/* Video Title */}
          <SectionCard title="Video Title">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Product Launch Announcement"
              className="rounded-xl"
              disabled={generating}
            />
          </SectionCard>

          {/* Script */}
          <SectionCard title="Script">
            {/* Mode Toggle */}
            <div className="flex gap-1 rounded-xl border border-border/60 bg-muted/30 p-1 w-fit">
              {[
                { id: "manual" as ScriptMode, label: "Manual", icon: FileText },
                { id: "ai" as ScriptMode, label: "AI Generate", icon: Wand2 },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setScriptMode(id)}
                  disabled={generating}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${scriptMode === id
                      ? "bg-white dark:bg-neutral-900 text-foreground shadow-sm border border-border/60"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* AI Script Mode */}
            {scriptMode === "ai" && (
              <div className="space-y-3 p-4 rounded-xl bg-blue-500/4 border border-blue-500/15">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Topic</label>
                  <Input
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g., Benefits of our new product feature"
                    className="rounded-xl"
                    disabled={generating || generatingScript}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Tone</label>
                  <div className="flex flex-wrap gap-2">
                    {TONES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setAiTone(t.id)}
                        disabled={generating || generatingScript}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${aiTone === t.id
                            ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground"
                          }`}
                      >
                        <span>{t.emoji}</span> {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={handleGenerateScript}
                  disabled={!aiTopic.trim() || generatingScript || generating}
                  size="sm"
                  className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white w-full"
                >
                  {generatingScript
                    ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Generating script...</>
                    : <><Wand2 className="h-3.5 w-3.5" /> Generate Script</>
                  }
                </Button>
              </div>
            )}

            {/* Script Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">
                  {scriptMode === "ai" && script ? "Generated Script (editable)" : "Script"}
                </label>
                <span className={`text-[10px] font-medium ${script.length > 2000 ? "text-red-500" : "text-muted-foreground"}`}>
                  {script.length} / 2000
                </span>
              </div>
              <textarea
                rows={6}
                value={script}
                onChange={(e) => setScript(e.target.value.slice(0, 2000))}
                placeholder="Write your video script here... Speak naturally, as this will be read aloud by your avatar."
                disabled={generating}
                className="w-full text-sm rounded-xl border border-input bg-background/50 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/25 resize-none"
              />
            </div>
          </SectionCard>

          {/* Avatar Selection */}
          <SectionCard title="Select Avatar">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {avatars.map((avatar) => (
                <button
                  key={avatar.id}
                  onClick={() => setSelectedAvatar(avatar)}
                  disabled={generating}
                  className={`relative rounded-xl border overflow-hidden transition-all duration-200 group ${selectedAvatar?.id === avatar.id
                      ? "border-blue-500 ring-2 ring-blue-500/25 shadow-md"
                      : "border-border hover:border-border/80 hover:shadow-sm"
                    }`}
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img
                      src={avatar.isDefault ? avatar.image : (avatar.preview_9x16_url || avatar.preview_16x9_url || avatar.image)}
                      alt={avatar.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2 text-center">
                    <p className="text-[11px] font-semibold text-foreground truncate">{avatar.name}</p>
                    <p className="text-[9px] text-muted-foreground">{avatar.style || "Custom"}</p>
                  </div>
                  {selectedAvatar?.id === avatar.id && (
                    <div className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center shadow-sm">
                      <CheckCircle className="h-3.5 w-3.5 text-white fill-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Voice Selection */}
          <SectionCard title="Select Voice">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {voices.map((voice) => {
                const key = voice.name.toLowerCase();
                const gradient = VOICE_GRADIENT[key] || "from-blue-500 to-indigo-500";
                const isSelected = selectedVoice?.id === voice.id;
                return (
                  <button
                    key={voice.id}
                    onClick={() => setSelectedVoice(voice)}
                    disabled={generating}
                    className={`flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${isSelected
                        ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/20"
                        : "border-border hover:border-border/80 hover:bg-muted/30"
                      }`}
                  >
                    {/* Gradient avatar */}
                    <div className={`h-9 w-9 rounded-xl bg-linear-to-br ${gradient} flex items-center justify-center shrink-0 text-white font-bold text-sm shadow-sm`}>
                      {voice.name.substring(0, 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{voice.name}</p>
                      <span className={`text-[10px] font-medium ${voice.voice_type === "custom" ? "text-violet-500" : "text-blue-500"}`}>
                        {voice.voice_type === "custom" ? "Custom Clone" : "Default"}
                      </span>
                    </div>
                    {voice.preview_url && (
                      <button
                        onClick={(e) => { e.stopPropagation(); play(voice.id, voice.preview_url!); }}
                        className="h-7 w-7 rounded-full bg-muted flex items-center justify-center hover:bg-foreground hover:text-background transition-colors shrink-0"
                      >
                        {playingId === voice.id
                          ? <Pause className="h-3 w-3 fill-current" />
                          : <Play className="h-3 w-3 fill-current ml-0.5" />
                        }
                      </button>
                    )}
                    {isSelected && <CheckCircle className="h-4 w-4 text-blue-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </SectionCard>

          {/* Screen Size */}
          <SectionCard title="Screen Size">
            <div className="grid grid-cols-2 gap-3">
              {([
                { ratio: "16:9" as ScreenRatio, label: "Landscape", icon: Monitor, desc: "YouTube, LinkedIn" },
                { ratio: "9:16" as ScreenRatio, label: "Vertical (Mobile)", icon: Smartphone, desc: "TikTok, Reels, Shorts" },
              ]).map(({ ratio, label, icon: Icon, desc }) => (
                <button
                  key={ratio}
                  onClick={() => setScreenRatio(ratio)}
                  disabled={generating}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-all ${screenRatio === ratio
                      ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/20"
                      : "border-border hover:border-border/80"
                    }`}
                >
                  <Icon className={`h-6 w-6 ${screenRatio === ratio ? "text-blue-500" : "text-muted-foreground"}`} />
                  <div className="text-center">
                    <p className="text-xs font-semibold">{label}</p>
                    <p className="text-[10px] text-muted-foreground">{desc}</p>
                    <p className="text-[10px] font-bold text-foreground mt-0.5">{ratio}</p>
                  </div>
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Duration */}
          <SectionCard title="Duration">
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setDuration(value)}
                  disabled={generating}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${duration === value
                      ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground"
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </SectionCard>

          {/* Errors */}
          {formError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
              <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
              <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>
            </div>
          )}
          {genError && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p className="text-sm text-red-600 dark:text-red-400">{genError}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setGenError(null); setActiveStep(-1); }}
                className="gap-1.5 text-xs rounded-lg shrink-0"
              >
                <RefreshCw className="h-3 w-3" /> Retry
              </Button>
            </div>
          )}

          {/* Generate Button */}
          {!genDone && (
            <Button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-500/25 disabled:opacity-50 gap-2"
            >
              <Loader2 className="h-4 w-4 animate-spin" /> Generating Avatar Video...
            </Button>
          )}

          {/* Done Actions */}
          {genDone && (
            <div className="flex gap-3">
              <Link href="/dashboard/video-avatar" className="flex-1">
                <Button variant="outline" className="w-full rounded-xl gap-2">
                  View in Library <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                onClick={() => { setGenDone(false); setFinalVideoUrl(null); setRunId(null); setVideoId(null); setActiveStep(-1); setScript(""); setTitle(""); }}
                className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white gap-2"
              >
                <RefreshCw className="h-4 w-4" /> Generate Another
              </Button>
            </div>
          )}
        </div>

        {/* ── Right: Preview + Progress ───────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5 lg:sticky lg:top-6 lg:self-start">

          {/* Live Preview */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">Live Preview</h3>
              <div className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${generating ? "bg-blue-500 animate-pulse" : genDone ? "bg-green-500" : "bg-muted"}`} />
                <span className="text-[10px] text-muted-foreground font-medium">
                  {generating ? "Generating..." : genDone ? "Complete" : "Ready"}
                </span>
              </div>
            </div>

            <PreviewFrame />

            {/* Metadata */}
            {(selectedAvatar || selectedVoice) && (
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: CircleUser, label: "Avatar", value: selectedAvatar?.name || "—" },
                  { icon: Volume2, label: "Voice", value: selectedVoice?.name || "—" },
                  { icon: Clock, label: "Duration", value: `${duration}s` },
                  { icon: screenRatio === "9:16" ? Smartphone : Monitor, label: "Ratio", value: screenRatio },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-2 rounded-xl bg-muted/30 px-3 py-2">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-wide">{label}</p>
                      <p className="text-[11px] font-semibold text-foreground truncate">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Panel */}
          {(generating || genDone || activeStep === -2) && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <h3 className="text-sm font-bold text-foreground">
                Generation Progress
              </h3>
              {/* Progress bar */}
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${activeStep === -2 ? "bg-red-500 w-full" :
                      genDone ? "bg-green-500 w-full" :
                        "bg-blue-500"
                    }`}
                  style={{
                    width: genDone ? "100%" :
                      activeStep === -2 ? "100%" :
                        `${Math.max(5, Math.min(90, (activeStep / (GENERATION_STEPS.length - 1)) * 100))}%`,
                  }}
                />
              </div>

              {/* Steps */}
              <div className="space-y-3">
                {GENERATION_STEPS.map((step, idx) => {
                  let state: "waiting" | "active" | "done" | "failed" = "waiting";
                  if (activeStep === -2) {
                    state = idx <= 2 ? "failed" : "waiting";
                  } else if (genDone) {
                    state = "done";
                  } else if (idx < activeStep) {
                    state = "done";
                  } else if (idx === activeStep) {
                    state = "active";
                  }
                  return <StepIndicator key={step.id} label={step.label} state={state} />;
                })}
              </div>

              {/* Final video preview */}
              {genDone && finalVideoUrl && (
                <div className="rounded-xl overflow-hidden border border-green-500/20 bg-green-500/5">
                  <video
                    src={finalVideoUrl}
                    controls
                    className="w-full"
                    style={{ maxHeight: "200px" }}
                  />
                  <div className="p-3 flex items-center justify-between">
                    <p className="text-xs text-green-600 dark:text-green-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5" /> Video ready!
                    </p>
                    <a
                      href={finalVideoUrl}
                      download={`${title || "avatar-video"}.mp4`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs rounded-lg">
                        Download
                      </Button>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}