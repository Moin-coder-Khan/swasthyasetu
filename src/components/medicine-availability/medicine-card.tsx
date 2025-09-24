// src/components/medicine-availability/medicine-card.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pill, MapPin, Phone, Star, Clock } from "lucide-react"
import { PharmacyMedicine } from "@prisma/client"

interface MedicineCardProps {
  medicine: PharmacyMedicine & {
    medicine: { id: string; name: string; description?: string | null; category?: string | null }
    pharmacy: { id: string; name: string; address: string; phone: string; village: string }
  }
}

export function MedicineCard({ medicine }: MedicineCardProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Pill className="h-5 w-5 text-green-600" />
              {medicine.medicine.name}
            </CardTitle>
            {medicine.medicine.category && (
              <CardDescription>{medicine.medicine.category}</CardDescription>
            )}
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
            In Stock
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Pharmacy</h4>
          <p className="text-sm mt-1">{medicine.pharmacy.name}</p>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{medicine.pharmacy.address}, {medicine.pharmacy.village}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="h-4 w-4" />
          <span>{medicine.pharmacy.phone}</span>
        </div>

        <div className="flex justify-between items-center pt-2">
          <div>
            <span className="text-sm font-medium">Price:</span>
            <span className="text-sm ml-1">₹{medicine.price.toFixed(2)}</span>
          </div>
          {medicine.quantity && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{medicine.quantity} left</span>
            </div>
          )}
        </div>

        <Button className="w-full mt-2">
          Contact Pharmacy
        </Button>
      </CardContent>
    </Card>
  )
}