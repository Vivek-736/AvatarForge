"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Play, 
  ArrowRight, 
  Sparkles, 
  Mic, 
  Video, 
  Volume2, 
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// 1. Floating Navbar with scroll resize
export function FloatingNavbar({ user, themeToggle }: { user: any; themeToggle: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 w-full border-b border-border/40 bg-white/70 dark:bg-[#09090B]/60 backdrop-blur-xl transition-all duration-300 ${
        scrolled ? "py-2.5 shadow-md shadow-black/5 bg-white/90 dark:bg-[#09090B]/90" : "py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center overflow-hidden shrink-0 shadow-md border border-white/10">
            <img src="/icon.png" alt="AvatarForge" className="h-5 w-5 object-contain" />
          </div>
          <span className="font-bold text-base tracking-tight bg-linear-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
            AvatarForge
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {["Features", "Showcase", "Workflow"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group py-1"
            >
              {item}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {themeToggle}
          {user ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-all duration-200 hover:shadow-[0_0_15px_rgba(59,130,246,0.35)]"
            >
              Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mr-1"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-foreground/90 transition-all duration-200"
              >
                Start Free <Sparkles className="w-3.5 h-3.5 ml-0.5 text-blue-400" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// 2. Interactive AI Workspace (Hero Right)
export function HeroWorkspace() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(45);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 150);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="relative w-full max-w-md mx-auto lg:ml-auto select-none animate-float">
      {/* Decorative Glows */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Workspace Card */}
      <div className="relative rounded-2xl border border-white/10 dark:border-white/5 bg-white/85 dark:bg-[#111318]/90 shadow-2xl p-4 flex flex-col gap-4 overflow-hidden backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-border/40 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">Workspace v2.4</span>
        </div>

        {/* Cinematic Preview Frame */}
        <div className="relative rounded-xl overflow-hidden aspect-video bg-neutral-950 border border-white/10 flex items-center justify-center group/preview">
          <video
            src="/avatar.mp4"
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Action Bar Overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-black/60 backdrop-blur-md rounded-lg p-2 border border-white/10">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center hover:bg-blue-500 transition-colors text-white shrink-0"
            >
              <Play className="h-4.5 w-4.5 fill-current ml-0.5" />
            </button>
            <div className="flex-1 px-3">
              <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <span className="text-[10px] text-white/70 font-mono">00:0{Math.floor(progress / 20)} / 00:05</span>
          </div>
        </div>

        {/* Flowing Prompt Row */}
        <div className="rounded-xl border border-white/10 bg-neutral-50/50 dark:bg-neutral-950/40 p-3">
          <div className="flex gap-2.5 items-center">
            <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
              <Sparkles className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Generation Prompt</p>
              <p className="text-xs font-semibold text-foreground truncate mt-0.5">
                "Create a professional business avatar presenting with cinematic studio lighting"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Card: Voice Waveform */}
      <div className="absolute -right-8 top-16 w-48 rounded-xl border border-white/10 bg-white/90 dark:bg-[#111318]/90 shadow-xl p-3 backdrop-blur-md animate-float-delay-1 hidden sm:block">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-6 w-6 rounded-full bg-purple-500/10 flex items-center justify-center">
            <Mic className="h-3.5 w-3.5 text-purple-500" />
          </div>
          <span className="text-[11px] font-bold text-foreground">Voice Clone</span>
        </div>
        <div className="flex items-end gap-1 h-6 pt-1">
          {[12, 24, 16, 8, 20, 14, 28, 18, 10, 22, 16, 12].map((h, i) => (
            <div 
              key={i} 
              className="flex-1 bg-purple-500/40 dark:bg-purple-500/60 rounded-full animate-wave" 
              style={{ height: `${h}px`, animationDelay: `${i * 100}ms` }} 
            />
          ))}
        </div>
      </div>

      {/* Floating Card: Timeline Controls */}
      <div className="absolute -left-8 -bottom-6 w-44 rounded-xl border border-white/10 bg-white/90 dark:bg-[#111318]/90 shadow-xl p-3 backdrop-blur-md animate-float-delay-2 hidden sm:block">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-6 w-6 rounded-full bg-cyan-500/10 flex items-center justify-center">
            <Video className="h-3.5 w-3.5 text-cyan-500" />
          </div>
          <span className="text-[11px] font-bold text-foreground">Timeline</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="h-1.5 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-500 w-3/4 rounded-full" />
          </div>
          <div className="h-1.5 w-2/3 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full bg-violet-500 w-1/2 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. Custom Cursor Follower Glow
export function CursorGlow() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (!mounted) return null;

  return (
    <div 
      className="fixed pointer-events-none z-50 h-[300px] w-[300px] rounded-full bg-blue-500/4 dark:bg-blue-500/6 blur-[80px] -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-out hidden md:block"
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
    />
  );
}

// 4. Interactive Demo Mockup Workspace (Full UI Mock)
export function InteractiveDemo() {
  const [prompt, setPrompt] = useState("A podcast host presenting in a modern workspace");
  const [avatar, setAvatar] = useState("/avatars/emma.png");
  const [voiceName, setVoiceName] = useState("Sophia (Soft)");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setIsPlaying(false);
          return 0;
        }
        return p + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleGenerate = () => {
    setIsPlaying(true);
    setProgress(0);
  };

  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl border border-white/10 dark:border-white/5 bg-white/70 dark:bg-[#111318]/70 backdrop-blur-xl shadow-2xl p-5 md:p-8 flex flex-col md:flex-row gap-6">
      
      {/* Left: Control Panel */}
      <div className="flex-1 flex flex-col gap-6">
        <div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">Demo Builder</span>
          <h3 className="text-xl font-bold mt-2">Configure Generation</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Customize your interactive demo parameters</p>
        </div>

        {/* Select Avatar */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground">1. Select AI Avatar Model</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: "emma", name: "Emma", img: "/avatars/emma.png" },
              { id: "adam", name: "Adam", img: "/avatars/adam.png" },
              { id: "jack", name: "Jack", img: "/avatars/jack.png" },
              { id: "jen", name: "Jen", img: "/avatars/jen.png" }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setAvatar(item.img)}
                className={`relative rounded-xl overflow-hidden aspect-square border transition-all ${
                  avatar === item.img ? "border-blue-500 ring-2 ring-blue-500/20" : "border-border hover:border-border/80"
                }`}
              >
                <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                <span className="absolute bottom-1 right-1 text-[9px] bg-black/60 text-white px-1 rounded">{item.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Select Voice */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground">2. Select AI Voice Profile</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "Sophia (Soft)", desc: "Warm and professional speaker" },
              { name: "David (Deep)", desc: "Deep podcast-focused voice" },
              { name: "Emma (Casual)", desc: "Friendly everyday tone" },
              { name: "Marcus (Clear)", desc: "Articulate tutorial style" }
            ].map((v) => (
              <button
                key={v.name}
                onClick={() => setVoiceName(v.name)}
                className={`flex flex-col p-2.5 rounded-xl border text-left transition-all ${
                  voiceName === v.name ? "border-blue-500 bg-blue-500/5" : "border-border hover:border-border/80"
                }`}
              >
                <span className="text-xs font-semibold">{v.name}</span>
                <span className="text-[10px] text-muted-foreground leading-tight mt-0.5">{v.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Prompt */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground">3. Custom Video Prompt</label>
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full text-xs rounded-xl border border-input bg-background/50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/25 resize-none"
            placeholder="Describe the mood, outfit, or style..."
          />
        </div>

        {/* Trigger Button */}
        <button
          onClick={handleGenerate}
          disabled={isPlaying}
          className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20 disabled:opacity-50"
        >
          {isPlaying ? (
            <>
              <div className="h-4.5 w-4.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Generating Video... ({progress}%)
            </>
          ) : (
            <>
              <Sparkles className="h-4.5 w-4.5 text-blue-200" />
              Generate Preview Video
            </>
          )}
        </button>
      </div>

      {/* Right: Mock Editor UI Display */}
      <div className="flex-1 rounded-xl border border-white/10 bg-neutral-950 p-4 flex flex-col gap-4 overflow-hidden relative min-h-[300px]">
        {/* Mock Menu Bar */}
        <div className="flex items-center justify-between border-b border-white/5 pb-2 text-[10px] text-white/40 font-mono">
          <span>AI EDITOR SYSTEM // ONLINE</span>
          <span>OUTPUT: 1080P // MP4</span>
        </div>

        {/* Output Screen */}
        <div className="relative flex-1 rounded-lg overflow-hidden border border-white/5 bg-neutral-900 flex items-center justify-center">
          {isPlaying ? (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs z-10 flex flex-col items-center justify-center text-white gap-3">
              <span className="text-xs font-mono uppercase tracking-widest animate-pulse">Running Diffusion Grid</span>
              <div className="w-1/2 h-1 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-100" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : null}

          {/* Actual Avatar Frame */}
          <div className="w-full h-full relative aspect-video">
            <img src={avatar} alt="Demo Avatar" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/55 to-transparent" />
            
            {/* Waveform graphic showing on play */}
            {isPlaying && (
              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 h-6 bg-black/60 rounded px-2 border border-white/10 backdrop-blur-xs">
                <Volume2 className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
                <div className="flex-1 flex items-end gap-0.5 h-3">
                  {[4, 10, 6, 12, 8, 4, 14, 8, 6, 12, 10, 4, 8, 6].map((h, i) => (
                    <div 
                      key={i} 
                      className="flex-1 bg-blue-400/80 rounded-full animate-wave" 
                      style={{ height: `${h}px`, animationDelay: `${i * 80}ms` }} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mini Timeline Graph */}
        <div className="space-y-1 text-[10px] text-white/50 font-mono">
          <div className="flex justify-between">
            <span>Video Track</span>
            <span>0.0s - 4.5s</span>
          </div>
          <div className="h-5 rounded bg-blue-500/10 border border-blue-500/25 flex items-center px-2">
            <div className="h-1 bg-blue-500 rounded-full transition-all duration-300" style={{ width: isPlaying ? `${progress}%` : "100%" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. Comparison Cards (AvatarForge vs Traditional)
export function WhyAvatarForge() {
  return (
    <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
      {/* Traditional */}
      <div className="rounded-2xl border border-white/10 bg-white/40 dark:bg-[#111318]/40 p-6 flex flex-col justify-between hover:border-white/20 transition-all">
        <div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 uppercase tracking-wider">Traditional Workflow</span>
          <h4 className="text-lg font-bold mt-3 text-neutral-800 dark:text-neutral-200">The Hard Way</h4>
          <p className="text-xs text-muted-foreground mt-1">Requires expensive studio cameras, microphones, actors, soundproofing, and hours of edit time.</p>
          
          <ul className="mt-6 space-y-3.5">
            {[
              "Hire actors and voiceover specialists ($500+/hr)",
              "Rent high-end cameras, studios, lighting rigs",
              "Days/weeks of editing, matching audio, rendering",
              "Impossible to translate/update without reshooting"
            ].map((text, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                <span className="h-4 w-4 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 font-bold mt-0.5">×</span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-border/40 pt-5 mt-8 flex justify-between items-center text-xs text-muted-foreground">
          <span>Avg. Cost: $1,200 / Video</span>
          <span>Avg. Time: 7 - 14 Days</span>
        </div>
      </div>

      {/* AvatarForge */}
      <div className="relative rounded-2xl border border-blue-500/30 bg-blue-500/2 dark:bg-blue-500/4 p-6 flex flex-col justify-between shadow-[0_0_20px_rgba(59,130,246,0.08)]">
        {/* Glow Accent */}
        <div className="absolute inset-x-0 -top-px h-px bg-linear-to-r from-transparent via-blue-500/40 to-transparent" />
        
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 uppercase tracking-wider">AvatarForge</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 uppercase tracking-wider">Instant AI</span>
          </div>
          <h4 className="text-lg font-bold mt-3 text-foreground">The Smart Way</h4>
          <p className="text-xs text-muted-foreground mt-1">Generate stunning AI video avatars with cloned natural voices directly in your web browser.</p>
          
          <ul className="mt-6 space-y-3.5">
            {[
              "250+ photorealistic digital avatars & custom presets",
              "Ultra-accurate voice cloning in 40+ languages",
              "Generate production-ready video presentations in minutes",
              "Seamless translation and updates with a single click"
            ].map((text, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs text-foreground/90">
                <span className="h-4 w-4 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 mt-0.5"><Check className="h-3 w-3" /></span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-blue-500/15 pt-5 mt-8 flex justify-between items-center text-xs text-foreground/80 font-medium">
          <span className="text-blue-500 dark:text-blue-400">Avg. Cost: $0.15 / Video</span>
          <span className="text-blue-500 dark:text-blue-400">Avg. Time: 2 - 5 Minutes</span>
        </div>
      </div>
    </div>
  );
}

// 6. Testimonials Slider Carousel
export function TestimonialsSlider({ testimonials }: { testimonials: any[] }) {
  const [index, setIndex] = useState(0);

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const current = testimonials[index];

  return (
    <div className="w-full max-w-3xl mx-auto rounded-2xl border border-white/10 dark:border-white/5 bg-white/70 dark:bg-[#111318]/70 backdrop-blur-xl shadow-2xl p-6 md:p-10 flex flex-col gap-6 relative overflow-hidden">
      {/* Background blur highlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Quote */}
      <div className="relative">
        <span className="text-6xl font-serif text-blue-500/20 absolute -top-8 -left-4">“</span>
        <p className="text-base md:text-xl text-foreground font-medium leading-relaxed relative pl-4">
          {current.quote}
        </p>
      </div>

      {/* Author & Navigator */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/40 pt-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0 uppercase">
            {current.name.substring(0, 2)}
          </div>
          <div>
            <div className="text-sm font-bold text-foreground">{current.name}</div>
            <div className="text-xs text-muted-foreground">{current.role}</div>
          </div>
        </div>

        {/* Navigation Arrows */}
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrev}
            className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-muted/80 hover:border-border/80 transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>
          <span className="text-xs text-muted-foreground px-2 font-mono">{index + 1} / {testimonials.length}</span>
          <button 
            onClick={handleNext}
            className="h-9 w-9 rounded-full border border-border flex items-center justify-center hover:bg-muted/80 hover:border-border/80 transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}