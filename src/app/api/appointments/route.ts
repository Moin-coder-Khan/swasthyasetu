// src/app/api/appointments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AppointmentStatus, AppointmentType, Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const url = new URL(request.url)
    const userId = url.searchParams.get('userId')
    const role = url.searchParams.get('role')
    const status = url.searchParams.get('status') as AppointmentStatus | null

    const whereClause: Prisma.AppointmentWhereInput = {}
    
    // Only add patientId/doctorId filters if userId and role are provided
    if (userId && role === 'PATIENT') {
      whereClause.patientId = userId
    } else if (userId && role === 'DOCTOR') {
      whereClause.doctorId = userId
    }

    // Only add status filter if status is provided and valid
    if (status && Object.values(AppointmentStatus).includes(status)) {
      whereClause.status = status
    }

    const appointments = await prisma.appointment.findMany({
      where: whereClause,
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            specialization: true,
          },
        },
      },
      orderBy: {
        scheduledAt: 'asc',
      },
    })

    return NextResponse.json(appointments)
  } catch (error) {
    console.error('Error fetching appointments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { patientId, doctorId, scheduledAt, duration, type, reason } = body

    if (!patientId || !doctorId || !scheduledAt) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if patient exists
    const patient = await prisma.user.findUnique({
      where: { id: patientId }
    })

    if (!patient) {
      return NextResponse.json(
        { error: 'Patient not found' },
        { status: 404 }
      )
    }

    // Check if doctor exists and has the DOCTOR role
    const doctor = await prisma.user.findFirst({
      where: { 
        id: doctorId,
        role: 'DOCTOR'
      }
    })

    if (!doctor) {
      return NextResponse.json(
        { error: 'Doctor not found' },
        { status: 404 }
      )
    }

    // Check if the time slot is available
    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        doctorId,
        scheduledAt: {
          gte: new Date(new Date(scheduledAt).getTime() - (duration || 30) * 60000),
          lte: new Date(new Date(scheduledAt).getTime() + (duration || 30) * 60000),
        },
        status: {
          in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED, AppointmentStatus.IN_PROGRESS],
        },
      },
    })

    if (existingAppointment) {
      return NextResponse.json(
        { error: 'Time slot not available' },
        { status: 409 }
      )
    }

    // Create a meeting link (in a real app, you would use a service like Zoom, Google Meet, etc.)
    const meetingLink = `https://meet.jit.si/swasthyasetu-${Math.random().toString(36).substring(7)}`

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        scheduledAt: new Date(scheduledAt),
        duration: duration || 30,
        type: type || AppointmentType.VIDEO_CALL,
        reason,
        meetingLink,
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            specialization: true,
          },
        },
      },
    })

    return NextResponse.json(appointment, { status: 201 })
  } catch (error) {
    console.error('Error creating appointment:', error)
    return NextResponse.json(
      { error: 'Failed to create appointment' },
      { status: 500 }
    )
  }
}