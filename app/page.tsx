import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { createServerClient } from "@insforge/sdk/ssr";
import { cookies } from "next/headers";
import {
  Mic,
  UserCircle,
  Video,
  ArrowRight,
  Play,
  CheckCircle2,
  Star,
  Upload,
  Share2,
  ChevronRight,
} from "lucide-react";

async function getUser() {
  try {
    const cookieStore = await cookies();
    const client = createServerClient({ cookies: cookieStore });
    const { data } = await client.auth.getCurrentUser();
    return data?.user ?? null;
  } catch {
    return null;
  }
}

const features = [
  {
    icon: UserCircle,
    title: "AI Avatar Creation",
    description:
      "Design realistic avatars with custom styles, clothing, expressions and more. Fully personalized to your brand.",
    gradient: "from-blue-500/10 to-indigo-500/10",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-500/10",
  },
  {
    icon: Mic,
    title: "AI Voice Cloning",
    description:
      "Clone any voice with amazing accuracy and generate natural, human-like speech for your avatars.",
    gradient: "from-violet-500/10 to-purple-500/10",
    iconColor: "text-violet-500",
    iconBg: "bg-violet-500/10",
  },
  {
    icon: Video,
    title: "Video Generation",
    description:
      "Create studio-quality videos with your avatars and voices in minutes. Export in 1080p.",
    gradient: "from-cyan-500/10 to-blue-500/10",
    iconColor: "text-cyan-500",
    iconBg: "bg-cyan-500/10",
  },
];

const stats = [
  { value: "1M+", label: "Videos Generated" },
  { value: "250K+", label: "Creators" },
  { value: "99.9%", label: "Uptime" },
  { value: "150+", label: "Countries" },
];

const workflow = [
  {
    icon: Upload,
    title: "Upload or Create",
    description: "Add your image or choose a preset",
  },
  {
    icon: UserCircle,
    title: "Generate Avatar",
    description: "Our AI creates your realistic avatar",
  },
  {
    icon: Mic,
    title: "Clone or Add Voice",
    description: "Clone voice or choose from our library",
  },
  {
    icon: Video,
    title: "Generate Video",
    description: "AI brings your avatar to life",
  },
  {
    icon: Share2,
    title: "Export & Share",
    description: "Download or share your video anywhere",
  },
];

const testimonials = [
  {
    quote:
      "AgentForge saved us 20+ hours every week. The avatars look incredibly real!",
    name: "Alex Chen",
    role: "Content Creator",
    rating: 5,
  },
  {
    quote:
      "The voice cloning is unreal. It's like having a full studio in your browser.",
    name: "Sarah Johnson",
    role: "Agency Owner",
    rating: 5,
  },
  {
    quote:
      "Super easy to use and the output quality is better than anything I've tried before.",
    name: "Michael Park",
    role: "YouTuber",
    rating: 5,
  },
  {
    quote:
      "Finally, an all-in-one platform that actually delivers on its promises.",
    name: "Emma Davis",
    role: "Marketing Lead",
    rating: 5,
  },
];

const trustedBrands = ["OpenAI", "YouTube", "TikTok", "IndieHackers"];

const showcaseAvatars = [
  { bg: "from-orange-900 to-red-900", label: "Cinematic" },
  { bg: "from-blue-900 to-indigo-900", label: "Futuristic" },
  { bg: "from-purple-900 to-pink-900", label: "Creative" },
  { bg: "from-teal-900 to-cyan-900", label: "Professional" },
  { bg: "from-amber-900 to-orange-900", label: "Natural" },
  { bg: "from-rose-900 to-pink-900", label: "Artistic" },
];

