import type { Metadata } from "next";
import { Big_Shoulders_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/shared/Navbar";
import CartWishlistInitializer from "@/components/shared/CartWishlistInitializer";
import localFont from "next/font/local";
import { Suspense } from "react";

const BigShoulder = Big_Shoulders_Display({
  subsets: ["latin"],
  variable: "--font-big-shoulder",
});
const Helvetica =  localFont({
  src: [
    {
      path: "../../public/fonts/helvetica/Helvetica.woff",
      weight: '400', //niormal
    }
  ],
  variable: "--font-helvetica",
});


export const metadata: Metadata = {
  title: "CollbIt",
  description: "A collabration platform for influencers and Brands",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${BigShoulder.variable} ${Helvetica.className} antialiased`}
      >
        <Suspense fallback={null}>
          <AuthProvider>
            <CartWishlistInitializer />
            <Navbar />
            {children}
          </AuthProvider>
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}
