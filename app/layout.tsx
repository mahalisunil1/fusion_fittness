import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import ScrollToTop from "./components/ScrollToTop";
import FooterGate from "./components/FooterGate";
import ScrollProgress from "./components/ScrollProgress";
import MouseTrail from "./components/MouseTrail";
import { NavBar } from "./components/Navbar";
import GrainOverlay from "./components/GrainOverlay";
import SmoothScroll from "./components/SmoothScroll";

const neueHaasDisplay = localFont({
  src: [
    {
      path: "./fonts/NeueHaasDisplayMediu.ttf",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-neue-haas-display",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fusion Fitness",
  description: "Beyond Performance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${neueHaasDisplay.variable} antialiased`}
      >
        <SmoothScroll>
          <NavBar />
          <GrainOverlay />
          {children}
          <MouseTrail />
          <ScrollProgress />
          <ScrollToTop />
          <FooterGate />
        </SmoothScroll>
      </body>
    </html>
  );
}