export default async function Home() {
  const user = await getUser();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">
          <div className="flex items-center gap-2.5">
            <Image
              src="/favicon.png"
              alt="AgentForge"
              width={30}
              height={30}
              className="rounded-lg"
            />
            <span className="font-bold text-lg tracking-tight">AgentForge</span>
          </div>

          <nav className="hidden md:flex items-center gap-7">
            {["Features", "Showcase"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Dashboard <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:bg-foreground/90 transition-colors"
                >
                  Start Creating <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pt-10">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-blue-500/5 dark:bg-blue-500/8 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 dark:bg-indigo-500/8 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-16 items-center py-20">
            {/* Left: Text */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 dark:bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                AI-Powered Digital Humans
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Create AI Humans
                <br />
                <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                  That Feel Real
                </span>
              </h1>

              <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                Create lifelike avatars, clone voices, and generate cinematic
                videos from one beautifully simple platform.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  href={user ? "/dashboard" : "/sign-up"}
                  className="flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background hover:bg-foreground/90 transition-all hover:scale-[1.02] shadow-lg"
                >
                  Start Creating <ArrowRight className="w-4 h-4" />
                </Link>
                <button className="flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-medium hover:bg-muted transition-colors">
                  <div className="w-5 h-5 rounded-full bg-foreground flex items-center justify-center">
                    <Play className="w-2.5 h-2.5 text-background fill-background ml-0.5" />
                  </div>
                  Watch Demo
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Trusted by creators from
                </p>
                <div className="flex items-center gap-6">
                  {trustedBrands.map((brand) => (
                    <span
                      key={brand}
                      className="text-sm font-semibold text-muted-foreground/70 hover:text-muted-foreground transition-colors"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Product UI mockup */}
            <div className="relative hidden lg:block">
              <div className="relative w-full max-w-md ml-auto">
                {/* Main avatar card */}
                <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl bg-card">
                  <div className="aspect-4/5 bg-linear-to-br from-gray-800 to-gray-900 flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-linear-to-br from-slate-700 via-slate-800 to-slate-900" />
                    <div className="relative w-32 h-32 rounded-full bg-linear-to-br from-amber-300 to-orange-400 opacity-80 blur-sm" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <UserCircle className="w-28 h-28 text-white/20" />
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="rounded-xl bg-black/60 backdrop-blur-sm p-3 border border-white/10">
                        <div className="text-xs text-white/60 mb-1">AI Avatar</div>
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex-1 h-1 rounded-full bg-blue-400/60" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Voice clone floating card */}
                <div className="absolute -right-8 top-8 w-52 rounded-xl bg-card border border-border shadow-xl p-3">
                  <div className="text-xs font-medium text-muted-foreground mb-2">Voice Clone</div>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-linear-to-br from-violet-400 to-purple-600 shrink-0" />
                    <div className="flex-1 space-y-1">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="h-1.5 rounded-full bg-violet-400/40"
                          style={{ width: `${60 + i * 15}%` }}
                        />
                      ))}
                    </div>
                    <div className="w-6 h-6 rounded-full bg-foreground flex items-center justify-center shrink-0">
                      <Play className="w-2.5 h-2.5 text-background fill-background ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Video generation floating card */}
                <div className="absolute -left-8 bottom-16 w-44 rounded-xl bg-card border border-border shadow-xl p-3">
                  <div className="text-xs font-medium text-muted-foreground mb-2">Video Generation</div>
                  <div className="aspect-video rounded-lg bg-linear-to-br from-cyan-900 to-blue-900 flex items-center justify-center">
                    <Play className="w-5 h-5 text-white/80 fill-white/80" />
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-full bg-cyan-400/50"
                        style={{ height: `${6 + Math.sin(i) * 4}px` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border/60 bg-muted/30">
          <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center space-y-1">
                <div className="text-3xl font-extrabold tracking-tight">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-6">
              {features.map((f) => (
                <div
                  key={f.title}
                  className={`relative rounded-2xl border border-border bg-linear-to-br ${f.gradient} p-6 hover:border-border/80 transition-colors group`}
                >
                  <div className={`inline-flex p-2.5 rounded-xl ${f.iconBg} mb-4`}>
                    <f.icon className={`w-5 h-5 ${f.iconColor}`} />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {f.description}
                  </p>
                  <button className="flex items-center gap-1 text-sm font-medium text-primary hover:gap-2 transition-all">
                    Learn More <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase */}
        <section id="showcase" className="py-24 bg-muted/20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-2">
                  Bring Ideas to Life
                </h2>
                <p className="text-muted-foreground">
                  See how creators use AgentForge to build, entertain and
                  inspire.
                </p>
              </div>
              <button className="hidden md:flex items-center gap-1 text-sm font-medium text-primary hover:gap-2 transition-all">
                View All Showcase <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {showcaseAvatars.map((avatar, i) => (
                <div
                  key={i}
                  className={`relative aspect-3/4 rounded-xl bg-linear-to-b ${avatar.bg} overflow-hidden group cursor-pointer`}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <span className="text-xs font-medium text-white/70 bg-black/30 backdrop-blur-sm rounded px-1.5 py-0.5">
                      {avatar.label}
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <UserCircle className="w-16 h-16 text-white/10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight mb-2">
              Simple Workflow. Magical Results.
            </h2>
            <p className="text-muted-foreground mb-16">
              From idea to published video in minutes.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {workflow.map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-full border-2 border-border bg-card flex items-center justify-center shadow-sm">
                    <step.icon className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{step.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {step.description}
                    </div>
                  </div>
                  {i < workflow.length - 1 && (
                    <div className="hidden md:block absolute" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 bg-muted/20">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-3xl font-bold tracking-tight mb-12">
              Loved by Creators Worldwide
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {testimonials.map((t, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border bg-card p-5 space-y-4"
                >
                  <div className="flex gap-0.5">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star
                        key={j}
                        className="w-4 h-4 text-amber-400 fill-amber-400"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-400 to-indigo-500 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold">{t.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {t.role}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-24">
          <div className="max-w-3xl mx-auto px-6 text-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to create your
              <br />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                digital presence?
              </span>
            </h2>
            <p className="text-muted-foreground">
              Join 250,000+ creators already using AgentForge.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href={user ? "/dashboard" : "/sign-up"}
                className="flex items-center gap-2 rounded-full bg-foreground px-8 py-3.5 text-sm font-semibold text-background hover:bg-foreground/90 transition-all hover:scale-[1.02] shadow-lg"
              >
                {user ? "Go to Dashboard" : "Get Started Free"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!user && (
                <Link
                  href="/sign-in"
                  className="flex items-center gap-2 rounded-full border border-border px-8 py-3.5 text-sm font-medium hover:bg-muted transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>
            <div className="flex items-center justify-center gap-6 pt-2">
              {["No credit card required", "Free plan available", "Cancel anytime"].map((item) => (
                <div key={item} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/20">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <Image
                src="/favicon.png"
                alt="AgentForge"
                width={26}
                height={26}
                className="rounded-md"
              />
              <span className="font-bold">AgentForge</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The all-in-one platform for creating AI avatars, cloning voices
              and generating videos.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Product</h4>
            {["Features", "API", "Changelog", "Roadmap"].map((item) => (
              <a
                key={item}
                href="#"
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Company</h4>
            {["About Us", "Blog", "Careers", "Contact"].map((item) => (
              <a
                key={item}
                href="#"
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Legal</h4>
            {["Privacy Policy", "Terms of Service", "Refund Policy"].map(
              (item) => (
                <a
                  key={item}
                  href="#"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item}
                </a>
              )
            )}
          </div>
        </div>

        <div className="border-t border-border">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              © 2026 AgentForge. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground">
              Made with ❤️ for creators
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}