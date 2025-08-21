<?php

namespace App\Enums;

enum BoxSizeStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';
    case Shipped = 'shipped';
}
