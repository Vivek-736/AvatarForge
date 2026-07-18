"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { CreateAvatarDialog } from "@/components/create-avatar-dialog";
import { 
  getUserAvatars, 
  deleteAvatar, 
  createAvatarFromDefault 
} from "@/app/actions/avatar";
import { Plus, Trash2, Download, Sparkles, Users, Loader2 } from "lucide-react";
import { getUserAction } from "@/app/actions/auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DEFAULT_AVATARS = [
  { id: "emma", name: "Emma", style: "Casual", image: "/avatars/emma.png" },
  { id: "adam", name: "Adam", style: "Professional", image: "/avatars/adam.png" },
  { id: "jack", name: "Jack", style: "Podcast", image: "/avatars/jack.png" },
  { id: "jen", name: "Jen", style: "Stylized", image: "/avatars/jen.png" },
];

interface Avatar {
  id: string;
  name: string;
  style: string;
  preview_16x9_url: string;
  preview_9x16_url: string;
  created_at: string;
}

export default function AvatarsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [usingDefaultId, setUsingDefaultId] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState<{
    url: string;
    ratio: string;
    name: string;
  } | null>(null);

  const fetchAvatars = useCallback(async (uid: string) => {
    const { avatars: data } = await getUserAvatars(uid);
    setAvatars(data as Avatar[]);
  }, []);

  const handleOpenPreview = (avatar: Avatar, ratio: "16:9" | "9:16") => {
    const url = ratio === "16:9" ? avatar.preview_16x9_url : avatar.preview_9x16_url;
    setSelectedPreview({
      url,
      ratio,
      name: avatar.name,
    });
    setPreviewModalOpen(true);
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Failed to download file:", err);
      window.open(url, "_blank");
    }
  };

  const handleUseDefaultAvatar = async (name: string, style: string, image: string) => {
    if (!userId) return;
    setUsingDefaultId(name);
    const { error } = await createAvatarFromDefault(userId, name, style, image);
    if (!error) {
      await fetchAvatars(userId);
    }
    setUsingDefaultId(null);
  };

  useEffect(() => {
    getUserAction().then(async (user) => {
      if (user?.id) {
        setUserId(user.id);
        await fetchAvatars(user.id);
      }
      setLoading(false);
    });
  }, [fetchAvatars]);

  const handleDelete = async (avatarId: string) => {
    setDeletingId(avatarId);
    await deleteAvatar(avatarId);
    setAvatars((prev) => prev.filter((a) => a.id !== avatarId));
    setDeletingId(null);
  };

  const handleAvatarCreated = useCallback(() => {
    if (userId) fetchAvatars(userId);
  }, [userId, fetchAvatars]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Avatars</h2>
          <p className="text-muted-foreground mt-1">
            Create, manage, and use your custom AI avatars.
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="gap-2 h-11 px-5 rounded-xl font-semibold"
        >
          <Plus className="h-4 w-4" />
          Create New Avatar
        </Button>
      </div>

      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold">My Custom Avatars</h3>
            <p className="text-sm text-muted-foreground">Your AI-generated avatars</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl bg-muted animate-pulse aspect-4/5" />
            ))}
          </div>
        ) : avatars.length === 0 ? (
          <div
            className="rounded-2xl border-2 border-dashed border-border bg-muted/20 flex flex-col items-center justify-center py-16 cursor-pointer hover:border-primary/40 hover:bg-muted/30 transition-all group"
            onClick={() => setDialogOpen(true)}
          >
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="font-semibold text-foreground">No custom avatars yet</p>
            <p className="text-sm text-muted-foreground mt-1">Click to create your first AI avatar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {avatars.map((avatar) => (
              <div
                key={avatar.id}
                className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-4 relative group shadow-sm hover:shadow-md transition-all"
              >
                {/* Card Header: Badges & Delete */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase tracking-wider">AI</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 uppercase tracking-wider">Ready</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(avatar.id);
                    }}
                    disabled={deletingId === avatar.id}
                    className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Previews side by side */}
                <div className="grid grid-cols-2 gap-3 flex-1 items-center">
                  {/* 16:9 Preview */}
                  <div 
                    onClick={() => handleOpenPreview(avatar, "16:9")}
                    className="relative rounded-xl overflow-hidden aspect-video border border-border bg-muted cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    <img src={avatar.preview_16x9_url} alt="16:9 Preview" className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 left-2 text-[10px] bg-black/60 text-white font-semibold px-1.5 py-0.5 rounded">16:9</span>
                  </div>

                  {/* 9:16 Preview */}
                  <div 
                    onClick={() => handleOpenPreview(avatar, "9:16")}
                    className="relative rounded-xl overflow-hidden aspect-9/16 border border-border bg-muted cursor-pointer hover:opacity-90 transition-opacity max-h-[140px] mx-auto w-full"
                  >
                    <img src={avatar.preview_9x16_url} alt="9:16 Preview" className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 left-2 text-[10px] bg-black/60 text-white font-semibold px-1.5 py-0.5 rounded">9:16</span>
                  </div>
                </div>

                {/* Avatar Info */}
                <div>
                  <h4 className="font-bold text-base truncate">{avatar.name}</h4>
                  <p className="text-xs text-muted-foreground capitalize mt-0.5">{avatar.style} avatar</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
            <Users className="h-4 w-4 text-secondary-foreground" />
          </div>
          
          <div>
            <h3 className="text-lg font-bold">Default Avatars</h3>
            <p className="text-sm text-muted-foreground">Ready-to-use avatars to get started</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {DEFAULT_AVATARS.map((avatar) => {
            const isProcessing = usingDefaultId === avatar.name;
            return (
              <div
                key={avatar.id}
                onClick={() => !isProcessing && handleUseDefaultAvatar(avatar.name, avatar.style, avatar.image)}
                className="group relative rounded-2xl overflow-hidden border border-border bg-card aspect-4/5 shadow-sm hover:shadow-lg transition-all cursor-pointer"
              >
                <img
                  src={avatar.image}
                  alt={avatar.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-bold truncate">{avatar.name}</p>
                  <p className="text-white/70 text-xs">{avatar.style}</p>
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    size="sm" 
                    className="rounded-xl gap-2 shadow-lg"
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" />
                        Use Avatar
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {userId && (
        <CreateAvatarDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          userId={userId}
          onAvatarCreated={handleAvatarCreated}
        />
      )}

      {/* Large Image Preview Dialog */}
      <Dialog open={previewModalOpen} onOpenChange={setPreviewModalOpen}>
        <DialogContent className="w-[720px] max-w-[92vw] p-0 overflow-hidden bg-card border border-border rounded-2xl">
          <DialogHeader className="px-6 py-4 border-b border-border flex flex-row items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-bold">{selectedPreview?.name}</DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">{selectedPreview?.ratio} aspect ratio</p>
            </div>
          </DialogHeader>
          <div className="p-6 flex flex-col items-center justify-center bg-muted/20">
            <div className={`relative max-w-full rounded-lg overflow-hidden border border-border bg-black flex items-center justify-center ${
              selectedPreview?.ratio === "16:9" ? "aspect-video w-full" : "aspect-9/16 h-[60vh] max-h-[500px]"
            }`}>
              {selectedPreview && (
                <img src={selectedPreview.url} alt="Large preview" className="max-w-full max-h-full object-contain" />
              )}
            </div>
          </div>
          <div className="px-6 py-4 border-t border-border flex justify-end gap-3">
            <Button variant="outline" onClick={() => setPreviewModalOpen(false)}>
              Close
            </Button>
            {selectedPreview && (
              <Button onClick={() => handleDownload(selectedPreview.url, `${selectedPreview.name}_${selectedPreview.ratio.replace(':', 'x')}.png`)} className="gap-2">
                <Download className="h-4 w-4" />
                Download
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}