import { useState } from 'react';
import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  BarChart3, Briefcase, CalendarCheck, CalendarClock, ChevronRight, ChevronsUpDown,
  ExternalLink, GraduationCap, Home, LogOut, Menu, MessageSquare, SlidersHorizontal, Video, Wallet, X, Zap,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallAlertStore } from '@/store/useCallAlertStore';
import type { BookingsData } from '@/types';
import type { ActiveCallRoom } from '@/screens/Bookings/bookings.utils';
import { CallRoomModal } from '@/screens/Bookings/components/CallRoomModal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { previewMode, dismissed, dismiss } = useCallAlertStore();
  const [globalRoom, setGlobalRoom] = useState<ActiveCallRoom | null>(null);

  const { data: bookings } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiFetch<BookingsData>('/api/bookings'),
    enabled: Boolean(user?.profileCompleted),
  });
  const joinGlobalMut = useMutation({
    mutationFn: (id: string) => apiFetch<ActiveCallRoom>(`/api/bookings/${id}/join`, { method: 'POST' }),
    onSuccess: (room) => { dismiss(); setGlobalRoom(room); },
    onError: (e) => toast.error(e.message),
  });
  if (!user) return null;

  const nextCall = bookings?.nextCall;
  const showCallAlert = Boolean(nextCall && previewMode !== 'normal' && !dismissed && pathname !== '/bookings');

  const counts = { pending: bookings?.stats.pendingCount ?? 0, brands: bookings?.aiLeads.length ?? 0 };
  const avatarFallback = (cls: string) => (
    <>
      {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
      <AvatarFallback className={`bg-primary font-semibold text-primary-foreground ${cls}`}>{getInitials(user.fullName)}</AvatarFallback>
    </>
  );

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <Link to="/bookings" onClick={onNavigate} className="mb-5 flex items-center gap-2.5 px-1.5 text-left">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">C</div>
        <span className="text-[15px] font-semibold tracking-tight text-foreground">Creators.app</span>
      </Link>

      <div className="mb-5">
        <div className="mb-1.5 px-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground">YOUR WEBSITE</div>
        <Link to="/creators/$username" params={{ username: user.username }} onClick={onNavigate} className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-2.5 py-2 transition-colors hover:border-foreground/25">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar size="sm">{avatarFallback('text-[10px]')}</Avatar>
            <span className="truncate text-[12.5px] font-medium text-foreground">creators.app/{user.username}</span>
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto pr-0.5" aria-label="Main navigation">
        {NAV_GROUPS.map((g) => (
          <div key={g.label} className="space-y-0.5">
            <div className="mb-1 px-2 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground">{g.label}</div>
            {g.items.map(({ to, label, Icon, ...rest }) => {
              const active = pathname === to || (to === '/bookings' && pathname === '/availability');
              const badgeKey = 'badgeKey' in rest ? rest.badgeKey : undefined;
              const badge = badgeKey ? counts[badgeKey] : 0;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={onNavigate}
                  className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${
                    active ? 'bg-background text-foreground ring-1 ring-border' : 'text-foreground/75 hover:bg-black/[0.04] hover:text-foreground'
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
                    <span>{label}</span>
                  </span>
                  {badge > 0 && (
                    <Badge
                      variant={badgeKey === 'brands' ? 'destructive' : 'default'}
                      className={`h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] ${badgeKey === 'brands' ? 'bg-destructive text-white' : ''}`}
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

      <div className="mt-4 border-t border-sidebar-border pt-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center justify-between rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-border hover:bg-background">
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar>{avatarFallback('text-xs')}</Avatar>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-foreground">{user.fullName}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">{user.email || user.phone || `@${user.username}`}</span>
                </span>
              </span>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-60 min-w-(--radix-dropdown-menu-trigger-width)">
            <DropdownMenuItem
              className="whitespace-nowrap"
              onClick={() => { onNavigate?.(); navigate({ to: '/creators/$username', params: { username: user.username } }); }}
            >
              <ExternalLink className="h-3.5 w-3.5" />Preview booking page
            </DropdownMenuItem>
            <DropdownMenuItem
              className="whitespace-nowrap"
              onClick={() => { onNavigate?.(); navigate({ to: '/availability' }); }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />Availability & pricing
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              className="whitespace-nowrap"
              onClick={() => {
                onNavigate?.();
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
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 lg:hidden">
        <Link to="/bookings" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">C</div>
          <span className="text-[15px] font-semibold tracking-tight text-foreground">Creators.app</span>
        </Link>
        <div className="flex items-center gap-2">
          {counts.pending > 0 && (
            <Link to="/bookings" className="inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-border">
              <span>Pending</span>
              <Badge className="h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">{counts.pending}</Badge>
            </Link>
          )}
          <Button variant="ghost" size="icon-sm" aria-label="Open navigation menu" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <aside className="sticky top-0 hidden h-screen w-62 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-3 py-4 lg:flex">
        {sidebarContent()}
      </aside>

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-72 border-r border-sidebar-border bg-sidebar px-3 py-4 sm:max-w-72">
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          {sidebarContent(() => setMobileMenuOpen(false))}
        </SheetContent>
      </Sheet>

      <main className="min-w-0 flex-1 bg-background"><Outlet /></main>

      {showCallAlert && nextCall && (
        <div className="fixed right-4 top-4 z-40 w-[332px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-background p-4 shadow-modal">
          <button
            type="button"
            aria-label="Dismiss call notification"
            onClick={dismiss}
            className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <div className="flex items-start gap-3 pr-5">
            <Avatar className="size-9 shrink-0">
              <AvatarFallback className="text-xs font-semibold">{getInitials(nextCall.clientName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              {previewMode === 'live' ? (
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-red-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-600" />Live now
                </div>
              ) : (
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Starts in 10 min</div>
              )}
              <p className="mt-0.5 text-[13px] font-semibold leading-snug text-foreground">
                {previewMode === 'live'
                  ? `${nextCall.clientName.split(' ')[0]} is waiting. Your call has started`
                  : `Your call with ${nextCall.clientName.split(' ')[0]} is coming up`}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {nextCall.clientName} &middot; {nextCall.callType === 'video' ? 'Video' : 'Voice'} &middot; {nextCall.durationMin} min
              </p>
            </div>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => {
                dismiss();
                if (previewMode === 'soon') toast.info("We'll remind you in 5 minutes");
              }}
            >
              {previewMode === 'live' ? 'Dismiss' : 'Remind me in 5 min'}
            </Button>
            <Button
              size="sm"
              disabled={joinGlobalMut.isPending}
              onClick={() => joinGlobalMut.mutate(nextCall.id)}
              className={`h-8 gap-1.5 text-xs ${previewMode === 'live' ? 'bg-destructive text-white hover:bg-destructive/90' : ''}`}
            >
              <Video className="h-3.5 w-3.5" />
              {previewMode === 'live' ? 'Join now' : 'Open lobby'}
            </Button>
          </div>
        </div>
      )}

      {globalRoom && (
        <CallRoomModal room={globalRoom} onLeave={() => { setGlobalRoom(null); toast.info('Call ended'); }} />
      )}
    </div>
  );
}
