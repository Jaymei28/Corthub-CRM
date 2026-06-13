import AppLayout from '@/Components/layouts/AppLayout';
import { Zap } from 'lucide-react';

export default function AutomationIndex() {
    return (
        <AppLayout title="Automation">
            <div className="p-6 lg:p-8 space-y-6">
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Automation & Workflows</h1>
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center mx-auto mb-4">
                        <Zap className="h-8 w-8 text-violet-600 dark:text-violet-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">Automation coming in Phase 6</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Workflow builder, triggers, actions, web forms, and AI features.</p>
                </div>
            </div>
        </AppLayout>
    );
}
