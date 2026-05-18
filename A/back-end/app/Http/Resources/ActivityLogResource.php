<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'type' => $this->type,
            'description' => $this->description,
            'user' => $this->user ? [
                'name' => $this->user->name,
                'avatar' => $this->user->avatar,
            ] : null,
            'created_at' => $this->created_at->toISOString(),
        ];
    }
}