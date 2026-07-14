import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      <div className="hidden md:flex flex-1 relative bg-muted items-center justify-center p-12">
        <div className="absolute inset-0 bg-linear-to-tr from-secondary/30 via-background to-primary/20" />
        <div className="relative z-10 max-w-md text-center space-y-6">
          <h2 className="text-4xl font-bold tracking-tight">Join AvatarForge Today</h2>
          <p className="text-lg text-muted-foreground">
            Sign up now and get access to our premium AI models, voice cloning, and custom avatar generation.
          </p>
        </div>
      </div>
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="mx-auto w-full max-w-sm">
          <AuthForm type="sign-up" />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-primary hover:text-primary/80"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}