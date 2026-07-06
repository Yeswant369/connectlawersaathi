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
  ...(process.env.NEXT_PUBLIC_APP_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL) }
    : {}),
  title: `${lawyerProfile.LAW_FIRM_NAME} — ${lawyerProfile.TAGLINE}`,
  description: `Find and book a consultation with a verified advocate. Compare practice areas and fees, then book online. ${lawyerProfile.PRACTICE_AREAS.map((p) => p.title).join(", ")}.`,
  keywords: [
    lawyerProfile.LAW_FIRM_NAME,
    "lawyer directory",
    "book a lawyer",
    "legal consultation",
    "advocate",
    ...lawyerProfile.PRACTICE_AREAS.map((p) => p.title),
  ],
  authors: [{ name: lawyerProfile.LAW_FIRM_NAME }],
  openGraph: {
    title: `${lawyerProfile.LAW_FIRM_NAME} — ${lawyerProfile.TAGLINE}`,
    description:
      "Find and book a verified advocate. Multilingual counsel, transparent fees, secure and confidential intake.",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/og-image.png", width: 1344, height: 768, alt: lawyerProfile.LAW_FIRM_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: lawyerProfile.LAW_FIRM_NAME,
    description: lawyerProfile.TAGLINE,
    images: ["/og-image.png"],
  },
  icons: {
    icon: lawyerProfile.LOGO || "/logo.svg",
    apple: lawyerProfile.LOGO || "/logo.svg",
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
