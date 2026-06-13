import { FormEvent } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AuthLayout from '@/Components/layouts/AuthLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Loader2 } from 'lucide-react';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        password_confirmation: '',
        company_name: '',
        company_slug: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/register');
    };

    // Auto-generate slug from company name
    const handleCompanyNameChange = (value: string) => {
        setData((prev) => ({
            ...prev,
            company_name: value,
            company_slug: value
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, '-')
                .replace(/-+/g, '-')
                .replace(/^-|-$/g, ''),
        }));
    };

    return (
        <AuthLayout
            title="Create your workspace"
            subtitle="Start your 14-day free trial. No credit card required."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name Row */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                        <Label htmlFor="first_name">First name</Label>
                        <Input
                            id="first_name"
                            value={data.first_name}
                            onChange={(e) => setData('first_name', e.target.value)}
                            placeholder="John"
                            required
                            autoFocus
                            className={errors.first_name ? 'border-red-500' : ''}
                        />
                        {errors.first_name && <p className="text-xs text-red-500">{errors.first_name}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="last_name">Last name</Label>
                        <Input
                            id="last_name"
                            value={data.last_name}
                            onChange={(e) => setData('last_name', e.target.value)}
                            placeholder="Doe"
                            required
                            className={errors.last_name ? 'border-red-500' : ''}
                        />
                        {errors.last_name && <p className="text-xs text-red-500">{errors.last_name}</p>}
                    </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                    <Label htmlFor="email">Work email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="john@company.com"
                        required
                        className={errors.email ? 'border-red-500' : ''}
                    />
                    {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                </div>

                {/* Company Name */}
                <div className="space-y-2">
                    <Label htmlFor="company_name">Company name</Label>
                    <Input
                        id="company_name"
                        value={data.company_name}
                        onChange={(e) => handleCompanyNameChange(e.target.value)}
                        placeholder="Acme Inc."
                        required
                        className={errors.company_name ? 'border-red-500' : ''}
                    />
                    {errors.company_name && <p className="text-xs text-red-500">{errors.company_name}</p>}
                </div>

                {/* Workspace URL */}
                <div className="space-y-2">
                    <Label htmlFor="company_slug">Workspace URL</Label>
                    <div className="flex items-center">
                        <Input
                            id="company_slug"
                            value={data.company_slug}
                            onChange={(e) => setData('company_slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                            placeholder="acme"
                            required
                            className={`rounded-r-none ${errors.company_slug ? 'border-red-500' : ''}`}
                        />
                        <span className="inline-flex items-center px-3 py-2 border border-l-0 border-zinc-200 dark:border-zinc-700 rounded-r-lg bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-500 whitespace-nowrap">
                            .corthub.com
                        </span>
                    </div>
                    {errors.company_slug && <p className="text-xs text-red-500">{errors.company_slug}</p>}
                </div>

                {/* Password */}
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="At least 8 characters"
                        required
                        className={errors.password ? 'border-red-500' : ''}
                    />
                    {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                    <Label htmlFor="password_confirmation">Confirm password</Label>
                    <Input
                        id="password_confirmation"
                        type="password"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        placeholder="Repeat your password"
                        required
                    />
                </div>

                {/* Submit */}
                <Button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white mt-2"
                    disabled={processing}
                    size="lg"
                >
                    {processing ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Creating workspace...
                        </>
                    ) : (
                        'Start free trial'
                    )}
                </Button>

                {/* Terms */}
                <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center mt-4">
                    By signing up, you agree to our{' '}
                    <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a>{' '}
                    and{' '}
                    <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>.
                </p>

                {/* Login Link */}
                <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-4">
                    Already have a workspace?{' '}
                    <Link href="/login" className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                        Sign in
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
