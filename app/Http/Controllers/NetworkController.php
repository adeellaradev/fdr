<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class NetworkController extends Controller
{
    
    /*public function map()
    {
        return "This is network map Page"; // plain text response
    }*/
    
     public function map()
    {
        // load Inertia page called "Network/Map"
        return Inertia::render('Network/Map', [
            'message' => 'This is the Network Map Page Test Case',
        ]);
    }
}
