<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use JsonException;

class DomainConfigController extends Controller
{
    public function index(): JsonResponse
    {
        $path = storage_path('app/domain_config.json');

        if (! is_file($path)) {
            return response()->json([
                'success' => false,
                'code' => 404,
                'message' => 'Config file not found',
            ], 404);
        }

        if (! is_readable($path)) {
            return response()->json([
                'success' => false,
                'code' => 500,
                'message' => 'Config file is not readable',
            ], 500);
        }

        $content = file_get_contents($path);

        if ($content === false) {
            return response()->json([
                'success' => false,
                'code' => 500,
                'message' => 'Failed to read config file',
            ], 500);
        }

        try {
            $data = json_decode($this->stripUtf8Bom($content), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return response()->json([
                'success' => false,
                'code' => 500,
                'message' => 'Invalid config JSON',
            ], 500);
        }

        if (! is_array($data)) {
            return response()->json([
                'success' => false,
                'code' => 500,
                'message' => 'Invalid config JSON',
            ], 500);
        }

        return response()->json($data);
    }

    private function stripUtf8Bom(string $content): string
    {
        return strncmp($content, "\xEF\xBB\xBF", 3) === 0 ? substr($content, 3) : $content;
    }
}
