import NavShell from "@/components/NavShell";
import { MobileMenuProvider } from "@/components/MobileMenuProvider";
import StatusSidebar from "@/components/StatusSidebar";
import StatusCards from "@/components/StatusCards";
import { lodestoneProfileUrl } from "@/lib/lodestone";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const lodestoneId = process.env.FFXIV_LODESTONE_ID;

  return (
    <div className="flex h-dvh overflow-hidden">
      <MobileMenuProvider>
        <NavShell lodestoneUrl={lodestoneId ? lodestoneProfileUrl(lodestoneId) : undefined} />

        <main className="@container min-w-0 [scrollbar-gutter:stable] flex-1 overflow-x-hidden overflow-y-auto p-8 max-mobile:px-5 max-mobile:pt-[84px] max-mobile:pb-[90px]">
          {children}
        </main>

        <StatusSidebar>
          <StatusCards />
        </StatusSidebar>
      </MobileMenuProvider>
    </div>
  );
}
