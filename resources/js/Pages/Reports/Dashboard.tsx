import AppLayout from '@/Components/layouts/AppLayout';
import { BarChart3 } from 'lucide-react';

export default function ReportsDashboard() {
    return (
        <AppLayout title="Reports">
            <div className="p-6 lg:p-8 space-y-6">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Reports & Analytics</h1>
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-cyan-50 dark:bg-cyan-500/10 flex items-center justify-center mx-auto mb-4">
                        <BarChart3 className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Reports coming in Phase 6</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Dashboards, revenue reports, pipeline analytics, and custom reports.</p>
                </div>
            </div>
        </AppLayout>
    );
}
