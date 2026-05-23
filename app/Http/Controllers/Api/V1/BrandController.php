<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;

class BrandController extends Controller
{
    /**
     * Get all active brands.
     */
    public function index(): JsonResponse
    {
        $brands = Brand::active()->get();

        return response()->json([
            'success' => true,
            'data' => $brands,
        ]);
    }
}
