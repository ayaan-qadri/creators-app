import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  BarChart3, Briefcase, CalendarCheck, CalendarClock, ChevronRight, ChevronsUpDown,
  ExternalLink, GraduationCap, Home, LogOut, MessageSquare, SlidersHorizontal, Wallet, Zap,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { BookingsData } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const NAV_GROUPS = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/home', label: 'Home', Icon: Home },
      { to: '/bookings', label: 'Bookings', Icon: CalendarCheck, badgeKey: 'pending' as const },
      { to: '/messages', label: 'Messages', Icon: MessageSquare },
      { to: '/analytics', label: 'Analytics', Icon: BarChart3 },
    ],
  },
  {
    label: 'MAIN',
    items: [
      { to: '/brands', label: 'Brands & Work', Icon: Briefcase, badgeKey: 'brands' as const },
      { to: '/dm', label: 'DM Automation', Icon: Zap },
      { to: '/scheduling', label: 'Scheduling Posts', Icon: CalendarClock },
    ],
  },
  {
    label: 'MORE',
    items: [
      { to: '/wallet', label: 'Wallet & Earnings', Icon: Wallet },
      { to: '/learn', label: 'Learn & Earn', Icon: GraduationCap },
    ],
  },
] as const;

export function AppShell() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: bookings } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiFetch<BookingsData>('/api/bookings'),
    enabled: Boolean(user?.profileCompleted),
  });
  if (!user) return null;

  const counts = { pending: bookings?.stats.pendingCount ?? 0, brands: bookings?.aiLeads.length ? 3 : 0 };
  const avatarFallback = (cls: string) => (
    <>
      {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
      <AvatarFallback className={`bg-[#111111] font-semibold text-white ${cls}`}>{getInitials(user.fullName)}</AvatarFallback>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#fcfcfd]">
      <aside className="sticky top-0 flex h-screen w-62 shrink-0 flex-col border-r border-[#e9e9ec] bg-[#f6f6f7] px-3 py-4">
        <Link to="/bookings" className="mb-5 flex items-center gap-2.5 px-1.5 text-left">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-xs font-bold text-white">C</div>
          <span className="text-[15px] font-semibold tracking-tight text-[#111111]">Creators.app</span>
        </Link>

        <div className="mb-5">
          <div className="mb-1.5 px-1.5 text-[10px] font-semibold tracking-[0.08em] text-[#8a8a93]">YOUR WEBSITE</div>
          <Link to="/creators/$username" params={{ username: user.username }} className="flex w-full items-center justify-between rounded-xl border border-[#e4e4e7] bg-white px-2.5 py-2 transition hover:border-[#d4d4d8]">
            <span className="flex min-w-0 items-center gap-2">
              <Avatar size="sm">{avatarFallback('text-[10px]')}</Avatar>
              <span className="truncate text-[12.5px] font-medium text-[#111111]">creators.app/{user.username}</span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]" />
          </Link>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto pr-0.5">
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className="space-y-0.5">
              <div className="mb-1 px-2 text-[10px] font-semibold tracking-[0.08em] text-[#8a8a93]">{g.label}</div>
              {g.items.map(({ to, label, Icon, ...rest }) => {
                const active = pathname === to || (to === '/bookings' && pathname === '/availability');
                const badgeKey = 'badgeKey' in rest ? rest.badgeKey : undefined;
                const badge = badgeKey ? counts[badgeKey] : 0;
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
                      active ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.05)]' : 'text-[#52525b] hover:bg-black/[0.035] hover:text-[#111111]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${active ? 'text-[#111111]' : 'text-[#71717a] group-hover:text-[#111111]'}`} />
                      <span>{label}</span>
                    </span>
                    {badge > 0 && (
                      <Badge
                        variant={badgeKey === 'brands' ? 'destructive' : 'default'}
                        className={`h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] ${badgeKey === 'brands' ? 'bg-[#ef4444] text-white' : ''}`}
                      >
                        {badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="mt-4 border-t border-[#e4e4e7] pt-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex w-full items-center justify-between rounded-xl border border-transparent px-2 py-2 text-left transition hover:border-[#e4e4e7] hover:bg-white">
                <span className="flex min-w-0 items-center gap-2.5">
                  <Avatar>{avatarFallback('text-xs')}</Avatar>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-[#111111]">{user.fullName}</span>
                    <span className="block truncate text-[11px] text-[#71717a]">{user.email || user.phone || `@${user.username}`}</span>
                  </span>
                </span>
                <ChevronsUpDown className="h-4 w-4 shrink-0 text-[#a1a1aa]" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuItem onClick={() => navigate({ to: '/creators/$username', params: { username: user.username } })}>
                <ExternalLink className="h-3.5 w-3.5" />Preview public booking page
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: '/availability' })}>
                <SlidersHorizontal className="h-3.5 w-3.5" />Availability & pricing
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => {
                  logout();
                  qc.clear();
                  toast.info('Signed out');
                  navigate({ to: '/auth' });
                }}
              >
                <LogOut className="h-3.5 w-3.5" />Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
      <main className="min-w-0 flex-1 bg-white"><Outlet /></main>
    </div>
  );
}
