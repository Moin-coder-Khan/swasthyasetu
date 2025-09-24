// src/app/dashboard/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Calendar, 
  Clock, 
  FileText, 
  Pill, 
  Brain, 
  User, 
  Plus,
  Video,
  Phone,
  MapPin,
  TrendingUp,
  AlertCircle
} from "lucide-react"
import { AppointmentCard } from "@/components/appointments/appointment-card"
import { MedicalRecordCard } from "@/components/medical-records/medical-record-card"
import { MedicineCard } from "@/components/medicine-availability/medicine-card"
import { SymptomChecker } from "@/components/symptom-checker/symptom-checker"
import { Appointment, AppointmentStatus, MedicalRecord, PharmacyMedicine } from "@prisma/client"

interface DashboardData {
  upcomingAppointments: (Appointment & {
    patient: { id: string; name: string; email: string; image?: string | null }
    doctor: { id: string; name: string; email: string; image?: string | null; specialization?: string | null }
  })[]
  recentRecords: MedicalRecord[]
  availableMedicines: (PharmacyMedicine & {
    medicine: { id: string; name: string; description?: string | null; category?: string | null }
    pharmacy: { id: string; name: string; address: string; phone: string; village: string }
  })[]
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }

    if (status === "authenticated") {
      fetchDashboardData()
    }
  }, [status, router])

  const fetchDashboardData = async () => {
    try {
      const [appointmentsRes, recordsRes, medicinesRes] = await Promise.all([
        fetch(`/api/appointments?userId=${session?.user?.id}&role=${session?.user?.role}&status=${AppointmentStatus.SCHEDULED}`),
        fetch(`/api/medical-records?userId=${session?.user?.id}`),
        fetch(`/api/medicine-availability`)
      ])

      if (appointmentsRes.ok && recordsRes.ok && medicinesRes.ok) {
        const [appointments, records, medicines] = await Promise.all([
          appointmentsRes.json(),
          recordsRes.json(),
          medicinesRes.json()
        ])

        setData({
          upcomingAppointments: appointments,
          recentRecords: records.slice(0, 3), // Get only the 3 most recent records
          availableMedicines: medicines.slice(0, 3) // Get only 3 medicines
        })
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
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
        fetchDashboardData()
      }
    } catch (error) {
      console.error("Error updating appointment status:", error)
    }
  }

  const isDoctor = session?.user?.role === "DOCTOR"
  const isPatient = session?.user?.role === "PATIENT"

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
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Error loading dashboard</h2>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {session?.user?.name}!
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={isDoctor ? "default" : "outline"}>
            {isDoctor ? "Doctor" : "Patient"}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="records">Health Records</TabsTrigger>
          <TabsTrigger value="medicines">Medicines</TabsTrigger>
          <TabsTrigger value="symptoms">Symptom Checker</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.upcomingAppointments.length}</div>
                <p className="text-xs text-muted-foreground">
                  {data.upcomingAppointments.length > 0 ? "Next appointment soon" : "No appointments scheduled"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Health Records</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.recentRecords.length}</div>
                <p className="text-xs text-muted-foreground">
                  {data.recentRecords.length > 0 ? "Recent records available" : "No records yet"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Medicines</CardTitle>
                <Pill className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.availableMedicines.length}</div>
                <p className="text-xs text-muted-foreground">
                  Medicines in stock at local pharmacies
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Health Status</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Good</div>
                <p className="text-xs text-muted-foreground">
                  Based on recent health records
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Appointments</CardTitle>
                <CardDescription>Your scheduled consultations</CardDescription>
              </CardHeader>
              <CardContent>
                {data.upcomingAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {data.upcomingAppointments.slice(0, 2).map((appointment) => (
                      <div key={appointment.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            {appointment.type === "VIDEO_CALL" ? (
                              <Video className="h-5 w-5 text-blue-600" />
                            ) : appointment.type === "PHONE_CALL" ? (
                              <Phone className="h-5 w-5 text-blue-600" />
                            ) : (
                              <MapPin className="h-5 w-5 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">
                              {isDoctor ? appointment.patient.name : `Dr. ${appointment.doctor.name}`}
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(appointment.scheduledAt).toLocaleDateString()} at {new Date(appointment.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <Badge>{appointment.status.replace("_", " ")}</Badge>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" onClick={() => router.push("/appointments")}>
                      View All Appointments
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No upcoming appointments</p>
                    <Button className="mt-4" onClick={() => router.push("/appointments")}>
                      Book an Appointment
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Health Records</CardTitle>
                <CardDescription>Your latest medical information</CardDescription>
              </CardHeader>
              <CardContent>
                {data.recentRecords.length > 0 ? (
                  <div className="space-y-4">
                    {data.recentRecords.map((record) => (
                      <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium">{record.title}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(record.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full" onClick={() => router.push("/medical-records")}>
                      View All Records
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No health records yet</p>
                    <Button className="mt-4" onClick={() => router.push("/medical-records")}>
                      Add Health Record
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="appointments" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Appointments</h2>
            <Button onClick={() => router.push("/appointments/new")}>
              <Plus className="h-4 w-4 mr-2" />
              Book Appointment
            </Button>
          </div>

          {data.upcomingAppointments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.upcomingAppointments.map((appointment) => (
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
                <h3 className="text-lg font-medium mb-2">No appointments scheduled</h3>
                <p className="text-gray-500 mb-4">Book your first appointment to get started</p>
                <Button onClick={() => router.push("/appointments/new")}>
                  Book Appointment
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="records" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Health Records</h2>
            <Button onClick={() => router.push("/medical-records/new")}>
              <Plus className="h-4 w-4 mr-2" />
              Add Record
            </Button>
          </div>

          {data.recentRecords.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.recentRecords.map((record) => (
                <MedicalRecordCard
                  key={record.id}
                  record={record}
                  onViewDetails={(id) => router.push(`/medical-records/${id}`)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No health records yet</h3>
                <p className="text-gray-500 mb-4">Add your first health record to get started</p>
                <Button onClick={() => router.push("/medical-records/new")}>
                  Add Health Record
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="medicines" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Medicine Availability</h2>
            <Button onClick={() => router.push("/medicine-availability/search")}>
              <Plus className="h-4 w-4 mr-2" />
              Search Medicines
            </Button>
          </div>

          {data.availableMedicines.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.availableMedicines.map((medicine) => (
                <MedicineCard key={medicine.id} medicine={medicine} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Pill className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No medicines found</h3>
                <p className="text-gray-500 mb-4">Search for medicines to check availability</p>
                <Button onClick={() => router.push("/medicine-availability/search")}>
                  Search Medicines
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="symptoms" className="space-y-6">
          <h2 className="text-2xl font-bold">Symptom Checker</h2>
          <SymptomChecker />
        </TabsContent>
      </Tabs>
    </div>
  )
}