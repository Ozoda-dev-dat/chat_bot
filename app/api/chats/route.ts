import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Telegram bot tokeni va chat ID si environment variables dan olinadi
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID

// Telegram ga xabar yuborish funksiyasi
async function sendToTelegram(userName: string, userPhone: string, message: string, sender: "user" | "bot") {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn("TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID o'rnatilmagan.")
    return
  }

  const messageText = `
*${sender === "user" ? "👤 Mijoz" : "🤖 Bot"} Xabari*
*Mijoz:* ${userName}
*Telefon:* ${userPhone}
*Xabar:* ${message}
*Vaqt:* ${new Date().toLocaleString("uz-UZ")}
`

  try {
    const telegramApiUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`
    const response = await fetch(telegramApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: messageText,
        parse_mode: "Markdown",
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error("Telegramga xabar yuborishda xatolik:", response.status, errorData)
    } else {
      console.log("Chat xabari Telegramga yuborildi.")
    }
  } catch (error) {
    console.error("Telegram API xatosi:", error)
  }
}

// MUHIM: DATABASE_URL environment variable orqali o'rnatilishi kerak.
// Masalan, .env.local faylida yoki Vercel loyiha sozlamalarida.
const sql = neon(process.env.DATABASE_URL!)

interface ChatLog {
  id: string
  userName: string
  userPhone: string
  message: string
  sender: "user" | "bot"
  timestamp: string
}

export async function POST(request: Request) {
  try {
    const { userName, userPhone, message, sender } = await request.json()

    // Ma'lumotlarni PostgreSQL ga INSERT qilish
    const result = await sql`
      INSERT INTO chat_logs (user_name, user_phone, message_content, sender_type)
      VALUES (${userName}, ${userPhone}, ${message}, ${sender})
      RETURNING id, user_name, user_phone, message_content, sender_type, timestamp;
    `

    const newLog = result[0] // Insert qilingan qatorni olish
    console.log("Yangi chat log PostgreSQL ga qo'shildi:", newLog)

    // Telegram ga xabar yuborish
    await sendToTelegram(userName, userPhone, message, sender)

    return NextResponse.json({ success: true, log: newLog })
  } catch (error) {
    console.error("PostgreSQL ga yozishda xatolik:", error)
    console.error("Xato tafsilotlari:", error.message, error.stack)
    return NextResponse.json({ success: false, message: "Ma'lumotlarni saqlashda xatolik yuz berdi." }, { status: 500 })
  }
}

export async function GET() {
  try {
    // Ma'lumotlarni PostgreSQL dan SELECT qilish
    const logs = await sql`
      SELECT id, user_name, user_phone, message_content, sender_type, timestamp
      FROM chat_logs
      ORDER BY timestamp DESC;
    `
    // Ma'lumotlar bazasidan kelgan nomlarni camelCase ga o'tkazish
    const formattedLogs: ChatLog[] = logs.map((log: any) => ({
      id: log.id.toString(),
      userName: log.user_name,
      userPhone: log.user_phone,
      message: log.message_content,
      sender: log.sender_type,
      timestamp: log.timestamp.toISOString(),
    }))

    console.log("Chat loglari PostgreSQL dan yuklandi. Jami loglar:", formattedLogs.length)
    return NextResponse.json(formattedLogs)
  } catch (error) {
    console.error("PostgreSQL dan o'qishda xatolik:", error)
    console.error("Xato tafsilotlari:", error.message, error.stack)
    return NextResponse.json({ success: false, message: "Ma'lumotlarni yuklashda xatolik yuz berdi." }, { status: 500 })
  }
}
