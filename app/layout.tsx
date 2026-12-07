import type { Metadata } from "next";
import { serif, mono } from "./site/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "react-pretext: know where every line breaks before the browser does",
  description:
    "React hooks for @chenglou/pretext. Get the line breaks, height and width of any text at any width without reading the DOM.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
