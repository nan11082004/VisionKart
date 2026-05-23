<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class ProductVariant extends Model
{
    protected $fillable = ['product_id', 'color', 'size', 'price_adjustment', 'stock_quantity', 'sku_variant', 'is_active'];
    protected $casts = ['price_adjustment' => 'decimal:2', 'is_active' => 'boolean'];
    public function product() { return $this->belongsTo(Product::class); }
}
