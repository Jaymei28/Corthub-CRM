<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tenant extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'name',
        'slug',
        'domain',
        'logo_path',
        'settings',
        'plan',
        'trial_ends_at',
        'is_active',
    ];

    protected $casts = [
        'settings' => 'array',
        'trial_ends_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    /**
     * Default settings for new tenants.
     */
    public const DEFAULT_SETTINGS = [
        'timezone' => 'UTC',
        'date_format' => 'Y-m-d',
        'time_format' => 'H:i',
        'currency' => 'USD',
        'business_hours' => [
            'start' => '09:00',
            'end' => '17:00',
            'days' => [1, 2, 3, 4, 5], // Mon-Fri
        ],
        'branding' => [
            'primary_color' => '#6366F1',
            'accent_color' => '#8B5CF6',
        ],
    ];

    /**
     * Route key for URL resolution.
     */
    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * Get all users belonging to this tenant.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Get a specific setting value with dot notation.
     */
    public function getSetting(string $key, mixed $default = null): mixed
    {
        return data_get($this->settings, $key, $default);
    }

    /**
     * Set a specific setting value with dot notation.
     */
    public function setSetting(string $key, mixed $value): self
    {
        $settings = $this->settings ?? [];
        data_set($settings, $key, $value);
        $this->settings = $settings;
        return $this;
    }

    /**
     * Check if the tenant is on a trial plan.
     */
    public function onTrial(): bool
    {
        return $this->plan === 'trial'
            && $this->trial_ends_at
            && $this->trial_ends_at->isFuture();
    }

    /**
     * Check if the tenant's trial has expired.
     */
    public function trialExpired(): bool
    {
        return $this->plan === 'trial'
            && $this->trial_ends_at
            && $this->trial_ends_at->isPast();
    }

    /**
     * Get the full subdomain URL.
     */
    public function getUrlAttribute(): string
    {
        $scheme = config('app.env') === 'production' ? 'https' : 'http';
        $domain = config('app.domain', 'corthub.localhost');
        return "{$scheme}://{$this->slug}.{$domain}";
    }

    /**
     * Get the logo URL or null.
     */
    public function getLogoUrlAttribute(): ?string
    {
        if (!$this->logo_path) {
            return null;
        }

        return \Storage::disk('s3')->url($this->logo_path);
    }

    /**
     * Scope query to only include active tenants.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
