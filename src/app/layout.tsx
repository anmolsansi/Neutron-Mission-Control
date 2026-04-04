import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { LayoutDashboard, Columns, Activity, FolderKanban, Bot, Calendar, FileText, Brain, Paperclip, Settings } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mission Control",
  description: "OpenClaw Mission Control Dashboard",
};

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Home" },
  { href: "/kanban", icon: Columns, label: "Kanban" },
  { href: "/activity", icon: Activity, label: "Activity" },
  { href: "/projects", icon: FolderKanban, label: "Projects" },
  { href: "/agents", icon: Bot, label: "Agents" },
  { href: "/scheduled", icon: Calendar, label: "Scheduled" },
  { href: "/notes", icon: FileText, label: "Notes" },
  { href: "/memory", icon: Brain, label: "Memory" },
  { href: "/files", icon: Paperclip, label: "Files" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex h-screen bg-zinc-900 text-zinc-100">
          <aside className="w-[220px] min-h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col py-6 px-3 fixed left-0 top-0 z-10">
            <div className="mb-8 px-3">
              <h1 className="text-lg font-bold text-white">Mission Control</h1>
              <p className="text-xs text-zinc-500">OpenClaw</p>
            </div>
            <nav className="flex flex-col gap-1">
              {navItems.map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <Icon size={16} />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="ml-[220px] flex-1 overflow-auto p-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
