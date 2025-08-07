import { put } from "@vercel/blob"
import { NextResponse } from "next/server"

export async function POST(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const filename = searchParams.get("filename")

  if (!request.body || !filename) {
    return NextResponse.json({ error: "Fayl yoki fayl nomi topilmadi." }, { status: 400 })
  }

  try {
    // Faylni Vercel Blob ga yuklash
    const blob = await put(filename, request.body, {
      access: "public", // Faylga ommaviy kirishni ta'minlash
    })

    return NextResponse.json(blob)
  } catch (error) {
    console.error("Faylni yuklashda xatolik:", error)
    return NextResponse.json({ error: "Faylni yuklashda xatolik yuz berdi." }, { status: 500 })
  }
}
