# Royale Treasure Admin Backend - MVC Architecture

## Folder Structure

```
backend/
├── models/           # Database models & data layer
│   └── Admin.js     # Admin model (CRUD operations)
├── controllers/      # Business logic
│   └── authController.js  # Authentication logic
├── routes/           # API routes
│   └── admin/
│       └── authRoutes.js  # Auth endpoints
└── README.md        # This file
```

## Architecture Overview

This backend follows the MVC (Model-View-Controller) pattern:

### **Models** (`models/`)
- Handle all database operations
- Manage data persistence (currently using JSON files)
- Provide CRUD operations

**Admin.js**
- `findByEmail(email)` - Find admin by email
- `findById(id)` - Find admin by ID
- `getAll()` - Get all admins
- `create(adminData)` - Create new admin
- `update(id, updateData)` - Update admin
- `delete(id)` - Delete admin

### **Controllers** (`controllers/`)
- Contain business logic
- Validate data
- Interact with models
- Return formatted responses

**authController.js**
- `login(email, password)` - Authenticate admin
- `verifyToken(token)` - Verify JWT token
- `getStats()` - Get dashboard stats

### **Routes** (`routes/`)
- API endpoints
- Request/response handling
- Middleware integration

**Admin Routes**
- `POST /api/admin/login` - Login endpoint
- `GET /api/admin/verify` - Token verification
- `GET /api/admin/stats` - Dashboard stats

## API Endpoints

### Auth Endpoints

#### 1. Login
**POST** `/api/admin/login`

Request:
```json
{
  "email": "admin@royaletreasure.com",
  "password": "admin@123"
}
```

Response:
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@royaletreasure.com"
  }
}
```

#### 2. Verify Token
**GET** `/api/admin/verify`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@royaletreasure.com"
  }
}
```

#### 3. Get Stats
**GET** `/api/admin/stats`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "products": 24,
  "orders": 156,
  "users": 342,
  "revenue": 12500
}
```

### Product Endpoints

#### 1. Get All Products
**GET** `/api/admin/products`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
[
  {
    "id": 1,
    "name": "The Marquee Dining Hall",
    "slug": "the-marquee-dining-hall",
    "category": "Heritage Furniture",
    "subcategory": "Event Dining",
    "tagline": "A Celebration of Gathering",
    "description": "...",
    "period": "To be confirmed",
    "material": "Wood",
    "origin": "India",
    "priceRange": {
      "min": 120000,
      "max": 350000,
      "currency": "INR"
    },
    "mainImage": "/images/products/1.png",
    "images": [...],
    "dimensions": {
      "length": "...",
      "width": "...",
      "height": "..."
    },
    "condition": "Excellent",
    "featured": true,
    "createdAt": "2026-11-02T...",
    "updatedAt": "2026-11-02T..."
  }
]
```

#### 2. Get Single Product
**GET** `/api/admin/products/[id]`

#### 3. Create Product
**POST** `/api/admin/products`

Request:
```json
{
  "name": "Product Name",
  "category": "Heritage Furniture",
  "subcategory": "Event Dining",
  "tagline": "Short description",
  "description": "Long description...",
  "period": "19th Century",
  "material": "Wood",
  "origin": "India",
  "priceRange": {
    "min": 50000,
    "max": 150000,
    "currency": "INR"
  },
  "mainImage": "/images/products/1.png",
  "dimensions": {
    "length": "100cm",
    "width": "80cm",
    "height": "120cm"
  },
  "condition": "Excellent",
  "featured": true
}
```

#### 4. Update Product
**PUT** `/api/admin/products/[id]`

Request: Same as Create (partial update supported)

#### 5. Delete Product
**DELETE** `/api/admin/products/[id]`

## Default Admin Credentials

- **Email**: admin@royaletreasure.com
- **Password**: admin@123

> ⚠️ Change these credentials in production!

## Data Storage

Admin data is stored in `data/admins.json`:

```json
[
  {
    "id": 1,
    "name": "Admin",
    "email": "admin@royaletreasure.com",
    "password": "admin@123"
  }
]
```

## Security Notes

### Current Implementation (Development)
- Passwords stored as plain text (NOT secure)
- JWT uses a simple string secret
- No HTTPS requirement in development

### Production Recommendations
1. **Password Hashing**: Use bcrypt to hash passwords
2. **JWT Secret**: Use a strong, random secret from environment
3. **HTTPS**: Always use HTTPS in production
4. **Database**: Replace JSON files with MongoDB or PostgreSQL
5. **Rate Limiting**: Add rate limiting to login endpoint
6. **CORS**: Configure proper CORS policies
7. **SQL Injection**: Use parameterized queries if switching to SQL DB

## How to Extend

### Adding a New Model
1. Create `src/backend/models/YourModel.js`
2. Export object with CRUD methods
3. Use in controller

Example:
```javascript
// models/Product.js
export const ProductModel = {
  getAll: () => { /* ... */ },
  findById: (id) => { /* ... */ },
  create: (data) => { /* ... */ },
  update: (id, data) => { /* ... */ },
  delete: (id) => { /* ... */ },
};
```

### Adding a New Controller
1. Create `src/backend/controllers/yourController.js`
2. Import models and add business logic
3. Export controller object

Example:
```javascript
// controllers/productController.js
import { ProductModel } from "@/backend/models/Product";

export const productController = {
  getAllProducts: () => { /* ... */ },
  // ... more methods
};
```

### Adding New Routes
1. Create API route in `src/app/api/`
2. Import controller
3. Export GET/POST/PUT/DELETE handlers

Example:
```javascript
// app/api/admin/products/route.js
import { productController } from "@/backend/controllers/productController";

export async function GET(req) {
  // Handle GET request
}
```

## Environment Variables

Add to `.env.local`:
```
JWT_SECRET=your-secret-key-here
```

## Testing

### Test Login
```bash
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@royaletreasure.com","password":"admin@123"}'
```

### Test Verify
```bash
curl http://localhost:3000/api/admin/verify \
  -H "Authorization: Bearer <your-token>"
```

## Development

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Visit: `http://localhost:3000/admin/login`
4. Use default credentials to login

## Notes

- All data operations currently use JSON files
- JWT tokens expire after 24 hours
- Sidebar menu items can be customized in `AdminLayout.jsx`
- Theme colors are from `globals.css` CSS variables
