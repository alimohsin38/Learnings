import type { Request, Response } from 'express';
import { registrationService } from '../services/registration.service.js';

export class RegistrationController {
  constructor(private readonly service = registrationService) {}

  builder = async (_req: Request, res: Response) => {
    const { applicantType, fields } = _req.body ?? {};
    const type: 'SHOPKEEPER' | 'SUB_ADMIN' = applicantType === 'SUB_ADMIN' ? 'SUB_ADMIN' : 'SHOPKEEPER';
    const payloadFields = Array.isArray(fields) ? (fields as any[]) : [];
    const form = payloadFields.length > 0 ? this.service.createFormVersion(type, payloadFields) : this.service.buildDefaultForm(type);
    res.status(200).json({ success: true, data: form });
  };

  submit = async (req: Request, res: Response) => {
    try {
      const registration = await this.service.submitRegistration(req.body);
      res.status(201).json({ success: true, data: registration, message: 'Application submitted successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Submission failed';
      res.status(400).json({ success: false, message });
    }
  };

  list = async (_req: Request, res: Response) => {
    res.status(200).json({ success: true, data: this.service.listRegistrations() });
  };

  approve = async (req: Request, res: Response) => {
    try {
      const actorRole = (req.body.actorRole ?? 'SUPER_ADMIN') as 'SUPER_ADMIN' | 'SUB_ADMIN';
      const registration = this.service.approveRegistration(String(req.params.id), actorRole);
      res.status(200).json({ success: true, data: registration, message: 'Application approved successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Approval failed';
      res.status(400).json({ success: false, message });
    }
  };

  reject = async (req: Request, res: Response) => {
    try {
      const actorRole = (req.body.actorRole ?? 'SUPER_ADMIN') as 'SUPER_ADMIN' | 'SUB_ADMIN';
      const reason = String(req.body.reason ?? 'Rejected by admin');
      const registration = this.service.rejectRegistration(String(req.params.id), reason, actorRole);
      res.status(200).json({ success: true, data: registration, message: 'Application rejected successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Rejection failed';
      res.status(400).json({ success: false, message });
    }
  };

  requestAdditionalInfo = async (req: Request, res: Response) => {
    try {
      const actorRole = (req.body.actorRole ?? 'SUPER_ADMIN') as 'SUPER_ADMIN' | 'SUB_ADMIN';
      const message = String(req.body.message ?? 'Please provide the missing information.');
      const registration = this.service.requestAdditionalInformation(
        String(req.params.id),
        message,
        actorRole,
      );
      res.status(200).json({ success: true, data: registration, message: 'Additional information requested' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      res.status(400).json({ success: false, message });
    }
  };
}
