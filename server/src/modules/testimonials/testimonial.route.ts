import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  createTestimonialController,
  deleteTestimonialController,
  listTestimonialsController,
  updateTestimonialController,
} from "./testimonial.controller.js";
import {
  createTestimonialSchema,
  updateTestimonialSchema,
  updateTestimonialStatusSchema,
} from "./testimonial.validation.js";

const router = Router();

router.get("/", listTestimonialsController);
router.get("/admin/all", protect, requireRole("admin", "superadmin"), listTestimonialsController);
router.post("/", protect, requireRole("admin", "superadmin"), validate({ body: createTestimonialSchema }), createTestimonialController);
router.patch("/:id", protect, requireRole("admin", "superadmin"), validate({ body: updateTestimonialSchema }), updateTestimonialController);
router.patch("/:id/status", protect, requireRole("admin", "superadmin"), validate({ body: updateTestimonialStatusSchema }), updateTestimonialController);
router.delete("/:id", protect, requireRole("admin", "superadmin"), deleteTestimonialController);

export const testimonialRoutes = router;
