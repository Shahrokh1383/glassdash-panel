<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Customizable role distribution.
     *
     * Define how many users you want for each role.
     * Total number of users will be the sum of these values.
     * You can add or remove roles as needed; the seeder will create them accordingly.
     */
    protected array $roleDistribution = [
        UserRole::Administrator->value => 20,   // 20 Administrators
        UserRole::Editor->value        => 80,   // 80 Editors
        UserRole::Moderator->value     => 100,  // 100 Moderators
        UserRole::User->value          => 300,  // 300 Regular Users
        // Example: if you want an additional custom role, just add it here
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $totalUsers = 0;

        foreach ($this->roleDistribution as $roleValue => $count) {
            // Convert string to enum case for safer usage
            $role = UserRole::from($roleValue);
            
            User::factory()
                ->count($count)
                ->withRole($role)
                ->create();
            
            $totalUsers += $count;
        }

        $this->command?->info("Created {$totalUsers} users with customized role distribution.");
    }
}