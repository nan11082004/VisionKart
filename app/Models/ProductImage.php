<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ProductImage extends Model
{
    protected $fillable = ['product_id', 'url', 'alt_text', 'sort_order', 'is_primary'];
    protected $casts = ['is_primary' => 'boolean'];
    public function product() { return $this->belongsTo(Product::class); }
}
