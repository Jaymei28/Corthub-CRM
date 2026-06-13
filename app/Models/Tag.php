<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphedByMany;

class Tag extends Model
{
    use HasFactory, HasUuids, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'name',
        'color',
    ];

    /**
     * Get all contacts tagged with this tag.
     */
    public function contacts(): MorphedByMany
    {
        return $this->morphedByMany(Contact::class, 'taggable');
    }

    /**
     * Get all companies tagged with this tag.
     */
    public function companies(): MorphedByMany
    {
        return $this->morphedByMany(Company::class, 'taggable');
    }
}
