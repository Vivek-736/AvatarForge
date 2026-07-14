import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="absolute top-0 w-full flex items-center justify-between p-6 z-10">
        <div className="font-bold text-xl tracking-tight text-foreground">AvatarForge</div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/sign-in"
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 relative overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-[50vw] h-[50vw] bg-primary/20 rounded-full blur-[120px] opacity-50 pointer-events-none" />
        <div className="absolute bottom-1/4 -right-1/4 w-[50vw] h-[50vw] bg-secondary/30 rounded-full blur-[120px] opacity-50 pointer-events-none" />
        
        <div className="relative z-10 text-center max-w-3xl mx-auto space-y-8">
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-foreground leading-tight">
            Create Stunning <span className="text-primary">AI Avatars</span> in Minutes
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            AvatarForge brings your imagination to life. Generate high-quality, realistic, and fully customizable AI avatars for your videos and presentations.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/sign-up"
              className="w-full sm:w-auto rounded-full bg-primary px-8 py-4 text-base font-medium text-primary-foreground hover:bg-primary/90 transition-all hover:scale-105 shadow-lg shadow-primary/25"
            >
              Start Creating for Free
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto rounded-full bg-secondary px-8 py-4 text-base font-medium text-secondary-foreground hover:bg-secondary/80 transition-all shadow-sm border border-border"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}