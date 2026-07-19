"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Play,
  Download,
  Trash2,
  Loader2,
  Video,
  Clock,
  Monitor,
  Smartphone,
  Sparkles,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { getUserAction } from "@/app/actions/auth";
import { getUserVideoGenerations, deleteVideoGeneration } from "@/app/actions/video";

interface VideoGeneration {
  id: string;
  title: string;
  script: string;
  avatar_name: string;
  avatar_image_url: string;
  voice_name: string;
  voice_type: string;
  screen_ratio: "16:9" | "9:16";
  duration_seconds: number;
  credits_deducted: number;
  status: "pending" | "processing" | "completed" | "failed";
  video_url: string | null;
  thumbnail_url: string | null;
  error_message: string | null;
  created_at: string;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
        <CheckCircle className="h-2.5 w-2.5" /> Ready
      </span>
    );
  if (status === "processing" || status === "pending")
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
        <Loader2 className="h-2.5 w-2.5 animate-spin" /> Processing
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-500">
      <XCircle className="h-2.5 w-2.5" /> Failed
    </span>
  );
}

function VideoCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="aspect-video bg-muted" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-2/3" />
      </div>
    </div>
  );
}

function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            Delete Video
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          This video will be permanently deleted and cannot be recovered.
        </p>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="destructive" className="flex-1" onClick={onConfirm} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function VideoAvatarPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewVideo, setPreviewVideo] = useState<VideoGeneration | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchVideos = useCallback(async (uid: string) => {
    const { videos: data } = await getUserVideoGenerations(uid);
    setVideos(data as VideoGeneration[]);
  }, []);

  useEffect(() => {
    (async () => {
      const user = await getUserAction();
      if (user) {
        setUserId(user.id);
        await fetchVideos(user.id);
      }
      setLoading(false);
    })();
  }, [fetchVideos]);

  // Auto-refresh processing videos
  useEffect(() => {
    const processing = videos.some(
      (v) => v.status === "pending" || v.status === "processing"
    );
    if (!processing || !userId) return;

    const interval = setInterval(() => fetchVideos(userId), 6000);
    return () => clearInterval(interval);
  }, [videos, userId, fetchVideos]);

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    await deleteVideoGeneration(deleteConfirm);
    setVideos((prev) => prev.filter((v) => v.id !== deleteConfirm));
    setDeleteConfirm(null);
    setDeleting(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">AI Video Avatars</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Generate talking avatar videos from any script
          </p>
        </div>
        <Link href="/dashboard/video-avatar/create">
          <Button className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/20">
            <Plus className="h-4 w-4" />
            Generate New Avatar Video
          </Button>
        </Link>
      </div>

      {/* Stats bar */}
      {!loading && videos.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            <span className="font-semibold text-foreground">{videos.length}</span> video
            {videos.length !== 1 ? "s" : ""}
          </span>
          <span>·</span>
          <span>
            <span className="font-semibold text-green-600">
              {videos.filter((v) => v.status === "completed").length}
            </span>{" "}
            completed
          </span>
          {videos.some((v) => v.status === "processing" || v.status === "pending") && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1 text-blue-600 font-semibold">
                <Loader2 className="h-3 w-3 animate-spin" />
                {videos.filter((v) => v.status === "processing" || v.status === "pending").length}{" "}
                generating
              </span>
            </>
          )}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <VideoCardSkeleton key={i} />)}
        </div>
      ) : videos.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-28 text-center gap-4 rounded-2xl border border-dashed border-border/60">
          <div className="relative">
            <div className="h-20 w-20 rounded-3xl bg-linear-to-br from-blue-500/10 to-violet-500/10 border border-blue-500/20 flex items-center justify-center">
              <Video className="h-10 w-10 text-blue-500" />
            </div>
            <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-linear-to-br from-blue-500 to-violet-500 flex items-center justify-center">
              <Sparkles className="h-3 w-3 text-white" />
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">No avatar videos yet</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
              Create your first AI talking avatar video — combine your avatar, voice, and script into a professional video in minutes.
            </p>
          </div>
          <Link href="/dashboard/video-avatar/create">
            <Button className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white mt-2">
              <Plus className="h-4 w-4" />
              Create Your First Video
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((video) => (
            <div
              key={video.id}
              className="group relative rounded-2xl border border-border bg-card overflow-hidden hover:border-border/80 hover:shadow-lg transition-all duration-200"
            >
              {/* Thumbnail / Preview Area */}
              <div
                className={`relative overflow-hidden bg-linear-to-br from-neutral-100 to-neutral-200 dark:from-neutral-800 dark:to-neutral-900 ${
                  video.screen_ratio === "9:16" ? "aspect-9/16 max-h-48" : "aspect-video"
                }`}
              >
                {video.thumbnail_url || video.avatar_image_url ? (
                  <img
                    src={video.thumbnail_url || video.avatar_image_url || ""}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Video className="h-10 w-10 text-muted-foreground/40" />
                  </div>
                )}

                {/* Processing overlay */}
                {(video.status === "pending" || video.status === "processing") && (
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
                    <Loader2 className="h-8 w-8 text-white animate-spin" />
                    <p className="text-white text-xs font-semibold">Generating...</p>
                  </div>
                )}

                {/* Play button overlay for completed */}
                {video.status === "completed" && video.video_url && (
                  <button
                    onClick={() => setPreviewVideo(video)}
                    className="absolute inset-0 bg-black/0 hover:bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <div className="h-12 w-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                      <Play className="h-5 w-5 text-gray-900 fill-gray-900 ml-0.5" />
                    </div>
                  </button>
                )}

                {/* Ratio badge */}
                <div className="absolute top-2 left-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm">
                    {video.screen_ratio === "9:16" ? (
                      <Smartphone className="h-2.5 w-2.5" />
                    ) : (
                      <Monitor className="h-2.5 w-2.5" />
                    )}
                    {video.screen_ratio}
                  </span>
                </div>

                {/* Duration badge */}
                <div className="absolute top-2 right-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm">
                    <Clock className="h-2.5 w-2.5" />
                    {video.duration_seconds}s
                  </span>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-1">
                    {video.title}
                  </h3>
                  <StatusBadge status={video.status} />
                </div>

                <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="font-medium text-foreground">{video.avatar_name}</span>
                    <span className="text-border">·</span>
                    {video.voice_name}
                  </span>
                </div>

                <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                  {video.script}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(video.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {video.status === "completed" && video.video_url && (
                      <>
                        <button
                          onClick={() => setPreviewVideo(video)}
                          className="h-7 w-7 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all"
                          title="Preview"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </button>
                        <a
                          href={video.video_url}
                          download={`${video.title}.mp4`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:bg-foreground hover:text-background transition-all"
                          title="Download"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                      </>
                    )}
                    <button
                      onClick={() => setDeleteConfirm(video.id)}
                      className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Error message */}
                {video.status === "failed" && video.error_message && (
                  <p className="text-[11px] text-red-500 bg-red-500/5 rounded-lg px-2 py-1.5 mt-1">
                    {video.error_message}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Preview Dialog */}
      <Dialog open={!!previewVideo} onOpenChange={() => setPreviewVideo(null)}>
        <DialogContent className="max-w-3xl rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="px-5 py-4 border-b border-border">
            <DialogTitle className="text-sm font-semibold">{previewVideo?.title}</DialogTitle>
          </DialogHeader>
          <div className="bg-black">
            {previewVideo?.video_url && (
              <video
                src={previewVideo.video_url}
                controls
                autoPlay
                className="w-full max-h-[70vh]"
              />
            )}
          </div>
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{previewVideo?.avatar_name}</span>
              <span>·</span>
              <span>{previewVideo?.voice_name}</span>
              <span>·</span>
              <span>{previewVideo?.duration_seconds}s</span>
              <span>·</span>
              <span>{previewVideo?.screen_ratio}</span>
            </div>
            <a
              href={previewVideo?.video_url || ""}
              download={`${previewVideo?.title}.mp4`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="sm" variant="outline" className="gap-2 rounded-xl">
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </a>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <DeleteConfirmDialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}