import Link from "next/link";
import { Cloud, Play, Share2, Upload } from "lucide-react";
import Share from "@/component/Share";
import ThemeToggle from "@/component/ThemeToggle";

const sidebarItems = [
  { href: "/", label: "Social Share", icon: Share2 },
  { href: "/home", label: "My Uploads", icon: Play },
  { href: "/video-upload", label: "Upload", icon: Upload },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <aside className="border-b border-sidebar-line bg-sidebar text-sidebar-text lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-56 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <Cloud className="h-8 w-8 shrink-0 text-sidebar-text" strokeWidth={1.7} />
            <span className="text-base font-semibold tracking-tight text-sidebar-text">
              Cloudinary
            </span>
          </Link>
          <ThemeToggle variant="sidebar" />
        </div>

        <div className="hidden px-5 pb-2 pt-5 text-[10px] font-semibold tracking-[0.16em] text-sidebar-muted lg:block">
          WORKSPACE
        </div>
        <nav aria-label="Workspace" className="flex gap-2 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === "/";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition " +
                  (isActive
                    ? "bg-sidebar-active font-medium text-sidebar-text"
                    : "text-sidebar-muted hover:bg-white/[0.06] hover:text-white")
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 lg:ml-56">
        <Share />
      </main>
    </div>
  );
}
