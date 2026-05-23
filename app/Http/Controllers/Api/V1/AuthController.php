<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Register a new user.
     */
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'     => 'required|string|min:2|max:255',
            'email'    => 'required|email',
            'phone'    => 'required|string|min:10',
            'password' => 'required|string|min:8|confirmed',
        ]);

        try {
            // Check duplicate email safely
            if (User::where('email', $validated['email'])->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'An account with this email already exists.',
                    'errors'  => ['email' => ['Email already taken.']],
                ], 422);
            }

            $user = User::create([
                'name'     => $validated['name'],
                'email'    => $validated['email'],
                'phone'    => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role'     => 'customer',
            ]);

            // Do NOT issue a token on registration — user must login explicitly
            return response()->json([
                'success' => true,
                'message' => 'Account created successfully. Please sign in.',
                'data'    => [
                    'user' => [
                        'id'    => $user->id,
                        'name'  => $user->name,
                        'email' => $user->email,
                    ],
                ],
            ], 201);

        } catch (\Exception $e) {
            // MongoDB / TLS unreachable — signal frontend to use local fallback
            return response()->json([
                'success' => false,
                'code'    => 'db_unavailable',
                'message' => 'Database temporarily unavailable. Saving locally.',
            ], 503);
        }
    }

    /**
     * Login user.
     */
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        try {
            if (!Auth::attempt($validated)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password.',
                    'errors'  => ['email' => ['The provided credentials are incorrect.']],
                ], 401);
            }

            $user  = Auth::user();
            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'data'    => [
                    'user'  => $user,
                    'token' => $token,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'code'    => 'db_unavailable',
                'message' => 'Database temporarily unavailable.',
            ], 503);
        }
    }

    /**
     * Get authenticated user.
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $request->user(),
        ]);
    }

    /**
     * Logout user.
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            $request->user()->currentAccessToken()->delete();
        } catch (\Exception $e) {
            // ignore DB errors on logout
        }

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
        ]);
    }

    /**
     * Update profile.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'  => 'sometimes|string|min:2|max:255',
            'phone' => 'sometimes|string',
        ]);

        try {
            $request->user()->update($validated);
            return response()->json([
                'success' => true,
                'message' => 'Profile updated',
                'data'    => $request->user()->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'code'    => 'db_unavailable',
                'message' => 'Could not save changes right now.',
            ], 503);
        }
    }
}
