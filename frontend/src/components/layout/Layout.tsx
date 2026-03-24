import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/utils/cn";

export default function Layout() {
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);

  return (
    <div className="min-h-screen bg-surface text-white">
      <Navbar />
      <Sidebar />
      <main
        className={cn(
          "pt-14 transition-all duration-200",
          // Desktop: offset by sidebar width
          sidebarCollapsed ? "md:pl-[72px]" : "md:pl-60"
        )}
      >
        <Outlet />
      </main>
    </div>
  );
}
