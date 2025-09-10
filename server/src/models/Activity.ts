import mongoose, { Schema, InferSchemaType } from 'mongoose';

const ActivitySchema = new Schema(
  {
    action: { type: String, required: true },
    user: { type: String, required: true },
    taskId: { type: String, required: true },
    meta: { type: Object, default: {} },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

export type ActivityDoc = InferSchemaType<typeof ActivitySchema> & { _id: mongoose.Types.ObjectId };

export const Activity = mongoose.model('Activity', ActivitySchema);


