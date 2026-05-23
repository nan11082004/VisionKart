<?php
namespace App\Models;
use MongoDB\Laravel\Eloquent\Model;

class Payment extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'payments';

    protected $fillable = [
        'order_id', 'user_id', 'payment_method', 'transaction_id',
        'amount', 'currency', 'status', 'payment_data',
        'paid_at',
    ];
    protected $casts = [
        'amount'       => 'decimal:2',
        'payment_data' => 'array',
        'paid_at'      => 'datetime',
    ];
    public function order() { return $this->belongsTo(Order::class); }
    public function user()  { return $this->belongsTo(User::class); }
}

