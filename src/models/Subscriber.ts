import mongoose, { Document, Schema } from 'mongoose';
import { z } from 'zod';

// Zod schema for validation
export const subscriberZodSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address')
    .toLowerCase()
    .trim(),
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .trim(),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .trim(),
  interests: z
    .array(z.string())
    .min(1, 'Please select at least one interest')
    .max(10, 'Maximum 10 interests allowed'),
  subscribedAt: z.date().optional(),
  isActive: z.boolean().default(true),
});

// Zod schema for creating a new subscriber (without optional fields)
export const createSubscriberSchema = subscriberZodSchema.omit({
  subscribedAt: true,
  isActive: true,
});

// Zod schema for updating a subscriber
export const updateSubscriberSchema = subscriberZodSchema.partial();

// TypeScript types derived from Zod
export type SubscriberInput = z.infer<typeof createSubscriberSchema>;
export type SubscriberUpdate = z.infer<typeof updateSubscriberSchema>;
export type SubscriberData = z.infer<typeof subscriberZodSchema>;

// Mongoose interface extending Document
export interface ISubscriber extends Document {
  email: string;
  firstName: string;
  lastName: string;
  interests: string[];
  subscribedAt: Date;
  isActive: boolean;
}

// Mongoose schema with enhanced validation
export const subscriberSchema = new Schema<ISubscriber>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (email: string) {
          // Use Zod for validation
          return z.string().email().safeParse(email).success;
        },
        message: 'Please enter a valid email address',
      },
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
      maxlength: [50, 'First name must be less than 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
      maxlength: [50, 'Last name must be less than 50 characters'],
    },
    interests: {
      type: [String],
      required: [true, 'At least one interest is required'],
      validate: {
        validator: function (interests: string[]) {
          return interests.length >= 1 && interests.length <= 10;
        },
        message: 'Please select 1-10 interests',
      },
    },
    subscribedAt: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Add indexes for better performance
subscriberSchema.index({ email: 1 });
subscriberSchema.index({ isActive: 1 });
subscriberSchema.index({ subscribedAt: -1 });

// Pre-save middleware to validate with Zod
subscriberSchema.pre('save', function (next) {
  try {
    // Validate the document with Zod before saving
    const validationResult = subscriberZodSchema.safeParse({
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      interests: this.interests,
      subscribedAt: this.subscribedAt,
      isActive: this.isActive,
    });

    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join(', ');
      return next(new Error(`Validation failed: ${errorMessages}`));
    }

    next();
  } catch (error) {
    next(error as Error);
  }
});

// Static method to validate input before creating
subscriberSchema.statics.validateInput = function (data: ISubscriber) {
  return createSubscriberSchema.safeParse(data);
};

// Prevent re-compilation during development
const Subscriber =
  mongoose.models.Subscriber ||
  mongoose.model<ISubscriber>('Subscriber', subscriberSchema);

export default Subscriber;
