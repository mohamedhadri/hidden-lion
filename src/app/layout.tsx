import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import "./globals.css";

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "الأسد الخفي | The Hidden Lion",
  description: "لعبة ورق سياسية استراتيجية - العب أونلاين أو محلياً مع أصدقائك",
  icons: {
    icon: "/images/characters/hidden-lion.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-tajawal bg-bg-dark text-white">
        {children}
      </body>
    </html>
  );
}
