<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Eye-Glass API Backend</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #0f172a;
            color: #f8fafc;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
        }
        .container {
            text-align: center;
            background: #1e293b;
            padding: 3rem;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
            max-width: 600px;
        }
        h1 {
            color: #38bdf8;
            margin-bottom: 0.5rem;
        }
        p {
            color: #94a3b8;
            margin-bottom: 2rem;
            line-height: 1.6;
        }
        .endpoints {
            text-align: left;
            background: #0f172a;
            padding: 1.5rem;
            border-radius: 8px;
            margin-bottom: 2rem;
        }
        .endpoints code {
            color: #a78bfa;
            display: block;
            margin-bottom: 0.5rem;
        }
        .btn {
            display: inline-block;
            background-color: #38bdf8;
            color: #0f172a;
            text-decoration: none;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            font-weight: bold;
            transition: background-color 0.3s;
        }
        .btn:hover {
            background-color: #7dd3fc;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Eye-Glass API Backend</h1>
        <p>This is the Laravel backend powering the Eye-Glass (VisionKart) application. It is operating strictly as an API server.</p>
        
        <div class="endpoints">
            <strong>Key API Endpoints:</strong>
            <code>GET /api/v1/products</code>
            <code>POST /api/v1/auth/login</code>
            <code>GET /api/v1/categories</code>
        </div>
        
        <a href="/api/v1/products" class="btn">View Products API</a>
    </div>
</body>
</html>
