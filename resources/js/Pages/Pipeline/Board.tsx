import AppLayout from '@/Components/layouts/AppLayout';
import { Target, Plus, Settings } from 'lucide-react';
import { Button } from '@/Components/ui/button';

export default function PipelineBoard() {
    return (
        <AppLayout title="Pipeline">
            <div className="p-6 lg:p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Pipeline</h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Track your deals through every stage of the sales process.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4 mr-2" />
                            Configure
                        </Button>
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            New deal
                        </Button>
                    </div>
                </div>

                {/* Kanban board placeholder */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                        <Target className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                        Set up your pipeline
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-6">
                        Create your first deal to see the Kanban board. Configure stages to match your sales process.
                    </p>
                    <div className="flex items-center justify-center gap-3">
                        <Button variant="outline">Configure stages</Button>
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Create deal
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
