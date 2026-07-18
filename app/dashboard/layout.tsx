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
      className={`rounded-xl shadow-sm border border-border h-full overflow-hidden bg-card shrink-0 transition-all duration-300 hidden md:flex ${isCollapsed ? "w-18" : "w-64"}`}
    >
      <SidebarHeader className={`h-16 flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-4'} border-b border-border mt-2.5 transition-all`}>
        <Link href="/dashboard" className={`flex items-center gap-2 ${isCollapsed ? 'justify-center' : 'w-full'}`}>
          <div className="h-8 w-8 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
            <img src="/favicon.png" alt="Logo" className="h-full w-full object-cover" />
          </div>
          {!isCollapsed && <span className="font-bold text-lg tracking-tight truncate">AvatarForge</span>}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-y-1">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    tooltip={isCollapsed ? item.title : undefined} 
                    isActive={pathname === item.url}
                    render={<Link href={item.url} />}
                    className={`text-[15px] font-medium py-3 h-auto ${isCollapsed ? 'justify-center px-0' : ''} ${
                      pathname === item.url 
                        ? "border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/30" 
                        : ""
                    }`}
                  >
                    <item.icon className="h-6 w-6 shrink-0" />
                    {!isCollapsed && <span className="text-[15px]">{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className={`border-t border-border p-4 space-y-4 transition-all ${isCollapsed ? 'p-2 flex flex-col items-center' : ''}`}>
        <div className={`w-full h-auto border border-border rounded-lg flex items-center gap-3 transition-all ${isCollapsed ? 'p-1 justify-center bg-transparent border-transparent' : 'p-2'}`}>
          <Avatar className="h-9 w-9 rounded-full shrink-0">
            <AvatarImage src={userAvatar} alt={userName} />
            <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs">
              {fallbackInitials}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold truncate leading-tight">{userName}</span>
              <span className="text-xs text-muted-foreground truncate leading-tight">{userEmail}</span>
            </div>
          )}
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={handleSignOut}
              className={`text-destructive hover:bg-destructive/10 hover:text-destructive text-base py-3 ${isCollapsed ? 'justify-center px-0' : ''}`}
              tooltip={isCollapsed ? "Sign Out" : undefined}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              {!isCollapsed && <span className="text-base">Sign Out</span>}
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