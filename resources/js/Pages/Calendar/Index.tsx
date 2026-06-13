import AppLayout from '@/Components/layouts/AppLayout';
import { Calendar as CalendarIcon } from 'lucide-react';

export default function CalendarIndex() {
    return (
        <AppLayout title="Calendar">
            <div className="p-6 lg:p-8 space-y-6">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Calendar</h1>
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-teal-50 dark:bg-teal-500/10 flex items-center justify-center mx-auto mb-4">
                        <CalendarIcon className="h-8 w-8 text-teal-600 dark:text-teal-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Calendar view coming in Phase 4</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Day, week, month, and agenda views will be available here.</p>
                </div>
            </div>
        </AppLayout>
    );
}
