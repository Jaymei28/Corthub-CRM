import { useState, useEffect } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { SharedProps } from '@/types/models';
import {
    LayoutDashboard,
    Users,
    Building2,
    Target,
    CheckSquare,
    Calendar,
    Mail,
    BarChart3,
    Zap,
    Settings,
    ChevronLeft,
    ChevronRight,
    Search,
    Bell,
    LogOut,
    Moon,
    Sun,
    Monitor,
    ChevronsUpDown,
    User as UserIcon,
    Shield,
    KeyRound,
    Building,
    ScrollText,
    UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { Button } from '@/Components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Badge } from '@/Components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/Components/ui/tooltip';
import { toast } from 'sonner';

interface AppLayoutProps {
    children: React.ReactNode;
    title?: string;
}

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Contacts', href: '/contacts', icon: Users },
    { name: 'Companies', href: '/companies', icon: Building2 },
    { name: 'Pipeline', href: '/pipeline', icon: Target },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare, badge: 0 },
    { name: 'Calendar', href: '/calendar', icon: Calendar },
    { name: 'Communications', href: '/communications', icon: Mail },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Automation', href: '/automation', icon: Zap },
];

const settingsNavigation = [
    { name: 'Profile', href: '/settings/profile', icon: UserIcon },
    { name: 'Password', href: '/settings/password', icon: KeyRound },
    { name: 'Workspace', href: '/settings/workspace', icon: Building },
    { name: 'Users', href: '/settings/users', icon: UserPlus },
    { name: 'Roles', href: '/settings/roles', icon: Shield },
    { name: 'Audit Log', href: '/settings/audit-log', icon: ScrollText },
];

type Theme = 'light' | 'dark' | 'system';

