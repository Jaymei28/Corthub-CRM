import AppLayout from '@/Components/layouts/AppLayout';
import { Building2, Plus, Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, Link2, Phone, ShieldAlert, Upload, Download } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Company {
    id: string;
    name: string;
    domain: string | null;
    industry: string | null;
    company_size: string | null;
    annual_revenue: string | null;
    website: string | null;
    phone: string | null;
    created_at: string;
    owner?: {
        id: string;
        first_name: string;
        last_name: string;
        full_name: string;
    };
    tags?: {
        id: string;
        name: string;
        color: string;
    }[];
}

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

interface IndexProps {
    companies: PaginatedData<Company>;
    filters: {
        search?: string;
        industry?: string;
        owner_id?: string;
        sort_field?: string;
        sort_order?: string;
    };
    owners: { id: string; first_name: string; last_name: string; }[];
    industries: string[];
}

export default function CompaniesIndex({ companies, filters, owners, industries }: IndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [industry, setIndustry] = useState(filters.industry || 'all');
    const [ownerId, setOwnerId] = useState(filters.owner_id || 'all');
    const [isImporting, setIsImporting] = useState(false);

    const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        const formData = new FormData();
        formData.append('file', file);
        
        router.post(route('companies.import-upload'), formData, {
            onFinish: () => setIsImporting(false)
        });
    };

    const triggerFileInput = () => {
        document.getElementById('csv-import-input')?.click();
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const applyFilters = (newFilters = {}) => {
        const query: any = {};
        if (search) query.search = search;
        if (industry && industry !== 'all') query.industry = industry;
        if (ownerId && ownerId !== 'all') query.owner_id = ownerId;

        router.get(route('companies.index'), { ...query, ...newFilters }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSort = (field: string) => {
        const currentField = filters.sort_field || 'name';
        const currentOrder = filters.sort_order || 'asc';
        
        let order = 'asc';
        if (currentField === field && currentOrder === 'asc') {
            order = 'desc';
        }

        applyFilters({ sort_field: field, sort_order: order });
    };

    const handleReset = () => {
        setSearch('');
        setIndustry('all');
        setOwnerId('all');
        router.get(route('companies.index'));
    };

    return (
        <AppLayout title="Companies">
            <div className="p-6 lg:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Companies</h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Manage organization profiles, domains, and core sales accounts.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            id="csv-import-input"
                            type="file"
                            accept=".csv"
                            onChange={handleImportFile}
                            className="hidden"
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={triggerFileInput}
                            disabled={isImporting}
                            className="h-9 font-medium"
                        >
                            <Upload className="h-4 w-4 mr-1.5" />
                            Import CSV
                        </Button>
                        <a href={route('companies.export')}>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 font-medium"
                            >
                                <Download className="h-4 w-4 mr-1.5" />
                                Export CSV
                            </Button>
                        </a>
                        <Link href={route('companies.create')}>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-9">
                                <Plus className="h-4 w-4 mr-2" />
                                Add company
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Filters Board */}
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm space-y-4">
                    <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                            <Input
                                placeholder="Search by name, domain, industry..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 w-full bg-zinc-50 dark:bg-zinc-950"
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Select value={industry} onValueChange={(val) => { setIndustry(val); applyFilters({ industry: val }); }}>
                                <SelectTrigger className="w-[160px] bg-zinc-50 dark:bg-zinc-950">
                                    <SelectValue placeholder="Industry" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Industries</SelectItem>
                                    {industries.map(ind => (
                                        <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={ownerId} onValueChange={(val) => { setOwnerId(val); applyFilters({ owner_id: val }); }}>
                                <SelectTrigger className="w-[165px] bg-zinc-50 dark:bg-zinc-950">
                                    <SelectValue placeholder="Owner" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Owners</SelectItem>
                                    {owners.map(o => (
                                        <SelectItem key={o.id} value={o.id}>{o.first_name} {o.last_name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {(search || industry !== 'all' || ownerId !== 'all') && (
                                <Button type="button" variant="ghost" onClick={handleReset} className="text-zinc-500 hover:text-zinc-900">
                                    Reset
                                </Button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Companies List Table */}
                {companies.data.length === 0 ? (
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center shadow-sm">
                        <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
                            <Building2 className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">No companies found</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-6">
                            Create a new company to manage organizational accounts and details.
                        </p>
                        <Link href={route('companies.create')}>
                            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                                <Plus className="h-4 w-4 mr-2" /> Add Company
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden animate-fade-in">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
                                        <th onClick={() => handleSort('name')} className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                                            <div className="flex items-center gap-1.5">
                                                Company Name
                                                <ArrowUpDown className="h-3 w-3" />
                                            </div>
                                        </th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Domain</th>
                                        <th onClick={() => handleSort('industry')} className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                                            <div className="flex items-center gap-1.5">
                                                Industry
                                                <ArrowUpDown className="h-3 w-3" />
                                            </div>
                                        </th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Size</th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Revenue</th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Tags</th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Owner</th>
                                        <th onClick={() => handleSort('created_at')} className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                                            <div className="flex items-center gap-1.5">
                                                Created
                                                <ArrowUpDown className="h-3 w-3" />
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
                                    {companies.data.map((company) => {
                                        return (
                                            <tr key={company.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors group">
                                                <td className="p-4">
                                                    <Link href={route('companies.show', company.id)} className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs border border-purple-100 dark:border-purple-900/30">
                                                            <Building2 className="h-4 w-4" />
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-primary transition-colors">
                                                                {company.name}
                                                            </div>
                                                            {company.website && (
                                                                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                                                    {company.website}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </Link>
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {company.domain ? (
                                                        <a href={`https://${company.domain}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                                                            <Link2 className="h-3.5 w-3.5 text-zinc-400" />
                                                            <span>{company.domain}</span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-zinc-400">—</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300 font-medium">
                                                    {company.industry || <span className="text-zinc-400 font-normal">—</span>}
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {company.company_size || <span className="text-zinc-400">—</span>}
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {company.annual_revenue || <span className="text-zinc-400">—</span>}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {company.tags && company.tags.length > 0 ? (
                                                            company.tags.map(t => (
                                                                <Badge
                                                                    key={t.id}
                                                                    variant="secondary"
                                                                    style={{ backgroundColor: `${t.color}15`, color: t.color, borderColor: `${t.color}30` }}
                                                                    className="text-xs py-0.5 border"
                                                                >
                                                                    {t.name}
                                                                </Badge>
                                                            ))
                                                        ) : (
                                                            <span className="text-zinc-400 text-xs">—</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {company.owner ? (
                                                        <span>{company.owner.first_name} {company.owner.last_name[0]}.</span>
                                                    ) : (
                                                        <span className="text-zinc-400">Unassigned</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-zinc-500 dark:text-zinc-400">
                                                    {new Date(company.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer */}
                        {companies.last_page > 1 && (
                            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                    Showing page {companies.current_page} of {companies.last_page} ({companies.total} total)
                                </span>
                                <div className="flex items-center gap-1">
                                    {companies.prev_page_url ? (
                                        <Link href={companies.prev_page_url} preserveState>
                                            <Button variant="outline" size="icon" className="h-8 w-8">
                                                <ChevronLeft className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    ) : (
                                        <Button variant="outline" size="icon" className="h-8 w-8 opacity-50 cursor-not-allowed" disabled>
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>
                                    )}

                                    {companies.next_page_url ? (
                                        <Link href={companies.next_page_url} preserveState>
                                            <Button variant="outline" size="icon" className="h-8 w-8">
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    ) : (
                                        <Button variant="outline" size="icon" className="h-8 w-8 opacity-50 cursor-not-allowed" disabled>
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
