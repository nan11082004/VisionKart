<?php

return [

  

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:5173',     // Vite dev server (localhost)
        'http://127.0.0.1:5173',    // Vite dev server (127.0.0.1)
        'http://localhost:3000',     // fallback
        'http://127.0.0.1:3000',    // fallback (127.0.0.1)
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
