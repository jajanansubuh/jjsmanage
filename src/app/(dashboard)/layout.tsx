import { Sidebar } from "@/components/sidebar";
import { getSession } from "@/lib/auth-utils";
import { SessionProvider } from "@/components/providers/session-provider";
import { PushNotificationBanner } from "@/components/notifications/PushNotificationBanner";
import { NotificationSoundListener } from "@/components/notifications/NotificationSoundListener";
import { DemoBanner } from "@/components/demo/DemoBanner";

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
      <main className="lg:pl-64 min-h-screen pt-16 lg:pt-0">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          <DemoBanner />
          <PushNotificationBanner />
          {children}
        </div>
      </main>
    </SessionProvider>
  );
}
