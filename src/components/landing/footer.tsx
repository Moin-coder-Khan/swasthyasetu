import Link from "next/link"
import { Heart, Phone, Mail, MapPin } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Heart className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">HealthBridge</span>
            </div>
            <p className="text-gray-300 text-sm">
              Connecting rural communities to quality healthcare through technology.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#features" className="text-gray-300 hover:text-white transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#about" className="text-gray-300 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#contact" className="text-gray-300 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>Telemedicine</li>
              <li>Digital Health Records</li>
              <li>Medicine Tracking</li>
              <li>AI Health Assistant</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4">Contact Info</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                +91 98765-43210
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                hello@healthbridge.in
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Nabha, Punjab, India
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; 2024 HealthBridge. All rights reserved. Made with ❤️ for rural healthcare.</p>
        </div>
      </div>
    </footer>
  )
}