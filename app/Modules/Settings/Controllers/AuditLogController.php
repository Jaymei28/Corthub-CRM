<?php

namespace App\Modules\Settings\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    /**
     * Display the audit log with filtering.
     */
    public function index(Request $request): Response
    {
        $tenant = app('current.tenant');

        $logs = DB::table('audit_logs')
            ->where('audit_logs.tenant_id', $tenant->id)
            ->leftJoin('users', 'audit_logs.user_id', '=', 'users.id')
            ->select([
                'audit_logs.id',
                'audit_logs.event',
                'audit_logs.auditable_type',
                'audit_logs.auditable_id',
                'audit_logs.old_values',
                'audit_logs.new_values',
                'audit_logs.ip_address',
                'audit_logs.created_at',
                DB::raw("CONCAT(users.first_name, ' ', users.last_name) as user_name"),
                'users.email as user_email',
            ])
            ->when($request->event, fn ($q, $event) => $q->where('audit_logs.event', $event))
            ->when($request->user_id, fn ($q, $userId) => $q->where('audit_logs.user_id', $userId))
            ->when($request->search, function ($q, $search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('audit_logs.auditable_type', 'ilike', "%{$search}%")
                        ->orWhereRaw("audit_logs.new_values::text ilike ?", ["%{$search}%"]);
                });
            })
            ->orderBy('audit_logs.created_at', 'desc')
            ->paginate(50)
            ->withQueryString();

        return Inertia::render('Settings/AuditLog', [
            'logs' => $logs,
            'filters' => $request->only('event', 'user_id', 'search'),
        ]);
    }
}
