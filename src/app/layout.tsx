import type { Metadata } from "next"
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "next-themes"
import { lawyerProfile } from "@/lib/lawyer-profile"

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
})

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
})

const jetbrains = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://pavani-legal.in"),
  title: `${lawyerProfile.LAWYER_NAME} — ${lawyerProfile.TAGLINE}`,
  description: `Speak with an experienced lawyer without the wait. ${lawyerProfile.LAWYER_NAME} in ${lawyerProfile.CITY}. ${lawyerProfile.PRACTICE_AREAS.map((p) => p.title).join(", ")}.`,
  keywords: [
    lawyerProfile.LAWYER_NAME,
    "lawyer",
    lawyerProfile.CITY,
    "legal consultation",
    "advocate",
    ...lawyerProfile.PRACTICE_AREAS.map((p) => p.title),
  ],
  authors: [{ name: lawyerProfile.LAWYER_NAME }],
  openGraph: {
    title: `${lawyerProfile.LAWYER_NAME} — ${lawyerProfile.TAGLINE}`,
    description: `Book a consultation in ${lawyerProfile.CITY}. AI-assisted intake, multilingual counsel, sharp drafting.`,
    type: "website",
    locale: "en_IN",
    images: [{ url: "/og-image.png", width: 1344, height: 768, alt: lawyerProfile.LAWYER_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: lawyerProfile.LAWYER_NAME,
    description: lawyerProfile.TAGLINE,
    images: ["/og-image.png"],
  },
  icons: {
    icon: lawyerProfile.LOGO || "/logo/pk-monogram.png",
    apple: lawyerProfile.LOGO || "/logo/pk-monogram.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${playfair.variable} ${jetbrains.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
