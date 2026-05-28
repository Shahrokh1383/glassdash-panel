<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $statuses = ['pending', 'processing', 'completed'];

        return [
            'user_id'    => User::inRandomOrder()->value('id') ?? User::factory(),
            'product_id' => fake()->boolean(80)
                            ? Product::inRandomOrder()->value('id')
                            : null, // 20% chance of null product
            'amount'     => fake()->randomFloat(2, 10, 1000),
            'status'     => fake()->randomElement($statuses),
            'created_at' => fake()->dateTimeBetween('-1 year', 'now'),
            'updated_at' => fn (array $attributes) => $attributes['created_at'],
        ];
    }

    /**
     * Indicate that the order has a null product.
     */
    public function withoutProduct(): static
    {
        return $this->state(fn (array $attributes) => [
            'product_id' => null,
        ]);
    }
}