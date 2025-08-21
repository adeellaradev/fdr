# FDR - Laravel React Application

A Laravel application with React frontend using Inertia.js, featuring Shopify integration and multi-company support.

## Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18+ and npm
- SQLite (default) or MySQL/PostgreSQL

## Local Setup

### 1. Clone the Repository

```bash
git clone [repository-url]
cd fdr
```

### 2. Install Dependencies

Install PHP dependencies:
```bash
composer install
```

Install Node.js dependencies:
```bash
npm install
```

### 3. Environment Configuration

Copy the environment file:
```bash
cp .env.example .env
```

Generate application key:
```bash
php artisan key:generate
```

### 4. Database Setup

The project uses SQLite by default. Create the database file:
```bash
touch database/database.sqlite
```

Run migrations:
```bash
php artisan migrate
```

Seed the database (optional):
```bash
php artisan db:seed
```

### 5. Storage Setup

Create storage symlink:
```bash
php artisan storage:link
```

### 6. Development Server

Alternatively, start services individually:

Laravel server:
```bash
php artisan serve
```

Frontend development server:
```bash
npm run dev
```

Queue worker:
```bash
php artisan queue:work
```

This will start:
- Laravel development server (http://localhost:8000)
- Queue worker
- Application logs
- Vite development server

## Available Scripts

### PHP/Laravel Scripts
```bash
composer run dev          # Start all development services
composer run test         # Run PHP tests
php artisan test          # Alternative test command
```

### Node.js Scripts
```bash
npm run dev              # Start Vite development server
npm run build            # Build for production
```

## Project Structure

- `app/` - Laravel application code
- `resources/js/` - React frontend code
- `resources/css/` - Stylesheets
- `database/` - Migrations, seeders, and SQLite database
- `routes/` - Application routes
- `config/` - Configuration files
- `tests/` - Test files

## Configuration

### Shopify Integration

Update the Shopify configuration in `.env`:
```env
SHOPIFY_SHOP_DOMAIN=your-shop.myshopify.com
SHOPIFY_API_KEY=your-api-key
SHOPIFY_API_PASSWORD=your-api-password
SHOPIFY_API_SECRET=your-api-secret
```

### Database

To use MySQL/PostgreSQL instead of SQLite, update the database configuration in `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

### Mail Configuration

Configure mail settings for email notifications:
```env
MAIL_MAILER=smtp
MAIL_HOST=your-smtp-host
MAIL_PORT=587
MAIL_USERNAME=your-email
MAIL_PASSWORD=your-password
MAIL_FROM_ADDRESS=noreply@yourapp.com
```

## Testing

Run PHP tests:
```bash
php artisan test
# or
composer run test
```

The project uses Pest for testing with features including:
- Authentication tests
- Dashboard functionality tests
- Settings management tests

## Production Deployment

1. Install dependencies:
```bash
composer install --optimize-autoloader --no-dev
npm ci
```

2. Build assets:
```bash
npm run build
```

3. Configure environment:
```bash
cp .env.example .env
# Update .env with production values
php artisan key:generate
```

4. Set up database:
```bash
php artisan migrate --force
```

5. Optimize application:
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## Features

- **Multi-company Support**: Multiple companies with user management
- **Shopify Integration**: Product, order, and inventory synchronization
- **Role-based Permissions**: User roles and permissions system
- **Media Management**: File upload and media library
- **Modern UI**: React with Tailwind CSS and Radix UI components
- **Real-time Updates**: Queue-based background processing
- **Responsive Design**: Mobile-friendly interface

## Troubleshooting

### Common Issues

1. **Permission errors**: Ensure storage and bootstrap/cache directories are writable
2. **Database connection**: Check your database configuration in `.env`
3. **Node modules**: Try `rm -rf node_modules && npm install`
4. **PHP dependencies**: Try `composer install --no-cache`

### Logs

Application logs are stored in `storage/logs/laravel.log`

View logs in real-time:
```bash
php artisan pail
```

## Contributing

1. Follow the existing code style
2. Run tests before submitting changes
3. Use proper commit messages
4. Update documentation as needed
