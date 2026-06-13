import AppLayout from '@/Components/layouts/AppLayout';
import { useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { ArrowLeft, Loader2, Upload, AlertCircle } from 'lucide-react';
import React from 'react';

interface ImportMapProps {
    filePath: string;
    headers: string[];
    dbFields: Record<string, string>;
}

export default function ImportMap({ filePath, headers, dbFields }: ImportMapProps) {
    // We map db field names to CSV column indexes
    const initialMappings: Record<string, string> = {};
    Object.keys(dbFields).forEach(field => {
        // Try simple auto-matching
        const index = headers.findIndex(h => h.toLowerCase().replace(/[\s_\-]/g, '') === field.toLowerCase().replace(/[\s_\-]/g, ''));
        initialMappings[field] = index !== -1 ? String(index) : '';
    });

    const { data, setData, post, processing, errors } = useForm({
        file_path: filePath,
        mappings: initialMappings
    });

    const handleMappingChange = (field: string, val: string) => {
        setData('mappings', {
            ...data.mappings,
            [field]: val
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('contacts.import'));
    };

    return (
        <AppLayout title="Map Import Columns">
            <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6 animate-fade-in">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <Link href={route('contacts.index')} className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Map CSV Columns</h1>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Match columns in your uploaded CSV file to CorthubCRM contact fields.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                    <div className="flex items-start gap-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 p-4 rounded-lg">
                        <AlertCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                        <div className="text-sm">
                            <div className="font-semibold text-indigo-900 dark:text-indigo-300">Automatic matching is complete</div>
                            <p className="text-indigo-700/80 dark:text-indigo-400/80 mt-1">
                                We automatically matched fields with similar names. Please review and adjust the mappings below before continuing.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {Object.entries(dbFields).map(([field, label]) => {
                            const currentVal = data.mappings[field];
                            return (
                                <div key={field} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                                    <div>
                                        <Label className="font-medium text-zinc-800 dark:text-zinc-200">{label}</Label>
                                        <p className="text-xs text-zinc-400 mt-0.5">Database field: {field}</p>
                                    </div>
                                    <div>
                                        <Select
                                            value={currentVal || 'ignore'}
                                            onValueChange={val => handleMappingChange(field, val === 'ignore' ? '' : val)}
                                        >
                                            <SelectTrigger className="w-full bg-zinc-50 dark:bg-zinc-950">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ignore">Don't Import (Ignore)</SelectItem>
                                                {headers.map((h, idx) => (
                                                    <SelectItem key={idx} value={String(idx)}>
                                                        Column {idx + 1}: {h}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                        <Link href={route('contacts.index')}>
                            <Button type="button" variant="outline">
                                Cancel
                            </Button>
                        </Link>
                        <Button type="submit" disabled={processing} className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
                            {processing ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Importing data...
                                </>
                            ) : (
                                'Run import'
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
