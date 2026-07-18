"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { CreateAvatarDialog } from "@/components/create-avatar-dialog";
import { getUserAvatars, deleteAvatar, createAvatarFromDefault } from "@/app/actions/avatar";
import { Plus, Trash2, Download, Sparkles, Users, Loader2 } from "lucide-react";
import { getUserAction } from "@/app/actions/auth";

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

  const fetchAvatars = useCallback(async (uid: string) => {
    const { avatars: data } = await getUserAvatars(uid);
    setAvatars(data as Avatar[]);
  }, []);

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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <button
              onClick={() => setDialogOpen(true)}
              className="group rounded-2xl border-2 border-dashed border-border hover:border-primary/40 bg-transparent hover:bg-muted/30 transition-all flex flex-col items-center justify-center aspect-4/5 min-h-[200px]"
            >
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">New Avatar</p>
            </button>

            {avatars.map((avatar) => (
              <div
                key={avatar.id}
                className="group relative rounded-2xl overflow-hidden border border-border bg-card aspect-4/5 shadow-sm hover:shadow-md transition-all"
              >
                <img
                  src={avatar.preview_16x9_url}
                  alt={avatar.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-semibold text-sm truncate">{avatar.name}</p>
                  <p className="text-white/70 text-xs capitalize">{avatar.style}</p>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <button
                    onClick={() => handleDelete(avatar.id)}
                    disabled={deletingId === avatar.id}
                    className="h-8 w-8 rounded-lg bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-destructive hover:bg-black/80 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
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
    </div>
  );
}