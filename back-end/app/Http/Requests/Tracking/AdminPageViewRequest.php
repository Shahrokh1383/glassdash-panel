<?php

namespace App\Http\Requests\Tracking;

use Illuminate\Foundation\Http\FormRequest;

class AdminPageViewRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'page_url'   => ['required', 'string', 'max:2048'],
            'session_id' => ['required', 'string', 'max:255'],
            'device'     => ['nullable', 'string', 'max:50'],
            'browser'    => ['nullable', 'string', 'max:50'],
            'country'    => ['nullable', 'string', 'max:100'],
        ];
    }
}