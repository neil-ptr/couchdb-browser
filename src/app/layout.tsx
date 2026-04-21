import type { Metadata } from "next";
import localFont from "next/font/local";
import { Afacad } from "next/font/google";
import "./globals.css";
import { ReactQueryClientProvider } from "@/components/providers/ReactQueryClientProvider";
import { NavBar } from "@/components/NavBar";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const afacad = Afacad({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CouchBrowser",
  description: "A decent browser for CouchDB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${afacad.className} ${geistSans.variable} ${geistMono.variable} antialiased text-primary text-base bg-dark-primary`}
      >
        <ReactQueryClientProvider>
          <div className="flex h-screen overflow-hidden">
            <NavBar />
            <div className="flex-1 min-w-0 h-full">{children}</div>
          </div>
        </ReactQueryClientProvider>
      </body>
    </html>
  );
}
