<?php

namespace App\Traits;

use App\Services\TypesenseService;

trait Searchable
{
    /**
     * Boot the trait and register Eloquent event listeners.
     */
    public static function bootSearchable(): void
    {
        static::saved(function ($model) {
            app(TypesenseService::class)->index($model);
        });

        static::deleted(function ($model) {
            app(TypesenseService::class)->delete($model);
        });
    }
}
