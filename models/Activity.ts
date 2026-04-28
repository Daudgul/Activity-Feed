import mongoose, { Schema, model, models } from "mongoose";

const ActivitySchema = new Schema({
  tenantId: { type: String, required: true },
  actorId: { type: String, required: true },
  actorName: { type: String, required: true },
  type: { type: String, required: true },
  entityId: { type: String, required: true },
  metadata: { type: Object },
  createdAt: { type: Date, default: Date.now },
});

ActivitySchema.index({ tenantId: 1, createdAt: -1 });

export const Activity = models.Activity || model("Activity", ActivitySchema);
