CREATE TABLE IF NOT EXISTS chat_logs (
    id SERIAL PRIMARY KEY,
    user_name TEXT NOT NULL,
    user_phone TEXT NOT NULL,
    message_content TEXT NOT NULL,
    sender_type TEXT NOT NULL, -- 'user' or 'bot'
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Agar kerak bo'lsa, indekslar qo'shish
CREATE INDEX IF NOT EXISTS idx_chat_logs_user_phone ON chat_logs (user_phone);
CREATE INDEX IF NOT EXISTS idx_chat_logs_timestamp ON chat_logs (timestamp DESC);
