import { Router } from "express";
import { optionalProtect, protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createBlogController,
  deleteBlogController,
  getBlogController,
  incrementBlogViewController,
  listAdminBlogController,
  listPublicBlogController,
  reorderBlogController,
  updateBlogController,
} from "./blog.controller.js";
import {
  createBlogSchema,
  reorderBlogSchema,
  updateBlogSchema,
} from "./blog.validation.js";

const router = Router();

router.get("/", optionalProtect, listPublicBlogController);
router.get("/admin/all", protect, requireRole("admin", "superadmin"), listAdminBlogController);
router.post("/:slug/view", incrementBlogViewController);
router.get("/:slug", optionalProtect, getBlogController);
router.post(
  "/",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createBlogSchema }),
  createBlogController
);
router.patch(
  "/reorder",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: reorderBlogSchema }),
  reorderBlogController
);
router.patch(
  "/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: updateBlogSchema }),
  updateBlogController
);
router.put(
  "/:id",
  protect,
  requireRole("admin", "superadmin"),
  validate({ body: createBlogSchema }),
  updateBlogController
);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteBlogController);

export const blogRoutes = router;
