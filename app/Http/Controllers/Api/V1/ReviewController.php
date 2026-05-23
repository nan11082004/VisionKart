<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ReviewController extends Controller
{
    /**
     * Store a new product review.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'body' => 'nullable|string',
        ]);

        $isVerifiedPurchase = OrderItem::whereHas('order', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->where('product_id', $validated['product_id'])->exists();

        $review = Review::create([
            ...$validated,
            'user_id' => $request->user()->id,
            'is_verified_purchase' => $isVerifiedPurchase,
        ]);

        return response()->json(['success' => true, 'data' => $review], 201);
    }
}
