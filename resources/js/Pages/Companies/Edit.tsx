import AppLayout from '@/Components/layouts/AppLayout';
import { useForm, Link } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Badge } from '@/Components/ui/badge';
import CustomFieldsForm from '@/Components/shared/CustomFieldsForm';
import { Plus, Trash, ArrowLeft, Loader2, X } from 'lucide-react';
import React, { useState } from 'react';

interface Owner {
    id: string;
    first_name: string;
    last_name: string;
}

interface CompanyItem {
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

interface Company {
    id: string;
    name: string;
    legal_name: string | null;
    domain: string | null;
    industry: string | null;
    company_size: string | null;
    annual_revenue: string | null;
    founded_year: number | null;
    company_type: string | null;
    phone: string | null;
    website: string | null;
    description: string | null;
    owner_id: string | null;
    parent_company_id: string | null;
    address: Record<string, string> | null;
    tags?: { id: string; name: string; color: string }[];
    [key: string]: any;
}

interface EditProps {
    company: Company;
    owners: Owner[];
    companies: CompanyItem[];
    customFields: CustomFieldDefinition[];
}

export default function Edit({ company, owners, companies, customFields }: EditProps) {
    const initialCustomFields: Record<string, any> = {};
    customFields.forEach(f => {
        initialCustomFields[f.name] = company[f.name] !== undefined ? company[f.name] : (f.default_value || '');
    });

    const { data, setData, patch, processing, errors } = useForm({
        name: company.name || '',
        legal_name: company.legal_name || '',
        domain: company.domain || '',
        industry: company.industry || '',
        company_size: company.company_size || '',
        annual_revenue: company.annual_revenue || '',
        founded_year: company.founded_year || '',
        company_type: company.company_type || '',
        phone: company.phone || '',
        website: company.website || '',
        description: company.description || '',
        owner_id: company.owner_id || '',
        parent_company_id: company.parent_company_id || '',
        address: {
            line1: company.address?.line1 || '',
            line2: company.address?.line2 || '',
            city: company.address?.city || '',
            state: company.address?.state || '',
            zip: company.address?.zip || '',
            country: company.address?.country || ''
        },
        tags: company.tags?.map(t => t.name) || [],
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

    const handleAddressChange = (field: string, value: string) => {
        setData('address', {
            ...data.address,
            [field]: value
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(route('companies.update', company.id));
    };

    return (
        <AppLayout title="Edit Company">
            <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6 animate-fade-in">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-3">
                    <Link href={route('companies.show', company.id)} className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Edit {company.name}</h1>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Update company account details.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left & Center */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Core Company Info */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Core Account Info</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Company Name <span className="text-red-500">*</span></Label>
                                    <Input
                                        id="name"
                                        required
                                        value={data.name}
                                        onChange={e => setData('name', e.target.value)}
                                    />
                                    {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="legal_name">Legal/Official Name</Label>
                                    <Input
                                        id="legal_name"
                                        value={data.legal_name}
                                        onChange={e => setData('legal_name', e.target.value)}
                                    />
                                    {errors.legal_name && <p className="text-xs text-red-500">{errors.legal_name}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="domain">Primary Domain</Label>
                                    <Input
                                        id="domain"
                                        value={data.domain}
                                        onChange={e => setData('domain', e.target.value)}
                                    />
                                    {errors.domain && <p className="text-xs text-red-500">{errors.domain}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="website">Website URL</Label>
                                    <Input
                                        id="website"
                                        type="url"
                                        value={data.website}
                                        onChange={e => setData('website', e.target.value)}
                                    />
                                    {errors.website && <p className="text-xs text-red-500">{errors.website}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="industry">Industry</Label>
                                    <Input
                                        id="industry"
                                        value={data.industry}
                                        onChange={e => setData('industry', e.target.value)}
                                    />
                                    {errors.industry && <p className="text-xs text-red-500">{errors.industry}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Main Phone</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={e => setData('phone', e.target.value)}
                                    />
                                    {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Physical Address Card */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Office Address</h2>

                            <div className="space-y-2">
                                <Label htmlFor="line1">Address Line 1</Label>
                                <Input
                                    id="line1"
                                    value={data.address.line1}
                                    onChange={e => handleAddressChange('line1', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="line2">Address Line 2</Label>
                                <Input
                                    id="line2"
                                    value={data.address.line2}
                                    onChange={e => handleAddressChange('line2', e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input
                                        id="city"
                                        value={data.address.city}
                                        onChange={e => handleAddressChange('city', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="state">State / Province</Label>
                                    <Input
                                        id="state"
                                        value={data.address.state}
                                        onChange={e => handleAddressChange('state', e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="zip">ZIP / Postal Code</Label>
                                    <Input
                                        id="zip"
                                        value={data.address.zip}
                                        onChange={e => handleAddressChange('zip', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="country">Country</Label>
                                    <Input
                                        id="country"
                                        value={data.address.country}
                                        onChange={e => handleAddressChange('country', e.target.value)}
                                    />
                                </div>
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

                    {/* Right Panel */}
                    <div className="space-y-6">
                        {/* Company metadata */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Company Details</h2>

                            <div className="space-y-2">
                                <Label htmlFor="company_size">Company Size</Label>
                                <Select
                                    value={data.company_size}
                                    onValueChange={val => setData('company_size', val)}
                                >
                                    <SelectTrigger id="company_size">
                                        <SelectValue placeholder="Select size..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1-10">1-10 employees</SelectItem>
                                        <SelectItem value="11-50">11-50 employees</SelectItem>
                                        <SelectItem value="51-200">51-200 employees</SelectItem>
                                        <SelectItem value="201-500">201-500 employees</SelectItem>
                                        <SelectItem value="501-1000">501-1000 employees</SelectItem>
                                        <SelectItem value="1000+">1000+ employees</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.company_size && <p className="text-xs text-red-500">{errors.company_size}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="annual_revenue">Annual Revenue</Label>
                                <Input
                                    id="annual_revenue"
                                    value={data.annual_revenue}
                                    onChange={e => setData('annual_revenue', e.target.value)}
                                />
                                {errors.annual_revenue && <p className="text-xs text-red-500">{errors.annual_revenue}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="founded_year">Founded Year</Label>
                                <Input
                                    id="founded_year"
                                    type="number"
                                    min="1800"
                                    max={new Date().getFullYear()}
                                    value={data.founded_year}
                                    onChange={e => setData('founded_year', e.target.value)}
                                />
                                {errors.founded_year && <p className="text-xs text-red-500">{errors.founded_year}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="company_type">Company Type</Label>
                                <Input
                                    id="company_type"
                                    value={data.company_type}
                                    onChange={e => setData('company_type', e.target.value)}
                                />
                                {errors.company_type && <p className="text-xs text-red-500">{errors.company_type}</p>}
                            </div>
                        </div>

                        {/* Settings & Assignments */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Ownership & Relations</h2>

                            <div className="space-y-2">
                                <Label htmlFor="owner_id">Account Owner</Label>
                                <Select
                                    value={data.owner_id}
                                    onValueChange={val => setData('owner_id', val)}
                                >
                                    <SelectTrigger id="owner_id">
                                        <SelectValue placeholder="Select owner..." />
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

                            <div className="space-y-2">
                                <Label htmlFor="parent_company_id">Parent Company (Hierarchy)</Label>
                                <Select
                                    value={data.parent_company_id || 'none'}
                                    onValueChange={val => setData('parent_company_id', val === 'none' ? '' : val)}
                                >
                                    <SelectTrigger id="parent_company_id">
                                        <SelectValue placeholder="Select parent company..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None (Parent Company)</SelectItem>
                                        {companies.map(c => (
                                            <SelectItem key={c.id} value={c.id}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.parent_company_id && <p className="text-xs text-red-500">{errors.parent_company_id}</p>}
                            </div>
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
                            <Link href={route('companies.show', company.id)} className="flex-1">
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
