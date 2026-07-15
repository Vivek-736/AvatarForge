import { createBrowserClient } from "@insforge/sdk/ssr";

const insforgeUrl = process.env.NEXT_PUBLIC_INSFORGE_URL!;
const insforgeAnonKey = process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!;

export const insforge = createBrowserClient({ 
    anonKey: insforgeAnonKey,
    baseUrl: insforgeUrl,
    refreshUrl: typeof window !== 'undefined'
        ? `${window.location.origin}/api/auth/refresh`
        : '/api/auth/refresh',
});