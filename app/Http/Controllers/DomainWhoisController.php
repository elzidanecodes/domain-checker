<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DomainWhoisController extends Controller
{
    public function check(Request $request): JsonResponse
    {
        $request->validate([
            'domain' => 'required|string|max:255',
        ]);

        $domain = $request->input('domain');

        try {
            $response = Http::withHeaders([
                'X-WHOIS-AUTH' => 'RMD5fgD2JH8XhCIJ',
                'Content-Type' => 'application/json',
            ])
            ->timeout(15)
            ->post('https://dev-whois.jagoanhosting.com/api/v2/whois', [
                'domain' => $domain,
            ]);

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('WHOIS API Error', [
                'domain' => $domain,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to check domain availability',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
