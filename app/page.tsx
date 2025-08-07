"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Bot, User, Phone, Mail, MapPin, Clock, Zap, CheckCircle2, XCircle, Wrench, Upload } from "lucide-react"
import { Textarea } from "@/components/ui/textarea" // Textarea komponentini import qilish

interface Message {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  userName?: string // Add userName to message interface
  userPhone?: string // Add userPhone to message interface
}

export default function SmartGeneratorStoreChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [userName, setUserName] = useState("")
  const [userPhone, setUserPhone] = useState("")
  const [isInfoSubmitted, setIsInfoSubmitted] = useState(false)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [isServiceRequestMode, setIsServiceRequestMode] = useState(false) // Yangi holat
  const [problemDescription, setProblemDescription] = useState("")
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [selectedVideos, setSelectedVideos] = useState<File[]>([])
  const [uploadingFiles, setUploadingFiles] = useState(false)
  const [serviceRequestSuccess, setServiceRequestSuccess] = useState<string | null>(null)
  const [serviceRequestError, setServiceRequestError] = useState<string | null>(null)
  const [customerAddress, setCustomerAddress] = useState("")

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Matnni tozalash va normallash funksiyasi
  const normalizeText = (text: string): string => {
    return text
      .toLowerCase()
      .replace(/[''`]/g, "'") // Turli apostroflarni birlashtiramiz
      .replace(/[ʻʼ]/g, "'") // Boshqa apostroflar
      .replace(/ё/g, "yo") // Kirill harflarini almashtirish
      .replace(/ў/g, "o'")
      .replace(/ғ/g, "g'")
      .replace(/ҳ/g, "h")
      .replace(/қ/g, "q")
      .replace(/[^\w\s']/g, " ") // Maxsus belgilarni olib tashlash
      .replace(/\s+/g, " ") // Ko'p bo'shliqlarni bitta qilish
      .trim()
  }

  // Kalit so'zlarni tekshirish funksiyasi
  const checkKeywords = (text: string, keywords: string[]): boolean => {
    const normalizedText = normalizeText(text)
    return keywords.some((keyword) => {
      const normalizedKeyword = normalizeText(keyword)
      return normalizedText.includes(normalizedKeyword)
    })
  }

  // Yaxshilangan javob berish funksiyasi
  const getSmartBotResponse = (userInput: string): string => {
    const input = normalizeText(userInput)

    // Narxlar va ta'mirlash haqida cheklovlar
    if (
      checkKeywords(input, [
        "narx",
        "pul",
        "tolov",
        "to'lov",
        "qancha",
        "necha pul",
        "necha som",
        "dollar",
        "sum",
        "ta'mirlash",
        "tamirlash",
        "tuzatish",
        "remont",
        "servis narxi",
      ])
    ) {
      return "Kechirasiz, narxlar va ta'mirlash xizmatlari haqida aniq ma'lumotni bu yerda bera olmayman. Iltimos, +998 71 123-45-67 raqamiga qo'ng'iroq qiling yoki bizning ofisimizga tashrif buyuring. Mutaxassislarimiz sizga batafsil ma'lumot berishadi."
    }

    // Salom va xush kelibsiz
    if (checkKeywords(input, ["salom", "assalom", "assalomu alaykum", "xayr", "salom alaykum"])) {
      return `Assalomu alaykum, ${userName}! Generator Store ga xush kelibsiz. Bizda turli quvvatdagi generatorlar mavjud. Sizga qanday generator kerak?`
    }

    // Quvvat haqida savollar
    if (checkKeywords(input, ["quvvat", "kvt", "kw", "kilo vatt", "kilovatt", "watt", "vatt", "qancha vatt"])) {
      return "Bizda 1 kVt dan 500 kVt gacha bo'lgan generatorlar mavjud:\n\n• Uy uchun: 1-10 kVt\n• Kichik biznes: 10-50 kVt\n• Sanoat uchun: 50-500 kVt\n\nQanday quvvat kerak? Nima uchun ishlatmoqchisiz?"
    }

    // Marka va ishlab chiqaruvchilar
    if (
      checkKeywords(input, [
        "marka",
        "brend",
        "brand",
        "ishlab chiqaruvchi",
        "kompaniya",
        "zavod",
        "honda",
        "yamaha",
        "caterpillar",
        "cummins",
      ])
    ) {
      return "Bizda mashhur va ishonchli markalar mavjud:\n\n🇯🇵 **Yaponiya:**\n• Honda - Eng ishonchli\n• Yamaha - Sifatli\n\n🇺🇸 **AQSh:**\n• Caterpillar - Sanoat uchun\n• Cummins - Professional\n\n🇬🇧 **Angliya:**\n• Perkins - Dizel generatorlar\n\n🇨🇳 **Xitoy:**\n• Weichai - Arzon narx\n\nQaysi markani afzal ko'rasiz?"
    }

    // Yoqilg'i turlari
    if (checkKeywords(input, ["yoqilgi", "yoqilg'i", "benzin", "dizel", "gaz", "propan", "metan", "cng"])) {
      return "Generator turlari yoqilg'i bo'yicha:\n\n⛽ **Benzinli:**\n• 1-15 kVt\n• Arzon narx\n• Qisqa muddat ishlash\n• Uy uchun ideal\n\n🛢️ **Dizel:**\n• 5-500 kVt\n• Tejamkor\n• Uzoq muddat ishlash\n• Biznes va sanoat uchun\n\n🔥 **Gazli:**\n• 5-100 kVt\n• Ekologik toza\n• Arzon yoqilg'i\n• Shahar uchun ideal\n\nQaysi turini tanlaysiz?"
    }

    // Kafolat va xizmat
    if (
      checkKeywords(input, ["kafolat", "garantiya", "xizmat", "tamirlash", "ta'mirlash", "servis", "texnik yordam"])
    ) {
      return "Kafolat va xizmatlarimiz:\n\n🛡️ **Kafolat:**\n• Rasmiy kafolat: 1-3 yil\n• Bepul texnik xizmat: 6 oy\n• Ehtiyot qismlar: Doimiy mavjud\n\n🔧 **Xizmatlar:**\n• 24/7 qo'llab-quvvatlash\n• Malakali mutaxassislar\n• Uyga chiqib xizmat\n• Profilaktik tekshiruv\n\n📞 Muammo bo'lsa: +998 71 123-45-67"
    }

    // O'rnatish va montaj
    if (checkKeywords(input, ["ornatish", "o'rnatish", "montaj", "ustanovka", "qoyish", "ulash"])) {
      return "Professional o'rnatish xizmatlari:\n\n🔧 **O'rnatish jarayoni:**\n• Bepul konsultatsiya\n• Professional o'rnatish\n• Elektr ulanish\n• Sinov ishga tushirish\n• Foydalanuvchilarni o'qitish\n\n💰 **Narx:**\n• O'rnatish narxi generator turiga va murakkabligiga bog'liq. Batafsil ma'lumot uchun biz bilan bog'laning."
    }

    // Yetkazib berish
    if (checkKeywords(input, ["yetkazib berish", "dostavka", "transport", "olib kelish", "yetkazish"])) {
      return "Yetkazib berish xizmati:\n\n🚚 **Hudud:**\n• Toshkent ichida: Bepul\n• Toshkent viloyati: $20-50\n• Boshqa viloyatlar: $50-200\n\n📦 **Xizmat:**\n• Og'ir generatorlar: Maxsus transport\n• Sug'urta qilingan transport\n• Uyga yetkazib berish\n\n⏰ **Vaqt:**\n• Toshkent: 1-2 kun\n• Viloyatlar: 3-5 kun"
    }

    // Uy uchun generatorlar
    if (checkKeywords(input, ["uy uchun", "uyga", "maishiy", "kichik", "uy", "hovli", "dacha"])) {
      return "Uy uchun generatorlar:\n\n🏠 **3-5 kVt:**\n• Asosiy jihozlar uchun\n• Honda, Yamaha\n\n🏡 **7-10 kVt:**\n• Butun uy uchun\n• Konditsioner bilan\n\n⚡ **Xususiyatlar:**\n• Avtomatik ulanish\n• Shovqinsiz ishlash\n• Benzinli yoki gazli\n\nUyingiz qancha katta?"
    }

    // Biznes uchun
    if (checkKeywords(input, ["biznes", "ofis", "magazin", "dokon", "restoran", "kafe", "ish", "korxona"])) {
      return "Biznes uchun generatorlar:\n\n🏢 **10-30 kVt:**\n• Kichik ofis, magazin\n\n🏬 **30-100 kVt:**\n• Katta biznes, restoran\n\n💼 **Xususiyatlar:**\n• Avtomatik quvvat uzatish\n• UPS tizimi bilan\n• Dizel generatorlar\n• 24/7 ishlash\n\nBiznesingiz qanday?"
    }

    // Sanoat uchun
    if (checkKeywords(input, ["sanoat", "zavod", "fabrika", "ishlab chiqarish", "sexga", "katta", "industrial"])) {
      return "Sanoat generatorlari:\n\n🏭 **100-500 kVt:**\n• Kichik zavod\n\n🏗️ **500 kVt+:**\n• Katta sanoat\n• Maxsus taklif\n\n⚙️ **Xususiyatlar:**\n• Uzluksiz ishlash\n• Parallel ulanish\n• Professional monitoring\n• Cummins, Caterpillar\n\nQanday sanoat?"
    }

    // Rahmat va xayr
    if (checkKeywords(input, ["rahmat", "tashakkur", "xayr", "ko'rishguncha", "sog' bo'ling"])) {
      return "Arzimaydi! Generator Store ni tanlaganingiz uchun rahmat. Boshqa savollaringiz bo'lsa, bemalol so'rang. Bizning mutaxassislar sizga eng yaxshi generatorni tanlashda yordam beradi.\n\n📞 +998 71 123-45-67\n📧 info@generatorstore.uz"
    }

    // Umumiy javob (hech narsa mos kelmasa)
    return `Kechirasiz, savolingizni tushunmadim. Iltimos, aniqroq qo'ying yoki quyidagi mavzulardan birini tanlang:\n\n• Generator quvvati (kVt)\n• Markalar (Honda, Yamaha, Caterpillar)\n• Uy/Biznes/Sanoat uchun\n• O'rnatish va xizmat\n• Yetkazib berish\n\nYoki +998 71 123-45-67 ga qo'ng'iroq qiling - mutaxassislarimiz batafsil maslahat beradi.`
  }

  const handleInfoSubmit = async () => {
    if (!userName.trim() || !userPhone.trim()) {
      setPhoneError("Iltimos, ismingiz va telefon raqamingizni to'liq kiriting.")
      return
    }

    // Telefon raqamini tekshirish (oddiy tekshiruv)
    const phoneRegex = /^\+?\d{9,15}$/ // + bilan boshlanishi yoki raqamlar
    if (!phoneRegex.test(userPhone)) {
      setPhoneError("Telefon raqami noto'g'ri formatda. Iltimos, to'g'ri raqam kiriting (masalan: +998901234567).")
      return
    }

    setPhoneError(null)
    setIsInfoSubmitted(true)

    // Mijoz ma'lumotlarini va birinchi bot xabarini saqlash
    const initialBotMessage: Message = {
      id: "1",
      content: `Assalomu alaykum, ${userName}! Men Generator Store ning AI yordamchisiman. Sizga qanday generator kerak? Quvvat, tur va talablaringiz haqida ma'lumot bering.`,
      sender: "bot",
      timestamp: new Date(),
      userName: userName,
      userPhone: userPhone,
    }
    setMessages([initialBotMessage])

    // Admin panel uchun ma'lumotni saqlash
    try {
      await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          userPhone,
          message: initialBotMessage.content,
          sender: initialBotMessage.sender,
        }),
      })
      console.log("Initial bot message logged to admin API.")
    } catch (logError) {
      console.error("Failed to log initial bot message to admin API:", logError)
    }
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: "user",
      timestamp: new Date(),
      userName: userName, // Attach user info to messages
      userPhone: userPhone,
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = inputMessage
    setInputMessage("")
    setIsLoading(true)

    // Foydalanuvchi xabarini admin panel uchun saqlash
    try {
      await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          userPhone,
          message: userMessage.content,
          sender: userMessage.sender,
        }),
      })
      console.log("User message logged to admin API.")
    } catch (logError) {
      console.error("Failed to log user message to admin API:", logError)
    }

    // AI javobini simulyatsiya qilish va keyin bot xabarini saqlash
    setTimeout(async () => {
      const botResponse = getSmartBotResponse(currentInput) // Bot javobini olish

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: botResponse,
        sender: "bot",
        timestamp: new Date(),
        userName: userName,
        userPhone: userPhone,
      }

      setMessages((prev) => [...prev, botMessage])
      setIsLoading(false)

      // Bot xabarini admin panel uchun saqlash
      try {
        await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userName,
            userPhone,
            message: botMessage.content,
            sender: botMessage.sender,
          }),
        })
        console.log("Bot message logged to admin API.")
      } catch (logError) {
        console.error("Failed to log bot message to admin API:", logError)
      }
    }, 1500) // AI javob berish vaqtini simulyatsiya qilish
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedImages(Array.from(e.target.files))
    }
  }

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedVideos(Array.from(e.target.files))
    }
  }

  const handleServiceRequestSubmit = async () => {
    if (!problemDescription.trim()) {
      setServiceRequestError("Iltimos, muammoni batafsilroq yozing.")
      return
    }

    if (!customerAddress.trim()) {
      setServiceRequestError("Iltimos, manzilni kiriting.")
      return
    }

    setUploadingFiles(true)
    setServiceRequestError(null)
    setServiceRequestSuccess(null)

    const uploadedImageUrls: string[] = []
    const uploadedVideoUrls: string[] = []

    try {
      // Rasmlarni yuklash
      for (const file of selectedImages) {
        const response = await fetch(`/api/upload?filename=${file.name}`, {
          method: "POST",
          body: file,
        })
        if (!response.ok) throw new Error(`Rasm yuklashda xatolik: ${response.statusText}`)
        const blob = await response.json()
        uploadedImageUrls.push(blob.url)
      }

      // Videolarni yuklash
      for (const file of selectedVideos) {
        const response = await fetch(`/api/upload?filename=${file.name}`, {
          method: "POST",
          body: file,
        })
        if (!response.ok) throw new Error(`Video yuklashda xatolik: ${response.statusText}`)
        const blob = await response.json()
        uploadedVideoUrls.push(blob.url)
      }

      // Xizmat so'rovini ma'lumotlar bazasiga yuborish
      const serviceRequestResponse = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          userPhone,
          customerAddress,
          problemDescription,
          imageUrls: uploadedImageUrls,
          videoUrls: uploadedVideoUrls,
        }),
      })

      if (!serviceRequestResponse.ok)
        throw new Error(`So'rovni yuborishda xatolik: ${serviceRequestResponse.statusText}`)

      setServiceRequestSuccess("Xizmat so'rovingiz muvaffaqiyatli yuborildi! Tez orada siz bilan bog'lanamiz.")
      setProblemDescription("")
      setCustomerAddress("")
      setSelectedImages([])
      setSelectedVideos([])
      setIsServiceRequestMode(false) // Chat rejimiga qaytish
    } catch (error: any) {
      console.error("Xizmat so'rovini yuborishda xatolik:", error)
      setServiceRequestError(`Xizmat so'rovini yuborishda xatolik yuz berdi: ${error.message}`)
    } finally {
      setUploadingFiles(false)
    }
  }

  const quickQuestions = [
    "Uy uchun generator",
    "Biznes uchun generator",
    "Honda generatorlar",
    "Dizel generatorlar",
    "O'rnatish xizmati",
    "Kredit shartlari",
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Professional Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-600 p-3 rounded-lg shadow-md">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Generator Store</h1>
                <p className="text-sm text-gray-600 font-medium">AI-powered generator consultant</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-gray-700 bg-gray-100 px-3 py-2 rounded-md">
                <Phone className="h-4 w-4 text-blue-600" />
                <span className="font-medium">+998 71 123-45-67</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-700 bg-green-100 px-3 py-2 rounded-md">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium">AI Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
        {!isInfoSubmitted ? (
          <Card className="max-w-md mx-auto shadow-lg border border-gray-200 bg-white p-6">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl font-bold text-gray-900">Xush kelibsiz!</CardTitle>
              <CardDescription className="text-gray-600">
                Chatni boshlash uchun ismingiz va telefon raqamingizni kiriting.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Ismingiz
                </label>
                <Input
                  id="name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Ismingizni kiriting"
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Telefon raqamingiz
                </label>
                <Input
                  id="phone"
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder="+998XXYYYYYYY"
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3"
                />
                {phoneError && (
                  <p className="text-red-500 text-sm mt-2 flex items-center">
                    <XCircle className="h-4 w-4 mr-1" />
                    {phoneError}
                  </p>
                )}
              </div>
              <Button onClick={handleInfoSubmit} className="w-full bg-blue-600 hover:bg-blue-700 py-3">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Chatni boshlash
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Chat Section */}
            <div className="lg:col-span-3">
              <Card className="h-[650px] flex flex-col shadow-lg border border-gray-200 bg-white">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/20 p-2 rounded-md">
                        <Bot className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-lg font-semibold">AI Generator Konsultanti</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                          <span className="text-xs text-blue-100">Smart AI Online</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-blue-100">AI-powered</div>
                      <div className="text-xs text-blue-200">Smart responses</div>
                    </div>
                  </CardTitle>
                  <CardDescription className="text-blue-100 mt-2">
                    Aqlli AI yordamchi - har qanday savolga javob beradi
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col p-0 bg-white min-h-0">
                  {isServiceRequestMode ? (
                    <ScrollArea className="flex-1 p-6 overflow-y-auto">
                      <div className="space-y-6">
                        <h2 className="text-xl font-bold text-gray-800">Muammo haqida xabar berish</h2>
                        <p className="text-gray-600">
                          Generatoringizdagi muammoni batafsil yozing va rasm/video ilova qiling.
                        </p>

                        <div>
                          <label htmlFor="problemDescription" className="block text-sm font-medium text-gray-700 mb-1">
                            Muammo tavsifi
                          </label>
                          <Textarea
                            id="problemDescription"
                            value={problemDescription}
                            onChange={(e) => setProblemDescription(e.target.value)}
                            placeholder="Muammoni batafsil yozing..."
                            rows={5}
                            className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3"
                            disabled={uploadingFiles}
                          />
                        </div>

                        <div>
                          <label htmlFor="customerAddress" className="block text-sm font-medium text-gray-700 mb-1">
                            Manzil
                          </label>
                          <Textarea
                            id="customerAddress"
                            value={customerAddress}
                            onChange={(e) => setCustomerAddress(e.target.value)}
                            placeholder="To'liq manzilni kiriting (shahar, tuman, ko'cha, uy raqami)..."
                            rows={3}
                            className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3"
                            disabled={uploadingFiles}
                          />
                        </div>

                        <div>
                          <label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-1">
                            Rasmlar (maks. 5 ta)
                          </label>
                          <Input
                            id="images"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageChange}
                            className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            disabled={uploadingFiles}
                          />
                          <div className="mt-2 text-sm text-gray-500">
                            {selectedImages.length > 0 ? (
                              <p>{selectedImages.length} ta rasm tanlandi.</p>
                            ) : (
                              <p>Hech qanday rasm tanlanmadi.</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="videos" className="block text-sm font-medium text-gray-700 mb-1">
                            Videolar (maks. 2 ta)
                          </label>
                          <Input
                            id="videos"
                            type="file"
                            accept="video/*"
                            multiple
                            onChange={handleVideoChange}
                            className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            disabled={uploadingFiles}
                          />
                          <div className="mt-2 text-sm text-gray-500">
                            {selectedVideos.length > 0 ? (
                              <p>{selectedVideos.length} ta video tanlandi.</p>
                            ) : (
                              <p>Hech qanday video tanlanmadi.</p>
                            )}
                          </div>
                        </div>

                        {serviceRequestError && (
                          <p className="text-red-500 text-sm mt-2 flex items-center">
                            <XCircle className="h-4 w-4 mr-1" />
                            {serviceRequestError}
                          </p>
                        )}
                        {serviceRequestSuccess && (
                          <p className="text-green-600 text-sm mt-2 flex items-center">
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            {serviceRequestSuccess}
                          </p>
                        )}

                        <div className="flex gap-4">
                          <Button
                            onClick={handleServiceRequestSubmit}
                            disabled={uploadingFiles || !problemDescription.trim() || !customerAddress.trim()}
                            className="w-full bg-green-600 hover:bg-green-700 py-3"
                          >
                            {uploadingFiles ? (
                              <>
                                <Upload className="h-4 w-4 mr-2 animate-bounce" />
                                Yuklanmoqda...
                              </>
                            ) : (
                              <>
                                <Wrench className="h-4 w-4 mr-2" />
                                Zayavka qoldirish
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={() => setIsServiceRequestMode(false)}
                            variant="outline"
                            className="w-full border-gray-300 text-gray-700 hover:bg-gray-100 py-3"
                            disabled={uploadingFiles}
                          >
                            Bekor qilish
                          </Button>
                        </div>
                      </div>
                    </ScrollArea>
                  ) : (
                    <>
                      <ScrollArea className="flex-1 p-6 overflow-y-auto">
                        <div className="space-y-4">
                          {messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex items-start space-x-3 w-full ${
                                message.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                              }`}
                            >
                              <Avatar
                                className={`h-10 w-10 shadow-sm flex-shrink-0 ${
                                  message.sender === "user"
                                    ? "bg-gray-600"
                                    : "bg-gradient-to-r from-blue-600 to-purple-600"
                                }`}
                              >
                                <AvatarFallback className="bg-transparent">
                                  {message.sender === "user" ? (
                                    <User className="h-5 w-5 text-white" />
                                  ) : (
                                    <Bot className="h-5 w-5 text-white" />
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <div
                                className={`flex flex-col max-w-[85%] sm:max-w-[75%] md:max-w-[70%] ${message.sender === "user" ? "items-end" : "items-start"} w-full min-w-0`}
                              >
                                <div
                                  className={`px-4 py-3 rounded-lg shadow-sm ${
                                    message.sender === "user"
                                      ? "bg-gray-600 text-white"
                                      : "bg-gradient-to-r from-blue-50 to-purple-50 text-gray-800 border border-blue-200"
                                  }`}
                                  style={{
                                    wordWrap: "break-word",
                                    overflowWrap: "break-word",
                                    hyphens: "auto",
                                    wordBreak: "break-word",
                                  }}
                                >
                                  <p className="text-sm leading-relaxed break-words whitespace-pre-wrap overflow-hidden">
                                    {message.content}
                                  </p>
                                </div>
                                <p className="text-xs mt-1 px-2 text-gray-500 max-w-full truncate">
                                  {message.timestamp.toLocaleTimeString("uz-UZ", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </p>
                              </div>
                            </div>
                          ))}
                          {isLoading && (
                            <div className="flex items-start space-x-3 w-full">
                              <Avatar className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 shadow-sm flex-shrink-0">
                                <AvatarFallback className="bg-transparent">
                                  <Bot className="h-5 w-5 text-white" />
                                </AvatarFallback>
                              </Avatar>
                              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 px-4 py-3 rounded-lg shadow-sm">
                                <div className="flex space-x-1 items-center">
                                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                                  <div
                                    className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"
                                    style={{ animationDelay: "0.1s" }}
                                  ></div>
                                  <div
                                    className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                                    style={{ animationDelay: "0.2s" }}
                                  ></div>
                                  <span className="text-xs text-gray-500 ml-2">AI o'ylayapti...</span>
                                </div>
                              </div>
                            </div>
                          )}
                          <div ref={messagesEndRef} /> {/* Scroll to this element */}
                        </div>
                      </ScrollArea>

                      {/* Quick Questions */}
                      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
                        <div className="flex flex-wrap gap-2">
                          {quickQuestions.map((question, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              className="text-xs bg-white hover:bg-blue-50 border-gray-300 text-gray-700 hover:border-blue-300"
                              onClick={() => setInputMessage(question)}
                            >
                              {question}
                            </Button>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs bg-red-50 hover:bg-red-100 border-red-300 text-red-700 hover:border-red-400"
                            onClick={() => setIsServiceRequestMode(true)}
                          >
                            <Wrench className="h-3 w-3 mr-1" />
                            Muammo haqida xabar berish
                          </Button>
                        </div>
                      </div>

                      {/* Input Section */}
                      <div className="p-4 bg-white border-t border-gray-200">
                        <div className="flex space-x-3 items-end">
                          <Input
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Har qanday savolni bering..."
                            className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 py-3"
                            disabled={isLoading}
                          />
                          <Button
                            onClick={handleSendMessage}
                            disabled={!inputMessage.trim() || isLoading}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 px-4 py-3 shadow-sm"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Professional Sidebar */}
            <div className="space-y-6">
              {/* AI Features */}
              <Card className="shadow-lg border border-gray-200 bg-gradient-to-br from-blue-50 to-purple-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center space-x-2 text-gray-900">
                    <Bot className="h-5 w-5 text-blue-600" />
                    <span>AI Xususiyatlari</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center space-x-3 p-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">Aqlli javob berish</span>
                  </div>
                  <div className="flex items-center space-x-3 p-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">Xato yozuvlarni tushunish</span>
                  </div>
                  <div className="flex items-center space-x-3 p-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">24/7 ishlash</span>
                  </div>
                  <div className="flex items-center space-x-3 p-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">Professional maslahat</span>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card className="shadow-lg border border-gray-200 bg-white">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center space-x-2 text-gray-900">
                    <Phone className="h-5 w-5 text-blue-600" />
                    <span>Bog'lanish</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <Phone className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-gray-900">Telefon</p>
                      <p className="text-sm text-blue-600 font-medium">+998 71 123-45-67</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-100">
                    <Mail className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-gray-900">Email</p>
                      <p className="text-sm text-green-600 font-medium">info@generatorstore.uz</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <MapPin className="h-5 w-5 text-gray-600" />
                    <div>
                      <p className="font-medium text-gray-900">Manzil</p>
                      <p className="text-sm text-gray-600 font-medium">
                        Toshkent, Chilonzor tumani, Generator ko'chasi 25
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Working Hours */}
              <Card className="shadow-lg border border-gray-200 bg-white">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center space-x-2 text-gray-900">
                    <Clock className="h-5 w-5 text-green-600" />
                    <span>Ish vaqti</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-2 bg-green-50 rounded-md border border-green-100">
                      <span className="text-sm font-medium text-gray-900">Dushanba - Juma</span>
                      <span className="text-sm font-bold text-green-600">9:00 - 18:00</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-blue-50 rounded-md border border-blue-100">
                      <span className="text-sm font-medium text-gray-900">Shanba</span>
                      <span className="text-sm font-bold text-blue-600">9:00 - 15:00</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-red-50 rounded-md border border-red-100">
                      <span className="text-sm font-medium text-gray-900">Yakshanba</span>
                      <span className="text-sm font-bold text-red-600">Dam olish</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-purple-50 rounded-md border border-purple-100">
                      <span className="text-sm font-medium text-gray-900">AI Chat</span>
                      <span className="text-sm font-bold text-purple-600">24/7</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Professional Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center items-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Generator Store</h3>
            </div>
            <p className="text-gray-300 mb-6 text-lg">AI-powered generator solutions</p>
            <div className="flex justify-center space-x-8 text-sm text-gray-300 mb-6 flex-wrap gap-4">
              <span>📞 +998 71 123-45-67</span>
              <span>✉️ info@generatorstore.uz</span>
              <span>📍 Toshkent, Chilonzor tumani</span>
              <span>🤖 AI 24/7</span>
            </div>
            <div className="border-t border-gray-700 pt-6">
              <span className="text-gray-400">© 2024 Generator Store. Barcha huquqlar himoyalangan.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
