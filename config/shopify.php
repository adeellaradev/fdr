<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Shopify API Credentials
    |--------------------------------------------------------------------------
    |
    | These are used for OAuth authorization and API calls.
    |
    */

    'api_key' => env('SHOPIFY_API_KEY'),
    'api_secret' => env('SHOPIFY_API_SECRET'),

    /*
    |--------------------------------------------------------------------------
    | App Scopes
    |--------------------------------------------------------------------------
    |
    | These define the level of access your app is requesting.
    | Example: read_products, write_orders, read_customers
    |
    */

    'scopes' => env('SHOPIFY_SCOPES', 'read_products,write_products,
    read_locations,write_locations,
    read_orders,write_orders,
    read_inventory,write_inventory'),

    /*
    |--------------------------------------------------------------------------
    | OAuth Redirect URI
    |--------------------------------------------------------------------------
    |
    | Shopify will redirect to this URI after authorization.
    |
    */

    'redirect_uri' => env('SHOPIFY_REDIRECT_URI'),

];
