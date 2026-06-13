import AppLayout from '@/Components/layouts/AppLayout';
import { Users, Plus, Upload, Filter } from 'lucide-react';
import { Button } from '@/Components/ui/button';

export default function ContactsIndex() {
    return (
        <AppLayout title="Contacts">
            <div className="p-6 lg:p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Contacts</h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Manage your contacts and build relationships.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="sm">
                            <Upload className="h-4 w-4 mr-2" />
                            Import
                        </Button>
                        <Button variant="outline" size="sm">
                            <Filter className="h-4 w-4 mr-2" />
                            Filter
                        </Button>
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Add contact
                        </Button>
                    </div>
                </div>

                {/* Empty State */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
                        <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                        No contacts yet
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-6">
                        Add your first contact to get started. You can import contacts from a CSV file or create them manually.
                    </p>
                    <div className="flex items-center justify-center gap-3">
                        <Button variant="outline">Import from CSV</Button>
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            <Plus className="h-4 w-4 mr-2" />
                            Add contact
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
