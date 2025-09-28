"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Video, 
  Phone, 
  MapPin, 
  User, 
  Star,
  Check,
  X,
  Search,
  Filter,
  ArrowLeft
} from "lucide-react"
import { format } from "date-fns"

interface Doctor {
  id: string
  name: string
  specialization: string
  experience: number
  qualification: string
  rating: number
  reviewCount: number
  consultationFee: number
  availableSlots?: {
    date: Date
    slots: string[]
  }[]
}

export default function NewAppointmentPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [appointmentType, setAppointmentType] = useState<string>("VIDEO_CALL")
  const [reason, setReason] = useState<string>("")
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([])
  const [specializationFilter, setSpecializationFilter] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(true)
  const [booking, setBooking] = useState<boolean>(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }

    if (status === "authenticated") {
      fetchDoctors()
    }
  }, [status, router])

  useEffect(() => {
    filterDoctors()
  }, [doctors, specializationFilter, searchTerm])

  const fetchDoctors = async () => {
    try {
      // Fetch real doctors from the database
      const response = await fetch('/api/doctors')
      if (response.ok) {
        const data = await response.json()
        
        // Add mock available slots to each doctor
        const doctorsWithSlots = data.map((doctor: Doctor) => ({
          ...doctor,
          availableSlots: [
            {
              date: new Date(),
              slots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"]
            },
            {
              date: new Date(Date.now() + 86400000), // Tomorrow
              slots: ["09:00 AM", "10:30 AM", "11:30 AM", "02:30 PM", "04:00 PM"]
            }
          ]
        }))
        
        setDoctors(doctorsWithSlots)
        setFilteredDoctors(doctorsWithSlots)
      } else {
        // Fallback to mock data if API fails
        const mockDoctors: Doctor[] = [
          {
            id: "1",
            name: "Dr. Rajesh Sharma",
            specialization: "Cardiologist",
            experience: 15,
            qualification: "MD, DM Cardiology",
            rating: 4.8,
            reviewCount: 124,
            consultationFee: 800,
            availableSlots: [
              {
                date: new Date(),
                slots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"]
              },
              {
                date: new Date(Date.now() + 86400000), // Tomorrow
                slots: ["09:00 AM", "10:30 AM", "11:30 AM", "02:30 PM", "04:00 PM"]
              }
            ]
          },
          {
            id: "2",
            name: "Dr. Priya Singh",
            specialization: "Gynecologist",
            experience: 12,
            qualification: "MD, DNB Obstetrics & Gynecology",
            rating: 4.9,
            reviewCount: 98,
            consultationFee: 700,
            availableSlots: [
              {
                date: new Date(),
                slots: ["10:00 AM", "11:00 AM", "01:00 PM", "03:00 PM"]
              },
              {
                date: new Date(Date.now() + 86400000),
                slots: ["09:30 AM", "11:30 AM", "02:00 PM", "04:00 PM"]
              }
            ]
          },
          {
            id: "3",
            name: "Dr. Amit Patel",
            specialization: "Pediatrician",
            experience: 10,
            qualification: "MD Pediatrics",
            rating: 4.7,
            reviewCount: 156,
            consultationFee: 600,
            availableSlots: [
              {
                date: new Date(),
                slots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"]
              },
              {
                date: new Date(Date.now() + 86400000),
                slots: ["09:00 AM", "10:30 AM", "11:30 AM", "02:30 PM", "03:30 PM"]
              }
            ]
          },
          {
            id: "4",
            name: "Dr. Sunita Reddy",
            specialization: "Dermatologist",
            experience: 8,
            qualification: "MD Dermatology",
            rating: 4.6,
            reviewCount: 87,
            consultationFee: 750,
            availableSlots: [
              {
                date: new Date(),
                slots: ["11:00 AM", "01:00 PM", "03:00 PM"]
              },
              {
                date: new Date(Date.now() + 86400000),
                slots: ["10:00 AM", "12:00 PM", "02:00 PM", "04:00 PM"]
              }
            ]
          },
          {
            id: "5",
            name: "Dr. Vikram Mehta",
            specialization: "Orthopedic Surgeon",
            experience: 18,
            qualification: "MS Orthopedics, MCh",
            rating: 4.9,
            reviewCount: 203,
            consultationFee: 1000,
            availableSlots: [
              {
                date: new Date(),
                slots: ["09:00 AM", "11:00 AM", "02:00 PM"]
              },
              {
                date: new Date(Date.now() + 86400000),
                slots: ["10:00 AM", "12:00 PM", "03:00 PM"]
              }
            ]
          }
        ]
        
        setDoctors(mockDoctors)
        setFilteredDoctors(mockDoctors)
      }
      setLoading(false)
    } catch (error) {
      console.error("Error fetching doctors:", error)
      setLoading(false)
    }
  }

  const filterDoctors = () => {
    let filtered = doctors
    
    if (specializationFilter) {
      filtered = filtered.filter(doctor => 
        doctor.specialization.toLowerCase().includes(specializationFilter.toLowerCase())
      )
    }
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(doctor => 
        doctor.name.toLowerCase().includes(searchLower) ||
        doctor.specialization.toLowerCase().includes(searchLower)
      )
    }
    
    setFilteredDoctors(filtered)
  }

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot || !reason) {
      alert("Please fill all required fields")
      return
    }

    setBooking(true)
    
    try {
      // Combine date and time
      const [time, period] = selectedSlot.split(' ')
      let hours: number;
      const minutes: number = Number(time.split(':')[1]);
      hours = Number(time.split(':')[0]);
      
      if (period === 'PM' && hours !== 12) {
        hours += 12
      } else if (period === 'AM' && hours === 12) {
        hours = 0
      }
      
      const appointmentDateTime = new Date(selectedDate)
      appointmentDateTime.setHours(hours, minutes, 0, 0)
      
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientId: session?.user?.id,
          doctorId: selectedDoctor.id,
          scheduledAt: appointmentDateTime.toISOString(),
          duration: 30,
          type: appointmentType,
          reason,
        }),
      })
      
      if (response.ok) {
        router.push("/appointments?success=true")
      } else {
        const error = await response.json()
        alert(`Failed to book appointment: ${error.error}`)
      }
    } catch (error) {
      console.error("Error booking appointment:", error)
      alert("Failed to book appointment. Please try again.")
    } finally {
      setBooking(false)
    }
  }

  const specializations = Array.from(new Set(doctors.map(doctor => doctor.specialization)))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Book an Appointment</h1>
        <p className="text-gray-600">Schedule a consultation with a specialist</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Doctor Selection */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Select a Doctor</CardTitle>
              <CardDescription>Choose a specialist for your consultation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6 flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search by name or specialization..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Specializations</SelectItem>
                    {specializations.map((spec) => (
                      <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map((doctor) => (
                    <Card 
                      key={doctor.id} 
                      className={`cursor-pointer transition-all ${
                        selectedDoctor?.id === doctor.id ? 'ring-2 ring-blue-500' : 'hover:shadow-md'
                      }`}
                      onClick={() => setSelectedDoctor(doctor)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-semibold text-lg">
                            {doctor.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-semibold text-lg">{doctor.name}</h3>
                                <p className="text-gray-600">{doctor.specialization}</p>
                                <p className="text-sm text-gray-500">{doctor.qualification} • {doctor.experience} years experience</p>
                              </div>
                              <div className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-medium">{doctor.rating}</span>
                                <span className="text-xs">({doctor.reviewCount})</span>
                              </div>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <div className="text-sm font-medium">₹{doctor.consultationFee} consultation fee</div>
                              <div className="text-sm text-gray-500">
                                {doctor.availableSlots && doctor.availableSlots.length > 0 ? 'Slots available' : 'No slots available'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No doctors found matching your criteria</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking Details */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
              <CardDescription>Review and confirm your appointment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedDoctor ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-semibold">
                      {selectedDoctor.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-semibold">{selectedDoctor.name}</h3>
                      <p className="text-sm text-gray-600">{selectedDoctor.specialization}</p>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="appointment-type">Appointment Type</Label>
                    <Select value={appointmentType} onValueChange={setAppointmentType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="VIDEO_CALL">Video Call</SelectItem>
                        <SelectItem value="PHONE_CALL">Phone Call</SelectItem>
                        <SelectItem value="IN_PERSON">In Person</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Select Date</Label>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => {
                        const today = new Date()
                        today.setHours(0, 0, 0, 0)
                        return date < today
                      }}
                      className="rounded-md border mt-2"
                    />
                  </div>

                  {selectedDate && selectedDoctor.availableSlots && (
                    <div>
                      <Label>Select Time Slot</Label>
                      <div className="grid grid-cols-3 gap-2 mt-2">
                        {selectedDoctor.availableSlots
                          .find(slot => 
                            slot.date.getDate() === selectedDate.getDate() &&
                            slot.date.getMonth() === selectedDate.getMonth() &&
                            slot.date.getFullYear() === selectedDate.getFullYear()
                          )?.slots.map((slot) => (
                            <Button
                              key={slot}
                              variant={selectedSlot === slot ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedSlot(slot)}
                              className="text-xs"
                            >
                              {slot}
                            </Button>
                          ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="reason">Reason for Visit</Label>
                    <Textarea
                      id="reason"
                      placeholder="Describe your symptoms or reason for consultation..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-2"
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Consultation Fee</span>
                      <span className="font-medium">₹{selectedDoctor.consultationFee}</span>
                    </div>
                    <Button 
                      className="w-full" 
                      onClick={handleBookAppointment}
                      disabled={booking || !selectedSlot || !reason}
                    >
                      {booking ? "Booking..." : "Confirm Appointment"}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">Select a doctor to book an appointment</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}