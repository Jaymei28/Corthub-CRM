import AppLayout from '@/Components/layouts/AppLayout';
import { useForm, Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Badge } from '@/Components/ui/badge';
import { Separator } from '@/Components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import {
    Users,
    Mail,
    Phone,
    Building2,
    Calendar,
    ArrowLeft,
    Pin,
    Trash,
    Edit3,
    Plus,
    Clock,
    User,
    Globe,
    Linkedin,
    Twitter,
    Github,
    MapPin,
    ShieldAlert,
    MessageSquare
} from 'lucide-react';
import React, { useState } from 'react';

interface Owner {
    id: string;
    first_name: string;
    last_name: string;
    full_name: string;
}

interface Tag {
    id: string;
    name: string;
    color: string;
}

interface Company {
    id: string;
    name: string;
    pivot?: {
        role: string;
    };
}

interface ContactEmail {
    id: string;
    email: string;
    type: string;
    is_primary: boolean;
}

interface ContactPhone {
    id: string;
    phone: string;
    type: string;
    is_primary: boolean;
}

interface CustomFieldDefinition {
    id: string;
    name: string;
    label: string;
    field_type: string;
    options: string[] | null;
}

interface Contact {
    id: string;
    first_name: string;
    last_name: string;
    full_name: string;
    email: string | null;
    phone: string | null;
    job_title: string | null;
    department: string | null;
    lead_status: string;
    lead_score: number;
    lead_source: string | null;
    initials: string;
    created_at: string;
    owner: Owner | null;
    tags: Tag[];
    companies: Company[];
    additional_emails: ContactEmail[];
    additional_phones: ContactPhone[];
    social_profiles: Record<string, string> | null;
    addresses: any[] | null;
    [key: string]: any;
}

interface Activity {
    id: string;
    type: string;
    subject: string | null;
    body: string | null;
    properties: any;
    is_pinned: boolean;
    created_at: string;
    user?: {
        id: string;
        first_name: string;
        last_name: string;
        full_name: string;
    };
}

interface Note {
    id: string;
    body: string;
    is_pinned: boolean;
    created_at: string;
    user?: {
        id: string;
        first_name: string;
        last_name: string;
        full_name: string;
    };
}

interface ShowProps {
    contact: Contact;
    activities: Activity[];
    notes: Note[];
    customFields: CustomFieldDefinition[];
}

