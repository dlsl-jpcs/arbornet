import type { Metadata } from "next";
import { Merriweather, Raleway } from "next/font/google";
import "./globals.css";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const merriweather = Merriweather({
  variable: "--font-merriweather",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "ArborNet — De La Salle Lipa Arboretum",
  description:
    "Explore the plants and animals recorded in the De La Salle Lipa Arboretum: species, an interactive map, news and research.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${raleway.variable} ${merriweather.variable} antialiased`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-action focus:px-5 focus:py-3 focus:font-heading focus:font-semibold focus:text-on-dark"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
