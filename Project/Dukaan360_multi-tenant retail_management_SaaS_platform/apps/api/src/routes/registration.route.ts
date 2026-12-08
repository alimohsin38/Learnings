import { Router } from 'express';
import { RegistrationController } from '../controllers/registration.controller.js';

const router = Router();
const controller = new RegistrationController();

router.get('/forms/:applicantType', controller.builder);
router.post('/forms', controller.builder);
router.post('/submit', controller.submit);
router.get('/', controller.list);
router.post('/:id/approve', controller.approve);
router.post('/:id/reject', controller.reject);
router.post('/:id/request-additional-info', controller.requestAdditionalInfo);

export default router;
