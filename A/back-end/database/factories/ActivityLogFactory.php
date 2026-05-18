<?php

namespace Database\Factories;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ActivityLog>
 */
class ActivityLogFactory extends Factory
{
    protected $model = ActivityLog::class;

    // Activity types consistent with the dashboard service
    private const TYPES = [
        'user_registered',
        'order_created',
        'order_updated',
        'page_viewed',
        'profile_updated',
    ];

    public function definition(): array
    {
        $type = fake()->randomElement(self::TYPES);

        return [
            'user_id'     => User::inRandomOrder()->value('id') ?? User::factory(),
            'type'        => $type,
            'description' => $this->descriptionForType($type),
            'created_at'  => fake()->dateTimeBetween('-6 months', 'now'),
        ];
    }

    protected function descriptionForType(string $type): string
    {
        return match ($type) {
            'user_registered' => 'New user ' . fake()->name() . ' registered.',
            'order_created'   => 'Order #' . fake()->numberBetween(100, 999) . ' created.',
            'order_updated'   => 'Order #' . fake()->numberBetween(100, 999) . ' status changed to ' . fake()->randomElement(['processing', 'completed']) . '.',
            'page_viewed'     => 'Page ' . fake()->url() . ' viewed.',
            'profile_updated' => 'User ' . fake()->name() . ' updated their profile.',
            default           => fake()->sentence(),
        };
    }
}