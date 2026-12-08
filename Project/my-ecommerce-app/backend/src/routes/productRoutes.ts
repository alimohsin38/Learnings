import { Router } from 'express';
import { getProductById, getProducts, requestProductAvailabilityNotification } from '../controllers/productController';

const router = Router();

router.get('/', getProducts);
router.post('/:id/notify-me', requestProductAvailabilityNotification);
router.get('/:id', getProductById);

export default router;
