// src/components/symptom-checker/symptom-checker.tsx
"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Brain, Plus, X, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { useSession } from "next-auth/react"

interface SymptomResult {
  conditions: string[]
  severity: string
  recommendations: string[]
  warningSigns: string[]
}

export function SymptomChecker() {
  const { data: session } = useSession()
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [newSymptom, setNewSymptom] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<SymptomResult | null>(null)

  const addSymptom = () => {
    if (newSymptom.trim() && !symptoms.includes(newSymptom.trim())) {
      setSymptoms([...symptoms, newSymptom.trim()])
      setNewSymptom("")
    }
  }

  const removeSymptom = (symptom: string) => {
    setSymptoms(symptoms.filter(s => s !== symptom))
  }

  const checkSymptoms = async () => {
    if (symptoms.length === 0) return

    setIsLoading(true)
    try {
      const response = await fetch("/api/symptom-checker", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: session?.user?.id,
          symptoms,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to check symptoms")
      }

      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error("Error checking symptoms:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "LOW":
        return "bg-green-100 text-green-800"
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800"
      case "HIGH":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "LOW":
        return <CheckCircle className="h-4 w-4" />
      case "MEDIUM":
        return <Clock className="h-4 w-4" />
      case "HIGH":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            AI Symptom Checker
          </CardTitle>
          <CardDescription>
            Enter your symptoms to get a preliminary health assessment powered by AI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter a symptom (e.g., headache, fever)"
              value={newSymptom}
              onChange={(e) => setNewSymptom(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSymptom()}
            />
            <Button onClick={addSymptom}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {symptoms.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Your Symptoms:</h4>
              <div className="flex flex-wrap gap-2">
                {symptoms.map((symptom, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    {symptom}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 ml-1"
                      onClick={() => removeSymptom(symptom)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <Button 
            onClick={checkSymptoms} 
            disabled={symptoms.length === 0 || isLoading}
            className="w-full"
          >
            {isLoading ? "Analyzing..." : "Check Symptoms"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getSeverityIcon(result.severity)}
              Assessment Results
              <Badge className={getSeverityColor(result.severity)}>
                {result.severity} Severity
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Possible Conditions</h4>
              <div className="flex flex-wrap gap-2">
                {result.conditions.map((condition, index) => (
                  <Badge key={index} variant="outline">
                    {condition}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Recommendations</h4>
              <ul className="space-y-1">
                {result.recommendations.map((recommendation, index) => (
                  <li key={index} className="text-sm flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>

            {result.warningSigns.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Warning Signs</h4>
                <ul className="space-y-1">
                  {result.warningSigns.map((warning, index) => (
                    <li key={index} className="text-sm flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      {warning}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 border-t">
              <p className="text-xs text-muted-foreground">
                This assessment is not a substitute for professional medical advice. Please consult a healthcare provider for an accurate diagnosis.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}