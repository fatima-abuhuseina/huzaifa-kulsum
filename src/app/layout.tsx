import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mohammed Huzaifa Ansari & Kulsum | Nikah Invitation",
  description: "You are cordially invited to the Nikah, Vidai and Valima of Mohammed Huzaifa Ansari and Kulsum.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
