<?php

use App\Modules\Auth\Controllers\AuthenticatedSessionController;
use App\Modules\Auth\Controllers\RegisteredUserController;
use App\Modules\Settings\Controllers\ProfileController;
use App\Modules\Settings\Controllers\UserManagementController;
use App\Modules\Settings\Controllers\WorkspaceController;
use App\Modules\Settings\Controllers\RoleController;
use App\Modules\Settings\Controllers\AuditLogController;
use App\Modules\Settings\Controllers\CustomFieldController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| All routes are scoped to the current tenant via the ResolveTenant
| and SetPermissionsTeam middleware (registered globally).
|
*/

// ==========================================
// PUBLIC ROUTES (No auth required)
// ==========================================

// Landing page (main domain only)
Route::get('/', function () {
    return Inertia::render('Welcome');
})->name('home');

// ==========================================
// GUEST ROUTES (Not authenticated)
// ==========================================

Route::middleware('guest')->group(function () {
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store']);

    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);
});

// ==========================================
// AUTHENTICATED ROUTES
// ==========================================

Route::middleware(['auth', 'verified'])->group(function () {

    // Logout
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');

    // Dashboard
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard/Index');
    })->name('dashboard');

    // ------------------------------------------
    // CONTACTS (Module 1) — Placeholder
    // ------------------------------------------
    Route::get('/contacts', function () {
        return Inertia::render('Contacts/Index');
    })->name('contacts.index');

    // ------------------------------------------
    // COMPANIES (Module 1) — Placeholder
    // ------------------------------------------
    Route::get('/companies', function () {
        return Inertia::render('Companies/Index');
    })->name('companies.index');

    // ------------------------------------------
    // PIPELINE (Module 2) — Placeholder
    // ------------------------------------------
    Route::get('/pipeline', function () {
        return Inertia::render('Pipeline/Board');
    })->name('pipeline.board');

    // ------------------------------------------
    // TASKS (Module 4) — Placeholder
    // ------------------------------------------
    Route::get('/tasks', function () {
        return Inertia::render('Tasks/Index');
    })->name('tasks.index');

    // ------------------------------------------
    // CALENDAR (Module 4) — Placeholder
    // ------------------------------------------
    Route::get('/calendar', function () {
        return Inertia::render('Calendar/Index');
    })->name('calendar.index');

    // ------------------------------------------
    // COMMUNICATIONS (Module 3) — Placeholder
    // ------------------------------------------
    Route::get('/communications', function () {
        return Inertia::render('Communications/Index');
    })->name('communications.index');

    // ------------------------------------------
    // REPORTS (Module 5) — Placeholder
    // ------------------------------------------
    Route::get('/reports', function () {
        return Inertia::render('Reports/Dashboard');
    })->name('reports.dashboard');

    // ------------------------------------------
    // AUTOMATION (Module 6) — Placeholder
    // ------------------------------------------
    Route::get('/automation', function () {
        return Inertia::render('Automation/Index');
    })->name('automation.index');

    // ------------------------------------------
    // SETTINGS (Module 8)
    // ------------------------------------------
    Route::prefix('settings')->name('settings.')->group(function () {

        // Profile
        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::post('/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar');
        Route::delete('/profile/avatar', [ProfileController::class, 'destroyAvatar'])->name('profile.avatar.destroy');

        // Password
        Route::get('/password', function () {
            return Inertia::render('Settings/Password');
        })->name('password');

        // Workspace
        Route::get('/workspace', [WorkspaceController::class, 'edit'])->name('workspace');
        Route::patch('/workspace', [WorkspaceController::class, 'update'])->name('workspace.update');

        // User Management
        Route::get('/users', [UserManagementController::class, 'index'])
            ->middleware('can:users.view')
            ->name('users.index');
        Route::get('/users/invite', [UserManagementController::class, 'create'])
            ->middleware('can:users.invite')
            ->name('users.invite');
        Route::post('/users/invite', [UserManagementController::class, 'store'])
            ->middleware('can:users.invite')
            ->name('users.store');
        Route::patch('/users/{user}/toggle', [UserManagementController::class, 'toggleActive'])
            ->middleware('can:users.manage')
            ->name('users.toggle');

        // Roles & Permissions
        Route::get('/roles', [RoleController::class, 'index'])
            ->middleware('can:roles.view')
            ->name('roles.index');
        Route::get('/roles/{role}', [RoleController::class, 'edit'])
            ->middleware('can:roles.manage')
            ->name('roles.edit');
        Route::patch('/roles/{role}', [RoleController::class, 'update'])
            ->middleware('can:roles.manage')
            ->name('roles.update');

        // Audit Log
        Route::get('/audit-log', [AuditLogController::class, 'index'])
            ->middleware('can:audit.view')
            ->name('audit-log');

        // Custom Fields
        Route::get('/custom-fields', [CustomFieldController::class, 'index'])->name('custom-fields.index');
        Route::post('/custom-fields', [CustomFieldController::class, 'store'])->name('custom-fields.store');
        Route::patch('/custom-fields/reorder', [CustomFieldController::class, 'reorder'])->name('custom-fields.reorder');
        Route::patch('/custom-fields/{customField}', [CustomFieldController::class, 'update'])->name('custom-fields.update');
        Route::delete('/custom-fields/{customField}', [CustomFieldController::class, 'destroy'])->name('custom-fields.destroy');
    });
});
