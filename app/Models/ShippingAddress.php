<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ShippingAddress extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'shipping_addresses';

    protected $fillable = [
        'user_id',
        'label',          // e.g. "Home", "Office"
        'full_name',
        'phone',
        'address_line1',
        'address_line2',
        'city',
        'state',
        'pincode',
        'country',
        'is_default',
    ];

    protected $casts = [
        'is_default' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