export default function AppLayout({ children, title }: AppLayoutProps) {
    const { auth, tenant, flash } = usePage<SharedProps>().props;
    const [collapsed, setCollapsed] = useState(false);
    const [theme, setTheme] = useState<Theme>('system');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    // Flash message toasts
    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        if (flash?.warning) toast.warning(flash.warning);
        if (flash?.info) toast.info(flash.info);
    }, [flash]);

    // Theme management
    useEffect(() => {
        const stored = localStorage.getItem('corthub-theme') as Theme | null;
        if (stored) setTheme(stored);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        localStorage.setItem('corthub-theme', theme);

        if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    const isActive = (href: string) => {
        if (href === '/dashboard') return currentPath === '/dashboard';
        return currentPath.startsWith(href);
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <TooltipProvider delayDuration={0}>
            <div className="flex h-screen bg-gray-50 dark:bg-zinc-950">
                {/* ============================================= */}
                {/* SIDEBAR */}
                {/* ============================================= */}
                <aside
                    className={cn(
                        'hidden lg:flex flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-all duration-300 ease-in-out',
                        collapsed ? 'w-[68px]' : 'w-[260px]'
                    )}
                >
                    {/* Tenant Header */}
                    <div className="flex items-center h-16 px-4 border-b border-zinc-200 dark:border-zinc-800">
                        {!collapsed ? (
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0">
                                    <span className="text-white text-sm font-bold">
                                        {tenant?.name?.charAt(0) || 'C'}
                                    </span>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                        {tenant?.name || 'CorthubCRM'}
                                    </p>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate capitalize">
                                        {tenant?.plan || 'Trial'} Plan
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto">
                                <span className="text-white text-sm font-bold">
                                    {tenant?.name?.charAt(0) || 'C'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                        {navigation.map((item) => {
                            const active = isActive(item.href);
                            const Icon = item.icon;

                            const linkContent = (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                                        active
                                            ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                                            : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200',
                                        collapsed && 'justify-center px-2'
                                    )}
                                >
                                    <Icon className={cn('h-5 w-5 shrink-0', active && 'text-indigo-600 dark:text-indigo-400')} />
                                    {!collapsed && (
                                        <>
                                            <span className="flex-1">{item.name}</span>
                                            {item.badge !== undefined && item.badge > 0 && (
                                                <Badge variant="destructive" className="text-xs px-1.5 py-0.5 min-w-[20px] text-center">
                                                    {item.badge}
                                                </Badge>
                                            )}
                                        </>
                                    )}
                                </Link>
                            );

                            if (collapsed) {
                                return (
                                    <Tooltip key={item.name}>
                                        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                                        <TooltipContent side="right" className="flex items-center gap-2">
                                            {item.name}
                                            {item.badge !== undefined && item.badge > 0 && (
                                                <Badge variant="destructive" className="text-xs">
                                                    {item.badge}
                                                </Badge>
                                            )}
                                        </TooltipContent>
                                    </Tooltip>
                                );
                            }

                            return linkContent;
                        })}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="border-t border-zinc-200 dark:border-zinc-800 p-3 space-y-1">
                        {/* Settings Link */}
                        {collapsed ? (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link
                                        href="/settings/profile"
                                        className={cn(
                                            'flex items-center justify-center rounded-lg px-2 py-2.5 text-sm font-medium transition-all',
                                            isActive('/settings')
                                                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                                                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                        )}
                                    >
                                        <Settings className="h-5 w-5" />
                                    </Link>
                                </TooltipTrigger>
                                <TooltipContent side="right">Settings</TooltipContent>
                            </Tooltip>
                        ) : (
                            <Link
                                href="/settings/profile"
                                className={cn(
                                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                                    isActive('/settings')
                                        ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                )}
                            >
                                <Settings className="h-5 w-5" />
                                <span>Settings</span>
                            </Link>
                        )}

                        {/* Collapse Toggle */}
                        <button
                            onClick={() => setCollapsed(!collapsed)}
                            className="flex items-center justify-center w-full rounded-lg px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                            {!collapsed && <span className="ml-2">Collapse</span>}
                        </button>
                    </div>
                </aside>

                {/* ============================================= */}
                {/* MAIN CONTENT AREA */}
                {/* ============================================= */}
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    {/* Top Bar */}
                    <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between px-4 lg:px-6 shrink-0">
                        {/* Left: Search */}
                        <div className="flex items-center gap-4 flex-1">
                            <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors text-sm min-w-[240px]">
                                <Search className="h-4 w-4" />
                                <span>Search everything...</span>
                                <kbd className="ml-auto text-xs bg-zinc-200 dark:bg-zinc-600 px-1.5 py-0.5 rounded font-mono">
                                    ⌘K
                                </kbd>
                            </button>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-2">
                            {/* Theme Toggle */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-zinc-500 dark:text-zinc-400">
                                        {theme === 'dark' ? (
                                            <Moon className="h-5 w-5" />
                                        ) : theme === 'light' ? (
                                            <Sun className="h-5 w-5" />
                                        ) : (
                                            <Monitor className="h-5 w-5" />
                                        )}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setTheme('light')}>
                                        <Sun className="h-4 w-4 mr-2" /> Light
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setTheme('dark')}>
                                        <Moon className="h-4 w-4 mr-2" /> Dark
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setTheme('system')}>
                                        <Monitor className="h-4 w-4 mr-2" /> System
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Notifications */}
                            <Button variant="ghost" size="icon" className="relative text-zinc-500 dark:text-zinc-400">
                                <Bell className="h-5 w-5" />
                                {/* Notification badge — hardcoded for now */}
                                {/* <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" /> */}
                            </Button>

                            {/* User Menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={auth?.user?.avatar_url || undefined} />
                                            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs font-semibold">
                                                {auth?.user?.initials || 'U'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="hidden md:block text-left">
                                            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                                {auth?.user?.full_name}
                                            </p>
                                        </div>
                                        <ChevronsUpDown className="h-4 w-4 text-zinc-400 hidden md:block" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>
                                        <p className="font-medium">{auth?.user?.full_name}</p>
                                        <p className="text-xs text-zinc-500 font-normal">{auth?.user?.email}</p>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href="/settings/profile">
                                            <UserIcon className="h-4 w-4 mr-2" /> Profile
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/settings/workspace">
                                            <Building className="h-4 w-4 mr-2" /> Workspace
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleLogout} className="text-red-600 dark:text-red-400">
                                        <LogOut className="h-4 w-4 mr-2" /> Log out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    {/* Page Content */}
                    <main className="flex-1 overflow-y-auto">
                        {children}
                    </main>
                </div>
            </div>
        </TooltipProvider>
    );
}
