import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { createServerClient } from "@insforge/sdk/ssr";
import { cookies } from "next/headers";
import {
  Mic,
  UserCircle,
  Video,
  ArrowRight,
  TrendingUp,
  Zap,
  Globe2,
  Users2,
  Sparkles,
  Bot
} from "lucide-react";
import { 
  FloatingNavbar, 
  HeroWorkspace, 
  CursorGlow, 
  WhyAvatarForge, 
  TestimonialsSlider 
} from "@/components/landing-client";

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
    description: "Design photorealistic digital avatars with custom presets, expressions, and studio-grade styles in seconds.",
    gradient: "from-blue-500/10 via-indigo-500/5 to-transparent",
    borderGlow: "group-hover:border-blue-500/30",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-500/10",
  },
  {
    icon: Mic,
    title: "AI Voice Cloning",
    description: "Clone voices with pitch-perfect accuracy and generate lifelike narration in over 40 languages instantly.",
    gradient: "from-violet-500/10 via-purple-500/5 to-transparent",
    borderGlow: "group-hover:border-violet-500/30",
    iconColor: "text-violet-500",
    iconBg: "bg-violet-500/10",
  },
  {
    icon: Video,
    title: "Studio Video Generation",
    description: "Render high-definition presentation videos matching generated audio tracks seamlessly in real-time.",
    gradient: "from-cyan-500/10 via-blue-500/5 to-transparent",
    borderGlow: "group-hover:border-cyan-500/30",
    iconColor: "text-cyan-500",
    iconBg: "bg-cyan-500/10",
  },
  {
    icon: Bot,
    title: "Real-time AI Agent",
    description: "Deploy interactive digital avatars connected to intelligence engines to speak directly with your clients.",
    gradient: "from-emerald-500/10 via-teal-500/5 to-transparent",
    borderGlow: "group-hover:border-emerald-500/30",
    iconColor: "text-emerald-500",
    iconBg: "bg-emerald-500/10",
  }
];

const stats = [
  { value: "1.2M+", label: "Videos Generated", icon: TrendingUp },
  { value: "250K+", label: "Active Creators", icon: Users2 },
  { value: "99.98%", label: "System Uptime", icon: Zap },
  { value: "150+", label: "Countries Supported", icon: Globe2 },
];

const workflow = [
  { title: "Idea", desc: "Formulate script or voice concept" },
  { title: "Avatar", desc: "Select or generate AI persona" },
  { title: "Voice", desc: "Clone voice or select preset" },
  { title: "Animation", desc: "Match audio with facial rigs" },
  { title: "Video", desc: "Render final cinematic output" },
  { title: "Share", desc: "Distribute across global channels" }
];

const testimonials = [
  {
    quote: "AvatarForge saved our content studio 20+ hours every week. The realism of the generated avatars is indistinguishable from live-action video.",
    name: "Alex Chen",
    role: "Content Director, NextGen Media",
    rating: 5,
  },
  {
    quote: "The voice cloning capability is absolute sorcery. Pitch, intonation, and breath sounds are perfectly replicated in minutes.",
    name: "Sarah Johnson",
    role: "Creative Lead, Resonance Agency",
    rating: 5,
  },
  {
    quote: "Creating localized training videos in 12 languages used to take us a month. With AvatarForge, we do it in a single afternoon.",
    name: "Michael Park",
    role: "VP of Learning, EduScale Inc",
    rating: 5,
  },
  {
    quote: "An absolute game-changer for independent creators. High production value is now accessible directly in the browser.",
    name: "Emma Davis",
    role: "Tech YouTuber & Creator",
    rating: 5,
  },
];

const trustedBrands = ["OpenAI", "YouTube", "TikTok", "IndieHackers"];

const showcaseAvatars = [
  { img: "/avatars/emma.png", name: "Emma", label: "Emma (Casual)", style: "Casual Presentation" },
  { img: "/avatars/adam.png", name: "Adam", label: "Adam (Professional)", style: "Corporate Pitch" },
  { img: "/avatars/jack.png", name: "Jack", label: "Jack (Podcast)", style: "Podcast Host Studio" },
  { img: "/avatars/jen.png", name: "Jen", label: "Jen (Stylized)", style: "Stylized Illustration" },
];

