// src/app/api/medicine-availability/route.ts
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
    const search = url.searchParams.get('search') || ''
    const village = url.searchParams.get('village') || ''

    const medicines = await prisma.pharmacyMedicine.findMany({
      where: {
        medicine: {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        },
        pharmacy: {
          village: {
            contains: village,
            mode: 'insensitive',
          },
        },
        inStock: true,
      },
      include: {
        medicine: true,
        pharmacy: true,
      },
      orderBy: {
        pharmacy: {
          name: 'asc',
        },
      },
    })

    return NextResponse.json(medicines)
  } catch (error) {
    console.error('Error fetching medicine availability:', error)
    return NextResponse.json(
      { error: 'Failed to fetch medicine availability' },
      { status: 500 }
    )
  }
}