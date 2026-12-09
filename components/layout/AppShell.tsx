import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";

interface AppShellProps {
  hasPlan: boolean;
  isGenerating: boolean;
  onNewPlan: () => void;
  children: ReactNode;
}

export function AppShell({
  hasPlan,
  isGenerating,
  onNewPlan,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#111827] print:min-h-0 print:bg-white">
      <AppHeader
        hasPlan={hasPlan}
        isGenerating={isGenerating}
        onNewPlan={onNewPlan}
      />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 print:max-w-none print:p-0">
        {children}
      </main>
    </div>
  );
}
