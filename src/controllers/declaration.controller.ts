import { Response } from 'express';
import { AuthRequest, DeclarationInput } from '../types';
import { declarationService } from '../services/declaration.service';

export const declarationController = {
  async getWeekDeclarations(_req: AuthRequest, res: Response) {
    try {
      const today = new Date();
      const dayOfWeek = today.getDay();
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

      const monday = new Date(today);
      monday.setDate(today.getDate() + mondayOffset);
      monday.setHours(0, 0, 0, 0);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      const declarations = await declarationService.getWeekDeclarations(
        monday,
        sunday
      );

      return res.json(declarations);
    } catch (error) {
      console.error('Get week declarations error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getMyDeclarations(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const declarations = await declarationService.getUserDeclarations(
        req.user.id
      );

      return res.json(declarations);
    } catch (error) {
      console.error('Get my declarations error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async createDeclaration(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const declarationData: DeclarationInput = req.body;

      if (!declarationData.date || !declarationData.location) {
        return res.status(400).json({
          error: 'Date and location are required',
        });
      }

      if (!['OFFICE', 'OPEN_SPACE'].includes(declarationData.location)) {
        return res.status(400).json({
          error: 'Location must be OFFICE or OPEN_SPACE',
        });
      }

      try {
        const declaration = await declarationService.createOrUpdate(
          req.user.id,
          declarationData
        );

        return res.json(declaration);
      } catch (serviceError) {
        if (serviceError instanceof Error && serviceError.message.includes('Invalid date')) {
          return res.status(400).json({ error: serviceError.message });
        }
        throw serviceError;
      }
    } catch (error) {
      console.error('Create declaration error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async deleteDeclaration(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { id } = req.params;

      const declaration = await declarationService.delete(id, req.user.id);

      if (!declaration) {
        return res.status(404).json({
          error: 'Declaration not found or unauthorized',
        });
      }

      return res.json({ message: 'Declaration deleted successfully' });
    } catch (error) {
      console.error('Delete declaration error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },
};
