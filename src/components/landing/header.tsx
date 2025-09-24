// src/components/landing/header.tsx
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { SignInButton } from "@/components/auth/signin-button"
import { Heart, Menu, X, LayoutDashboard, Calendar, FileText, Pill, Brain } from "lucide-react"
import { useState } from "react"
import { useSession } from "next-auth/react"

export function Header() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { data: session } = useSession()

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(path + "/")
  }

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "#features", label: "Features" },
    { href: "#about", label: "About" },
    { href: "#contact", label: "Contact" },
  ]

  const dashboardLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/appointments", label: "Appointments", icon: Calendar },
    { href: "/medical-records", label: "Health Records", icon: FileText },
    { href: "/medicine-availability", label: "Medicines", icon: Pill },
    { href: "/symptom-checker", label: "Symptom Checker", icon: Brain },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-blue-600" />
          <Link href="/" className="text-xl font-bold">
            SwasthyaSetu
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex ml-8 gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors ${
                isActive(link.href) ? "text-blue-600" : "hover:text-blue-600"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {session && (
          <nav className="hidden md:flex ml-8 gap-6">
            {dashboardLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium flex items-center gap-1 transition-colors ${
                  isActive(link.href) ? "text-blue-600" : "hover:text-blue-600"
                }`}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4 ml-auto">
          <SignInButton />
          
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          <nav className="flex flex-col gap-4 px-4 py-6 border-t">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.href) ? "text-blue-600" : "hover:text-blue-600"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            
            {session && (
              <>
                <div className="border-t pt-4 mt-2">
                  <p className="text-xs font-medium text-gray-500 mb-2">Dashboard</p>
                  {dashboardLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`text-sm font-medium flex items-center gap-2 transition-colors ${
                        isActive(link.href) ? "text-blue-600" : "hover:text-blue-600"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  ))}
                </div>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}