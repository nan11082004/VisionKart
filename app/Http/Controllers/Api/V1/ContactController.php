<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ContactController extends Controller
{
    /** Store a contact form submission (public — no auth required) */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'    => 'required|string|max:100',
            'email'   => 'required|email|max:150',
            'phone'   => 'nullable|string|max:15',
            'subject' => 'nullable|string|max:200',
            'message' => 'required|string|max:2000',
        ]);

        $contact = ContactMessage::create([
            ...$data,
            'user_id' => $request->user()?->id,  // null if guest
            'status'  => 'new',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thank you! We will get back to you shortly.',
            'data'    => $contact,
        ], 201);
    }
}
