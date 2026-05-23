<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo Users
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@visionkart.com',
            'password' => Hash::make('password'),
        ]);

        User::create([
            'name' => 'Demo User',
            'email' => 'demo@visionkart.com',
            'password' => Hash::make('password'),
        ]);

        // Categories
        $categories = [
            ['name' => 'Eyeglasses', 'slug' => 'eyeglasses', 'description' => 'Premium prescription eyeglasses'],
            ['name' => 'Sunglasses', 'slug' => 'sunglasses', 'description' => 'UV protection sunglasses'],
            ['name' => 'Contact Lenses', 'slug' => 'contact-lenses', 'description' => 'Daily, monthly, and colored lenses'],
            ['name' => 'Kids Glasses', 'slug' => 'kids', 'description' => 'Durable eyewear for children'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        // Brands
        $brands = [
            ['name' => 'Vincent Chase', 'slug' => 'vincent-chase', 'description' => 'Affordable premium eyewear'],
            ['name' => 'John Jacobs', 'slug' => 'john-jacobs', 'description' => 'Premium designer frames'],
            ['name' => 'Lenskart Air', 'slug' => 'lenskart-air', 'description' => 'Lightweight comfort glasses'],
            ['name' => 'OwnDays', 'slug' => 'owndays', 'description' => 'Japanese quality eyewear'],
            ['name' => 'Hustlr', 'slug' => 'hustlr', 'description' => 'Trendy affordable frames'],
        ];

        foreach ($brands as $brand) {
            Brand::create($brand);
        }

        // Coupons
        Coupon::create(['code' => 'VISION20', 'type' => 'percentage', 'value' => 20, 'min_order_amount' => 2000, 'description' => '20% off on orders above ₹2000']);
        Coupon::create(['code' => 'FLAT500', 'type' => 'flat', 'value' => 500, 'min_order_amount' => 3000, 'description' => 'Flat ₹500 off']);
        Coupon::create(['code' => 'NEWUSER', 'type' => 'percentage', 'value' => 15, 'min_order_amount' => 1000, 'description' => '15% off for new users']);

        // Products
        $shapes = ['Rectangle', 'Square', 'Round', 'Cat Eye', 'Geometric', 'Aviator', 'Wayfarer', 'Oval', 'Clubmaster', 'Oversized'];
        $materials = ['Acetate', 'Metal', 'Titanium', 'TR-90', 'Carbon Fiber', 'Stainless Steel'];
        $genders = ['men', 'women', 'unisex'];
        $colors = ['Black', 'Gold', 'Silver', 'Tortoise', 'Blue', 'Red', 'Rose Gold', 'Gunmetal', 'Clear', 'Brown'];
        $sizes = ['Small', 'Medium', 'Large', 'Extra Large'];
        $adjectives = ['Classic', 'Premium', 'Elegant', 'Modern', 'Sleek', 'Bold', 'Retro', 'Minimal', 'Luxe', 'Signature'];
        $nouns = ['Vista', 'Frame', 'Optic', 'Lens', 'Glaze', 'Edge', 'Aura', 'Prism', 'Focus', 'Clarity'];

        $images = [
            '/products/r1.png',
            '/products/r2.png',
            '/products/r3.png',
            '/products/r4.png',
            '/products/r5.png',
            '/products/r6.png',
            '/products/r7.png',
            '/products/r8.png',
            '/products/r9.png',
            '/products/r10.png',
            '/products/s7.png',
            '/products/s8.png',
            '/products/s9.png',
            '/products/s10.png',
            '/products/specs1.png',
            '/products/specs2.png',
            '/products/specs3.png',
            '/products/specs4.png',
            '/products/specs6.png',
        ];

        $allBrands = Brand::all();
        $allCategories = Category::all();

        for ($i = 1; $i <= 120; $i++) {
            $brand = $allBrands->random();
            $category = $i <= 50 ? $allCategories[0] : ($i <= 85 ? $allCategories[1] : ($i <= 100 ? $allCategories[2] : $allCategories[3]));
            $adj = $adjectives[array_rand($adjectives)];
            $noun = $nouns[array_rand($nouns)];
            $price = rand(500, 8500);
            $discount = rand(0, 1) ? rand(10, 50) : 0;
            $shape = $shapes[array_rand($shapes)];
            $material = $materials[array_rand($materials)];
            $color = $colors[array_rand($colors)];

            $product = Product::create([
                'name' => "{$brand->name} {$adj} {$noun}",
                'slug' => Str::slug("{$brand->name}-{$adj}-{$noun}-{$i}"),
                'sku' => 'VK-' . str_pad($i, 4, '0', STR_PAD_LEFT),
                'description' => "Experience premium comfort and style with the {$brand->name} {$adj} {$noun}. Crafted from high-quality " . strtolower($material) . ".",
                'price' => $price,
                'compare_price' => $discount > 0 ? round($price / (1 - $discount / 100)) : null,
                'discount_percent' => $discount,
                'category_id' => $category->id,
                'brand_id' => $brand->id,
                'gender' => $genders[array_rand($genders)],
                'frame_shape' => $shape,
                'frame_material' => $material,
                'frame_color' => $color,
                'frame_size' => $sizes[array_rand($sizes)],
                'rating' => round(3.5 + (mt_rand() / mt_getrandmax()) * 1.5, 1),
                'review_count' => rand(10, 500),
                'stock_quantity' => rand(0, 100),
                'is_active' => true,
                'is_featured' => rand(0, 4) === 0,
                'is_bestseller' => rand(0, 5) === 0,
                'is_new_arrival' => rand(0, 3) === 0,
                'frame_width' => (130 + rand(0, 20)) . 'mm',
                'lens_width' => (48 + rand(0, 10)) . 'mm',
                'lens_height' => (35 + rand(0, 15)) . 'mm',
                'bridge_width' => (16 + rand(0, 6)) . 'mm',
                'temple_length' => (135 + rand(0, 15)) . 'mm',
                'weight' => rand(15, 35),
            ]);

            // Add images
            for ($j = 0; $j < 4; $j++) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'url' => $images[($i + $j) % count($images)],
                    'alt_text' => $product->name,
                    'sort_order' => $j,
                    'is_primary' => $j === 0,
                ]);
            }
        }

        $this->command->info('✅ Seeded: 2 users, 4 categories, 5 brands, 3 coupons, 120 products with images');
    }
}
