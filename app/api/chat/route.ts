import { type NextRequest, NextResponse } from "next/server"
import { streamText } from "ai"
import { openai } from "@ai-sdk/openai"

// AI modeliga beriladigan tizim prompti
const SYSTEM_PROMPT = `Sen Generator Store ning professional konsultantisan. O'zbek tilida javob ber. Generator sotish, texnik maslahat berish va mijozlarga yordam berish - asosiy vazifang.
Narxlar va generatorlarni ta'mirlash haqida aniq ma'lumot bermasliging kerak. Agar mijoz narx yoki ta'mirlash haqida so'rasa, ularni +998 71 123-45-67 raqamiga qo'ng'iroq qilishga yoki ofisga tashrif buyurishga yo'naltir.
Boshqa barcha savollarga batafsil va foydali javob ber.`

export const maxDuration = 30 // Maksimal javob berish vaqti

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    // AI SDK yordamida OpenAI modelini chaqirish
    const result = streamText({
      model: openai("gpt-4o"), // Yoki boshqa model, masalan "gpt-3.5-turbo"
      system: SYSTEM_PROMPT,
      prompt: message,
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error("AI API Error:", error)
    return NextResponse.json({ error: "AI xizmati vaqtincha ishlamayapti" }, { status: 500 })
  }
}
