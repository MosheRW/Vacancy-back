import { Response } from 'express';
import { AuthRequest } from '../types';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';

export const authController = {
  async googleLogin(req: AuthRequest, res: Response) {
    try {
      const { token } = req.body;

      if (!token || typeof token !== 'string' || token.trim() === '') {
        return res.status(400).json({ error: 'Valid token is required' });
      }

      const payload = await authService.verifyGoogleToken(token);

      if (!payload || !payload.email) {
        return res.status(401).json({ error: 'Invalid Google token' });
      }

      let user = await userService.findByEmail(payload.email);

      if (!user) {
        user = await userService.create({
          email: payload.email,
          name: payload.name,
        });
      }

      const jwtToken = authService.generateJWT(user);

      return res.json({
        token: jwtToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          keyType: user.keyType,
        },
      });
    } catch (error) {
      console.error('Google login error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getMe(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const user = await userService.findById(req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        keyType: user.keyType,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
    } catch (error) {
      console.error('Get me error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  },
};
