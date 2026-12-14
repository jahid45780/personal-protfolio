import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createBlogCategoryController,
  deleteBlogCategoryController,
  listAdminBlogCategoriesController,
  listPublicBlogCategoriesController,
  reorderBlogCategoriesController,
  updateBlogCategoryController,
} from "./blogCategory.controller.js";
import {
  createBlogCategorySchema,
  reorderBlogCategoriesSchema,
  updateBlogCategorySchema,
} from "./blogCategory.validation.js";

const router = Router();

router.get("/", listPublicBlogCategoriesController);
router.get(
  "/admin/all",
  protect,
  requireRole("admin", "superadmin"),
  listAdminBlogCategoriesController
);
router.post(
  "/",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createBlogCategorySchema }),
  createBlogCategoryController
);
router.patch(
  "/reorder",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: reorderBlogCategoriesSchema }),
  reorderBlogCategoriesController
);
router.patch(
  "/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateBlogCategorySchema }),
  updateBlogCategoryController
);
router.delete(
  "/:id",
  protect,
  requireRole("admin", "superadmin"),
  deleteBlogCategoryController
);

export const blogCategoryRoutes = router;
