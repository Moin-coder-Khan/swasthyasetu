// src/app/api/symptom-checker/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { userId, symptoms } = body

    if (!userId || !symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return NextResponse.json(
        { error: 'User ID and symptoms are required' },
        { status: 400 }
      )
    }

    // Create a prompt for the AI
    const prompt = `
      You are a medical AI assistant. Based on the following symptoms provided by a patient, 
      please analyze and provide a preliminary assessment. Include:
      1. Possible conditions that might match these symptoms
      2. Severity level (LOW, MEDIUM, HIGH)
      3. Recommended next steps
      4. Any warning signs that require immediate medical attention
      
      Symptoms: ${symptoms.join(', ')}
      
      Format your response as a JSON object with the following structure:
      {
        "conditions": ["condition1", "condition2"],
        "severity": "LOW|MEDIUM|HIGH",
        "recommendations": ["recommendation1", "recommendation2"],
        "warningSigns": ["warning1", "warning2"]
      }
    `

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful medical assistant." },
        { role: "user", content: prompt }
      ],
      temperature: 0.2,
      max_tokens: 500,
    })

    const aiResponse = completion.choices[0].message.content || '{}'
    let parsedResponse
    
    try {
      parsedResponse = JSON.parse(aiResponse)
    } catch (error) {
      // If JSON parsing fails, use the raw response
      parsedResponse = {
        conditions: [],
        severity: "MEDIUM",
        recommendations: ["Please consult a healthcare professional for an accurate diagnosis."],
        warningSigns: [],
        rawResponse: aiResponse
      }
    }

    // Save the symptom check to the database
    const symptomCheck = await prisma.symptomCheck.create({
      data: {
        userId,
        symptoms,
        aiResponse: JSON.stringify(parsedResponse),
        severity: parsedResponse.severity || "MEDIUM",
      },
    })

    return NextResponse.json({
      id: symptomCheck.id,
      ...parsedResponse,
    })
  } catch (error) {
    console.error('Error in symptom checker:', error)
    return NextResponse.json(
      { error: 'Failed to analyze symptoms' },
      { status: 500 }
    )
  }
}