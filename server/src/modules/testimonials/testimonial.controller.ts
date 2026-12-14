import { Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { catchAsync } from "../../utils/catchAsync.js";
import {
  createTestimonial,
  deleteTestimonial,
  listTestimonials,
  updateTestimonial,
} from "./testimonial.service.js";

export const listTestimonialsController = catchAsync(async (req: Request, res: Response) => {
  const result = await listTestimonials(Boolean(req.admin) || req.query.all === "true");
  res.status(200).json(new ApiResponse(200, result.items, "Testimonials fetched"));
});

export const createTestimonialController = catchAsync(async (req: Request, res: Response) => {
  const item = await createTestimonial(req.body, req.admin?.email);
  res.status(201).json(new ApiResponse(201, item, "Testimonial created"));
});

export const updateTestimonialController = catchAsync(async (req: Request, res: Response) => {
  const item = await updateTestimonial(String(req.params.id), req.body, req.admin?.email);
  res.status(200).json(new ApiResponse(200, item, "Testimonial updated"));
});

export const deleteTestimonialController = catchAsync(async (req: Request, res: Response) => {
  await deleteTestimonial(String(req.params.id), req.admin?.email);
  res.status(200).json(new ApiResponse(200, { deleted: true }, "Testimonial deleted"));
});
