<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use App\Traits\HasCustomFields;
use App\Traits\LogsActivity;
use App\Traits\Searchable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Company extends Model
{
    use HasFactory, HasUuids, BelongsToTenant, HasCustomFields, LogsActivity, Searchable, SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'owner_id',
        'name',
        'legal_name',
        'domain',
        'industry',
        'company_size',
        'annual_revenue',
        'founded_year',
        'company_type',
        'logo_path',
        'address',
        'phone',
        'website',
        'description',
        'parent_company_id',
    ];

    protected $casts = [
        'address' => 'array',
        'founded_year' => 'integer',
    ];

    /**
     * Get the owner (assigned sales rep) of the company.
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * Get the parent company.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'parent_company_id');
    }

    /**
     * Get the child companies.
     */
    public function children(): HasMany
    {
        return $this->hasMany(Company::class, 'parent_company_id');
    }

    /**
     * Get the contacts associated with the company.
     */
    public function contacts(): BelongsToMany
    {
        return $this->belongsToMany(Contact::class, 'contact_company')
            ->withPivot('role', 'is_primary')
            ->withTimestamps();
    }



    /**
     * Get all tags associated with the company.
     */
    public function tags(): BelongsToMany
    {
        return $this->morphToMany(Tag::class, 'taggable');
    }

    /**
     * Get all activities associated with the company.
     */
    public function activities(): MorphMany
    {
        return $this->morphMany(Activity::class, 'activitable');
    }

    /**
     * Get all notes associated with the company.
     */
    public function notes(): MorphMany
    {
        return $this->morphMany(Note::class, 'notable');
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
}
