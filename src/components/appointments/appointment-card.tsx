// src/components/appointments/appointment-card.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, Video, Phone, MapPin, User, CheckCircle, XCircle } from "lucide-react"
import { Appointment, AppointmentStatus, AppointmentType } from "@prisma/client"
import { format } from "date-fns"

interface AppointmentCardProps {
  appointment: Appointment & {
    patient: { id: string; name: string; email: string; image?: string | null }
    doctor: { id: string; name: string; email: string; image?: string | null; specialization?: string | null }
  }
  currentUserId: string
  userRole: string
  onUpdateStatus: (id: string, status: AppointmentStatus) => void
}

export function AppointmentCard({ appointment, currentUserId, userRole, onUpdateStatus }: AppointmentCardProps) {
  const isDoctor = userRole === "DOCTOR"
  const isPatient = userRole === "PATIENT"
  const isCurrentUserDoctor = isDoctor && appointment.doctorId === currentUserId
  const isCurrentUserPatient = isPatient && appointment.patientId === currentUserId
  
  const canUpdateStatus = 
    (isCurrentUserDoctor && appointment.status === AppointmentStatus.SCHEDULED) ||
    (isCurrentUserPatient && appointment.status === AppointmentStatus.SCHEDULED)

  const getAppointmentTypeIcon = () => {
    switch (appointment.type) {
      case AppointmentType.VIDEO_CALL:
        return <Video className="h-4 w-4" />
      case AppointmentType.PHONE_CALL:
        return <Phone className="h-4 w-4" />
      case AppointmentType.IN_PERSON:
        return <MapPin className="h-4 w-4" />
      default:
        return <Video className="h-4 w-4" />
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

  const formatDate = (date: Date) => {
    return format(new Date(date), "MMM dd, yyyy")
  }

  const formatTime = (date: Date) => {
    return format(new Date(date), "hh:mm a")
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">
              {isDoctor ? `Patient: ${appointment.patient.name}` : `Dr. ${appointment.doctor.name}`}
            </CardTitle>
            {appointment.doctor.specialization && (
              <CardDescription className="text-sm">
                {appointment.doctor.specialization}
              </CardDescription>
            )}
          </div>
          <Badge className={getStatusColor(appointment.status)}>
            {appointment.status.replace("_", " ")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(appointment.scheduledAt)}</span>
          <Clock className="h-4 w-4 ml-2" />
          <span>{formatTime(appointment.scheduledAt)}</span>
          <span className="ml-2">({appointment.duration} mins)</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          {getAppointmentTypeIcon()}
          <span className="capitalize">{appointment.type.replace("_", " ")}</span>
        </div>

        {appointment.reason && (
          <div className="text-sm">
            <span className="font-medium">Reason:</span> {appointment.reason}
          </div>
        )}

        {appointment.meetingLink && appointment.status === AppointmentStatus.CONFIRMED && (
          <div className="pt-2">
            <Button asChild className="w-full">
              <a href={appointment.meetingLink} target="_blank" rel="noopener noreferrer">
                Join Consultation
              </a>
            </Button>
          </div>
        )}

        {canUpdateStatus && (
          <div className="flex gap-2 pt-2">
            {isCurrentUserDoctor && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onUpdateStatus(appointment.id, AppointmentStatus.CONFIRMED)}
                className="flex items-center gap-1"
              >
                <CheckCircle className="h-4 w-4" />
                Confirm
              </Button>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onUpdateStatus(appointment.id, AppointmentStatus.CANCELLED)}
              className="flex items-center gap-1"
            >
              <XCircle className="h-4 w-4" />
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}