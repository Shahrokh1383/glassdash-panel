<?php

namespace Database\Seeders;

use App\Models\Order;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Seed 400 orders to match the requested range.
        // Each order randomly picks an existing user and (mostly) product.
        Order::factory()
            ->count(400)
            ->create();
    }
}