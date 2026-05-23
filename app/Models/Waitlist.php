<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Waitlist extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'waitlist';

    protected $fillable = [
        'email',
        'joined_at',
    ];

    protected $casts = [
        'joined_at' => 'datetime',
    ];
}
