// src/app/api/health-reports/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const url = new URL(request.url)
    const userId = url.searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const healthReports = await prisma.healthReport.findMany({
      where: { userId },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(healthReports)
  } catch (error) {
    console.error('Error fetching health reports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch health reports' },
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
    const { userId, doctorId, title, description, reportType, fileUrl } = body

    if (!userId || !title || !reportType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const healthReport = await prisma.healthReport.create({
      data: {
        userId,
        doctorId,
        title,
        description,
        reportType,
        fileUrl,
      },
      include: {
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
          },
        },
      },
    })

    return NextResponse.json(healthReport, { status: 201 })
  } catch (error) {
    console.error('Error creating health report:', error)
    return NextResponse.json(
      { error: 'Failed to create health report' },
      { status: 500 }
    )
  }
}