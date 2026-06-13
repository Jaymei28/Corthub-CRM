import { usePage } from '@inertiajs/react';
import AppLayout from '@/Components/layouts/AppLayout';
import { SharedProps } from '@/types/models';
import {
    Users,
    Target,
    CheckSquare,
    DollarSign,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Clock,
    Plus,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';

interface StatCard {
    name: string;
    value: string;
    change: string;
    changeType: 'positive' | 'negative' | 'neutral';
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
}

export default function DashboardIndex() {
    const { auth } = usePage<SharedProps>().props;

    const stats: StatCard[] = [
        {
            name: 'Total Contacts',
            value: '0',
            change: 'No data yet',
            changeType: 'neutral',
            icon: Users,
            iconColor: 'text-blue-600 dark:text-blue-400',
            iconBg: 'bg-blue-50 dark:bg-blue-500/10',
        },
        {
            name: 'Open Deals',
            value: '0',
            change: 'No data yet',
            changeType: 'neutral',
            icon: Target,
            iconColor: 'text-purple-600 dark:text-purple-400',
            iconBg: 'bg-purple-50 dark:bg-purple-500/10',
        },
        {
            name: 'Tasks Due Today',
            value: '0',
            change: 'All caught up!',
            changeType: 'positive',
            icon: CheckSquare,
            iconColor: 'text-amber-600 dark:text-amber-400',
            iconBg: 'bg-amber-50 dark:bg-amber-500/10',
        },
        {
            name: 'Revenue (MTD)',
            value: '$0',
            change: 'No data yet',
            changeType: 'neutral',
            icon: DollarSign,
            iconColor: 'text-emerald-600 dark:text-emerald-400',
            iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
        },
    ];

    const getHourGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <AppLayout title="Dashboard">
            <div className="p-6 lg:p-8 space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                            {getHourGreeting()}, {auth?.user?.first_name}
                        </h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Here's what's happening with your sales today.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm">
                            <Clock className="h-4 w-4 mr-2" />
                            Last 30 days
                        </Button>
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Quick add
                        </Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={stat.name}
                                className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 hover:shadow-md transition-shadow duration-200"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`p-2.5 rounded-lg ${stat.iconBg}`}>
                                        <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                                    </div>
                                    <div className="flex items-center gap-1 text-xs font-medium">
                                        {stat.changeType === 'positive' && (
                                            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                                        )}
                                        {stat.changeType === 'negative' && (
                                            <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
                                        )}
                                        <span
                                            className={
                                                stat.changeType === 'positive'
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : stat.changeType === 'negative'
                                                        ? 'text-red-600 dark:text-red-400'
                                                        : 'text-zinc-500 dark:text-zinc-400'
                                            }
                                        >
                                            {stat.change}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                    {stat.value}
                                </p>
                                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                                    {stat.name}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Activity */}
                    <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800">
                            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                Recent Activity
                            </h3>
                        </div>
                        <div className="p-12 text-center">
                            <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                                <TrendingUp className="h-8 w-8 text-zinc-400 dark:text-zinc-500" />
                            </div>
                            <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                No activity yet
                            </h4>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                                Start by adding your first contact or creating a deal. All your team's activity will show up here.
                            </p>
                            <div className="flex items-center justify-center gap-3 mt-6">
                                <Button variant="outline" size="sm">
                                    Import contacts
                                </Button>
                                <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                                    Add a contact
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Tasks */}
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800">
                            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                Upcoming Tasks
                            </h3>
                        </div>
                        <div className="p-8 text-center">
                            <div className="w-12 h-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-3">
                                <CheckSquare className="h-6 w-6 text-zinc-400 dark:text-zinc-500" />
                            </div>
                            <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                                All caught up!
                            </h4>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                No tasks due. Create one to stay organized.
                            </p>
                            <Button variant="outline" size="sm" className="mt-4">
                                <Plus className="h-3.5 w-3.5 mr-1.5" />
                                New task
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Pipeline Summary */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                    <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                            Pipeline Overview
                        </h3>
                        <Button variant="ghost" size="sm" className="text-indigo-600 dark:text-indigo-400">
                            View pipeline →
                        </Button>
                    </div>
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-4">
                            <Target className="h-8 w-8 text-zinc-400 dark:text-zinc-500" />
                        </div>
                        <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                            No deals in pipeline
                        </h4>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                            Your pipeline is empty. Create your first deal to start tracking revenue.
                        </p>
                        <Button size="sm" className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Create deal
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
