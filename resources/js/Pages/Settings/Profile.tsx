import { FormEvent } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Components/layouts/AppLayout';
import { SharedProps, User } from '@/types/models';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/Components/ui/avatar';
import { Loader2, Camera, Trash2 } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Link } from '@inertiajs/react';
import { Settings, UserIcon, KeyRound, Building, UserPlus, Shield, ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProfileProps {
    user: Pick<User, 'id' | 'first_name' | 'last_name' | 'email' | 'phone' | 'timezone' | 'avatar_url' | 'initials'>;
}

const settingsNav = [
    { name: 'Profile', href: '/settings/profile', icon: UserIcon },
    { name: 'Password', href: '/settings/password', icon: KeyRound },
    { name: 'Workspace', href: '/settings/workspace', icon: Building },
    { name: 'Users', href: '/settings/users', icon: UserPlus },
    { name: 'Roles', href: '/settings/roles', icon: Shield },
    { name: 'Audit Log', href: '/settings/audit-log', icon: ScrollText },
];

const timezones = [
    'UTC', 'America/New_York', 'America/Chicago', 'America/Denver',
    'America/Los_Angeles', 'America/Toronto', 'Europe/London', 'Europe/Berlin',
    'Europe/Paris', 'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Singapore',
    'Asia/Manila', 'Australia/Sydney', 'Pacific/Auckland',
];

function SettingsLayout({ children, currentPath }: { children: React.ReactNode; currentPath: string }) {
    return (
        <AppLayout title="Settings">
            <div className="p-6 lg:p-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Settings</h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                        Manage your account, workspace, and team settings.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Settings Sidebar */}
                    <nav className="lg:w-56 shrink-0">
                        <ul className="space-y-1">
                            {settingsNav.map((item) => {
                                const Icon = item.icon;
                                const active = currentPath.startsWith(item.href);
                                return (
                                    <li key={item.name}>
                                        <Link
                                            href={item.href}
                                            className={cn(
                                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                                active
                                                    ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                                                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                            )}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {item.name}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* Settings Content */}
                    <div className="flex-1 min-w-0 max-w-2xl">{children}</div>
                </div>
            </div>
        </AppLayout>
    );
}

export default function Profile({ user }: ProfileProps) {
    const { data, setData, patch, processing, errors } = useForm({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone || '',
        timezone: user.timezone || 'UTC',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        patch('/settings/profile');
    };

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/settings/profile';

    return (
        <SettingsLayout currentPath={currentPath}>
            <div className="space-y-8">
                {/* Avatar Section */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
                        Profile Photo
                    </h3>
                    <div className="flex items-center gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={user.avatar_url || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xl font-semibold">
                                {user.initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" asChild>
                                    <label className="cursor-pointer">
                                        <Camera className="h-4 w-4 mr-2" />
                                        Upload photo
                                        <input type="file" className="hidden" accept="image/*" />
                                    </label>
                                </Button>
                                {user.avatar_url && (
                                    <Button variant="ghost" size="sm" className="text-red-600 dark:text-red-400">
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Remove
                                    </Button>
                                )}
                            </div>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                JPG, PNG or WebP. Max 2MB.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Profile Form */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-6">
                        Personal Information
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="first_name">First name</Label>
                                <Input
                                    id="first_name"
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    className={errors.first_name ? 'border-red-500' : ''}
                                />
                                {errors.first_name && <p className="text-xs text-red-500">{errors.first_name}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="last_name">Last name</Label>
                                <Input
                                    id="last_name"
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    className={errors.last_name ? 'border-red-500' : ''}
                                />
                                {errors.last_name && <p className="text-xs text-red-500">{errors.last_name}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className={errors.email ? 'border-red-500' : ''}
                            />
                            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone number</Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="+1 (555) 000-0000"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="timezone">Timezone</Label>
                            <Select value={data.timezone} onValueChange={(value) => setData('timezone', value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select timezone" />
                                </SelectTrigger>
                                <SelectContent>
                                    {timezones.map((tz) => (
                                        <SelectItem key={tz} value={tz}>
                                            {tz.replace('_', ' ')}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-zinc-200 dark:border-zinc-800">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    'Save changes'
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </SettingsLayout>
    );
}