export default function Show({ contact, activities, notes, customFields }: ShowProps) {
    const [noteBody, setNoteBody] = useState('');
    const [isSubmittingNote, setIsSubmittingNote] = useState(false);

    const handleCreateNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (!noteBody.trim()) return;

        setIsSubmittingNote(true);
        router.post(route('notes.store'), {
            body: noteBody,
            notable_id: contact.id,
            notable_type: 'App\\Models\\Contact'
        }, {
            onSuccess: () => {
                setNoteBody('');
                setIsSubmittingNote(false);
            },
            onError: () => {
                setIsSubmittingNote(false);
            }
        });
    };

    const handleTogglePinNote = (noteId: string) => {
        router.patch(route('notes.toggle-pin', noteId), {}, {
            preserveScroll: true
        });
    };

    const handleDeleteNote = (noteId: string) => {
        if (confirm('Are you sure you want to delete this note?')) {
            router.delete(route('notes.destroy', noteId), {
                preserveScroll: true
            });
        }
    };

    const handleDeleteContact = () => {
        if (confirm('Are you sure you want to delete this contact? This action cannot be undone.')) {
            router.delete(route('contacts.destroy', contact.id));
        }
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

    const formatCustomFieldValue = (field: CustomFieldDefinition, val: any) => {
        if (val === null || val === undefined || val === '') return <span className="text-zinc-400">—</span>;
        if (field.field_type === 'boolean') return val ? 'Yes' : 'No';
        if (field.field_type === 'currency') return `$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
        if (field.field_type === 'date') return new Date(val).toLocaleDateString();
        if (field.field_type === 'multi_select' && Array.isArray(val)) {
            return (
                <div className="flex flex-wrap gap-1">
                    {val.map(v => <Badge key={v} variant="secondary">{v}</Badge>)}
                </div>
            );
        }
        return String(val);
    };

    const primaryCompany = contact.companies?.[0];

    return (
        <AppLayout title={`${contact.full_name}`}>
            <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href={route('contacts.index')} className="text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-primary flex items-center justify-center font-bold text-lg border border-indigo-100 dark:border-indigo-900/30">
                            {contact.initials}
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{contact.full_name}</h1>
                                <Badge variant="outline" className={`capitalize ${getStatusColor(contact.lead_status)}`}>
                                    {contact.lead_status}
                                </Badge>
                                {contact.lead_score > 0 && (
                                    <Badge className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
                                        Score: {contact.lead_score}
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                {contact.job_title ? `${contact.job_title}` : 'No title'} 
                                {contact.department ? ` • ${contact.department}` : ''}
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <Link href={route('contacts.edit', contact.id)}>
                            <Button variant="outline" size="sm" className="h-9">
                                <Edit3 className="h-4 w-4 mr-1.5" /> Edit
                            </Button>
                        </Link>
                        <Button variant="outline" size="sm" onClick={handleDeleteContact} className="h-9 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20">
                            <Trash className="h-4 w-4 mr-1.5" /> Delete
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left Panel: Profile Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Summary details card */}
                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">About Details</h2>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <span className="text-xs text-zinc-400">Company</span>
                                    {primaryCompany ? (
                                        <Link href={route('companies.show', primaryCompany.id)} className="flex items-center gap-1.5 hover:text-primary transition-colors text-sm font-medium">
                                            <Building2 className="h-4 w-4 text-zinc-400" />
                                            <span>{primaryCompany.name}</span>
                                            {primaryCompany.pivot?.role && (
                                                <span className="text-xs text-zinc-500">({primaryCompany.pivot.role})</span>
                                            )}
                                        </Link>
                                    ) : (
                                        <div className="text-sm text-zinc-500">—</div>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <span className="text-xs text-zinc-400">Owner (Rep)</span>
                                    <div className="flex items-center gap-1.5 text-sm font-medium">
                                        <User className="h-4 w-4 text-zinc-400" />
                                        <span>{contact.owner ? contact.owner.full_name : 'Unassigned'}</span>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <span className="text-xs text-zinc-400">Lead Source</span>
                                    <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium capitalize">
                                        {contact.lead_source || <span className="text-zinc-400">—</span>}
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Contact numbers and emails */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Contact Info</h3>
                                
                                {contact.email && (
                                    <div className="flex items-start gap-2.5">
                                        <Mail className="h-4 w-4 text-zinc-400 mt-0.5" />
                                        <div className="text-sm">
                                            <a href={`mailto:${contact.email}`} className="font-medium hover:text-primary transition-colors">
                                                {contact.email}
                                            </a>
                                            <span className="text-xs text-zinc-400 ml-1.5 capitalize">(Primary)</span>
                                        </div>
                                    </div>
                                )}

                                {contact.additional_emails?.map(emailRow => (
                                    <div key={emailRow.id} className="flex items-start gap-2.5">
                                        <Mail className="h-4 w-4 text-zinc-400 mt-0.5" />
                                        <div className="text-sm">
                                            <a href={`mailto:${emailRow.email}`} className="font-medium hover:text-primary transition-colors">
                                                {emailRow.email}
                                            </a>
                                            <span className="text-xs text-zinc-400 ml-1.5 capitalize">({emailRow.type})</span>
                                        </div>
                                    </div>
                                ))}

                                {contact.phone && (
                                    <div className="flex items-start gap-2.5">
                                        <Phone className="h-4 w-4 text-zinc-400 mt-0.5" />
                                        <div className="text-sm">
                                            <a href={`tel:${contact.phone}`} className="font-medium hover:text-primary transition-colors">
                                                {contact.phone}
                                            </a>
                                            <span className="text-xs text-zinc-400 ml-1.5 capitalize">(Primary)</span>
                                        </div>
                                    </div>
                                )}

                                {contact.additional_phones?.map(phoneRow => (
                                    <div key={phoneRow.id} className="flex items-start gap-2.5">
                                        <Phone className="h-4 w-4 text-zinc-400 mt-0.5" />
                                        <div className="text-sm">
                                            <a href={`tel:${phoneRow.phone}`} className="font-medium hover:text-primary transition-colors">
                                                {phoneRow.phone}
                                            </a>
                                            <span className="text-xs text-zinc-400 ml-1.5 capitalize">({phoneRow.type})</span>
                                        </div>
                                    </div>
                                ))}

                                {!contact.email && !contact.phone && contact.additional_emails.length === 0 && contact.additional_phones.length === 0 && (
                                    <span className="text-xs text-zinc-400">No contact numbers or emails logged.</span>
                                )}
                            </div>

                            {/* Addresses if loaded */}
                            {contact.addresses && contact.addresses.length > 0 && (
                                <>
                                    <Separator />
                                    <div className="space-y-4">
                                        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Address Details</h3>
                                        {contact.addresses.map((address, index) => (
                                            <div key={index} className="flex items-start gap-2.5 text-sm">
                                                <MapPin className="h-4 w-4 text-zinc-400 mt-0.5" />
                                                <div>
                                                    {address.line1 && <div>{address.line1}</div>}
                                                    {address.line2 && <div>{address.line2}</div>}
                                                    <div>
                                                        {[address.city, address.state, address.zip].filter(Boolean).join(', ')}
                                                    </div>
                                                    {address.country && <div>{address.country}</div>}
                                                    <span className="text-[10px] text-zinc-400 capitalize mt-1 block">({address.type})</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}

                            {/* Social Profiles */}
                            {contact.social_profiles && Object.values(contact.social_profiles).some(Boolean) && (
                                <>
                                    <Separator />
                                    <div className="space-y-4">
                                        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Social Links</h3>
                                        <div className="flex gap-3">
                                            {contact.social_profiles.linkedin && (
                                                <a href={contact.social_profiles.linkedin} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-[#0A66C2]">
                                                    <Linkedin className="h-5 w-5" />
                                                </a>
                                            )}
                                            {contact.social_profiles.twitter && (
                                                <a href={contact.social_profiles.twitter} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-[#1DA1F2]">
                                                    <Twitter className="h-5 w-5" />
                                                </a>
                                            )}
                                            {contact.social_profiles.github && (
                                                <a href={contact.social_profiles.github} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
                                                    <Github className="h-5 w-5" />
                                                </a>
                                            )}
                                            {contact.social_profiles.website && (
                                                <a href={contact.social_profiles.website} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-primary">
                                                    <Globe className="h-5 w-5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Custom Fields Summary Card */}
                        {customFields.length > 0 && (
                            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-4">
                                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Custom Attributes</h2>
                                <div className="space-y-3">
                                    {customFields.map(field => (
                                        <div key={field.id} className="space-y-0.5">
                                            <span className="text-xs text-zinc-400">{field.label}</span>
                                            <div className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">
                                                {formatCustomFieldValue(field, contact[field.name])}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Panel: Tabs Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <Tabs defaultValue="timeline" className="w-full">
                            <TabsList className="bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800 w-full md:w-auto justify-start flex">
                                <TabsTrigger value="timeline" className="rounded-md px-4 py-2 font-medium text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-primary data-[state=active]:shadow-sm">
                                    <Clock className="h-4 w-4 mr-1.5 text-zinc-500" /> Activity Timeline
                                </TabsTrigger>
                                <TabsTrigger value="notes" className="rounded-md px-4 py-2 font-medium text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-900 data-[state=active]:text-primary data-[state=active]:shadow-sm">
                                    <MessageSquare className="h-4 w-4 mr-1.5 text-zinc-500" /> Notes ({notes.length})
                                </TabsTrigger>
                            </TabsList>

                            {/* Timeline Tab */}
                            <TabsContent value="timeline" className="mt-4 space-y-4 animate-fade-in outline-none">
                                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm space-y-6">
                                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Activities log</h2>

                                    {activities.length === 0 ? (
                                        <div className="text-center py-12 text-zinc-400 text-sm">
                                            No activities recorded yet.
                                        </div>
                                    ) : (
                                        <div className="relative border-l-2 border-zinc-100 dark:border-zinc-800 pl-6 ml-3 space-y-6">
                                            {activities.map((act) => (
                                                <div key={act.id} className="relative group">
                                                    {/* Dot */}
                                                    <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 border-2 border-primary ring-4 ring-white dark:ring-zinc-900 flex items-center justify-center"></span>
                                                    
                                                    <div className="space-y-1">
                                                        <div className="flex items-center justify-between gap-4">
                                                            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                                                {act.subject || <span className="capitalize">{act.type.replace('_', ' ')}</span>}
                                                            </div>
                                                            <span className="text-xs text-zinc-400 flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {new Date(act.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        {act.body && (
                                                            <p className="text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950/40 p-2.5 rounded-md border border-zinc-100 dark:border-zinc-900/50">
                                                                {act.body}
                                                            </p>
                                                        )}
                                                        <div className="text-xs text-zinc-400">
                                                            Logged by {act.user ? act.user.full_name : 'System'}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>

                            {/* Notes Tab */}
                            <TabsContent value="notes" className="mt-4 space-y-4 animate-fade-in outline-none">
                                {/* Create Note Form */}
                                <form onSubmit={handleCreateNote} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm space-y-3">
                                    <textarea
                                        placeholder="Write a note... Use @username to mention reps."
                                        value={noteBody}
                                        onChange={e => setNoteBody(e.target.value)}
                                        className="w-full min-h-[90px] text-sm bg-transparent border-0 resize-none focus:ring-0 focus:outline-none text-zinc-900 dark:text-zinc-100"
                                    />
                                    <div className="flex justify-between items-center pt-2 border-t border-zinc-100 dark:border-zinc-800">
                                        <span className="text-xs text-zinc-400">Supports markdown rendering</span>
                                        <Button type="submit" disabled={isSubmittingNote || !noteBody.trim()} size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
                                            Add Note
                                        </Button>
                                    </div>
                                </form>

                                {/* Notes List */}
                                <div className="space-y-3">
                                    {notes.map((note) => (
                                        <div key={note.id} className={`bg-white dark:bg-zinc-900 rounded-xl border p-5 shadow-sm space-y-3 transition-colors ${note.is_pinned ? 'border-amber-200 dark:border-amber-900/50 bg-amber-50/10 dark:bg-amber-950/5' : 'border-zinc-200 dark:border-zinc-800'}`}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center font-bold text-[10px]">
                                                        {note.user ? `${note.user.first_name[0]}${note.user.last_name[0]}`.toUpperCase() : '??'}
                                                    </div>
                                                    <div>
                                                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                                            {note.user ? note.user.full_name : 'Unknown'}
                                                        </div>
                                                        <div className="text-[10px] text-zinc-400">
                                                            {new Date(note.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleTogglePinNote(note.id)}
                                                        className={`h-7 w-7 ${note.is_pinned ? 'text-amber-500 hover:text-amber-600' : 'text-zinc-400 hover:text-zinc-700'}`}
                                                    >
                                                        <Pin className="h-3.5 w-3.5 fill-current" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleDeleteNote(note.id)}
                                                        className="h-7 w-7 text-zinc-400 hover:text-red-500"
                                                    >
                                                        <Trash className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                                                {note.body}
                                            </p>
                                        </div>
                                    ))}

                                    {notes.length === 0 && (
                                        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8 text-center text-zinc-400 text-sm shadow-sm">
                                            No notes added yet. Use the editor above to save notes.
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
