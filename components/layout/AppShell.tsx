import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { AppFooter } from "./AppFooter";

/**
 * Wraps every page in the Messari-style chrome: a fixed icon sidebar (md+),
 * a sticky top bar with search and CTAs, and a constrained main content area.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex min-h-screen flex-col md:pl-[80px]">
        <TopBar />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
        <AppFooter />
      </div>
    </div>
  );
}
