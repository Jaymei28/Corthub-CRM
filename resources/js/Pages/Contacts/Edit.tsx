import AppLayout from '@/Components/layouts/AppLayout';
import { useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import CustomFieldsForm from '@/Components/shared/CustomFieldsForm';
import { Plus, Trash, ArrowLeft, Loader2, X } from 'lucide-react';
import React, { useState } from 'react';

interface Owner {
    id: string;
    first_name: string;
    last_name: string;
}

interface Company {
    id: string;
    name: string;
}

interface CustomFieldDefinition {
    id: string;
    name: string;
    label: string;
    field_type: string;
    options: string[] | null;
    default_value: string | null;
    is_required: boolean;
}

interface Contact {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    job_title: string | null;
    department: string | null;
    lead_status: string;
    lead_source: string | null;
    lead_score: number;
    owner_id: string | null;
    social_profiles: Record<string, string> | null;
    addresses: any[] | null;
    additional_emails?: { email: string; type: string }[];
    additional_phones?: { phone: string; type: string }[];
    tags?: { id: string; name: string; color: string }[];
    companies?: { id: string; name: string; pivot?: { role: string } }[];
    [key: string]: any; // for EAV custom fields
}

interface EditProps {
    contact: Contact;
    owners: Owner[];
    companies: Company[];
    customFields: CustomFieldDefinition[];
}

export default function Edit({ contact, owners, companies, customFields }: EditProps) {
    const initialCustomFields: Record<string, any> = {};
    customFields.forEach(f => {
        initialCustomFields[f.name] = contact[f.name] !== undefined ? contact[f.name] : (f.default_value || '');
    });

    const primaryCompany = contact.companies?.[0];

    const { data, setData, patch, processing, errors } = useForm({
        first_name: contact.first_name || '',
        last_name: contact.last_name || '',
        email: contact.email || '',
        phone: contact.phone || '',
        job_title: contact.job_title || '',
        department: contact.department || '',
        lead_status: contact.lead_status || 'new',
        lead_source: contact.lead_source || '',
        lead_score: contact.lead_score || 0,
        owner_id: contact.owner_id || '',
        company_id: primaryCompany?.id || '',
        company_role: primaryCompany?.pivot?.role || '',
        additional_emails: contact.additional_emails || [],
        additional_phones: contact.additional_phones || [],
        tags: contact.tags?.map(t => t.name) || [],
        social_profiles: {
            linkedin: contact.social_profiles?.linkedin || '',
            twitter: contact.social_profiles?.twitter || '',
            website: contact.social_profiles?.website || '',
            github: contact.social_profiles?.github || ''
        },
        addresses: contact.addresses || [
            { type: 'work', line1: '', line2: '', city: '', state: '', zip: '', country: '', is_primary: true }
        ],
        ...initialCustomFields
    });

    const [newTag, setNewTag] = useState('');

    const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if ((e.key === 'Enter' || e.key === ',') && newTag.trim()) {
            e.preventDefault();
            const tag = newTag.trim().toLowerCase();
            if (!data.tags.includes(tag)) {
                setData('tags', [...data.tags, tag]);
            }
            setNewTag('');
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setData('tags', data.tags.filter(t => t !== tagToRemove));
    };

    const handleAddEmail = () => {
        setData('additional_emails', [...data.additional_emails, { email: '', type: 'work' }]);
    };

    const handleRemoveEmail = (index: number) => {
        setData('additional_emails', data.additional_emails.filter((_, i) => i !== index));
    };

    const handleEmailChange = (index: number, field: 'email' | 'type', value: string) => {
        const updated = [...data.additional_emails];
        updated[index][field] = value;
        setData('additional_emails', updated);
    };

    const handleAddPhone = () => {
        setData('additional_phones', [...data.additional_phones, { phone: '', type: 'mobile' }]);
    };

    const handleRemovePhone = (index: number) => {
        setData('additional_phones', data.additional_phones.filter((_, i) => i !== index));
    };

    const handlePhoneChange = (index: number, field: 'phone' | 'type', value: string) => {
        const updated = [...data.additional_phones];
        updated[index][field] = value;
        setData('additional_phones', updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(route('contacts.update', contact.id));
    };

    return (
        <AppLayout title="Edit Contact">
            <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
                {/* Breadcrumb & Navigation */}
                <div className="flex items-center gap-3">
                    <Link href={route('contacts.show', contact.id)} className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Edit {contact.first_name} {contact.last_name}</h1>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Update contact profile details.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left & Middle Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Primary Details Card */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Primary Information</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="first_name">First Name <span className="text-red-500">*</span></Label>
                                    <Input
                                        id="first_name"
                                        required
                                        value={data.first_name}
                                        onChange={e => setData('first_name', e.target.value)}
                                    />
                                    {errors.first_name && <p className="text-xs text-red-500">{errors.first_name}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="last_name">Last Name <span className="text-red-500">*</span></Label>
                                    <Input
                                        id="last_name"
                                        required
                                        value={data.last_name}
                                        onChange={e => setData('last_name', e.target.value)}
                                    />
                                    {errors.last_name && <p className="text-xs text-red-500">{errors.last_name}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Primary Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={e => setData('email', e.target.value)}
                                    />
                                    {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Primary Phone</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={e => setData('phone', e.target.value)}
                                    />
                                    {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="job_title">Job Title</Label>
                                    <Input
                                        id="job_title"
                                        value={data.job_title}
                                        onChange={e => setData('job_title', e.target.value)}
                                    />
                                    {errors.job_title && <p className="text-xs text-red-500">{errors.job_title}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="department">Department</Label>
                                    <Input
                                        id="department"
                                        value={data.department}
                                        onChange={e => setData('department', e.target.value)}
                                    />
                                    {errors.department && <p className="text-xs text-red-500">{errors.department}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Dynamic Emails & Phones */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Additional Contact Info</h2>

                            {/* Additional Emails */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-medium">Additional Emails</Label>
                                    <Button type="button" variant="outline" size="sm" onClick={handleAddEmail} className="h-7 px-2">
                                        <Plus className="h-3 w-3 mr-1" /> Add email
                                    </Button>
                                </div>
                                {data.additional_emails.map((row, index) => (
                                    <div key={index} className="flex gap-2 items-center animate-fade-in">
                                        <Input
                                            type="email"
                                            required
                                            placeholder="alternate@example.com"
                                            value={row.email}
                                            onChange={e => handleEmailChange(index, 'email', e.target.value)}
                                            className="flex-1"
                                        />
                                        <Select
                                            value={row.type}
                                            onValueChange={val => handleEmailChange(index, 'type', val)}
                                        >
                                            <SelectTrigger className="w-[120px]">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="work">Work</SelectItem>
                                                <SelectItem value="personal">Personal</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveEmail(index)} className="h-9 w-9 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            <Separator />

                            {/* Additional Phones */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-medium">Additional Phones</Label>
                                    <Button type="button" variant="outline" size="sm" onClick={handleAddPhone} className="h-7 px-2">
                                        <Plus className="h-3 w-3 mr-1" /> Add phone
                                    </Button>
                                </div>
                                {data.additional_phones.map((row, index) => (
                                    <div key={index} className="flex gap-2 items-center animate-fade-in">
                                        <Input
                                            required
                                            placeholder="+1 (555) 123-4567"
                                            value={row.phone}
                                            onChange={e => handlePhoneChange(index, 'phone', e.target.value)}
                                            className="flex-1"
                                        />
                                        <Select
                                            value={row.type}
                                            onValueChange={val => handlePhoneChange(index, 'type', val)}
                                        >
                                            <SelectTrigger className="w-[120px]">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="mobile">Mobile</SelectItem>
                                                <SelectItem value="work">Work</SelectItem>
                                                <SelectItem value="home">Home</SelectItem>
                                                <SelectItem value="fax">Fax</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemovePhone(index)} className="h-9 w-9 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Custom Fields Card */}
                        {customFields.length > 0 && (
                            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Additional Fields</h2>
                                <CustomFieldsForm
                                    fields={customFields}
                                    data={data}
                                    setData={setData}
                                    errors={errors}
                                />
                            </div>
                        )}
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Lifecycle & Owner</h2>
                            
                            <div className="space-y-2">
                                <Label htmlFor="lead_status">Lead Status <span className="text-red-500">*</span></Label>
                                <Select
                                    value={data.lead_status}
                                    onValueChange={val => setData('lead_status', val)}
                                >
                                    <SelectTrigger id="lead_status" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="new">New</SelectItem>
                                        <SelectItem value="contacted">Contacted</SelectItem>
                                        <SelectItem value="qualified">Qualified</SelectItem>
                                        <SelectItem value="disqualified">Disqualified</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.lead_status && <p className="text-xs text-red-500">{errors.lead_status}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="lead_score">Lead Score</Label>
                                <Input
                                    id="lead_score"
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={data.lead_score}
                                    onChange={e => setData('lead_score', Number(e.target.value))}
                                />
                                {errors.lead_score && <p className="text-xs text-red-500">{errors.lead_score}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="lead_source">Lead Source</Label>
                                <Input
                                    id="lead_source"
                                    value={data.lead_source}
                                    onChange={e => setData('lead_source', e.target.value)}
                                />
                                {errors.lead_source && <p className="text-xs text-red-500">{errors.lead_source}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="owner_id">Assignee (Rep)</Label>
                                <Select
                                    value={data.owner_id}
                                    onValueChange={val => setData('owner_id', val)}
                                >
                                    <SelectTrigger id="owner_id" className="w-full">
                                        <SelectValue placeholder="Select rep..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {owners.map(owner => (
                                            <SelectItem key={owner.id} value={owner.id}>
                                                {owner.first_name} {owner.last_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.owner_id && <p className="text-xs text-red-500">{errors.owner_id}</p>}
                            </div>
                        </div>

                        {/* Company Card */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Company Link</h2>
                            
                            <div className="space-y-2">
                                <Label htmlFor="company_id">Company</Label>
                                <Select
                                    value={data.company_id || 'none'}
                                    onValueChange={val => setData('company_id', val === 'none' ? '' : val)}
                                >
                                    <SelectTrigger id="company_id" className="w-full">
                                        <SelectValue placeholder="No company linked" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None (Individual)</SelectItem>
                                        {companies.map(company => (
                                            <SelectItem key={company.id} value={company.id}>
                                                {company.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.company_id && <p className="text-xs text-red-500">{errors.company_id}</p>}
                            </div>

                            {data.company_id && (
                                <div className="space-y-2 animate-fade-in">
                                    <Label htmlFor="company_role">Role at Company</Label>
                                    <Input
                                        id="company_role"
                                        value={data.company_role}
                                        onChange={e => setData('company_role', e.target.value)}
                                        placeholder="e.g. Decision Maker, Influencer"
                                    />
                                    {errors.company_role && <p className="text-xs text-red-500">{errors.company_role}</p>}
                                </div>
                            )}
                        </div>

                        {/* Tags Card */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Tags</h2>
                            
                            <div className="space-y-2">
                                <Label htmlFor="tags">Add Tags</Label>
                                <Input
                                    id="tags"
                                    placeholder="Press Enter or comma to add"
                                    value={newTag}
                                    onChange={e => setNewTag(e.target.value)}
                                    onKeyDown={handleAddTag}
                                />
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {data.tags.map(tag => (
                                    <Badge key={tag} variant="secondary" className="pl-2.5 pr-1 py-1 flex items-center gap-1.5 select-none bg-indigo-50 dark:bg-indigo-950/40 text-primary border border-indigo-100 dark:border-indigo-900/50">
                                        <span className="capitalize">{tag}</span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => handleRemoveTag(tag)}
                                            className="h-3 w-3 p-0 hover:bg-transparent text-primary hover:text-red-500"
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </Badge>
                                ))}
                                {data.tags.length === 0 && (
                                    <span className="text-xs text-zinc-400">No tags added yet.</span>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <Link href={route('contacts.show', contact.id)} className="flex-1">
                                <Button type="button" variant="outline" className="w-full">
                                    Cancel
                                </Button>
                            </Link>
                            <Button type="submit" disabled={processing} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    'Save changes'
                                )}
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
