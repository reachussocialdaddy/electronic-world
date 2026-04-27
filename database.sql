-- Table for categories
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT,
    image TEXT,
    sequence INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for products
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    brand TEXT,
    category TEXT,
    price DECIMAL(10,2) NOT NULL,
    old_price DECIMAL(10,2),
    image TEXT,
    images JSONB DEFAULT '[]',
    description TEXT,
    additional_info TEXT,
    stock INTEGER DEFAULT 0,
    is_trending BOOLEAN DEFAULT false,
    specs JSONB DEFAULT '{}',
    related_product_ids JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for orders
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    phone TEXT,
    address TEXT,
    city TEXT,
    province TEXT,
    postal_code TEXT,
    country TEXT,
    delivery_method TEXT,
    total_amount DECIMAL(10,2) NOT NULL,
    items JSONB NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Table for dynamic site configuration
CREATE TABLE IF NOT EXISTS site_settings (
    id TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Policy for public read access
CREATE POLICY "Allow public read access" ON site_settings
    FOR SELECT USING (true);

-- Policy for admin full access
CREATE POLICY "Allow admin full access" ON site_settings
    FOR ALL USING (true); -- Adjust this for production security

-- Initial seed data
INSERT INTO site_settings (id, value)
VALUES ('general', '{
    "brand_name": "ELECTRONICS WORLD",
    "logo_url": "",
    "contact_phone": "905-673-2368",
    "contact_email": "info@cellmart.store",
    "address": "Unit #1E36,#1E37 and #1E38, 7215 Goreway Dr, Mississauga, ON L4T 2T9",
    "marquee_text": "ELECTRONIC WORLD YOUR SOLUTION FOR ALL YOUR GADGET NEEDS. ",
    "facebook_url": "#",
    "instagram_url": "#",
    "youtube_url": "#",
    "hero_slides": []
}')
ON CONFLICT (id) DO NOTHING;
