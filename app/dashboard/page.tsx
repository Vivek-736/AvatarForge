import { Plus, Video, Sparkles, Wand2 } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Welcome back!</h2>
        <p className="text-muted-foreground mt-1">
          Here's an overview of your AI avatars and recent activity.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Video className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Avatars</p>
              <h3 className="text-2xl font-bold">12</h3>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Videos Generated</p>
              <h3 className="text-2xl font-bold">48</h3>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-accent flex items-center justify-center text-accent-foreground">
              <Wand2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Minutes Used</p>
              <h3 className="text-2xl font-bold">124</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <button className="flex h-[280px] w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border bg-transparent hover:bg-muted/50 hover:border-primary/50 transition-colors group">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus className="h-8 w-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">Create New Avatar</p>
            <p className="text-sm text-muted-foreground mt-1">Start from scratch or use a template</p>
          </div>
        </button>

        <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
          <div className="aspect-video w-full bg-muted relative">
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <span className="text-white font-medium">Professional Headshot</span>
              <span className="px-2 py-1 rounded-md bg-white/20 backdrop-blur-md text-xs text-white">4K</span>
            </div>
          </div>
          <div className="p-4">
            <p className="text-sm text-muted-foreground line-clamp-2">
              A high-quality, realistic professional avatar suitable for business presentations and tutorials.
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Generated 2 days ago</span>
              <button className="text-sm font-medium text-primary hover:underline">Edit</button>
            </div>
          </div>
        </div>
        
        <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
          <div className="aspect-video w-full bg-muted relative">
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <span className="text-white font-medium">Casual Presenter</span>
              <span className="px-2 py-1 rounded-md bg-white/20 backdrop-blur-md text-xs text-white">1080p</span>
            </div>
          </div>
          <div className="p-4">
            <p className="text-sm text-muted-foreground line-clamp-2">
              A friendly and casual avatar for social media and informal video content.
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Generated 1 week ago</span>
              <button className="text-sm font-medium text-primary hover:underline">Edit</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}