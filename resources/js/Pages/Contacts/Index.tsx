import AppLayout from '@/Components/layouts/AppLayout';
import { Users, Plus, Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, Mail, Phone, Building2, Upload, Download } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Contact {
    id: string;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string | null;
    phone: string | null;
    job_title: string | null;
    lead_status: string;
    lead_score: number;
    initials: string;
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
    companies?: {
        id: string;
        name: string;
        pivot?: {
            role: string;
        };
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
    contacts: PaginatedData<Contact>;
    filters: {
        search?: string;
        lead_status?: string;
        owner_id?: string;
        company_id?: string;
        sort_field?: string;
        sort_order?: string;
    };
    owners: { id: string; first_name: string; last_name: string; }[];
    companies: { id: string; name: string; }[];
}

export default function ContactsIndex({ contacts, filters, owners, companies }: IndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [leadStatus, setLeadStatus] = useState(filters.lead_status || 'all');
    const [ownerId, setOwnerId] = useState(filters.owner_id || 'all');
    const [companyId, setCompanyId] = useState(filters.company_id || 'all');
    const [isImporting, setIsImporting] = useState(false);

    const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        const formData = new FormData();
        formData.append('file', file);
        
        router.post(route('contacts.import-upload'), formData, {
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
        if (leadStatus && leadStatus !== 'all') query.lead_status = leadStatus;
        if (ownerId && ownerId !== 'all') query.owner_id = ownerId;
        if (companyId && companyId !== 'all') query.company_id = companyId;

        router.get(route('contacts.index'), { ...query, ...newFilters }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSort = (field: string) => {
        const currentField = filters.sort_field || 'last_name';
        const currentOrder = filters.sort_order || 'asc';
        
        let order = 'asc';
        if (currentField === field && currentOrder === 'asc') {
            order = 'desc';
        }

        applyFilters({ sort_field: field, sort_order: order });
    };

    const handleReset = () => {
        setSearch('');
        setLeadStatus('all');
        setOwnerId('all');
        setCompanyId('all');
        router.get(route('contacts.index'));
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'new':
                return 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50';
            case 'contacted':
                return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50';
            case 'qualified':
                return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50';
            case 'disqualified':
                return 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50';
            default:
                return 'bg-zinc-50 text-zinc-700 border-zinc-100 dark:bg-zinc-950/30 dark:text-zinc-400 dark:border-zinc-900/50';
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-600 dark:text-emerald-400';
        if (score >= 50) return 'text-amber-600 dark:text-amber-400';
        return 'text-zinc-500 dark:text-zinc-400';
    };

    return (
        <AppLayout title="Contacts">
            <div className="p-6 lg:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Contacts</h1>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                            Manage relationships, log conversations, and qualify leads.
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
                        <a href={route('contacts.export')}>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 font-medium"
                            >
                                <Download className="h-4 w-4 mr-1.5" />
                                Export CSV
                            </Button>
                        </a>
                        <Link href={route('contacts.create')}>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-9">
                                <Plus className="h-4 w-4 mr-2" />
                                Add contact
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
                                placeholder="Search by name, email, phone, title..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 w-full bg-zinc-50 dark:bg-zinc-950"
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Select value={leadStatus} onValueChange={(val) => { setLeadStatus(val); applyFilters({ lead_status: val }); }}>
                                <SelectTrigger className="w-[140px] bg-zinc-50 dark:bg-zinc-950">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="new">New</SelectItem>
                                    <SelectItem value="contacted">Contacted</SelectItem>
                                    <SelectItem value="qualified">Qualified</SelectItem>
                                    <SelectItem value="disqualified">Disqualified</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={ownerId} onValueChange={(val) => { setOwnerId(val); applyFilters({ owner_id: val }); }}>
                                <SelectTrigger className="w-[160px] bg-zinc-50 dark:bg-zinc-950">
                                    <SelectValue placeholder="Assignee" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Owners</SelectItem>
                                    {owners.map(o => (
                                        <SelectItem key={o.id} value={o.id}>{o.first_name} {o.last_name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={companyId} onValueChange={(val) => { setCompanyId(val); applyFilters({ company_id: val }); }}>
                                <SelectTrigger className="w-[180px] bg-zinc-50 dark:bg-zinc-950">
                                    <SelectValue placeholder="Company" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Companies</SelectItem>
                                    {companies.map(c => (
                                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            {(search || leadStatus !== 'all' || ownerId !== 'all' || companyId !== 'all') && (
                                <Button type="button" variant="ghost" onClick={handleReset} className="text-zinc-500 hover:text-zinc-900">
                                    Reset
                                </Button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Contacts List Table */}
                {contacts.data.length === 0 ? (
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-16 text-center shadow-sm">
                        <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
                            <Users className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">No contacts found</h3>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-6">
                            Create a new contact or try relaxing your search filters.
                        </p>
                        <Link href={route('contacts.create')}>
                            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                                <Plus className="h-4 w-4 mr-2" /> Add Contact
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
                                        <th onClick={() => handleSort('last_name')} className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                                            <div className="flex items-center gap-1.5">
                                                Name
                                                <ArrowUpDown className="h-3 w-3" />
                                            </div>
                                        </th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Company</th>
                                        <th onClick={() => handleSort('email')} className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                                            <div className="flex items-center gap-1.5">
                                                Email
                                                <ArrowUpDown className="h-3 w-3" />
                                            </div>
                                        </th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">Phone</th>
                                        <th onClick={() => handleSort('lead_status')} className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                                            <div className="flex items-center gap-1.5">
                                                Status
                                                <ArrowUpDown className="h-3 w-3" />
                                            </div>
                                        </th>
                                        <th className="p-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 text-center">Score</th>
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
                                    {contacts.data.map((contact) => {
                                        const primaryCompany = contact.companies?.[0];
                                        return (
                                            <tr key={contact.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors group">
                                                <td className="p-4">
                                                    <Link href={route('contacts.show', contact.id)} className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-primary flex items-center justify-center font-bold text-xs">
                                                            {contact.initials}
                                                        </div>
                                                        <div>
                                                            <div className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-primary transition-colors">
                                                                {contact.full_name}
                                                            </div>
                                                            {contact.job_title && (
                                                                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                                                    {contact.job_title}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </Link>
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {primaryCompany ? (
                                                        <Link href={route('companies.show', primaryCompany.id)} className="flex items-center gap-1.5 hover:text-primary transition-colors">
                                                            <Building2 className="h-3.5 w-3.5 text-zinc-400" />
                                                            <span>{primaryCompany.name}</span>
                                                        </Link>
                                                    ) : (
                                                        <span className="text-zinc-400">—</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {contact.email ? (
                                                        <a href={`mailto:${contact.email}`} className="flex items-center gap-1.5 hover:text-primary transition-colors">
                                                            <Mail className="h-3.5 w-3.5 text-zinc-400" />
                                                            <span>{contact.email}</span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-zinc-400">—</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-zinc-600 dark:text-zinc-300">
                                                    {contact.phone ? (
                                                        <a href={`tel:${contact.phone}`} className="flex items-center gap-1.5 hover:text-primary transition-colors">
                                                            <Phone className="h-3.5 w-3.5 text-zinc-400" />
                                                            <span>{contact.phone}</span>
                                                        </a>
                                                    ) : (
                                                        <span className="text-zinc-400">—</span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <Badge variant="outline" className={`capitalize py-0.5 px-2 ${getStatusColor(contact.lead_status)}`}>
                                                        {contact.lead_status}
                                                    </Badge>
                                                </td>
                                                <td className="p-4 text-center font-semibold text-zinc-700 dark:text-zinc-300">
                                                    <span className={getScoreColor(contact.lead_score)}>{contact.lead_score}</span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-wrap gap-1">
                                                        {contact.tags && contact.tags.length > 0 ? (
                                                            contact.tags.map(t => (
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
                                                    {contact.owner ? (
                                                        <span>{contact.owner.first_name} {contact.owner.last_name[0]}.</span>
                                                    ) : (
                                                        <span className="text-zinc-400">Unassigned</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-zinc-500 dark:text-zinc-400">
                                                    {new Date(contact.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer */}
                        {contacts.last_page > 1 && (
                            <div className="bg-zinc-50 dark:bg-zinc-950 p-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                    Showing page {contacts.current_page} of {contacts.last_page} ({contacts.total} total)
                                </span>
                                <div className="flex items-center gap-1">
                                    {contacts.prev_page_url ? (
                                        <Link href={contacts.prev_page_url} preserveState>
                                            <Button variant="outline" size="icon" className="h-8 w-8">
                                                <ChevronLeft className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    ) : (
                                        <Button variant="outline" size="icon" className="h-8 w-8 opacity-50 cursor-not-allowed" disabled>
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>
                                    )}

                                    {contacts.next_page_url ? (
                                        <Link href={contacts.next_page_url} preserveState>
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
