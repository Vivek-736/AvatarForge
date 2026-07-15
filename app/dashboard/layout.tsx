"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import { 
  LayoutDashboard, 
  Bot,
  UserSquare2,
  CircleUser,
  Mic2,
  Library,
  LogOut 
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signOutAction, getUserAction } from "@/app/actions/auth";
import { insforge } from "@/lib/insforge";
import { 
  Avatar, 
  AvatarFallback, 
  AvatarImage 
} from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Home", url: "/dashboard", icon: LayoutDashboard },
  { title: "AI Video Agent", url: "/dashboard/video-agent", icon: Bot },
  { title: "AI Video Avatar", url: "/dashboard/video-avatar", icon: UserSquare2 },
  { title: "Avatar", url: "/dashboard/avatars", icon: CircleUser },
  { title: "AI Voice Cloning", url: "/dashboard/voice-cloning", icon: Mic2 },
  { title: "My Library", url: "/dashboard/library", icon: Library },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    getUserAction().then(async (authUser) => {
      console.log("Auth user from server action:", authUser);
      if (authUser) {
        try {
          const { data: dbUser, error: dbError } = await insforge.database
            .from('users')
            .select('*')
            .eq('id', authUser.id)
            .single();
          
          console.log("DB user fetch:", dbUser, dbError);
          setUser(dbUser ? { ...authUser, ...dbUser } : authUser);
        } catch (err) {
          console.error("Error fetching DB user:", err);
          setUser(authUser);
        }
      } else {
        router.push('/sign-in');
      }
    });
  }, [router]);

  const handleSignOut = async () => {
    await signOutAction();
  };

  const userName = 
    user?.full_name || 
    user?.name || 
    user?.profile?.name || 
    user?.profile?.full_name || 
    user?.user_metadata?.full_name || 
    user?.user_metadata?.name || 
    user?.metadata?.full_name || 
    user?.metadata?.name || 
    user?.email?.split('@')[0] || 
    "User Name";

  const userEmail = user?.email || "user@example.com";
  
  const userAvatar = 
    user?.avatar_url || 
    user?.profile?.avatar_url || 
    user?.user_metadata?.avatar_url || 
    user?.metadata?.avatar_url || 
    "";
  const fallbackInitials = userName.substring(0, 2).toUpperCase();

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-muted/20">
        <Sidebar variant="inset" className="border-r-0 dark:border-r dark:border-border">
          <SidebarHeader className="h-16 flex items-center justify-center px-4 border-b border-border">
            <Link href="/dashboard" className="flex items-center gap-2 w-full">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center overflow-hidden">
                <img src="/favicon.png" alt="Logo" className="h-full w-full object-cover" />
              </div>
              <span className="font-bold text-lg tracking-tight truncate">AvatarForge</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="gap-y-1">
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        tooltip={item.title} 
                        isActive={pathname === item.url}
                        render={<Link href={item.url} />}
                        className={`text-[15px] font-medium py-3 h-auto ${
                          pathname === item.url 
                            ? "border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/30" 
                            : ""
                        }`}
                      >
                        <item.icon className="h-6 w-6 shrink-0" />
                        <span className="text-[15px]">{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-border p-4 space-y-4">
            <div className="w-full h-auto p-2 border border-border rounded-lg flex items-center gap-3">
              <Avatar className="h-9 w-9 rounded-full shrink-0">
                <AvatarImage src={userAvatar} alt={userName} />
                <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">
                  {fallbackInitials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold truncate leading-tight">{userName}</span>
                <span className="text-xs text-muted-foreground truncate leading-tight">{userEmail}</span>
              </div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={handleSignOut}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive text-base py-3"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="text-base">Sign Out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex-1 flex flex-col min-w-0 overflow-hidden bg-transparent">
          <header className="h-16 flex items-center justify-between px-6 bg-card border-b border-border sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold hidden sm:block">Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}