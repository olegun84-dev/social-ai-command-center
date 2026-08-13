import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Bot, Wand2, CalendarDays, Megaphone, Image, BookOpen,
  BarChart3, Share2, Settings2, Building2, LogOut, Menu, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/stores/auth';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/studio', label: 'Content Studio', icon: Wand2 },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/media', label: 'Media Library', icon: Image },
  { to: '/knowledge', label: 'Brand Knowledge', icon: BookOpen },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/social', label: 'Social Accounts', icon: Share2 },
  { to: '/ai-settings', label: 'AI Settings', icon: Settings2 },
  { to: '/company', label: 'Company Settings', icon: Building2 },
];

const MOBILE_NAV = NAV.slice(0, 4);

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = (onClick?: () => void) =>
    NAV.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to} to={to} onClick={onClick}
        className={({ isActive }) => cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        <Icon size={18} /> {label}
      </NavLink>
    ));

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r bg-card p-4 lg:flex">
        <div className="mb-6 px-2 text-lg font-bold">Social AI <span className="text-primary">Command Center</span></div>
        <nav className="flex-1 space-y-1">{navItems()}</nav>
        <button
          onClick={async () => { await signOut(); navigate('/login'); }}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          <LogOut size={18} /> Sign out
        </button>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-card p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-lg font-bold">Command Center</div>
              <button onClick={() => setSidebarOpen(false)}><X size={20} /></button>
            </div>
            <nav className="space-y-1">{navItems(() => setSidebarOpen(false))}</nav>
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-3 border-b bg-card px-4 py-3 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
          <div className="font-semibold">Command Center</div>
        </header>
        <main className="flex-1 p-4 pb-24 lg:p-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t bg-card py-2 lg:hidden">
        {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => cn(
              'flex flex-col items-center gap-0.5 px-3 py-1 text-[11px]',
              isActive ? 'text-primary' : 'text-muted-foreground',
            )}>
            <Icon size={20} /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}