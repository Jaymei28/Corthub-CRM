<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Note extends Model
{
    use HasFactory, HasUuids, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'user_id',
        'body',
        'is_pinned',
        'notable_type',
        'notable_id',
        'mentions',
    ];

    protected $casts = [
        'is_pinned' => 'boolean',
        'mentions' => 'array',
    ];

    /**
     * Get the user who wrote the note.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the owning notable model (contact, company, deal, etc.).
     */
    public function notable(): MorphTo
    {
        return $this->morphTo();
    }
}
