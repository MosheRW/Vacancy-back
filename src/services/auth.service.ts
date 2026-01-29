import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { GoogleTokenPayload } from '../types';

const client = new OAuth2Client(config.googleClientId);

export const authService = {
  async verifyGoogleToken(token: string): Promise<GoogleTokenPayload | null> {
    try {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: config.googleClientId,
      });

      const payload = ticket.getPayload();

      if (!payload || !payload.email || !payload.name) {
        return null;
      }

      return {
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        email_verified: payload.email_verified,
      };
    } catch (error) {
      console.error('Error verifying Google token:', error);
      return null;
    }
  },

  generateJWT(user: { id: string; email: string; name: string; role: string }): string {
    if (!config.jwtSecret) {
      throw new Error('JWT_SECRET is not configured');
    }

    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      config.jwtSecret,
      { expiresIn: '7d' }
    );
  },
};
