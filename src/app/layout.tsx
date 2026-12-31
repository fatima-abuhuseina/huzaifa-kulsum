import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Radhika & Rashid | Nikah and Reception Invitation",
  description: "You are invited to celebrate the Nikah and Reception of Radhika and Rashid in Lasalgaon, Maharashtra.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
