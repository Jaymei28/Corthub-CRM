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

class Contact extends Model
{
    use HasFactory, HasUuids, BelongsToTenant, HasCustomFields, LogsActivity, Searchable, SoftDeletes;

    protected $fillable = [
        'tenant_id',
        'owner_id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'job_title',
        'department',
        'avatar_path',
        'lead_status',
        'lead_source',
        'lead_score',
        'social_profiles',
        'addresses',
        'last_contacted_at',
    ];

    protected $casts = [
        'social_profiles' => 'array',
        'addresses' => 'array',
        'lead_score' => 'integer',
        'last_contacted_at' => 'datetime',
    ];

    protected $appends = [
        'full_name',
        'avatar_url',
        'initials',
    ];

    /**
     * Get the owner (assigned rep) of the contact.
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * Get all companies associated with the contact.
     */
    public function companies(): BelongsToMany
    {
        return $this->belongsToMany(Company::class, 'contact_company')
            ->withPivot('role', 'is_primary')
            ->withTimestamps();
    }

    /**
     * Get all secondary/additional emails.
     */
    public function additionalEmails(): HasMany
    {
        return $this->hasMany(ContactEmail::class);
    }

    /**
     * Get all secondary/additional phones.
     */
    public function additionalPhones(): HasMany
    {
        return $this->hasMany(ContactPhone::class);
    }



    /**
     * Get all tags associated with the contact.
     */
    public function tags(): BelongsToMany
    {
        return $this->morphToMany(Tag::class, 'taggable');
    }

    /**
     * Get all activities associated with the contact.
     */
    public function activities(): MorphMany
    {
        return $this->morphMany(Activity::class, 'activitable');
    }

    /**
     * Get all notes associated with the contact.
     */
    public function notes(): MorphMany
    {
        return $this->morphMany(Note::class, 'notable');
    }

    /**
     * Get the contact's full name.
     */
    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }

    /**
     * Get the contact's initials (for avatar placeholder).
     */
    public function getInitialsAttribute(): string
    {
        $first = mb_substr($this->first_name ?? '', 0, 1);
        $last = mb_substr($this->last_name ?? '', 0, 1);
        return mb_strtoupper("{$first}{$last}");
    }

    /**
     * Get the avatar URL or generate a placeholder.
     */
    public function getAvatarUrlAttribute(): ?string
    {
        if ($this->avatar_path) {
            return \Storage::disk('s3')->url($this->avatar_path);
        }

        return null;
    }
}