export default async function Home() {
  const user = await getUser();

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#09090B] text-foreground transition-colors duration-500 overflow-x-hidden relative font-sans">
      
      {/* Subtle Grid and Radial Mesh Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-blue-500/4 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-size-[32px_32px] pointer-events-none" />
      
      {/* Ambient glowing orb in dark mode */}
      <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/3 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/3 blur-[150px] pointer-events-none" />

      {/* Floating Cursor Glow follower */}
      <CursorGlow />

      <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border/40 bg-white/70 dark:bg-[#09090B]/60 backdrop-blur-xl transition-all duration-300">
        {/* We have our client FloatingNavbar rendering the actual header, so we can keep this empty or keep it as placeholder or match it */}
        <FloatingNavbar user={user} themeToggle={<ThemeToggle />} />
      </header>

      <main className="flex-1 pt-20">
        
        {/* 1. Cinematic Hero Section */}
        <section className="relative min-h-[78vh] flex items-center px-6 py-6 md:py-12 max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-12 gap-8 items-center w-full">
            
            {/* Left Column: Heading and Description */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 dark:bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-sm animate-pulse-subtle">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Next-Gen Digital Humans
              </div>

              <div className="space-y-3.5">
                <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.1] text-neutral-900 dark:text-white">
                  Create Digital Humans
                  <br />
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 via-indigo-500 to-blue-500 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-400">
                    That Feel Alive.
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
                  Generate studio-quality videos with realistic AI avatars, cloned natural voices, and automated timeline syncing from a single premium workspace.
                </p>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3.5 pt-1">
                <Link
                  href={user ? "/dashboard" : "/sign-up"}
                  className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-all duration-200 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:-translate-y-px"
                >
                  Start Generating Free <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Brands & Tiny stats */}
              <div className="pt-4 border-t border-border/60 max-w-lg space-y-2">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  Integrated with top-tier systems
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
                  {trustedBrands.map((brand) => (
                    <span
                      key={brand}
                      className="text-xs font-bold text-neutral-400 hover:text-foreground transition-colors cursor-default"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Layered Workspace */}
            <div className="lg:col-span-5 relative">
              <HeroWorkspace />
            </div>

          </div>
        </section>

        {/* 2. Premium Statistics Strip */}
        <section className="border-y border-border/50 bg-neutral-50/50 dark:bg-[#111318]/20 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="flex flex-col items-center md:items-start text-center md:text-left gap-2 group cursor-default">
                  <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-105 transition-transform">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{s.value}</div>
                    <div className="text-xs text-muted-foreground font-medium mt-0.5">{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Redesigned Bento Grid Features */}
        <section id="features" className="py-24 max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">Features Grid</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Empowered by Intelligent Architecture.
            </h2>
            <p className="text-sm text-muted-foreground">
              Everything you need to craft high-fidelity synthetic video content in one unified space.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className={`group relative rounded-2xl border border-white/10 dark:border-white/5 bg-linear-to-br ${f.gradient} p-6 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between min-h-[260px] hover:-translate-y-1 ${f.borderGlow}`}
                >
                  <div>
                    <div className={`inline-flex p-3 rounded-xl ${f.iconBg} mb-5 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`w-5 h-5 ${f.iconColor}`} />
                    </div>
                    <h3 className="font-bold text-lg text-foreground mb-2">{f.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-border/20 mt-4 flex items-center justify-between text-xs font-semibold text-blue-500 dark:text-blue-400 group/btn">
                    <span>Explore System</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Showcase Gallery */}
        <section id="showcase" className="py-24 bg-neutral-50/50 dark:bg-[#111318]/20 border-y border-border/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">Showcase Library</span>
                <h2 className="text-3xl font-extrabold tracking-tight text-foreground mt-3">
                  Realistic Avatar Library
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Realistic personas pre-configured for instant studio video generation.
                </p>
              </div>
              <Link 
                href={user ? "/dashboard" : "/sign-up"}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-500 dark:text-blue-400 hover:gap-2 transition-all"
              >
                Create Custom Avatar <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {showcaseAvatars.map((avatar, i) => (
                <div
                  key={i}
                  className="group relative aspect-3/4 rounded-2xl overflow-hidden border border-white/10 bg-card shadow-sm hover:shadow-lg transition-all cursor-pointer"
                >
                  <img 
                    src={avatar.img} 
                    alt={avatar.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  
                  {/* Glass Gradient Overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                  
                  {/* Floating Action Button */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={user ? "/dashboard" : "/sign-in"}
                      className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold transition-all border border-white/20 shadow-lg flex items-center gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-blue-200" />
                      Generate Video
                    </Link>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[10px] uppercase font-bold text-blue-300 tracking-wider">Preset</span>
                    <h4 className="text-sm font-bold truncate mt-0.5">{avatar.name}</h4>
                    <p className="text-[11px] text-white/70 mt-0.5">{avatar.style}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Workflow Step Timeline */}
        <section id="workflow" className="py-24 max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">Workflow</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Ultra-Simplified Pipeline.
            </h2>
            <p className="text-sm text-muted-foreground">
              Follow our automated pipeline structure from conceptual script to final high-definition render.
            </p>
          </div>

          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 md:gap-4">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-[28px] left-8 right-8 h-0.5 bg-linear-to-r from-blue-500/10 via-blue-500/30 to-blue-500/10 -z-10" />

            {workflow.map((w, i) => (
              <div key={i} className="flex flex-col items-center text-center max-w-[160px] group">
                <div className="h-14 w-14 rounded-2xl border border-white/10 dark:border-white/5 bg-white dark:bg-[#111318] shadow-xs flex items-center justify-center font-bold text-sm text-blue-500 dark:text-blue-400 group-hover:scale-105 group-hover:border-blue-500/30 transition-all duration-300">
                  0{i + 1}
                </div>
                <h4 className="font-bold text-sm text-foreground mt-3">{w.title}</h4>
                <p className="text-[11px] text-muted-foreground leading-tight mt-1">{w.desc}</p>
              </div>
            ))}
          </div>
        </section>



        {/* 7. Comparison Table (AvatarForge vs Traditional) */}
        <section className="py-24 max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16 space-y-2">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">Comparison</span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Why AvatarForge?
            </h2>
            <p className="text-sm text-muted-foreground">
              A quick comparison showing time and financial metrics against standard video production.
            </p>
          </div>
          <WhyAvatarForge />
        </section>

        {/* 8. Testimonials Slider */}
        <section className="py-24 bg-neutral-50/50 dark:bg-[#111318]/20 border-y border-border/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-xl mx-auto mb-16 space-y-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">Testimonials</span>
              <h2 className="text-3xl font-bold tracking-tight text-foreground">
                Loved by Creators.
              </h2>
              <p className="text-sm text-muted-foreground">
                Read feedback from active developers and content creators using our generation systems.
              </p>
            </div>
            <TestimonialsSlider testimonials={testimonials} />
          </div>
        </section>



      </main>

      {/* 10. Minimal Redesigned Footer */}
      <footer className="border-t border-border bg-neutral-50/50 dark:bg-[#111318]/10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-12">
          
          <div className="col-span-2 md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center overflow-hidden shrink-0 shadow-sm border border-white/10">
                <img src="/icon.png" alt="AvatarForge" className="h-4.5 w-4.5 object-contain" />
              </div>
              <span className="font-bold text-sm">AvatarForge</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Unified BaaS platform enabling instant AI digital human design, voice clones, and video rendering.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs uppercase font-bold text-foreground/80 tracking-wider">Product</h4>
            {["Features", "Simulator", "Pricing", "Documentation"].map((item) => (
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
            <h4 className="text-xs uppercase font-bold text-foreground/80 tracking-wider">Company</h4>
            {["System Blog", "Status", "Developer Portal", "Contact Support"].map((item) => (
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
            <h4 className="text-xs uppercase font-bold text-foreground/80 tracking-wider">Legal</h4>
            {["Privacy Policy", "Terms of Use", "GDPR Compliance"].map(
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
        
        <div className="border-t border-border/60 py-6">
          <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-muted-foreground">
              © 2026 AvatarForge. All rights reserved.
            </p>
            <p className="text-[11px] text-muted-foreground">
              Made with ❤️ & ☕ by Vivek
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}