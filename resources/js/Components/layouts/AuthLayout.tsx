import { ReactNode } from 'react';

interface AuthLayoutProps {
    children: ReactNode;
    title?: string;
    subtitle?: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
    return (
        <div className="min-h-screen flex">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute inset-0">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300/10 rounded-full blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-400/10 rounded-full blur-2xl" />

                    {/* Grid pattern overlay */}
                    <div
                        className="absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                        }}
                    />
                </div>

                <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-12">
                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <span className="text-white text-2xl font-bold">C</span>
                        </div>
                        <span className="text-white text-2xl font-bold tracking-tight">CorthubCRM</span>
                    </div>

                    <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
                        Manage your{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-100">
                            customer relationships
                        </span>{' '}
                        like never before.
                    </h1>

                    <p className="text-lg text-indigo-100/80 max-w-md leading-relaxed">
                        The modern CRM that helps your sales team close more deals,
                        automate workflows, and build lasting customer relationships.
                    </p>

                    {/* Feature pills */}
                    <div className="flex flex-wrap gap-2 mt-8">
                        {['Pipeline Management', 'Email Tracking', 'Automation', 'AI-Powered'].map((feature) => (
                            <span
                                key={feature}
                                className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-sm text-white/90 border border-white/10"
                            >
                                {feature}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel — Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-zinc-950">
                <div className="w-full max-w-md">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white text-lg font-bold">C</span>
                        </div>
                        <span className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                            CorthubCRM
                        </span>
                    </div>

                    {title && (
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                {title}
                            </h2>
                            {subtitle && (
                                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    )}

                    {children}
                </div>
            </div>
        </div>
    );
}
