-- service_requests jadvaliga customer_address ustunini qo'shish
ALTER TABLE service_requests 
ADD COLUMN IF NOT EXISTS customer_address TEXT;

-- Agar ustun allaqachon mavjud bo'lsa, uni NOT NULL qilish
-- (Avval mavjud qatorlar uchun default qiymat berish kerak)
UPDATE service_requests 
SET customer_address = 'Manzil kiritilmagan' 
WHERE customer_address IS NULL;

-- Endi ustunni NOT NULL qilish mumkin
ALTER TABLE service_requests 
ALTER COLUMN customer_address SET NOT NULL;

-- Indeks qo'shish (agar kerak bo'lsa)
CREATE INDEX IF NOT EXISTS idx_service_requests_address ON service_requests (customer_address);
