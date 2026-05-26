<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class DomainConfigController extends Controller
{
    public function index(): JsonResponse
    {
        $path = storage_path('public/domain_config.json');

        if (!file_exists($path)) {
            return response()->json([
                'success' => false,
                'code' => 404,
                'message' => 'Config file not found',
            ], 404);
        }

        $content = file_get_contents($path);
        $data = json_decode($content, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            return response()->json([
                'success' => false,
                'code' => 500,
                'message' => 'Invalid config JSON',
            ], 500);
        }

        return response()->json($data);
    }
}
