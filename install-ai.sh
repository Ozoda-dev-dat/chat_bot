#!/bin/bash

# AI SDK va kerakli paketlarni o'rnatish
npm install ai @ai-sdk/openai @ai-sdk/anthropic

# Environment variables uchun
npm install dotenv

echo "AI paketlar o'rnatildi!"
echo "Endi .env.local faylini yarating va API kalitlarini qo'shing:"
echo "OPENAI_API_KEY=your_openai_key"
echo "ANTHROPIC_API_KEY=your_anthropic_key"
