<?php
namespace App\Models;
use MongoDB\Laravel\Eloquent\Model;

class Review extends Model
{
    protected $fillable = ['user_id', 'product_id', 'order_id', 'rating', 'title', 'body', 'images', 'is_verified_purchase', 'is_approved'];
    protected $casts = ['images' => 'array', 'is_verified_purchase' => 'boolean', 'is_approved' => 'boolean'];
    public function user() { return $this->belongsTo(User::class); }
    public function product() { return $this->belongsTo(Product::class); }
}
