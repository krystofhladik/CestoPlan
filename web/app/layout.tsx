import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
export const metadata: Metadata = {
  title: "CestoPlan – dovolená podle vás",
  description:
    "Naplánujte si dovolenou svým vlastním tempem s aplikací CestoPlan.",
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="cs"
      className={geist.variable + " " + mono.variable + " antialiased"}
    >
      <body>{children}</body>
    </html>
  );
}
