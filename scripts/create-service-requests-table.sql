CREATE TABLE IF NOT EXISTS service_requests (
    id SERIAL PRIMARY KEY,
    user_name TEXT NOT NULL,
    user_phone TEXT NOT NULL,
    problem_description TEXT NOT NULL,
    image_urls TEXT[] DEFAULT '{}',
    video_urls TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'new',
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Indekslar qo'shish
CREATE INDEX IF NOT EXISTS idx_service_requests_user_phone ON service_requests (user_phone);
CREATE INDEX IF NOT EXISTS idx_service_requests_timestamp ON service_requests (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_service_requests_status ON service_requests (status);
