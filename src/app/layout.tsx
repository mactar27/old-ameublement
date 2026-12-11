import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/components/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://www.old-ameublement.com")
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: {
    google: "XGse3KcxzZ3vAOCpCp22v-Rzxd8vcfhQf44qLhd7M9k",
  },
  title: {
    default: "OLD Ameublement — Salons & Fauteuils sur mesure à Dakar",
    template: "%s | OLD Ameublement",
  },
  description:
    "Fabrication artisanale et vente de fauteuils, canapés et salons haut de gamme à Dakar, Sénégal. Médina, rue 25 angle 2.",
  openGraph: {
    type: "website",
    locale: "fr_SN",
    siteName: "OLD Ameublement",
    title: "OLD Ameublement — Salons & Fauteuils sur mesure à Dakar",
    description:
      "Salons, canapés et fauteuils fabriqués sur mesure à Dakar. Acompte 50 % à la commande, solde à la livraison.",
    images: [
      {
        url: "/images/hero-dakar-15.jpg",
        width: 1024,
        height: 682,
        alt: "OLD Ameublement — Salons sur mesure à Dakar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OLD Ameublement — Salons & Fauteuils sur mesure à Dakar",
    description:
      "Fabrication artisanale et vente de fauteuils, canapés et salons haut de gamme à Dakar.",
    images: ["/images/hero-dakar-15.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: "OLD Ameublement",
    url: siteUrl,
    telephone: "+221784407584",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Médina, rue 25 angle 2",
      addressLocality: "Dakar",
      addressCountry: "SN",
    },
    openingHours: "Mo-Sa 09:00-19:00",
  };

  return (
    <html lang="fr" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917] overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
