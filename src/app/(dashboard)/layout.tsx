import { Sidebar } from "@/components/sidebar";
import { getSession } from "@/lib/auth-utils";
import { SessionProvider } from "@/components/providers/session-provider";
import { PushNotificationBanner } from "@/components/notifications/PushNotificationBanner";
import { NotificationSoundListener } from "@/components/notifications/NotificationSoundListener";
import { DemoBanner } from "@/components/demo/DemoBanner";
import { CreatorCredit } from "@/components/creator-credit";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  
  return (
    <SessionProvider session={session}>
      <NotificationSoundListener />
      <Sidebar 
        role={session?.user?.role} 
        isDemo={session?.user?.isDemo}
        username={session?.user?.username}
        name={session?.user?.name} 
        permissions={session?.user?.permissions}
      />
      <main className="lg:pl-64 min-h-screen pt-16 lg:pt-0 flex flex-col">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full flex-1">
          <DemoBanner />
          <PushNotificationBanner />
          {children}
        </div>
        <footer className="px-4 lg:px-8 py-4 max-w-7xl mx-auto w-full text-center border-t border-border/40">
          <CreatorCredit showVersion className="text-[11px]" />
        </footer>
      </main>
    </SessionProvider>
  );
}
