# Admin Panel Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Access Admin Panel
- **URL**: http://localhost:3000/admin/login
- **Email**: admin@royaletreasure.com
- **Password**: admin@123

## Project Structure

### Frontend (Theme-Matched)
```
src/
├── app/
│   └── admin/
│       ├── page.jsx              # Root redirect
│       ├── login/page.jsx        # Login page
│       ├── dashboard/page.jsx    # Dashboard
│       ├── products/page.jsx     # Products management
│       ├── orders/page.jsx       # Orders management
│       ├── users/page.jsx        # Users management
│       └── settings/page.jsx     # Settings
└── components/
    ├── AdminLayout.jsx           # Layout with sidebar
    └── admin/
        └── DashboardContent.jsx  # Dashboard cards
```

### Backend (MVC Pattern)
```
src/backend/
├── models/
│   └── Admin.js                  # Admin model (data layer)
├── controllers/
│   └── authController.js         # Business logic
├── routes/
│   └── admin/
│       └── authRoutes.js         # Route definitions
└── README.md                     # Documentation
```

### API Routes
```
src/app/api/admin/
├── login/route.js                # POST /api/admin/login
├── verify/route.js               # GET /api/admin/verify
└── stats/route.js                # GET /api/admin/stats
```

## Features

✅ **Admin Login** - Secure authentication with JWT
✅ **Dashboard** - Overview with stats cards
✅ **Sidebar Navigation** - Collapsible menu with icons
✅ **Theme Matching** - Uses royale Treasure color scheme
✅ **Protected Routes** - Token-based access control
✅ **Session Management** - LocalStorage for auth tokens
✅ **Responsive Design** - Works on desktop and tablet

## Theme Integration

All components use CSS variables from `globals.css`:

```css
--color-royale: #651a1a          /* Maroon */
--color-royale-gold: #b5651d     /* Orange/Gold */
--color-royale-cream: #f2ede8    /* Cream background */
--color-royale-brown: #3a2a1a    /* Dark brown */
```

**Result**: Admin panel perfectly matches the website theme!

## MVC Architecture Explained

### Model (Admin.js)
Handles database operations:
```javascript
AdminModel.findByEmail("admin@royaletreasure.com")
AdminModel.getAll()
AdminModel.create({name, email, password})
```

### Controller (authController.js)
Contains business logic:
```javascript
authController.login(email, password)
authController.verifyToken(token)
authController.getStats()
```

### Routes (API endpoints)
Connects frontend to backend:
```javascript
POST /api/admin/login      → authController.login()
GET /api/admin/verify      → authController.verifyToken()
GET /api/admin/stats       → authController.getStats()
```

## Default Credentials

| Field | Value |
|-------|-------|
| Email | admin@royaletreasure.com |
| Password | admin@123 |

> ⚠️ Change these in production!

## Environment Setup

Add to `.env.local`:
```
JWT_SECRET=royale-treasure-admin-secret-key-change-in-production-123456
```

## How It Works

### 1. User Logs In
- User enters email & password
- Frontend sends POST to `/api/admin/login`
- Backend validates credentials
- Server returns JWT token

### 2. Frontend Stores Token
- Token saved to localStorage
- Sent with every authenticated request

### 3. Protected Routes Check Token
- Dashboard checks for valid token
- If invalid/missing, redirects to login
- If valid, displays protected content

### 4. Auto-Redirect
- Visiting `/admin` checks token
- If logged in → redirects to dashboard
- If not → redirects to login

## File Storage

Admin data stored in `data/admins.json`:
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

## Next Steps

### To Add More Admins
Edit `data/admins.json`:
```json
[
  { "id": 1, "name": "Admin", "email": "admin@royaletreasure.com", "password": "admin@123" },
  { "id": 2, "name": "Manager", "email": "manager@royaletreasure.com", "password": "pass123" }
]
```

### To Connect Real Database
1. Install DB driver (MongoDB, PostgreSQL, etc.)
2. Update `models/Admin.js` to use DB queries
3. No need to change controllers or routes!

### To Enhance Security
1. Add password hashing (bcrypt)
2. Use strong JWT secret
3. Add rate limiting
4. Implement 2FA
5. Use HTTPS in production

## Troubleshooting

### "Login failed" Error
- Check email/password in `data/admins.json`
- Verify `.env.local` has `JWT_SECRET`

### Token Expired
- Clear localStorage: `localStorage.clear()`
- Login again

### Can't Access Admin Pages
- Make sure you're logged in
- Check if token is in localStorage
- Clear browser cache and try again

## Production Checklist

- [ ] Change default admin credentials
- [ ] Use strong JWT_SECRET in environment
- [ ] Add password hashing (bcrypt)
- [ ] Switch to real database (MongoDB/PostgreSQL)
- [ ] Add rate limiting
- [ ] Implement HTTPS
- [ ] Add error logging
- [ ] Set up monitoring
- [ ] Configure backups

## Support

For issues or questions about the admin panel, check:
1. `src/backend/README.md` - Backend documentation
2. `.env.local` - Environment variables
3. Browser console - Error messages

---

**Last Updated**: November 2026
**Status**: ✅ Ready for Development
