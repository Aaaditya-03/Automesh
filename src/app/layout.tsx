import type { Metadata } from "next";
// import { Geist, Geist_Mono } from "next/font/google"; // Next.js 15 template might use this, checking imports
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";

// const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Automesh | The Workflow Marketplace",
  description: "Buy, compose, and run serverless automations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`antialiased min-h-screen flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Navbar />
          <main className="flex-1 pt-16">
            {/* pt-16 to offset fixed navbar height */}
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
