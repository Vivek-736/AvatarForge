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
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Home", url: "/dashboard", icon: LayoutDashboard },
  { title: "AI Video Agent", url: "/dashboard/video-agent", icon: Bot },
  { title: "AI Video Avatar", url: "/dashboard/video-avatar", icon: UserSquare2 },
  { title: "Avatar", url: "/dashboard/avatars", icon: CircleUser },
  { title: "AI Voice Cloning", url: "/dashboard/voice-cloning", icon: Mic2 },
  { title: "My Library", url: "/dashboard/library", icon: Library },
];

function AppSidebar({ user, pathname, handleSignOut }: any) {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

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
    <Sidebar 
      collapsible="none" 
      className={`rounded-2xl border border-border shadow-md h-full overflow-hidden bg-white dark:bg-[#09090B] shrink-0 transition-all duration-300 hidden md:flex ${
        isCollapsed ? "w-20 p-3" : "w-[280px] p-5"
      }`}
    >
      <SidebarHeader className={`flex items-center justify-between border-b border-border/60 pb-4 mb-4 transition-all ${
        isCollapsed ? "px-0" : "px-2 -mt-2.5"
      }`}>
        <Link href="/" className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : 'w-full'}`}>
          <div className="h-9 w-9 rounded-lg bg-amber-400 flex items-center justify-center overflow-hidden shrink-0 shadow-sm border border-border/80">
            <img src="/icon.png" alt="Logo" className="h-6 w-6 object-contain" />
          </div>
          {!isCollapsed && (
            <span className="font-bold text-base tracking-tight bg-linear-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              AvatarForge
            </span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="p-0">
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton 
                      tooltip={isCollapsed ? item.title : undefined} 
                      isActive={isActive}
                      render={<Link href={item.url} />}
                      className={`group relative flex items-center gap-3 w-full h-[52px] rounded-[14px] transition-all duration-250 ease-out border ${
                        isActive 
                          ? "border-blue-500/25 dark:border-blue-500/30 bg-blue-500/8 dark:bg-blue-500/12 shadow-[0_0_20px_rgba(59,130,246,0.15)] dark:shadow-[0_0_25px_rgba(59,130,246,0.20)] text-blue-600 dark:text-white font-semibold"
                          : "border-transparent text-muted-foreground dark:text-gray-400 hover:text-foreground hover:bg-gray-100/60 dark:hover:bg-neutral-900/60 hover:border-gray-200 dark:hover:border-neutral-800/80 hover:-translate-y-px font-medium"
                      } ${isCollapsed ? "justify-center p-0" : "px-4"}`}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-[20%] bottom-[20%] w-[3.5px] rounded-r-full bg-blue-500 dark:bg-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.6)]" />
                      )}

                      <div className={`flex items-center justify-center shrink-0 transition-all duration-250 ${
                        isActive 
                          ? "h-9 w-9 rounded-full bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.2)]"
                          : "h-9 w-9 text-muted-foreground dark:text-gray-400 group-hover:text-foreground group-hover:scale-105"
                      }`}>
                        <item.icon className="h-5 w-5 stroke-[2px]" />
                      </div>

                      {!isCollapsed && <span className="text-sm tracking-wide">{item.title}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className={`border-t border-border/60 pt-4 mt-auto space-y-4 transition-all p-0`}>
        <div className={`w-full flex items-center transition-all ${
          isCollapsed 
            ? 'p-0 justify-center bg-transparent border-transparent' 
            : 'p-3 bg-gray-50/80 dark:bg-neutral-900/80 border border-gray-100 dark:border-neutral-800/60 rounded-2xl shadow-xs gap-3'
        }`}>
          <Avatar className="h-9 w-9 rounded-full shrink-0 border border-border/60">
            <AvatarImage src={userAvatar} alt={userName} />
            <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">
              {fallbackInitials}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold truncate leading-tight">{userName}</span>
              <span className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">{userEmail}</span>
            </div>
          )}
        </div>

        <SidebarMenu className="p-0">
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={handleSignOut}
              className={`group flex items-center gap-3 w-full h-[52px] rounded-[14px] border border-transparent hover:border-destructive/20 hover:bg-destructive/10 text-destructive text-sm font-medium transition-all duration-250 ease-out ${
                isCollapsed ? 'justify-center p-0' : 'px-4'
              }`}
              tooltip={isCollapsed ? "Sign Out" : undefined}
            >
              <div className="h-9 w-9 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-250">
                <LogOut className="h-5 w-5 stroke-[2px]" />
              </div>
              {!isCollapsed && <span className="text-sm tracking-wide">Sign Out</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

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

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-muted/30 p-4 gap-4 overflow-hidden">
        <AppSidebar user={user} pathname={pathname} handleSignOut={handleSignOut} />
        <SidebarInset className="flex-1 flex flex-col min-w-0 overflow-hidden bg-card rounded-xl shadow-sm border border-border h-full">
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