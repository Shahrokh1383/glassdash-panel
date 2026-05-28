<?php

namespace App\Observers;

use App\Enums\ActivityLogType;
use App\Models\Order;
use App\Services\ActivityLogService;

class OrderActivityObserver
{
    public function __construct(private ActivityLogService $logger) {}

    /**
     * Handle the Order "created" event.
     */
    public function created(Order $order): void
    {
        $this->logger->log(
            ActivityLogType::ORDER_CREATED,
            "Order #{$order->id} created with amount \${$order->amount}.",
            $order->user
        );
    }
}