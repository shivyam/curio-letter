import { NextRequest, NextResponse } from "next/server";
import { emailService } from "@/lib/email-service";
import connectDB from "@/lib/mongodb";
import Subscriber, {
  createSubscriberSchema,
  SubscriberInput,
  ISubscriber,
} from "@/models/Subscriber";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Connect to database
    await connectDB();

    // Validate the request body with Zod
    const validationResult = createSubscriberSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validationResult.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const validatedData: SubscriberInput = validationResult.data;

    // Check if email already exists
    const existingSubscriber = await Subscriber.findOne({
      email: validatedData.email.toLowerCase(),
    });

    if (existingSubscriber) {
      if (existingSubscriber.isActive) {
        return NextResponse.json(
          { error: "This email is already subscribed to our newsletter." },
          { status: 400 }
        );
      } else {
        // Reactivate existing subscriber with updated interests
        existingSubscriber.isActive = true;
        existingSubscriber.interests = validatedData.interests;
        existingSubscriber.firstName = validatedData.firstName;
        existingSubscriber.lastName = validatedData.lastName;
        existingSubscriber.subscribedAt = new Date();

        await existingSubscriber.save();

        // Send welcome email
        try {
          await emailService.sendWelcomeEmail({
            email: existingSubscriber.email,
            firstName: existingSubscriber.firstName,
            lastName: existingSubscriber.lastName,
            interests: existingSubscriber.interests,
          });
        } catch (emailError) {
          console.error("Failed to send welcome email:", emailError);
        }

        return NextResponse.json(
          {
            message:
              "Welcome back! Your subscription has been reactivated with updated interests.",
            subscriber: {
              id: existingSubscriber._id,
              email: existingSubscriber.email,
              firstName: existingSubscriber.firstName,
              lastName: existingSubscriber.lastName,
              interests: existingSubscriber.interests,
            },
          },
          { status: 200 }
        );
      }
    }

    // Create new subscriber
    const newSubscriber = new Subscriber({
      email: validatedData.email.toLowerCase(),
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      interests: validatedData.interests,
      subscribedAt: new Date(),
      isActive: true,
    });

    await newSubscriber.save();

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail({
        email: newSubscriber.email,
        firstName: newSubscriber.firstName,
        lastName: newSubscriber.lastName,
        interests: newSubscriber.interests,
      });
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError);
    }

    console.log(
      `New subscriber: ${
        newSubscriber.email
      } with interests: ${newSubscriber.interests.join(", ")}`
    );

    return NextResponse.json(
      {
        message: "Successfully subscribed to Curio Letter!",
        subscriber: {
          id: newSubscriber._id,
          email: newSubscriber.email,
          firstName: newSubscriber.firstName,
          lastName: newSubscriber.lastName,
          interests: newSubscriber.interests,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Subscription error:", error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: error.message,
        },
        { status: 400 }
      );
    }

    // Handle duplicate key errors (email already exists)
    if (error instanceof Error && "code" in error && error.code === 11000) {
      return NextResponse.json(
        { error: "This email is already subscribed to our newsletter." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}

// GET /api/subscribe
// Optional query param: email to get specific subscriber details
// Otherwise returns summary statistics
export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get("email");

    if (email) {
      // Get specific subscriber by email
      const subscriber = await Subscriber.findOne({
        email: email.toLowerCase(),
        isActive: true,
      });

      if (!subscriber) {
        return NextResponse.json(
          { error: "Subscriber not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        subscriber: {
          id: subscriber._id,
          email: subscriber.email,
          firstName: subscriber.firstName,
          lastName: subscriber.lastName,
          interests: subscriber.interests,
          subscribedAt: subscriber.subscribedAt,
        },
      });
    }

    // Return summary statistics (no personal data)
    const activeSubscribers = await Subscriber.find({ isActive: true });
    const interestCounts = activeSubscribers.reduce(
      (acc: Record<string, number>, sub) => {
        sub.interests.forEach((interest: string) => {
          acc[interest] = (acc[interest] || 0) + 1;
        });
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({
      totalSubscribers: activeSubscribers.length,
      interestDistribution: interestCounts,
    });
  } catch (error) {
    console.error("Get subscribers error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
