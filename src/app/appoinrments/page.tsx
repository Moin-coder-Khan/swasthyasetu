// src/app/appointments/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Calendar, Clock, Filter, Plus, Search, Video, Phone, MapPin } from "lucide-react"
import { AppointmentCard } from "@/components/appointments/appointment-card"
import { Appointment, AppointmentStatus } from "@prisma/client"

interface AppointmentsData {
  upcoming: (Appointment & {
    patient: { id: string; name: string; email: string; image?: string | null }
    doctor: { id: string; name: string; email: string; image?: string | null; specialization?: string | null }
  })[]
  completed: (Appointment & {
    patient: { id: string; name: string; email: string; image?: string | null }
    doctor: { id: string; name: string; email: string; image?: string | null; specialization?: string | null }
  })[]
  cancelled: (Appointment & {
    patient: { id: string; name: string; email: string; image?: string | null }
    doctor: { id: string; name: string; email: string; image?: string | null; specialization?: string | null }
  })[]
}

export default function AppointmentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<AppointmentsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }

    if (status === "authenticated") {
      fetchAppointmentsData()
    }
  }, [status, router])

  const fetchAppointmentsData = async () => {
    try {
      const [upcomingRes, completedRes, cancelledRes] = await Promise.all([
        fetch(`/api/appointments?userId=${session?.user?.id}&role=${session?.user?.role}`),
        fetch(`/api/appointments?userId=${session?.user?.id}&role=${session?.user?.role}&status=${AppointmentStatus.COMPLETED}`),
        fetch(`/api/appointments?userId=${session?.user?.id}&role=${session?.user?.role}&status=${AppointmentStatus.CANCELLED}`)
      ])

      if (upcomingRes.ok && completedRes.ok && cancelledRes.ok) {
        const [upcoming, completed, cancelled] = await Promise.all([
          upcomingRes.json(),
          completedRes.json(),
          cancelledRes.json()
        ])

        setData({
          upcoming: upcoming.filter((apt: Appointment) => 
            apt.status !== AppointmentStatus.COMPLETED && 
            apt.status !== AppointmentStatus.CANCELLED
          ),
          completed,
          cancelled
        })
      }
    } catch (error) {
      console.error("Error fetching appointments data:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        fetchAppointmentsData()
      }
    } catch (error) {
      console.error("Error updating appointment status:", error)
    }
  }

  const filterAppointments = (appointments: any[]) => {
    if (!searchTerm) return appointments
    
    return appointments.filter(appointment => {
      const searchLower = searchTerm.toLowerCase()
      const patientName = appointment.patient.name.toLowerCase()
      const doctorName = appointment.doctor.name.toLowerCase()
      const specialization = appointment.doctor.specialization?.toLowerCase() || ""
      
      return (
        patientName.includes(searchLower) ||
        doctorName.includes(searchLower) ||
        specialization.includes(searchLower)
      )
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-500 mb-4">Error loading appointments</div>
          <h2 className="text-xl font-semibold">Please try again later</h2>
        </div>
      </div>
    )
  }

  const isDoctor = session?.user?.role === "DOCTOR"

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Appointments</h1>
          <p className="text-gray-600">
            Manage your {isDoctor ? "patient" : ""} appointments
          </p>
        </div>
        <Button onClick={() => router.push("/appointments/new")}>
          <Plus className="h-4 w-4 mr-2" />
          Book Appointment
        </Button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search appointments..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({data.upcoming.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({data.completed.length})</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled ({data.cancelled.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-6">
          {filterAppointments(data.upcoming).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterAppointments(data.upcoming).map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  currentUserId={session?.user?.id || ""}
                  userRole={session?.user?.role || ""}
                  onUpdateStatus={updateAppointmentStatus}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No upcoming appointments</h3>
                <p className="text-gray-500 mb-4">Book your first appointment to get started</p>
                <Button onClick={() => router.push("/appointments/new")}>
                  Book Appointment
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          {filterAppointments(data.completed).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterAppointments(data.completed).map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  currentUserId={session?.user?.id || ""}
                  userRole={session?.user?.role || ""}
                  onUpdateStatus={updateAppointmentStatus}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Clock className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No completed appointments</h3>
                <p className="text-gray-500">Your completed appointments will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="space-y-6">
          {filterAppointments(data.cancelled).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filterAppointments(data.cancelled).map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  currentUserId={session?.user?.id || ""}
                  userRole={session?.user?.role || ""}
                  onUpdateStatus={updateAppointmentStatus}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="text-red-500 mb-4">No cancelled appointments</div>
                <h3 className="text-lg font-medium mb-2">No cancelled appointments</h3>
                <p className="text-gray-500">Your cancelled appointments will appear here</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}