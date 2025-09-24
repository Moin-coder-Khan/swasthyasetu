// src/app/page.tsx
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Footer } from "@/components/landing/footer"
import { 
  Heart, 
  Video, 
  FileText, 
  Pill, 
  Brain, 
  Users, 
  Clock, 
  Shield,
  Star,
  ArrowRight,
  CheckCircle
} from "lucide-react"
import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium bg-blue-50 text-blue-700 ring-1 ring-blue-700/10 mb-8">
            <Heart className="h-4 w-4 mr-2" />
            Revolutionizing Rural Healthcare
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Healthcare That
            <span className="text-blue-600 block">Comes to You</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            SwasthyaSetu connects 173 villages around Nabha to quality healthcare through telemedicine, 
            digital health records, and AI-powered medical assistance.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" className="text-lg px-8 py-6" asChild>
              <Link href="/dashboard">
                Get Started Today
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 py-6" asChild>
              <Link href="#features">Learn More</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">173</div>
              <div className="text-gray-600">Villages Served</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">11</div>
              <div className="text-gray-600">Available Doctors</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">24/7</div>
              <div className="text-gray-600">AI Health Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Healthcare Solutions
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need for quality healthcare, designed specifically for rural communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Video className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-xl">Video Consultations</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Connect with certified doctors through high-quality video calls, 
                  even with low bandwidth internet.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Digital Health Records</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Secure, offline-accessible digital health records that follow you 
                  wherever you go for treatment.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Pill className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-xl">Medicine Tracker</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Real-time updates on medicine availability at local pharmacies, 
                  saving you unnecessary trips.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="text-xl">AI Health Assistant</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Get instant symptom analysis and health guidance powered by 
                  advanced AI, available 24/7.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Bridging the Healthcare Gap in Rural Communities
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Nabha and surrounding villages face significant healthcare challenges with limited 
                access to doctors and medical facilities. Our platform addresses these issues by:
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg">Reducing Travel Burden</h3>
                    <p className="text-gray-600">Eliminate long, costly trips to distant hospitals with virtual consultations.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg">Access to Specialists</h3>
                    <p className="text-gray-600">Connect with specialists who may not be available locally.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg">Medicine Availability</h3>
                    <p className="text-gray-600">Know which pharmacies have your medicines in stock before you travel.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-lg">Offline Accessibility</h3>
                    <p className="text-gray-600">Access your health records even without internet connection.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <Card className="bg-blue-50 border-blue-100">
                <CardHeader className="pb-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">50,000+</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription>People Benefited</CardDescription>
                </CardContent>
              </Card>
              
              <Card className="bg-green-50 border-green-100">
                <CardHeader className="pb-2">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-2">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <CardTitle className="text-lg">85%</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription>Time Saved</CardDescription>
                </CardContent>
              </Card>
              
              <Card className="bg-purple-50 border-purple-100">
                <CardHeader className="pb-2">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
                    <Shield className="h-5 w-5 text-purple-600" />
                  </div>
                  <CardTitle className="text-lg">100%</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription>Secure & Private</CardDescription>
                </CardContent>
              </Card>
              
              <Card className="bg-orange-50 border-orange-100">
                <CardHeader className="pb-2">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-2">
                    <Star className="h-5 w-5 text-orange-600" />
                  </div>
                  <CardTitle className="text-lg">4.8/5</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription>User Satisfaction</CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 md:p-12 text-center text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Transform Healthcare Access?
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto text-blue-100">
              Join thousands of patients and doctors already using SwasthyaSetu to bridge the healthcare gap.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-6" asChild>
                <Link href="/dashboard">Sign In to Dashboard</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-6 border-white text-white hover:bg-white hover:text-blue-600" asChild>
                <Link href="#contact">Contact Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}