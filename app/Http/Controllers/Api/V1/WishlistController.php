<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class WishlistController extends Controller
{
    /**
     * Get the authenticated user's wishlist.
     */
    public function index(Request $request): JsonResponse
    {
        $wishlist = Product::whereIn('id',
            DB::table('wishlists')->where('user_id', $request->user()->id)->pluck('product_id')
        )->with(['primaryImage', 'brand'])->get();

        return response()->json(['success' => true, 'data' => $wishlist]);
    }

    /**
     * Add a product to the wishlist.
     */
    public function store(Request $request, $productId): JsonResponse
    {
        DB::table('wishlists')->insertOrIgnore([
            'user_id' => $request->user()->id,
            'product_id' => $productId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Added to wishlist']);
    }

    /**
     * Remove a product from the wishlist.
     */
    public function destroy(Request $request, $productId): JsonResponse
    {
        DB::table('wishlists')
            ->where('user_id', $request->user()->id)
            ->where('product_id', $productId)
            ->delete();

        return response()->json(['success' => true, 'message' => 'Removed from wishlist']);
    }
}
