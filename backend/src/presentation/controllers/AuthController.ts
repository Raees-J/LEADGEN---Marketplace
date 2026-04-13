import { Request, Response } from 'express';
import { AuthService } from '../../application/services/AuthService';
import { UserRole } from '../../domain/entities/User';

export class AuthController {
  constructor(private authService: AuthService) {}

  register = async (req: Request, res: Response) => {
    try {
      const { email, password, role, firstName, lastName } = req.body;
      
      if (!email || !password || !role || !firstName || !lastName) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const result = await this.authService.register(email, password, role as UserRole, firstName, lastName);
      
      res.status(201).json({
        user: {
          id: result.user.id,
          email: result.user.email,
          role: result.user.role,
          firstName: result.user.firstName,
          lastName: result.user.lastName
        },
        token: result.token
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
      }

      const result = await this.authService.login(email, password);
      
      res.json({
        user: {
          id: result.user.id,
          email: result.user.email,
          role: result.user.role,
          firstName: result.user.firstName,
          lastName: result.user.lastName
        },
        token: result.token
      });
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  };
}
