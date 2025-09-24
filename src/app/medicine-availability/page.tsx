"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pill, Search, MapPin, Phone, Star, Clock, Filter, Plus } from "lucide-react"
import { MedicineCard } from "@/components/medicine-availability/medicine-card"
import { PharmacyMedicine } from "@prisma/client"

export default function MedicineAvailabilityPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [medicines, setMedicines] = useState<(PharmacyMedicine & {
    medicine: {
      id: string
      name: string
      description?: string | null
      category?: string | null
    }
    pharmacy: {
      id: string
      name: string
      address: string
      phone: string
      village: string
    }
  })[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [villageFilter, setVillageFilter] = useState("")
  const [villages, setVillages] = useState<string[]>([])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }

    if (status === "authenticated") {
      fetchMedicines()
    }
  }, [status, router])

  const fetchMedicines = async () => {
    try {
      const response = await fetch(`/api/medicine-availability`)
      
      if (response.ok) {
        const data = await response.json()
        setMedicines(data)
        
        // Extract unique villages
        const uniqueVillages = Array.from(new Set(data.map((m: any) => m.pharmacy.village))) as string[]
        setVillages(uniqueVillages)
      }
    } catch (error) {
      console.error("Error fetching medicines:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterMedicines = () => {
    let filtered = medicines
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(medicine => 
        medicine.medicine.name.toLowerCase().includes(searchLower)
      )
    }
    
    if (villageFilter) {
      filtered = filtered.filter(medicine => 
        medicine.pharmacy.village === villageFilter
      )
    }
    
    return filtered
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Medicine Availability</h1>
          <p className="text-gray-600">Find medicines available at local pharmacies</p>
        </div>
        <Button onClick={() => router.push("/medicine-availability/search")}>
          <Plus className="h-4 w-4 mr-2" />
          Advanced Search
        </Button>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search medicines..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={villageFilter} onValueChange={setVillageFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by village" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Villages</SelectItem>
            {villages.map((village) => (
              <SelectItem key={village} value={village}>
                {village}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          More Filters
        </Button>
      </div>

      {filterMedicines().length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filterMedicines().map((medicine) => (
            <MedicineCard key={medicine.id} medicine={medicine} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Pill className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">No medicines found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
            <Button onClick={() => {
              setSearchTerm("")
              setVillageFilter("")
            }}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}