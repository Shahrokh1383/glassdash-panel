<?php

namespace App\Enums;

class ActivityLogType
{
    public const USER_REGISTERED        = 'user_registered';
    public const USER_LOGGED_IN         = 'user_logged_in';
    public const USER_LOGGED_OUT        = 'user_logged_out';
    public const USER_LOGIN_FAILED      = 'user_login_failed';
    public const PASSWORD_RESET_REQUESTED = 'password_reset_requested';
    public const PASSWORD_RESET         = 'password_reset';
    public const PROFILE_UPDATED        = 'profile_updated';
    public const ORDER_CREATED          = 'order_created';
    public const ADMIN_PAGE_VISITED = 'admin_page_visited';
}