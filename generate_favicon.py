from PIL import Image

# Open the logo image
logo_path = "public/logo.png"
img = Image.open(logo_path)

# Convert to RGB if it has alpha channel
if img.mode in ('RGBA', 'LA', 'P'):
    # Create white background
    background = Image.new('RGB', img.size, (242, 237, 232))  # royalee cream color
    if img.mode == 'P':
        img = img.convert('RGBA')
    background.paste(img, mask=img.split()[-1] if img.mode in ('RGBA', 'LA') else None)
    img = background

# Create favicon.ico
# Crop to square - take the center part with the emblem
width, height = img.size
size = min(width, height)
left = (width - size) // 2
top = (height - size) // 2
img_square = img.crop((left, top, left + size, top + size))

# Resize to favicon size
favicon_img = img_square.resize((32, 32), Image.Resampling.LANCZOS)

# Save as ico
favicon_path = "public/favicon.ico"
favicon_img.save(favicon_path, format='ICO')

print("✅ Favicon created successfully!")
print(f"📁 Saved to: {favicon_path}")
print("📐 Size: 32x32")
