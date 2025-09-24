// src/app/medical-records/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { FileText, Plus, Search, Download, Filter, Calendar } from "lucide-react"
import { MedicalRecordCard } from "@/components/medical-records/medical-record-card"
import { MedicalRecord } from "@prisma/client"

export default function MedicalRecordsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }

    if (status === "authenticated") {
      fetchMedicalRecords()
    }
  }, [status, router])

  const fetchMedicalRecords = async () => {
    try {
      const response = await fetch(`/api/medical-records?userId=${session?.user?.id}`)
      
      if (response.ok) {
        const data = await response.json()
        setRecords(data)
      }
    } catch (error) {
      console.error("Error fetching medical records:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterRecords = () => {
    if (!searchTerm) return records
    
    return records.filter(record => {
      const searchLower = searchTerm.toLowerCase()
      const title = record.title.toLowerCase()
      const diagnosis = record.diagnosis.toLowerCase()
      const treatment = record.treatment.toLowerCase()
      
      return (
        title.includes(searchLower) ||
        diagnosis.includes(searchLower) ||
        treatment.includes(searchLower)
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Health Records</h1>
          <p className="text-gray-600">Manage your medical history and documents</p>
        </div>
        <Button onClick={() => router.push("/medical-records/new")}>
          <Plus className="h-4 w-4 mr-2" />
          Add Record
        </Button>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search records..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
        <Button variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      {filterRecords().length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filterRecords().map((record) => (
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
    </div>
  )
}