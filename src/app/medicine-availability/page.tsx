// src/app/medicine-availability/page.tsx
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
  Pill, 
  Search, 
  MapPin, 
  Phone, 
  Star, 
  Clock, 
  Filter, 
  Plus,
  Brain,
  Bell,
  ShoppingCart,
  CheckCircle,
  AlertTriangle,
  Heart,
  Thermometer,
  Activity,
  Droplet,
  X
} from "lucide-react"
import { PharmacyMedicine } from "@prisma/client"

interface MedicineData extends PharmacyMedicine {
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
    latitude?: number | null
    longitude?: number | null
  }
}

interface MedicineReminder {
  id: string
  medicineName: string
  dosage: string
  frequency: string
  time: string
  startDate: string
  endDate: string
  active: boolean
}

interface AIRecommendation {
  id: string
  medicineName: string
  reason: string
  confidence: number
  alternatives: string[]
}

export default function MedicineAvailabilityPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [medicines, setMedicines] = useState<MedicineData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [villageFilter, setVillageFilter] = useState("")
  const [villages, setVillages] = useState<string[]>([])
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false)
  const [isAIRecommendationDialogOpen, setIsAIRecommendationDialogOpen] = useState(false)
  const [reminders, setReminders] = useState<MedicineReminder[]>([])
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([])
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [newSymptom, setNewSymptom] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  
  // Reminder form state
  const [medicineName, setMedicineName] = useState("")
  const [dosage, setDosage] = useState("")
  const [frequency, setFrequency] = useState("")
  const [time, setTime] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
      return
    }

    if (status === "authenticated") {
      fetchMedicines()
      fetchReminders()
    }
  }, [status, router])

  const fetchMedicines = async () => {
    try {
      const response = await fetch(`/api/medicine-availability`)
      
      if (response.ok) {
        const data = await response.json()
        setMedicines(data)
        
        // Extract unique villages
        const uniqueVillages = Array.from(new Set(data.map((m: MedicineData) => m.pharmacy.village))) as string[]
        setVillages(uniqueVillages)
      }
    } catch (error) {
      console.error("Error fetching medicines:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchReminders = async () => {
    try {
      // In a real app, this would be an API call
      // For now, we'll use mock data
      const mockReminders: MedicineReminder[] = [
        {
          id: "1",
          medicineName: "Paracetamol 500mg",
          dosage: "1 tablet",
          frequency: "Twice daily",
          time: "08:00 AM, 08:00 PM",
          startDate: "2023-10-01",
          endDate: "2023-10-07",
          active: true
        },
        {
          id: "2",
          medicineName: "Vitamin D3",
          dosage: "1 capsule",
          frequency: "Once daily",
          time: "09:00 AM",
          startDate: "2023-09-15",
          endDate: "2023-12-15",
          active: true
        }
      ]
      
      setReminders(mockReminders)
    } catch (error) {
      console.error("Error fetching reminders:", error)
    }
  }

  const getAIRecommendations = async () => {
    if (symptoms.length === 0) {
      alert("Please add at least one symptom")
      return
    }

    setAnalyzing(true)
    
    try {
      // In a real app, this would be an API call to OpenAI
      // For now, we'll use mock data
      setTimeout(() => {
        const mockRecommendations: AIRecommendation[] = [
          {
            id: "1",
            medicineName: "Paracetamol 500mg",
            reason: "For fever and body pain",
            confidence: 0.9,
            alternatives: ["Ibuprofen 400mg", "Aspirin 500mg"]
          },
          {
            id: "2",
            medicineName: "Cetirizine 10mg",
            reason: "For allergies and sneezing",
            confidence: 0.8,
            alternatives: ["Loratadine 10mg", "Fexofenadine 180mg"]
          },
          {
            id: "3",
            medicineName: "Dextromethorphan",
            reason: "For dry cough",
            confidence: 0.75,
            alternatives: ["Guaifenesin", "Bromhexine"]
          }
        ]
        
        setAiRecommendations(mockRecommendations)
        setIsAIRecommendationDialogOpen(true)
        setAnalyzing(false)
      }, 1500)
    } catch (error) {
      console.error("Error getting AI recommendations:", error)
      setAnalyzing(false)
    }
  }

  const addSymptom = () => {
    if (newSymptom.trim() && !symptoms.includes(newSymptom.trim())) {
      setSymptoms([...symptoms, newSymptom.trim()])
      setNewSymptom("")
    }
  }

  const removeSymptom = (symptom: string) => {
    setSymptoms(symptoms.filter(s => s !== symptom))
  }

  const addReminder = () => {
    if (!medicineName || !dosage || !frequency || !time || !startDate) {
      alert("Please fill all required fields")
      return
    }

    const newReminder: MedicineReminder = {
      id: Date.now().toString(),
      medicineName,
      dosage,
      frequency,
      time,
      startDate,
      endDate,
      active: true
    }

    setReminders([...reminders, newReminder])
    setIsReminderDialogOpen(false)
    
    // Reset form
    setMedicineName("")
    setDosage("")
    setFrequency("")
    setTime("")
    setStartDate("")
    setEndDate("")
  }

  const toggleReminderStatus = (id: string) => {
    setReminders(reminders.map(reminder => 
      reminder.id === id ? { ...reminder, active: !reminder.active } : reminder
    ))
  }

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(reminder => reminder.id !== id))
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
          <h1 className="text-3xl font-bold">Medicine Management</h1>
          <p className="text-gray-600">Find medicines, set reminders, and get AI recommendations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Bell className="h-4 w-4 mr-2" />
                Set Reminder
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Set Medicine Reminder</DialogTitle>
                <DialogDescription>
                  Create a reminder to take your medicine on time
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="medicine-name">Medicine Name</Label>
                  <Input
                    id="medicine-name"
                    placeholder="e.g., Paracetamol 500mg"
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="dosage">Dosage</Label>
                  <Input
                    id="dosage"
                    placeholder="e.g., 1 tablet"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select value={frequency} onValueChange={setFrequency}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Once daily">Once daily</SelectItem>
                      <SelectItem value="Twice daily">Twice daily</SelectItem>
                      <SelectItem value="Thrice daily">Thrice daily</SelectItem>
                      <SelectItem value="Four times daily">Four times daily</SelectItem>
                      <SelectItem value="As needed">As needed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    placeholder="e.g., 08:00 AM, 08:00 PM"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start-date">Start Date</Label>
                    <Input
                      id="start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="end-date">End Date (Optional)</Label>
                    <Input
                      id="end-date"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsReminderDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={addReminder}>
                    Set Reminder
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={isAIRecommendationDialogOpen} onOpenChange={setIsAIRecommendationDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Brain className="h-4 w-4 mr-2" />
                AI Recommendations
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  AI Medicine Recommendations
                </DialogTitle>
                <DialogDescription>
                  Get personalized medicine recommendations based on your symptoms
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                <div>
                  <Label>Your Symptoms</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {symptoms.map((symptom, index) => (
                      <Badge key={index} variant="outline" className="flex items-center gap-1">
                        {symptom}
                        <button 
                          onClick={() => removeSymptom(symptom)}
                          className="ml-1 rounded-full hover:bg-gray-200"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Add a symptom..."
                      value={newSymptom}
                      onChange={(e) => setNewSymptom(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addSymptom()}
                    />
                    <Button onClick={addSymptom} size="sm">
                      Add
                    </Button>
                  </div>
                  
                  <Button 
                    className="w-full mt-4" 
                    onClick={getAIRecommendations}
                    disabled={analyzing || symptoms.length === 0}
                  >
                    {analyzing ? "Analyzing..." : "Get Recommendations"}
                  </Button>
                </div>
                
                {aiRecommendations.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-3">Recommended Medicines</h3>
                    <div className="space-y-4">
                      {aiRecommendations.map((rec) => (
                        <Card key={rec.id} className="border-purple-200 bg-purple-50">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-semibold text-purple-800">{rec.medicineName}</h4>
                              <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-300">
                                {Math.round(rec.confidence * 100)}% match
                              </Badge>
                            </div>
                            
                            <p className="text-sm text-purple-700 mb-3">{rec.reason}</p>
                            
                            {rec.alternatives.length > 0 && (
                              <div>
                                <h5 className="text-xs font-medium text-purple-700 mb-1">Alternatives</h5>
                                <div className="flex flex-wrap gap-1">
                                  {rec.alternatives.map((alt, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {alt}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            <div className="flex gap-2 mt-3">
                              <Button size="sm" className="flex-1">
                                <Search className="h-3 w-3 mr-1" />
                                Find Nearby
                              </Button>
                              <Button size="sm" variant="outline" className="flex-1">
                                <Bell className="h-3 w-3 mr-1" />
                                Set Reminder
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Important Notice</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        These recommendations are generated by AI and should not replace professional medical advice. 
                        Always consult with a healthcare provider before taking any medication.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="availability" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="availability">Medicine Availability</TabsTrigger>
          <TabsTrigger value="reminders">My Reminders</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="availability" className="space-y-6">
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
                <Card key={medicine.id} className="h-full flex flex-col">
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
                  <CardContent className="flex-1 space-y-4">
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
                  </CardContent>
                  <div className="p-4 pt-0 flex gap-2">
                    <Button className="flex-1">
                      <Phone className="h-4 w-4 mr-2" />
                      Contact
                    </Button>
                    <Button variant="outline" size="icon">
                      <MapPin className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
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
        </TabsContent>

        <TabsContent value="reminders" className="space-y-6">
          {reminders.length > 0 ? (
            <div className="space-y-4">
              {reminders.map((reminder) => (
                <Card key={reminder.id} className={reminder.active ? "" : "opacity-60"}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          <Pill className="h-5 w-5 text-blue-600" />
                          {reminder.medicineName}
                          {reminder.active && (
                            <Badge variant="outline" className="bg-green-50 text-green-800 border-green-200">
                              Active
                            </Badge>
                          )}
                        </h3>
                        <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                          <div>
                            <span className="text-gray-500">Dosage:</span>
                            <span className="ml-1 font-medium">{reminder.dosage}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Frequency:</span>
                            <span className="ml-1 font-medium">{reminder.frequency}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Time:</span>
                            <span className="ml-1 font-medium">{reminder.time}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Start Date:</span>
                            <span className="ml-1 font-medium">{reminder.startDate}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => toggleReminderStatus(reminder.id)}
                        >
                          {reminder.active ? "Pause" : "Activate"}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => deleteReminder(reminder.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No medicine reminders</h3>
                <p className="text-gray-500 mb-4">Set reminders to never miss your medication</p>
                <Button onClick={() => setIsReminderDialogOpen(true)}>
                  Set Reminder
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                AI Medicine Recommendations
              </CardTitle>
              <CardDescription>
                Get personalized medicine recommendations based on your symptoms
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Your Symptoms</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {symptoms.map((symptom, index) => (
                    <Badge key={index} variant="outline" className="flex items-center gap-1">
                      {symptom}
                      <button 
                        onClick={() => removeSymptom(symptom)}
                        className="ml-1 rounded-full hover:bg-gray-200"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="Add a symptom..."
                    value={newSymptom}
                    onChange={(e) => setNewSymptom(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSymptom()}
                  />
                  <Button onClick={addSymptom} size="sm">
                    Add
                  </Button>
                </div>
                
                <Button 
                  className="w-full mt-4" 
                  onClick={getAIRecommendations}
                  disabled={analyzing || symptoms.length === 0}
                >
                  {analyzing ? "Analyzing..." : "Get Recommendations"}
                </Button>
              </div>
              
              {aiRecommendations.length > 0 && (
                <div>
                  <h3 className="font-medium mb-3">Recommended Medicines</h3>
                  <div className="space-y-4">
                    {aiRecommendations.map((rec) => (
                      <Card key={rec.id} className="border-purple-200 bg-purple-50">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-purple-800">{rec.medicineName}</h4>
                            <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-300">
                              {Math.round(rec.confidence * 100)}% match
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-purple-700 mb-3">{rec.reason}</p>
                          
                          {rec.alternatives.length > 0 && (
                            <div>
                              <h5 className="text-xs font-medium text-purple-700 mb-1">Alternatives</h5>
                              <div className="flex flex-wrap gap-1">
                                {rec.alternatives.map((alt, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {alt}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <div className="flex gap-2 mt-3">
                            <Button size="sm" className="flex-1">
                              <Search className="h-3 w-3 mr-1" />
                              Find Nearby
                            </Button>
                            <Button size="sm" variant="outline" className="flex-1">
                              <Bell className="h-3 w-3 mr-1" />
                              Set Reminder
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800">Important Notice</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      These recommendations are generated by AI and should not replace professional medical advice. 
                      Always consult with a healthcare provider before taking any medication.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}