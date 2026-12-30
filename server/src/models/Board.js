import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

export const LIST_STATUSES = ['todo', 'in_progress', 'review', 'done', 'custom'];
export const CARD_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const cardSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      default: () => randomUUID(),
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    priority: {
      type: String,
      enum: CARD_PRIORITIES,
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    _id: false,
    timestamps: true,
  }
);

const listSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      default: () => randomUUID(),
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    status: {
      type: String,
      enum: LIST_STATUSES,
      default: 'custom',
    },
    cards: {
      type: [cardSchema],
      default: [],
    },
  },
  {
    _id: false,
  }
);

const boardSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    lists: {
      type: [listSchema],
      default: [],
    },
    version: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.workspaceId = ret.workspaceId.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

boardSchema.index({ workspaceId: 1, updatedAt: -1 });

export const Board = mongoose.model('Board', boardSchema);
