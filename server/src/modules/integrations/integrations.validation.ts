import { z } from "zod";

export const FB_PIXEL_ID_REGEX = /^\d{8,20}$/;
export const GTM_CONTAINER_ID_REGEX = /^GTM-[A-Z0-9]{4,12}$/i;

export const updateIntegrationsSchema = z
  .object({
    facebookPixel: z
      .object({
        enabled: z.boolean().optional(),
        pixelId: z
          .string()
          .trim()
          .max(30)
          .refine(
            (val) => val === "" || FB_PIXEL_ID_REGEX.test(val),
            "Facebook Pixel ID must be 8 to 20 numeric digits"
          )
          .optional(),
        trackPageView: z.boolean().optional(),
        trackViewContent: z.boolean().optional(),
        trackContact: z.boolean().optional(),
        trackLead: z.boolean().optional(),
      })
      .optional(),
    googleTagManager: z
      .object({
        enabled: z.boolean().optional(),
        containerId: z
          .string()
          .trim()
          .max(24)
          .transform((val) => val.toUpperCase())
          .refine(
            (val) => val === "" || GTM_CONTAINER_ID_REGEX.test(val),
            "GTM Container ID must match format GTM-XXXXXXX"
          )
          .optional(),
        trackPageViews: z.boolean().optional(),
        trackRouteChanges: z.boolean().optional(),
        trackContactSubmit: z.boolean().optional(),
        trackProjectViews: z.boolean().optional(),
        trackCtaClicks: z.boolean().optional(),
        trackResumeDownloads: z.boolean().optional(),
      })
      .optional(),
    consent: z
      .object({
        requireConsent: z.boolean().optional(),
        bannerTitle: z.string().trim().min(2).max(100).optional(),
        bannerMessage: z.string().trim().min(10).max(400).optional(),
        acceptLabel: z.string().trim().min(2).max(40).optional(),
        declineLabel: z.string().trim().min(2).max(40).optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.facebookPixel?.enabled && !FB_PIXEL_ID_REGEX.test(data.facebookPixel.pixelId || "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["facebookPixel", "pixelId"],
        message: "A valid numeric Facebook Pixel ID is required before enabling Facebook Pixel",
      });
    }
    if (
      data.googleTagManager?.enabled &&
      !GTM_CONTAINER_ID_REGEX.test(data.googleTagManager.containerId || "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["googleTagManager", "containerId"],
        message: "A valid GTM Container ID (GTM-XXXXXXX) is required before enabling Google Tag Manager",
      });
    }
  });

export const testIntegrationSchema = z.object({
  provider: z.enum(["facebookPixel", "googleTagManager", "all"]),
});
