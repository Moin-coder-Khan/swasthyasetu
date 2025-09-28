// src/app/api/appointments/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AppointmentStatus } from '@prisma/client'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { status } = body

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      )
    }

    // Await params before using
    const { id } = await context.params

    // Validate if appointment exists and user has permission
    const existingAppointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
      },
    })

    if (!existingAppointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    // Check if user has permission to update this appointment
    const userId = session.user.id
    const userRole = session.user.role
    
    if (userRole === 'PATIENT' && existingAppointment.patientId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized to update this appointment' },
        { status: 403 }
      )
    }

    if (userRole === 'DOCTOR' && existingAppointment.doctorId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized to update this appointment' },
        { status: 403 }
      )
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status },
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

    return NextResponse.json(appointment)
  } catch (error) {
    console.error('Error updating appointment:', error)
    return NextResponse.json(
      { error: 'Failed to update appointment' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    const appointment = await prisma.appointment.findUnique({
      where: { id },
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

    if (!appointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    // Check if user has permission to view this appointment
    const userId = session.user.id
    const userRole = session.user.role
    
    if (userRole === 'PATIENT' && appointment.patientId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized to view this appointment' },
        { status: 403 }
      )
    }

    if (userRole === 'DOCTOR' && appointment.doctorId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized to view this appointment' },
        { status: 403 }
      )
    }

    return NextResponse.json(appointment)
  } catch (error) {
    console.error('Error fetching appointment:', error)
    return NextResponse.json(
      { error: 'Failed to fetch appointment' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await context.params

    // Validate if appointment exists and user has permission
    const existingAppointment = await prisma.appointment.findUnique({
      where: { id },
    })

    if (!existingAppointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    // Check if user has permission to delete this appointment
    const userId = session.user.id
    const userRole = session.user.role
    
    if (userRole === 'PATIENT' && existingAppointment.patientId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this appointment' },
        { status: 403 }
      )
    }

    if (userRole === 'DOCTOR' && existingAppointment.doctorId !== userId) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this appointment' },
        { status: 403 }
      )
    }

    // Only allow cancellation, not hard deletion
    if (existingAppointment.status !== AppointmentStatus.CANCELLED) {
      const updatedAppointment = await prisma.appointment.update({
        where: { id },
        data: { status: AppointmentStatus.CANCELLED },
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

      return NextResponse.json(updatedAppointment)
    } else {
      await prisma.appointment.delete({
        where: { id },
      })

      return NextResponse.json({ message: 'Appointment deleted successfully' })
    }
  } catch (error) {
    console.error('Error deleting appointment:', error)
    return NextResponse.json(
      { error: 'Failed to delete appointment' },
      { status: 500 }
    )
  }
}