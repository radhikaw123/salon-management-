import { Router } from 'express';

import { requireOwner } from '../middlewares/ownerAuth.middleware';
import { uploadImage } from '../middlewares/upload.middleware';

import {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
} from '../controllers/serviceCategory.controller';

import {
  createService,
  listServices,
  updateService,
  deleteService,
} from '../controllers/service.controller';

const router = Router();

// All service-management operations are owner-only.
router.use(requireOwner);

// ===============================
// SERVICE CATEGORIES
// ===============================

router.get('/categories', listCategories);

router.post(
  '/categories',
  uploadImage.single('image'),
  createCategory
);

router.patch(
  '/categories/:id',
  uploadImage.single('image'),
  updateCategory
);

router.delete('/categories/:id', deleteCategory);

// ===============================
// SERVICES
// ===============================

router.get('/', listServices);
router.post('/', createService);
router.patch('/:id', updateService);
router.delete('/:id', deleteService);

export default router;