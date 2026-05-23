<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ShippingAddress;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ShippingAddressController extends Controller
{
    /** List all saved addresses for the logged-in user */
    public function index(Request $request): JsonResponse
    {
        $addresses = ShippingAddress::where('user_id', $request->user()->id)
            ->orderByDesc('is_default')
            ->get();

        return response()->json(['success' => true, 'data' => $addresses]);
    }

    /** Save a new shipping address */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'label'        => 'nullable|string|max:50',
            'full_name'    => 'required|string|max:100',
            'phone'        => 'required|string|max:15',
            'address_line1'=> 'required|string|max:255',
            'address_line2'=> 'nullable|string|max:255',
            'city'         => 'required|string|max:100',
            'state'        => 'required|string|max:100',
            'pincode'      => 'required|string|max:10',
            'country'      => 'nullable|string|max:100',
            'is_default'   => 'boolean',
        ]);

        // If setting as default, clear previous default
        if (!empty($data['is_default'])) {
            ShippingAddress::where('user_id', $request->user()->id)
                ->update(['is_default' => false]);
        }

        $address = ShippingAddress::create([
            ...$data,
            'user_id' => $request->user()->id,
            'country' => $data['country'] ?? 'India',
        ]);

        return response()->json(['success' => true, 'data' => $address], 201);
    }

    /** Update an address */
    public function update(Request $request, string $id): JsonResponse
    {
        $address = ShippingAddress::where('_id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($request->boolean('is_default')) {
            ShippingAddress::where('user_id', $request->user()->id)
                ->update(['is_default' => false]);
        }

        $address->update($request->only([
            'label','full_name','phone','address_line1','address_line2',
            'city','state','pincode','country','is_default',
        ]));

        return response()->json(['success' => true, 'data' => $address]);
    }

    /** Delete an address */
    public function destroy(Request $request, string $id): JsonResponse
    {
        ShippingAddress::where('_id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail()
            ->delete();

        return response()->json(['success' => true, 'message' => 'Address deleted']);
    }
}
