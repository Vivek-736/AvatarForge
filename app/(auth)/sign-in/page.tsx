import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <div className="mx-auto w-full max-w-sm">
          <AuthForm type="sign-in" />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-primary hover:text-primary/80"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
      <div className="hidden md:flex flex-1 relative bg-muted items-center justify-center p-12">
        <div className="absolute inset-0 bg-linear-to-br from-primary/20 via-background to-secondary/20" />
        <div className="relative z-10 max-w-md text-center space-y-6">
          <h2 className="text-4xl font-bold tracking-tight">Create your AI Avatar in seconds</h2>
          <p className="text-lg text-muted-foreground">
            AvatarForge is the leading platform for generating realistic AI avatars and voice cloning.
          </p>
        </div>
      </div>
    </div>
  );
}