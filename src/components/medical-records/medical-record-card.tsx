// src/components/medical-records/medical-record-card.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, Calendar, MoreHorizontal } from "lucide-react"
import { MedicalRecord } from "@prisma/client"
import { format } from "date-fns"

interface MedicalRecordCardProps {
  record: MedicalRecord
  onViewDetails: (id: string) => void
}

export function MedicalRecordCard({ record, onViewDetails }: MedicalRecordCardProps) {
  const formatDate = (date: Date) => {
    return format(new Date(date), "MMM dd, yyyy")
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{record.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(record.createdAt)}</span>
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Diagnosis</h4>
          <p className="text-sm mt-1">{record.diagnosis}</p>
        </div>

        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Treatment</h4>
          <p className="text-sm mt-1">{record.treatment}</p>
        </div>

        {record.prescription && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground">Prescription</h4>
            <p className="text-sm mt-1">{record.prescription}</p>
          </div>
        )}

        {record.attachments && record.attachments.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Attachments</h4>
            <div className="flex flex-wrap gap-2">
              {record.attachments.map((attachment, index) => (
                <Badge key={index} variant="outline" className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  Document {index + 1}
                  <Button variant="ghost" size="icon" className="h-4 w-4 ml-1">
                    <Download className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Button 
          variant="outline" 
          className="w-full mt-2"
          onClick={() => onViewDetails(record.id)}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  )
}