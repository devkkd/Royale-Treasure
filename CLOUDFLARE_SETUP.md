# Cloudflare Images - Complete Setup Guide

## ⚡ 5-Minute Setup Process

### Step 1: Create Cloudflare Account
1. Go to https://dash.cloudflare.com
2. Sign up or login
3. Add your domain or use free tier

### Step 2: Enable Cloudflare Images
1. In Cloudflare dashboard, go to **Images**
2. Click **Enable** (if not already enabled)
3. You'll see your **Account ID** (save this!)

### Step 3: Create API Token
1. Go to **Account Settings** → **API Tokens**
2. Click **Create Token**
3. Use template: **Edit Cloudflare Images**
4. Click **Create Token**
5. Copy the token (you'll only see it once!)

### Step 4: Add to .env.local
```bash
# .env.local
CLOUDFLARE_ACCOUNT_ID=your_account_id_here
CLOUDFLARE_API_TOKEN=your_api_token_here
```

**Example:**
```
CLOUDFLARE_ACCOUNT_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5
CLOUDFLARE_API_TOKEN=v1.0_abc123xyz789...
```

### Step 5: Test Upload
1. Restart dev server: `npm run dev`
2. Go to `/admin/products`
3. Click "Add Product"
4. Try uploading an image
5. ✅ Should work!

---

## 📝 Finding Your Credentials

### Account ID Location:
```
Cloudflare Dashboard 
  → Images 
  → Look for "Account ID" in the overview
```

### API Token:
```
Cloudflare Dashboard 
  → Account Settings 
  → API Tokens 
  → Create new token
```

---

## ✅ Verification Checklist

After setup, verify:

- [ ] `.env.local` has both credentials
- [ ] Server restarted after adding credentials
- [ ] Can access `/admin/products`
- [ ] Image upload button appears
- [ ] Image uploads successfully
- [ ] Image URL appears in form

---

## 🐛 Troubleshooting

### "Cloudflare not configured"
- Check `.env.local` for typos
- Restart dev server
- Verify credentials in dashboard

### "Invalid Cloudflare credentials"
- API token might be expired
- Account ID might be wrong
- Try creating new token

### "Upload failed"
- Check image size (max 10MB)
- Check image format (JPEG, PNG, WebP)
- Try different image

### "403 Forbidden"
- API token doesn't have permission
- Create token using correct template
- Regenerate token if needed

---

## 💡 How It Works

```
1. Admin selects image in modal
   ↓
2. Browser requests signed URL from /api/upload
   ↓
3. Backend calls Cloudflare API
   ↓
4. Cloudflare returns upload URL
   ↓
5. Browser uploads directly to Cloudflare
   ↓
6. Cloudflare returns image URL
   ↓
7. URL saved in product database
   ↓
8. Image displays instantly globally! 🚀
```

---

## 🔐 Security Notes

- **Never commit .env.local** - Add to .gitignore
- **API Token is secret** - Don't share it
- **Credentials in production** - Use Cloudflare environment variables
- **CORS is handled** - Upload URL is single-use

---

## 📊 Pricing

- **Free tier**: 100,000 images/month
- **Pro/Business**: $0.20 per image
- **Unlimited bandwidth**
- **Automatic optimization**

---

## 🎯 Next Steps

1. ✅ Complete setup above
2. ✅ Test image upload
3. ✅ Create products with images
4. ✅ Deploy to production
5. ✅ Update production env vars

---

## 📞 Support

- Cloudflare Docs: https://developers.cloudflare.com/images/
- API Reference: https://api.cloudflare.com/#image-upload-url-create
- Community: https://community.cloudflare.com
