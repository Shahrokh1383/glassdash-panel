<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create default users (as documented)
        /*
        User::factory()->create([
            'name'  => 'Admin',
            'email' => 'admin@example.com',
            'role'  => UserRole::Administrator->value,
        ]);

        User::factory()->create([
            'name'  => 'User',
            'email' => 'user@example.com',
            'role'  => UserRole::User->value,
        ]);
        */
        // Seed the rest of the users with the customized distribution
        $this->call(UserSeeder::class);
        $this->call(ProductSeeder::class);
        $this->call(OrderSeeder::class);
        $this->call(ActivityLogSeeder::class);
        $this->call(PageViewSeeder::class);
    }
}