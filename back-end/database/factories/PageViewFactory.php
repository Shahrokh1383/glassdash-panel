<?php

namespace Database\Factories;

use App\Models\PageView;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PageView>
 */
class PageViewFactory extends Factory
{
    protected $model = PageView::class;

    private const PAGES = [
        '/',
        '/login',
        '/register',
        '/dashboard',
        '/products',
        '/orders',
    ];

    private const DEVICES   = ['desktop', 'mobile', 'tablet', null];
    private const BROWSERS  = ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera', null];
    private const COUNTRIES = ['US', 'DE', 'IR', 'UK', 'FR', 'CA', null];

    public function definition(): array
    {
        $isLogged = fake()->boolean(60);
        $userId   = $isLogged
                    ? (User::inRandomOrder()->value('id') ?? User::factory())
                    : null;

        return [
            'page_url'   => fake()->randomElement(self::PAGES),
            'session_id' => fake()->uuid(),
            'user_id'    => $userId,
            'device'     => fake()->randomElement(self::DEVICES),
            'browser'    => fake()->randomElement(self::BROWSERS),
            'country'    => fake()->randomElement(self::COUNTRIES),
            'visited_at' => fake()->dateTimeBetween('-3 months', 'now'),
        ];
    }
}