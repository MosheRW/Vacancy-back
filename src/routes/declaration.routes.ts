import { Router } from 'express';
import { declarationController } from '../controllers/declaration.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/week', declarationController.getWeekDeclarations);
router.get('/my', declarationController.getMyDeclarations);
router.post('/', declarationController.createDeclaration);
router.delete('/:id', declarationController.deleteDeclaration);

export default router;
