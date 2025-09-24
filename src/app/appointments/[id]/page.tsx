// src/app/appointments/[id]/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Calendar, 
  Clock, 
  Video, 
  Phone, 
  MapPin, 
  User, 
  Star,
  ArrowLeft,
  MessageSquare,
  FileText,
  Pill,
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react"
import { format } from "date-fns"
import { Appointment, AppointmentStatus, AppointmentType } from "@prisma/client"

interface AppointmentDetails extends Appointment {
  patient: {
    id: string
    name: string
    email: string
    image?: string | null
    phone?: string | null
    village?: string | null
  }
  doctor: {
    id: string
    name: string
    email: string
    image?: string | null
    specialization?: string | null
    qualification?: string | null
    experience?: number | null
  }
}

export default function AppointmentDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [appointment, setAppointment] = useState<AppointmentDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchAppointmentDetails()
  }, [params.id])

  const fetchAppointmentDetails = async () => {
    try {
      const response = await fetch(`/api/appointments/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setAppointment(data)
      } else {
        console.error("Failed to fetch appointment details")
      }
    } catch (error) {
      console.error("Error fetching appointment details:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateAppointmentStatus = async (status: AppointmentStatus) => {
    setUpdating(true)
    try {
      const response = await fetch(`/api/appointments/${params.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        fetchAppointmentDetails()
      } else {
        console.error("Failed to update appointment status")
      }
    } catch (error) {
      console.error("Error updating appointment status:", error)
    } finally {
      setUpdating(false)
    }
  }

  const joinConsultation = () => {
    if (appointment?.meetingLink) {
      window.open(appointment.meetingLink, "_blank")
    }
  }

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.SCHEDULED:
        return "bg-blue-100 text-blue-800"
      case AppointmentStatus.CONFIRMED:
        return "bg-green-100 text-green-800"
      case AppointmentStatus.IN_PROGRESS:
        return "bg-yellow-100 text-yellow-800"
      case AppointmentStatus.COMPLETED:
        return "bg-emerald-100 text-emerald-800"
      case AppointmentStatus.CANCELLED:
        return "bg-red-100 text-red-800"
      case AppointmentStatus.NO_SHOW:
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getAppointmentTypeIcon = () => {
    switch (appointment?.type) {
      case AppointmentType.VIDEO_CALL:
        return <Video className="h-5 w-5" />
      case AppointmentType.PHONE_CALL:
        return <Phone className="h-5 w-5" />
      case AppointmentType.IN_PERSON:
        return <MapPin className="h-5 w-5" />
      default:
        return <Video className="h-5 w-5" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold">Appointment not found</h2>
          <p className="text-gray-600 mb-4">The appointment you're looking for doesn't exist</p>
          <Button onClick={() => router.push("/appointments")}>
            Back to Appointments
          </Button>
        </div>
      </div>
    )
  }

  const isDoctor = session?.user?.role === "DOCTOR"
  const isPatient = session?.user?.role === "PATIENT"
  const isCurrentUserDoctor = isDoctor && appointment.doctorId === session?.user?.id
  const isCurrentUserPatient = isPatient && appointment.patientId === session?.user?.id

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">Appointment Details</h1>
        <p className="text-gray-600">View and manage your appointment information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {getAppointmentTypeIcon()}
                    {appointment.type.replace("_", " ")} Appointment
                  </CardTitle>
                  <CardDescription>
                    {format(new Date(appointment.scheduledAt), "EEEE, MMMM d, yyyy 'at' h:mm a")}
                  </CardDescription>
                </div>
                <Badge className={getStatusColor(appointment.status)}>
                  {appointment.status.replace("_", " ")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-2">Patient Information</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-semibold">
                      {appointment.patient.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="font-medium">{appointment.patient.name}</p>
                      <p className="text-sm text-gray-600">{appointment.patient.email}</p>
                      {appointment.patient.phone && (
                        <p className="text-sm text-gray-600">{appointment.patient.phone}</p>
                      )}
                      {appointment.patient.village && (
                        <p className="text-sm text-gray-600">{appointment.patient.village}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Doctor Information</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-semibold">
                      {appointment.doctor.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="font-medium">Dr. {appointment.doctor.name}</p>
                      <p className="text-sm text-gray-600">{appointment.doctor.specialization}</p>
                      {appointment.doctor.qualification && (
                        <p className="text-sm text-gray-600">{appointment.doctor.qualification}</p>
                      )}
                      {appointment.doctor.experience && (
                        <p className="text-sm text-gray-600">{appointment.doctor.experience} years experience</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {appointment.reason && (
                <div className="mt-6">
                  <h3 className="font-medium mb-2">Reason for Visit</h3>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                    {appointment.reason}
                  </p>
                </div>
              )}

              {appointment.notes && (
                <div className="mt-6">
                  <h3 className="font-medium mb-2">Notes</h3>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                    {appointment.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="prescription">Prescription</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Appointment Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="font-medium">{appointment.duration} minutes</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="font-medium">{appointment.status.replace("_", " ")}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Booked On</p>
                      <p className="font-medium">{format(new Date(appointment.createdAt), "MMM d, yyyy")}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Last Updated</p>
                      <p className="font-medium">{format(new Date(appointment.updatedAt), "MMM d, yyyy")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="prescription" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Prescription</CardTitle>
                  <CardDescription>
                    {appointment.status === AppointmentStatus.COMPLETED 
                      ? "Prescription provided by the doctor" 
                      : "Prescription will be available after the consultation"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {appointment.status === AppointmentStatus.COMPLETED ? (
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-semibold">Dr. {appointment.doctor.name}</h3>
                            <p className="text-sm text-gray-600">{appointment.doctor.specialization}</p>
                          </div>
                          <div className="text-sm text-gray-500">
                            {format(new Date(), "MMM d, yyyy")}
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h4 className="font-medium text-sm">Medications</h4>
                            <ul className="mt-1 space-y-2">
                              <li className="flex justify-between text-sm">
                                <span>Paracetamol 500mg</span>
                                <span>1 tablet twice daily after meals</span>
                              </li>
                              <li className="flex justify-between text-sm">
                                <span>Azithromycin 250mg</span>
                                <span>1 tablet once daily for 3 days</span>
                              </li>
                              <li className="flex justify-between text-sm">
                                <span>Vitamin C 500mg</span>
                                <span>1 tablet once daily</span>
                              </li>
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-sm">Instructions</h4>
                            <p className="text-sm mt-1">
                              Take complete rest for 2 days. Drink plenty of fluids. 
                              Avoid spicy and oily food. Follow up after 1 week.
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4 mr-2" />
                          Download PDF
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Ask Question
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Pill className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Prescription will be available after the consultation</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="reports" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Medical Reports</CardTitle>
                  <CardDescription>
                    {appointment.status === AppointmentStatus.COMPLETED 
                      ? "Reports and test results related to this appointment" 
                      : "Reports will be available after the consultation"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {appointment.status === AppointmentStatus.COMPLETED ? (
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium mb-3">Blood Test Report</h4>
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-600">
                            Uploaded on {format(new Date(Date.now() - 86400000), "MMM d, yyyy")}
                          </div>
                          <Button variant="outline" size="sm">
                            View Report
                          </Button>
                        </div>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <h4 className="font-medium mb-3">X-Ray Report</h4>
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-600">
                            Uploaded on {format(new Date(Date.now() - 86400000), "MMM d, yyyy")}
                          </div>
                          <Button variant="outline" size="sm">
                            View Report
                          </Button>
                        </div>
                      </div>
                      
                      <Button variant="outline" className="w-full">
                        <FileText className="h-4 w-4 mr-2" />
                        Upload New Report
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Reports will be available after the consultation</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Actions Sidebar */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {appointment.status === AppointmentStatus.SCHEDULED && (
                <>
                  {isCurrentUserDoctor && (
                    <Button 
                      className="w-full" 
                      onClick={() => updateAppointmentStatus(AppointmentStatus.CONFIRMED)}
                      disabled={updating}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {updating ? "Confirming..." : "Confirm Appointment"}
                    </Button>
                  )}
                  
                  {(isCurrentUserDoctor || isCurrentUserPatient) && (
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={() => updateAppointmentStatus(AppointmentStatus.CANCELLED)}
                      disabled={updating}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      {updating ? "Cancelling..." : "Cancel Appointment"}
                    </Button>
                  )}
                </>
              )}
              
              {appointment.status === AppointmentStatus.CONFIRMED && (
                <>
                  {isCurrentUserDoctor && (
                    <Button 
                      className="w-full" 
                      onClick={() => updateAppointmentStatus(AppointmentStatus.IN_PROGRESS)}
                      disabled={updating}
                    >
                      <Video className="h-4 w-4 mr-2" />
                      {updating ? "Starting..." : "Start Consultation"}
                    </Button>
                  )}
                  
                  {(isCurrentUserDoctor || isCurrentUserPatient) && (
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={() => updateAppointmentStatus(AppointmentStatus.CANCELLED)}
                      disabled={updating}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      {updating ? "Cancelling..." : "Cancel Appointment"}
                    </Button>
                  )}
                </>
              )}
              
              {appointment.status === AppointmentStatus.IN_PROGRESS && (
                <>
                  {appointment.meetingLink && (
                    <Button className="w-full" onClick={joinConsultation}>
                      <Video className="h-4 w-4 mr-2" />
                      Join Consultation
                    </Button>
                  )}
                  
                  {isCurrentUserDoctor && (
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={() => updateAppointmentStatus(AppointmentStatus.COMPLETED)}
                      disabled={updating}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {updating ? "Completing..." : "Complete Consultation"}
                    </Button>
                  )}
                </>
              )}
              
              <Button variant="outline" className="w-full">
                <MessageSquare className="h-4 w-4 mr-2" />
                Send Message
              </Button>
              
              <Button variant="outline" className="w-full">
                <FileText className="h-4 w-4 mr-2" />
                View Medical History
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}