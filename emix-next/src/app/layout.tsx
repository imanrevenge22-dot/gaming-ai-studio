import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EmiX.VI | دنیای GTA VI",
  description: "پایگاه جامع خودروها، موتورها، نقشه و جامعه GTA VI",
  applicationName: "EmiX.VI"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
