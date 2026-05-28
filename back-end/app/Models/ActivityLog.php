<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\User;


class ActivityLog extends Model
{
    use HasFactory;

    public $timestamps = false;  // only created_at, no updated_at

    protected $fillable = ['user_id', 'type', 'description', 'created_at'];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}