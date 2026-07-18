import { 
  Video, 
  Users, 
  Mic, 
  Library, 
  Bot 
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const features = [
    {
      title: "AI Video Agent",
      description: "Create fully autonomous video agents that interact in real-time.",
      icon: Bot,
      href: "/dashboard/video-agent",
      media: "/ai-video-agent.mp4",
      isVideo: true,
      className: "md:col-span-2 md:row-span-2",
    },
    {
      title: "Avatar",
      description: "Generate static and dynamic 3D avatars for your brand.",
      icon: Users,
      href: "/dashboard/avatars",
      media: "/avatar.mp4",
      isVideo: true,
      className: "md:col-span-1 md:row-span-1",
    },
    {
      title: "AI Voice Cloning",
      description: "Clone voices accurately with just a few seconds of audio.",
      icon: Mic,
      href: "/dashboard/voice-cloning",
      media: "/voice-cloning.png",
      isVideo: false,
      className: "md:col-span-1 md:row-span-1",
    },
    {
      title: "AI Video Avatar",
      description: "Bring your avatars to life with synchronized lip-sync and motion.",
      icon: Video,
      href: "/dashboard/video-avatar",
      media: "/ai-avatar.mp4",
      isVideo: true,
      className: "md:col-span-2 md:row-span-1",
    },
    {
      title: "My Library",
      description: "Access and manage all your generated assets in one place.",
      icon: Library,
      href: "/dashboard/library",
      media: "/my-library.mp4",
      isVideo: true,
      className: "md:col-span-1 md:row-span-1",
    },
  ];

  return (
    <div className="space-y-4 w-full max-w-7xl mx-auto">
      <div className="px-1">
        <h2 className="text-3xl font-bold tracking-tight">Welcome back!</h2>
        <p className="text-muted-foreground mt-1">
          Explore the tools to start creating amazing AI-powered content.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-[250px] gap-4">
        {features.map((feature) => (
          <Link
            key={feature.title}
            href={feature.href}
            className={`group relative overflow-hidden rounded-2xl border border-border/50 bg-card transition-all hover:scale-[1.02] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${feature.className}`}
          >
            <div className="absolute inset-0 z-0 bg-muted">
              {feature.isVideo ? (
                <video
                  src={feature.media}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                />
              ) : (
                <img
                  src={feature.media}
                  alt={feature.title}
                  className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                />
              )}
            </div>

            <div className="absolute inset-0 z-10 bg-linear-to-t from-black/90 via-black/40 to-black/10 transition-opacity group-hover:from-black/95" />

            <div className="absolute inset-0 z-20 flex flex-col justify-end p-6">
              <div className="mb-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md shadow-sm">
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="mb-2 text-2xl font-bold text-white tracking-tight drop-shadow-sm">
                {feature.title}
              </h3>
              <p className="text-sm font-medium text-white/80 line-clamp-2 drop-shadow-sm">
                {feature.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}