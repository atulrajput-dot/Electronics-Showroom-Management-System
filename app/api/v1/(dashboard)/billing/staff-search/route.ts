import { prisma } from '@/app/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const staff = await prisma.staff.findMany({
      where: {
        status: 'ACTIVE',
      },
      select: {
        id: true,
        fullName: true,
        designation: true,
      },
      orderBy: {
        fullName: 'asc',
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: staff,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching staff:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch staff members',
      },
      { status: 500 }
    );
  }
}
