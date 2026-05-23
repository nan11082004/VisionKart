<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Waitlist;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class WaitlistController extends Controller
{
    /**
     * Get all waitlist emails (latest first).
     */
    public function index(): JsonResponse
    {
        try {
            $entries = Waitlist::orderBy('joined_at', 'desc')->get(['email', 'joined_at']);

            return response()->json([
                'success' => true,
                'data'    => $entries,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Could not fetch waitlist.',
            ], 503);
        }
    }

    /**
     * Add an email to the waitlist.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        $email = strtolower(trim($validated['email']));

        try {
            // Check duplicate
            if (Waitlist::where('email', $email)->exists()) {
                return response()->json([
                    'success'   => false,
                    'duplicate' => true,
                    'message'   => 'This email is already on the list.',
                ], 422);
            }

            $entry = Waitlist::create([
                'email'     => $email,
                'joined_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => "You're on the list!",
                'data'    => [
                    'email'     => $entry->email,
                    'joined_at' => $entry->joined_at,
                ],
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Could not save. Please try again.',
            ], 503);
        }
    }
}
