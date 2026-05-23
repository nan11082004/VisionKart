<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    /**
     * List products with filters, sorting, and pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['category', 'brand', 'primaryImage', 'images'])
            ->active()
            ->filter($request->only([
                'category', 'brand', 'gender', 'shape',
                'material', 'color', 'min_price', 'max_price', 'search',
            ]))
            ->sort($request->get('sort'));

        $perPage = min($request->get('per_page', 12), 50);
        $products = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $products->items(),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    /**
     * Get a single product by slug.
     */
    public function show(string $slug): JsonResponse
    {
        $product = Product::with(['category', 'brand', 'images', 'variants', 'reviews' => function ($q) {
            $q->where('is_approved', true)->latest()->limit(10);
        }, 'reviews.user'])
            ->where('slug', $slug)
            ->active()
            ->firstOrFail();

        $related = Product::where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->active()
            ->with(['primaryImage', 'brand'])
            ->limit(4)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $product,
            'related' => $related,
        ]);
    }

    /**
     * Featured products for homepage.
     */
    public function featured(): JsonResponse
    {
        $featured = Product::with(['primaryImage', 'brand'])
            ->active()
            ->featured()
            ->limit(8)
            ->get();

        $newArrivals = Product::with(['primaryImage', 'brand'])
            ->active()
            ->where('is_new_arrival', true)
            ->latest()
            ->limit(8)
            ->get();

        $bestsellers = Product::with(['primaryImage', 'brand'])
            ->active()
            ->where('is_bestseller', true)
            ->limit(8)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'featured' => $featured,
                'new_arrivals' => $newArrivals,
                'bestsellers' => $bestsellers,
            ],
        ]);
    }

    /**
     * Search products.
     */
    public function search(Request $request): JsonResponse
    {
        $query = $request->get('q', '');

        if (strlen($query) < 2) {
            return response()->json(['success' => true, 'data' => []]);
        }

        $products = Product::with(['primaryImage', 'brand'])
            ->active()
            ->where(function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                  ->orWhereHas('brand', fn($b) => $b->where('name', 'like', "%{$query}%"))
                  ->orWhere('frame_shape', 'like', "%{$query}%")
                  ->orWhere('frame_material', 'like', "%{$query}%");
            })
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }
}
