import prisma from '../config/prisma';
import { UserUpdateInput } from '../types';

export const userService = {
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  async create(data: { email: string; name: string }) {
    return prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        role: 'USER',
        keyType: 'NONE',
      },
    });
  },

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  async findAll() {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  async update(id: string, data: UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
    });
  },

  async delete(id: string) {
    return prisma.user.delete({
      where: { id },
    });
  },
};
