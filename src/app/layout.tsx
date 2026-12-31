import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Raja Sadaf & Mabrouk Aya | Nikah Invitation",
  description: "You are invited to the Nikah of Raja Sadaf and Mabrouk Aya at the Grand Mosque of Rome on 24 January 2027.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
