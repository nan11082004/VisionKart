<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    /**
     * List user's orders.
     */
    public function index(Request $request): JsonResponse
    {
        $orders = Order::where('user_id', $request->user()->id)
            ->with(['items.product.primaryImage', 'payment'])
            ->latest()
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $orders->items(),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    /**
     * Create a new order.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required',
            'items.*.product_name' => 'required|string',
            'items.*.price' => 'required|numeric',
            'items.*.quantity' => 'required|integer|min:1',
            'shipping_address' => 'required|array',
            'shipping_address.first_name' => 'required|string',
            'shipping_address.last_name' => 'required|string',
            'shipping_address.phone' => 'required|string',
            'shipping_address.address' => 'required|string',
            'shipping_address.city' => 'required|string',
            'shipping_address.state' => 'required|string',
            'shipping_address.pincode' => 'required|string',
            'payment_method' => 'required|in:razorpay,stripe,cod',
            'coupon_code' => 'nullable|string',
        ]);

        $subtotal = 0;
        $orderItems = [];

        foreach ($validated['items'] as $item) {
            $itemTotal = $item['price'] * $item['quantity'];
            $subtotal += $itemTotal;

            $orderItems[] = [
                'product_id' => $item['product_id'],
                'product_name' => $item['product_name'],
                'price' => $item['price'],
                'quantity' => $item['quantity'],
                'total' => $itemTotal,
            ];
        }

        $discount = 0;
        $shipping = $subtotal >= 1500 ? 0 : 99;
        $tax = round($subtotal * 0.18, 2); // 18% GST
        $total = $subtotal - $discount + $shipping + $tax;

        $order = Order::create([
            'order_number' => Order::generateOrderNumber(),
            'user_id' => $request->user()?->id ?? null,
            'status' => 'pending',
            'subtotal' => $subtotal,
            'discount' => $discount,
            'shipping_cost' => $shipping,
            'tax' => $tax,
            'total' => $total,
            'shipping_address' => $validated['shipping_address'],
        ]);

        foreach ($orderItems as $item) {
            $order->items()->create($item);
        }

        // Create payment record
        Payment::create([
            'order_id' => $order->id,
            'payment_method' => $validated['payment_method'],
            'amount' => $total,
            'status' => $validated['payment_method'] === 'cod' ? 'pending' : 'completed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Order placed successfully',
            'data' => $order->load(['items.product', 'payment']),
        ], 201);
    }

    /**
     * Get a single order.
     */
    public function show(Request $request, string $orderNumber): JsonResponse
    {
        $order = Order::where('order_number', $orderNumber)
            ->where('user_id', $request->user()->id)
            ->with(['items.product.primaryImage', 'payment'])
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }
}
