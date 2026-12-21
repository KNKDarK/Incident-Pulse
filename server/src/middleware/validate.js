import { z } from "zod";

export const createIncidentSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters"),
  service: z.string().trim().min(2, "Service name is required"),
  severity: z.enum(["P1", "P2", "P3", "P4"]),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  owner: z.string().trim().min(2, "Owner name is required"),
});

export const importIncidentsSchema = z.object({
  incidents: z
    .array(
      createIncidentSchema.extend({
        title: z.string().trim().min(5).max(200),
        service: z.string().trim().min(2).max(100),
        description: z.string().trim().min(10).max(5000),
        owner: z.string().trim().min(2).max(100),
        status: z.enum(["Investigating", "Identified", "Monitoring", "Resolved"]).optional(),
      })
    )
    .min(1, "Dataset must contain at least one incident")
    .max(500, "Dataset cannot contain more than 500 incidents"),
});

export const updateIncidentSchema = z.object({
  title: z.string().trim().min(5).optional(),
  service: z.string().trim().min(2).optional(),
  severity: z.enum(["P1", "P2", "P3", "P4"]).optional(),
  status: z.enum(["Investigating", "Identified", "Monitoring", "Resolved"]).optional(),
  description: z.string().trim().min(10).optional(),
  owner: z.string().trim().min(2).optional(),
  postmortem: z
    .object({
      rootCause: z.string().trim().optional(),
      actionItems: z
        .array(
          z.object({
            task: z.string().trim().min(2),
            done: z.boolean().optional(),
          })
        )
        .optional(),
    })
    .optional(),
});

export const timelineSchema = z.object({
  message: z.string().trim().min(3, "Update message is required"),
  status: z.enum(["Investigating", "Identified", "Monitoring", "Resolved"]).optional(),
  author: z.string().trim().min(2, "Author is required"),
});

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: result.error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  }
  req.body = result.data;
  next();
};
