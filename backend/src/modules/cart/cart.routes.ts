import { Router } from 'express';
import { CartController } from './cart.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { addItemToCartSchema, updateCartItemSchema } from './cart.schema.js';

const router = Router();

router.use(authenticate);

router.get('/', CartController.getCart);
router.post('/items', validate(addItemToCartSchema), CartController.addItem);
router.put('/items/:itemId', validate(updateCartItemSchema), CartController.updateItem);
router.delete('/items/:itemId', CartController.removeItem);
router.delete('/', CartController.clearCart);

export default router;
