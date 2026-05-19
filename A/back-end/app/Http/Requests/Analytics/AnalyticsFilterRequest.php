<?php

namespace App\Http\Requests\Analytics;

use Illuminate\Foundation\Http\FormRequest;

class AnalyticsFilterRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'range' => ['sometimes', 'string', 'in:7d,30d,90d'],
        ];
    }

    public function getRange(): string
    {
        return $this->validated('range', '30d');
    }
}