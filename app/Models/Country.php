<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;

class Country extends Model
{
    #[Scope]
    public function active($query)
    {
        return $query->where('status', 'active');
    }
}
