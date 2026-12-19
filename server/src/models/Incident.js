import mongoose from "mongoose";

const timelineEntrySchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Investigating", "Identified", "Monitoring", "Resolved"],
      required: true,
    },
    author: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const actionItemSchema = new mongoose.Schema({
  task: { type: String, required: true, trim: true },
  done: { type: Boolean, default: false },
});

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5 },
    service: { type: String, required: true, trim: true, lowercase: true },
    severity: {
      type: String,
      enum: ["P1", "P2", "P3", "P4"],
      default: "P3",
      required: true,
    },
    status: {
      type: String,
      enum: ["Investigating", "Identified", "Monitoring", "Resolved"],
      default: "Investigating",
      required: true,
    },
    description: { type: String, required: true, trim: true },
    owner: { type: String, required: true, trim: true },
    timeline: { type: [timelineEntrySchema], default: [] },
    postmortem: {
      rootCause: { type: String, default: "", trim: true },
      resolvedAt: { type: Date, default: null },
      durationMinutes: { type: Number, default: null },
      actionItems: { type: [actionItemSchema], default: [] },
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ title: "text", service: "text", description: "text" });

export default mongoose.model("Incident", incidentSchema);
