import { Response } from 'express';
import { AuthRequest, UserUpdateInput } from '../types';
import { userService } from '../services/user.service';
import { declarationService } from '../services/declaration.service';

export const adminController = {
  async getUsers(_req: AuthRequest, res: Response) {
    try {
      const users = await userService.findAll();

      return res.json(users);
    } catch (error) {
      console.error('Get users error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async updateUser(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const updateData: UserUpdateInput = req.body;

      // Validate role if provided
      if (updateData.role && !['ADMIN', 'USER'].includes(updateData.role)) {
        return res.status(400).json({ error: 'Invalid role. Must be ADMIN or USER' });
      }

      // Validate keyType if provided
      if (updateData.keyType && !['NONE', 'DIGITAL', 'PHYSICAL'].includes(updateData.keyType)) {
        return res.status(400).json({ error: 'Invalid keyType. Must be NONE, DIGITAL, or PHYSICAL' });
      }

      const user = await userService.findById(id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const updatedUser = await userService.update(id, updateData);

      return res.json(updatedUser);
    } catch (error) {
      console.error('Update user error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async deleteUser(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      // Prevent self-deletion
      if (req.user && req.user.id === id) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
      }

      const user = await userService.findById(id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      await userService.delete(id);

      return res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.error('Delete user error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getPresenceData(_req: AuthRequest, res: Response) {
    try {
      const today = new Date();
      const fourWeeksAgo = new Date(today);
      fourWeeksAgo.setDate(today.getDate() - 28);
      fourWeeksAgo.setHours(0, 0, 0, 0);

      const endDate = new Date(today);
      endDate.setHours(23, 59, 59, 999);

      const declarations = await declarationService.getPresenceData(
        fourWeeksAgo,
        endDate
      );

      return res.json(declarations);
    } catch (error) {
      console.error('Get presence data error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },
};
