<?php

namespace App\Services;

use Symfony\Component\HttpFoundation\StreamedResponse;

class UserExportService
{
    public function __construct(private UserService $userService) {}

    public function downloadCsv(): StreamedResponse
    {
        $generator = $this->userService->exportUsers();

        return response()->streamDownload(function () use ($generator) {
            $handle = fopen('php://output', 'w');

            foreach ($generator as $row) {
                fputcsv($handle, $row);
            }

            fclose($handle);
        }, 'users_export_' . now()->format('Ymd_His') . '.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}