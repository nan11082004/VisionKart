<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'sku', 'description', 'short_description',
        'price', 'compare_price', 'discount_percent',
        'category_id', 'brand_id', 'gender',
        'frame_shape', 'frame_material', 'frame_color', 'frame_size',
        'lens_type', 'lens_color', 'weight',
        'frame_width', 'lens_width', 'lens_height', 'bridge_width', 'temple_length',
        'rating', 'review_count', 'stock_quantity',
        'is_active', 'is_featured', 'is_bestseller', 'is_new_arrival',
        'model_3d_url', 'tags', 'meta',
    ];

    protected $casts = [
        'price' => 'float',
        'compare_price' => 'float',
        'rating' => 'float',
        'weight' => 'float',
        'is_active' => 'boolean',
        'is_featured' => 'boolean',
        'is_bestseller' => 'boolean',
        'is_new_arrival' => 'boolean',
        'tags' => 'array',
        'meta' => 'array',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function brand()
    {
        return $this->belongsTo(Brand::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', true);
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    public function scopeFilter($query, array $filters)
    {
        if (!empty($filters['category'])) {
            $catIds = \App\Models\Category::where('slug', $filters['category'])->pluck('_id')->map(fn($id) => (string)$id)->toArray();
            $query->whereIn('category_id', $catIds);
        }
        if (!empty($filters['brand'])) {
            $brandIds = \App\Models\Brand::where('slug', $filters['brand'])->pluck('_id')->map(fn($id) => (string)$id)->toArray();
            $query->whereIn('brand_id', $brandIds);
        }
        if (!empty($filters['gender'])) {
            $query->where('gender', $filters['gender']);
        }
        if (!empty($filters['shape'])) {
            $query->where('frame_shape', $filters['shape']);
        }
        if (!empty($filters['material'])) {
            $query->where('frame_material', $filters['material']);
        }
        if (!empty($filters['color'])) {
            $query->where('frame_color', $filters['color']);
        }
        if (!empty($filters['min_price'])) {
            $query->where('price', '>=', $filters['min_price']);
        }
        if (!empty($filters['max_price'])) {
            $query->where('price', '<=', $filters['max_price']);
        }
        if (!empty($filters['search'])) {
            $words = explode(' ', $filters['search']);
            
            // MongoDB safe category search
            $catIds = \App\Models\Category::where('name', 'like', "%{$filters['search']}%");
            foreach ($words as $word) {
                if (strlen($word) > 2) {
                    $catIds->orWhere('name', 'like', "%{$word}%");
                }
            }
            $matchedCategories = $catIds->pluck('_id')->map(fn($id) => (string)$id)->toArray();

            $query->where(function ($q) use ($words, $filters, $matchedCategories) {
                $q->where('name', 'like', "%{$filters['search']}%")
                  ->orWhere('description', 'like', "%{$filters['search']}%");
                
                if (!empty($matchedCategories)) {
                    $q->orWhereIn('category_id', $matchedCategories);
                }
                
                foreach ($words as $word) {
                    if (strlen($word) > 2) {
                        $q->orWhere('name', 'like', "%{$word}%")
                          ->orWhere('description', 'like', "%{$word}%");
                    }
                }
            });
        }

        return $query;
    }

    public function scopeSort($query, ?string $sort)
    {
        return match ($sort) {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'rating' => $query->orderBy('rating', 'desc'),
            'newest' => $query->orderBy('created_at', 'desc'),
            'popular' => $query->orderBy('review_count', 'desc'),
            'discount' => $query->orderBy('discount_percent', 'desc'),
            default => $query->orderBy('is_featured', 'desc')->orderBy('created_at', 'desc'),
        };
    }
}
