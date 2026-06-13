import AppLayout from '@/Components/layouts/AppLayout';
import { Building2, Plus } from 'lucide-react';
import { Button } from '@/Components/ui/button';

export default function CompaniesIndex() {
    return (
        <AppLayout title="Companies">
            <div className="p-6 lg:p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Companies</h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Manage company records and organizational relationships.
                        </p>
                    </div>
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                        <Plus className="h-4 w-4 mr-2" />
                        Add company
                    </Button>
                </div>

                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
                        <Building2 className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">No companies yet</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-6">
                        Companies are automatically created when you add contacts with company email domains.
                    </p>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                        <Plus className="h-4 w-4 mr-2" />
                        Add company
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
