<?php

namespace App\Enums;

enum UserRole: string
{
    case Administrator = 'Administrator';
    case Editor = 'Editor';
    case Moderator = 'Moderator';
    case User = 'User';
}