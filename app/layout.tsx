import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Proud Colab Dashboard",
  description: "Generic operations dashboard scaffold for Proud Colab.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider
          taskUrls={{
            "choose-organization": "/setup-organization",
            "reset-password": "/reset-password",
            "setup-mfa": "/dashboard",
          }}
          appearance={{
            variables: {
              colorPrimary: "#213C50",
              colorBackground: "#FFFFFF",
              colorText: "#213C50",
              colorInputBackground: "#F2F5F8",
              colorInputText: "#213C50",
              fontFamily: "var(--font-geist-sans)",
              borderRadius: "9999px",
            },
          }}
        >
          <Providers>{children}</Providers>
        </ClerkProvider>
      </body>
    </html>
  );
}
