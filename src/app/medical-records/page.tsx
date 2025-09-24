// src/app/medical-records/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  FileText, 
  Plus, 
  Search, 
  Download, 
  Filter, 
  Calendar,
  Upload,
  Brain,
  AlertTriangle,
  CheckCircle,
  Eye,
  Trash2,
  Edit,
  X
} from "lucide-react"
import { format } from "date-fns"
import { MedicalRecord } from "@prisma/client"

interface HealthRecord extends MedicalRecord {
  aiAnalysis?: {
    summary: string
    keyPoints: string[]
    recommendations: string[]
    urgency: "LOW" | "MEDIUM" | "HIGH"
  }
}

export default function MedicalRecordsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [records, setRecords] = useState<HealthRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  
  // Form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [treatment, setTreatment] = useState("")
  const [prescription, setPrescription] = useState("")
  const [notes, setNotes] = useState("")
  const [recordType, setRecordType] = useState("general")
  const [files, setFiles] = useState<File[]>([])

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

  const handleAddRecord = async () => {
    if (!title || !diagnosis || !treatment) {
      alert("Please fill all required fields")
      return
    }

    try {
      const response = await fetch("/api/medical-records", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: session?.user?.id,
          title,
          description,
          diagnosis,
          treatment,
          prescription,
          notes,
          attachments: files.map(file => file.name) // In a real app, you would upload files and get URLs
        }),
      })

      if (response.ok) {
        setIsAddDialogOpen(false)
        resetForm()
        fetchMedicalRecords()
      } else {
        const error = await response.json()
        alert(`Failed to add record: ${error.error}`)
      }
    } catch (error) {
      console.error("Error adding medical record:", error)
      alert("Failed to add medical record. Please try again.")
    }
  }

  const handleAnalyzeRecord = async (recordId: string) => {
    setAnalyzing(true)
    
    try {
      const response = await fetch(`/api/medical-records/${recordId}/analyze`, {
        method: "POST",
      })

      if (response.ok) {
        const analysis = await response.json()
        
        // Update the record with AI analysis
        setRecords(prev => prev.map(record => 
          record.id === recordId ? { ...record, aiAnalysis: analysis } : record
        ))
      } else {
        const error = await response.json()
        alert(`Failed to analyze record: ${error.error}`)
      }
    } catch (error) {
      console.error("Error analyzing medical record:", error)
      alert("Failed to analyze medical record. Please try again.")
    } finally {
      setAnalyzing(false)
    }
  }

  const resetForm = () => {
    setTitle("")
    setDescription("")
    setDiagnosis("")
    setTreatment("")
    setPrescription("")
    setNotes("")
    setRecordType("general")
    setFiles([])
  }

  const filteredRecords = records.filter(record => {
    const matchesSearch = searchTerm === "" || 
      record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.treatment.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = filterType === "all" || record.title.toLowerCase().includes(filterType.toLowerCase())
    
    return matchesSearch && matchesType
  })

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
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Health Record</DialogTitle>
              <DialogDescription>
                Enter your medical information and upload any relevant documents
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Record Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Annual Checkup, Blood Test Results"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="type">Record Type</Label>
                <Select value={recordType} onValueChange={setRecordType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Checkup</SelectItem>
                    <SelectItem value="blood">Blood Test</SelectItem>
                    <SelectItem value="xray">X-Ray</SelectItem>
                    <SelectItem value="mri">MRI Scan</SelectItem>
                    <SelectItem value="prescription">Prescription</SelectItem>
                    <SelectItem value="surgery">Surgery Report</SelectItem>
                    <SelectItem value="vaccination">Vaccination Record</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of the record..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <Textarea
                  id="diagnosis"
                  placeholder="Diagnosis provided by healthcare provider..."
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="treatment">Treatment</Label>
                <Textarea
                  id="treatment"
                  placeholder="Treatment plan or procedures performed..."
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="prescription">Prescription (if any)</Label>
                <Textarea
                  id="prescription"
                  placeholder="Medications prescribed..."
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional information..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              
              <div>
                <Label>Upload Files</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mt-2">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    Drag and drop files here or click to browse
                  </p>
                  <Input
                    type="file"
                    multiple
                    className="hidden"
                    id="file-upload"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => document.getElementById("file-upload")?.click()}
                  >
                    Select Files
                  </Button>
                  {files.length > 0 && (
                    <div className="mt-2 text-sm text-gray-600">
                      {files.length} file(s) selected
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddRecord}>
                  Save Record
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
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
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="blood">Blood Tests</SelectItem>
            <SelectItem value="xray">X-Rays</SelectItem>
            <SelectItem value="mri">MRI Scans</SelectItem>
            <SelectItem value="prescription">Prescriptions</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          More Filters
        </Button>
        <Button variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export All
        </Button>
      </div>

      {filteredRecords.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecords.map((record) => (
            <Card key={record.id} className="h-full flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{record.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      <span>{format(new Date(record.createdAt), "MMM dd, yyyy")}</span>
                    </CardDescription>
                  </div>
                  <Badge variant="outline">
                    {record.title.toLowerCase().includes("blood") ? "Blood Test" :
                     record.title.toLowerCase().includes("xray") ? "X-Ray" :
                     record.title.toLowerCase().includes("mri") ? "MRI" :
                     record.title.toLowerCase().includes("prescription") ? "Prescription" : "General"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground">Diagnosis</h4>
                  <p className="text-sm mt-1 line-clamp-2">{record.diagnosis}</p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-muted-foreground">Treatment</h4>
                  <p className="text-sm mt-1 line-clamp-2">{record.treatment}</p>
                </div>

                {record.prescription && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground">Prescription</h4>
                    <p className="text-sm mt-1 line-clamp-2">{record.prescription}</p>
                  </div>
                )}

                {record.attachments && record.attachments.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Attachments</h4>
                    <div className="flex flex-wrap gap-1">
                      {record.attachments.slice(0, 2).map((attachment, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {attachment}
                        </Badge>
                      ))}
                      {record.attachments.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{record.attachments.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {record.aiAnalysis && (
                  <div className="border rounded-lg p-3 bg-blue-50">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-800">AI Analysis</span>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          record.aiAnalysis.urgency === "HIGH" ? "text-red-800 border-red-300" :
                          record.aiAnalysis.urgency === "MEDIUM" ? "text-yellow-800 border-yellow-300" :
                          "text-green-800 border-green-300"
                        }`}
                      >
                        {record.aiAnalysis.urgency} Priority
                      </Badge>
                    </div>
                    <p className="text-xs text-blue-700 line-clamp-2">{record.aiAnalysis.summary}</p>
                  </div>
                )}
              </CardContent>
              <div className="p-4 pt-0 flex gap-2">
                <Dialog open={isViewDialogOpen && selectedRecord?.id === record.id} onOpenChange={(open) => {
                  setIsViewDialogOpen(open)
                  if (open) setSelectedRecord(record)
                }}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        {selectedRecord?.title}
                      </DialogTitle>
                      <DialogDescription>
                        {selectedRecord && format(new Date(selectedRecord.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                      </DialogDescription>
                    </DialogHeader>
                    
                    {selectedRecord && (
                      <div className="space-y-6">
                        <div>
                          <h3 className="font-medium mb-2">Description</h3>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                            {selectedRecord.description || "No description provided"}
                          </p>
                        </div>
                        
                        <div>
                          <h3 className="font-medium mb-2">Diagnosis</h3>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                            {selectedRecord.diagnosis}
                          </p>
                        </div>
                        
                        <div>
                          <h3 className="font-medium mb-2">Treatment</h3>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                            {selectedRecord.treatment}
                          </p>
                        </div>
                        
                        {selectedRecord.prescription && (
                          <div>
                            <h3 className="font-medium mb-2">Prescription</h3>
                            <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                              {selectedRecord.prescription}
                            </p>
                          </div>
                        )}
                        
                        {selectedRecord.notes && (
                          <div>
                            <h3 className="font-medium mb-2">Additional Notes</h3>
                            <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                              {selectedRecord.notes}
                            </p>
                          </div>
                        )}
                        
                        {selectedRecord.attachments && selectedRecord.attachments.length > 0 && (
                          <div>
                            <h3 className="font-medium mb-2">Attachments</h3>
                            <div className="space-y-2">
                              {selectedRecord.attachments.map((attachment, index) => (
                                <div key={index} className="flex items-center justify-between p-3 border rounded-md">
                                  <span className="text-sm">{attachment}</span>
                                  <Button variant="outline" size="sm">
                                    <Download className="h-3 w-3 mr-1" />
                                    Download
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {selectedRecord.aiAnalysis && (
                          <div className="border rounded-lg p-4 bg-blue-50">
                            <div className="flex items-center gap-2 mb-3">
                              <Brain className="h-5 w-5 text-blue-600" />
                              <span className="font-medium text-blue-800">AI Analysis</span>
                              <Badge 
                                variant="outline" 
                                className={`${
                                  selectedRecord.aiAnalysis.urgency === "HIGH" ? "bg-red-100 text-red-800 border-red-300" :
                                  selectedRecord.aiAnalysis.urgency === "MEDIUM" ? "bg-yellow-100 text-yellow-800 border-yellow-300" :
                                  "bg-green-100 text-green-800 border-green-300"
                                }`}
                              >
                                {selectedRecord.aiAnalysis.urgency} Priority
                              </Badge>
                            </div>
                            
                            <div className="space-y-3">
                              <div>
                                <h4 className="text-sm font-medium text-blue-800 mb-1">Summary</h4>
                                <p className="text-sm text-blue-700">{selectedRecord.aiAnalysis.summary}</p>
                              </div>
                              
                              {selectedRecord.aiAnalysis.keyPoints.length > 0 && (
                                <div>
                                  <h4 className="text-sm font-medium text-blue-800 mb-1">Key Points</h4>
                                  <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
                                    {selectedRecord.aiAnalysis.keyPoints.map((point, index) => (
                                      <li key={index}>{point}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              
                              {selectedRecord.aiAnalysis.recommendations.length > 0 && (
                                <div>
                                  <h4 className="text-sm font-medium text-blue-800 mb-1">Recommendations</h4>
                                  <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
                                    {selectedRecord.aiAnalysis.recommendations.map((recommendation, index) => (
                                      <li key={index}>{recommendation}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex justify-end gap-2 pt-4 border-t">
                          <Button variant="outline">
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Button>
                          <Button variant="outline" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                
                {!record.aiAnalysis && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleAnalyzeRecord(record.id)}
                    disabled={analyzing}
                  >
                    <Brain className="h-3 w-3 mr-1" />
                    {analyzing ? "Analyzing..." : "Analyze"}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">No health records yet</h3>
            <p className="text-gray-500 mb-4">Add your first health record to get started</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              Add Health Record
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}