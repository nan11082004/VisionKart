<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Eloquent\SoftDeletes;

class Order extends Model
{
    use SoftDeletes;

    protected $connection = 'mongodb';
    protected $collection = 'orders';

    protected $fillable = [
        'order_number', 'user_id', 'status', 'subtotal', 'discount',
        'shipping_cost', 'tax', 'total', 'coupon_id',
        'shipping_address', 'billing_address', 'notes',
        'tracking_number', 'shipped_at', 'delivered_at',
    ];

    protected $casts = [
        'subtotal' => 'float',
        'discount' => 'float',
        'shipping_cost' => 'float',
        'tax' => 'float',
        'total' => 'float',
        'shipping_address' => 'array',
        'billing_address' => 'array',
        'shipped_at' => 'datetime',
        'delivered_at' => 'datetime',
    ];

    public function user() { return $this->belongsTo(User::class); }
    public function items() { return $this->hasMany(OrderItem::class); }
    public function payment() { return $this->hasOne(Payment::class); }
    public function coupon() { return $this->belongsTo(Coupon::class); }

    public static function generateOrderNumber(): string
    {
        return 'VK-' . strtoupper(substr(md5(uniqid()), 0, 8));
    }
}
