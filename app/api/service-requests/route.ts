import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

const sql = neon(process.env.DATABASE_URL!)

// Telegram bot tokeni va chat ID si environment variables dan olinadi
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID

interface ServiceRequestLog {
  id: string
  userName: string
  userPhone: string
  customerAddress: string
  problemDescription: string
  imageUrls: string[]
  videoUrls: string[]
  status: string
  timestamp: string
}

export async function POST(request: Request) {
  try {
    const { userName, userPhone, customerAddress, problemDescription, imageUrls, videoUrls } = await request.json()

    // 1. Xizmat so'rovini ma'lumotlar bazasiga saqlash
    const result = await sql`
      INSERT INTO service_requests (user_name, user_phone, customer_address, problem_description, image_urls, video_urls, status)
      VALUES (${userName}, ${userPhone}, ${customerAddress}, ${problemDescription}, ${imageUrls}, ${videoUrls}, 'new')
      RETURNING id, user_name, user_phone, customer_address, problem_description, image_urls, video_urls, status, timestamp;
    `

    const newRequest = result[0]
    console.log("Yangi xizmat so'rovi PostgreSQL ga qo'shildi:", newRequest)

    // 2. Telegram botga xabar yuborish
    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
      let messageText = `
*Yangi Xizmat So'rovi!* 🚨
*Mijoz:* ${userName}
*Telefon:* ${userPhone}
*Manzil:* ${customerAddress}
*Muammo tavsifi:*
${problemDescription}
`

      if (imageUrls && imageUrls.length > 0) {
        messageText += `\n*Rasmlar:*\n${imageUrls.map((url, i) => `[Rasm ${i + 1}](${url})`).join("\n")}`
      }
      if (videoUrls && videoUrls.length > 0) {
        messageText += `\n*Videolar:*\n${videoUrls.map((url, i) => `[Video ${i + 1}](${url})`).join("\n")}`
      }

      const telegramApiUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`
      const telegramResponse = await fetch(telegramApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: messageText,
          parse_mode: "Markdown", // Xabarni Markdown formatida yuborish
        }),
      })

      if (!telegramResponse.ok) {
        const errorData = await telegramResponse.json()
        console.error("Telegramga xabar yuborishda xatolik:", telegramResponse.status, errorData)
        // Xatoni mijozga qaytarmaslik, faqat server logida ko'rsatish
      } else {
        console.log("Xizmat so'rovi Telegramga muvaffaqiyatli yuborildi.")
      }
    } else {
      console.warn("TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID o'rnatilmagan. Telegramga xabar yuborilmadi.")
    }

    return NextResponse.json({ success: true, request: newRequest })
  } catch (error: any) {
    console.error("Xizmat so'rovini saqlashda yoki Telegramga yuborishda xatolik:", error)
    console.error("Xato tafsilotlari:", error.message, error.stack)
    return NextResponse.json(
      { success: false, message: "Xizmat so'rovini saqlashda xatolik yuz berdi." },
      { status: 500 },
    )
  }
}

export async function GET() {
  // Admin panel o'chirilganligi sababli, bu GET so'rovi endi ishlatilmaydi.
  // Lekin agar kelajakda boshqa maqsadlar uchun kerak bo'lsa, qoldirilishi mumkin.
  try {
    const requests = await sql`
      SELECT id, user_name, user_phone, customer_address, problem_description, image_urls, video_urls, status, timestamp
      FROM service_requests
      ORDER BY timestamp DESC;
    `

    const formattedRequests: ServiceRequestLog[] = requests.map((req: any) => ({
      id: req.id.toString(),
      userName: req.user_name,
      userPhone: req.user_phone,
      customerAddress: req.customer_address,
      problemDescription: req.problem_description,
      imageUrls: req.image_urls || [],
      videoUrls: req.video_urls || [],
      status: req.status,
      timestamp: req.timestamp.toISOString(),
    }))

    console.log("Xizmat so'rovlari PostgreSQL dan yuklandi. Jami so'rovlar:", formattedRequests.length)
    return NextResponse.json(formattedRequests)
  } catch (error) {
    console.error("Xizmat so'rovlarini o'qishda xatolik:", error)
    console.error("Xato tafsilotlari:", error.message, error.stack)
    return NextResponse.json(
      { success: false, message: "Xizmat so'rovlarini yuklashda xatolik yuz berdi." },
      { status: 500 },
    )
  }
}
