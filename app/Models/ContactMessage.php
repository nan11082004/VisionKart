<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ContactMessage extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'contact_messages';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'subject',
        'message',
        'status',     // 'new', 'read', 'replied'
        'user_id',    // null if guest
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
