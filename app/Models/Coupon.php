<?php
namespace App\Models;
use MongoDB\Laravel\Eloquent\Model;

class Coupon extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'coupons';

    protected $fillable = ['code', 'description', 'type', 'value', 'min_order_amount', 'max_discount', 'usage_limit', 'used_count', 'starts_at', 'expires_at', 'is_active'];
    protected $casts = ['value' => 'float', 'min_order_amount' => 'float', 'max_discount' => 'float', 'is_active' => 'boolean', 'starts_at' => 'datetime', 'expires_at' => 'datetime'];


    public function isValid(float $orderAmount): bool
    {
        if (!$this->is_active) return false;
        if ($this->starts_at && now()->lt($this->starts_at)) return false;
        if ($this->expires_at && now()->gt($this->expires_at)) return false;
        if ($this->usage_limit && $this->used_count >= $this->usage_limit) return false;
        if ($orderAmount < $this->min_order_amount) return false;
        return true;
    }

    public function calculateDiscount(float $orderAmount): float
    {
        $discount = $this->type === 'percentage'
            ? $orderAmount * ($this->value / 100)
            : $this->value;

        if ($this->max_discount) {
            $discount = min($discount, $this->max_discount);
        }

        return round($discount, 2);
    }
}
