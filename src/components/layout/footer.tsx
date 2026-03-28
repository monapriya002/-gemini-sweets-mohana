import Link from "next/link";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import { MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-candy-green text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Image
                src="/gemini_sweets-logo.png"
                alt="Gemini Sweets"
                width={48}
                height={48}
                className="rounded-full bg-white p-1"
              />
              <span className="text-xl font-bold">Gemini Sweets</span>
            </div>
            <p className="text-sm text-green-100">
              Bringing the finest traditional sweets and snacks to your doorstep. 
              Made with love, served with joy!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-semibold text-candy-yellow">Quick Links</h3>
            <ul className="space-y-2 text-sm text-green-100">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/shop" className="hover:text-white transition-colors">Shop</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 font-semibold text-candy-yellow">Categories</h3>
            <ul className="space-y-2 text-sm text-green-100">
              <li>Traditional Sweets</li>
              <li>Snacks</li>
              <li>Halwa</li>
              <li>Laddu</li>
              <li>Festival Special</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-semibold text-candy-yellow">Contact Us</h3>
            <ul className="space-y-3 text-sm text-green-100">
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>Munichalai Rd, near Boomarathiya shop, Madurai, Tamil Nadu 625001</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>9750178399</span>
                </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span>hello@geminisweets.com</span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-green-700" />

        <div className="flex flex-col items-center justify-between gap-2 text-sm text-green-200 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Gemini Sweets. All rights reserved.</p>
          <p>Made with ❤️ in Tamil Nadu</p>
        </div>
      </div>
    </footer>
  );
}
