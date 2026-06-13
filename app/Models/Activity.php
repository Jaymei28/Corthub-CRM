<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Activity extends Model
{
    use HasFactory, HasUuids, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'user_id',
        'type',
        'subject',
        'body',
        'properties',
        'is_pinned',
        'activitable_type',
        'activitable_id',
    ];

    protected $casts = [
        'properties' => 'array',
        'is_pinned' => 'boolean',
    ];

    /**
     * Get the user who performed the activity.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the owning activitable model (contact, company, deal, etc.).
     */
    public function activitable(): MorphTo
    {
        return $this->morphTo();
    }
}
