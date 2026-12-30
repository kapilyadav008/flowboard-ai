import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
      select: false,
    },
    label: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Guest Workspace',
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.tokenHash;
        return ret;
      },
    },
  }
);

export const Workspace = mongoose.model('Workspace', workspaceSchema);
