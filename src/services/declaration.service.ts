import prisma from '../config/prisma';
import { DeclarationInput } from '../types';

export const declarationService = {
  async getWeekDeclarations(startDate: Date, endDate: Date) {
    return prisma.declaration.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    });
  },

  async getUserDeclarations(userId: string) {
    return prisma.declaration.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  },

  async createOrUpdate(userId: string, data: DeclarationInput) {
    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(data.date)) {
      throw new Error('Invalid date format. Expected YYYY-MM-DD');
    }

    const date = new Date(data.date);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date value');
    }

    date.setHours(0, 0, 0, 0);

    return prisma.declaration.upsert({
      where: {
        userId_date: {
          userId,
          date,
        },
      },
      update: {
        location: data.location,
      },
      create: {
        userId,
        date,
        location: data.location,
      },
    });
  },

  async delete(id: string, userId: string) {
    const declaration = await prisma.declaration.findUnique({
      where: { id },
    });

    if (!declaration || declaration.userId !== userId) {
      return null;
    }

    return prisma.declaration.delete({
      where: { id },
    });
  },

  async getPresenceData(startDate: Date, endDate: Date) {
    const declarations = await prisma.declaration.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            keyType: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return declarations;
  },
};
