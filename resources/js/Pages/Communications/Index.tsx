import AppLayout from '@/Components/layouts/AppLayout';
import { Mail } from 'lucide-react';

export default function CommunicationsIndex() {
    return (
        <AppLayout title="Communications">
            <div className="p-6 lg:p-8 space-y-6">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Communications</h1>
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
                        <Mail className="h-8 w-8 text-rose-600 dark:text-rose-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Communications hub coming in Phase 5</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Email sync, templates, sequences, calls, and meetings will be available here.</p>
                </div>
            </div>
        </AppLayout>
    );
}
