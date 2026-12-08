import type { Request, Response } from 'express';
import { HealthService } from '../services/health.service.js';

export class HealthController {
  private readonly service = new HealthService();

  getHealth = async (_req: Request, res: Response) => {
    const payload = this.service.getHealth();
    res.status(200).json({ success: true, data: payload });
  };
}
