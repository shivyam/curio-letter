import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/mongodb";
import Subscriber, { SubscriberInput, ISubscriber } from "@/models/Subscriber";
import { emailService } from "@/lib/email-service";

const unsubscribeSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    await connectDB();

    const validatedData = unsubscribeSchema.parse(body);

    const subscriber = await Subscriber.findOne({ email: validatedData.email });

    if (!subscriber) {
      return NextResponse.json(
        { error: "Subscriber not found." },
        { status: 404 }
      );
    }

    emailService
      .sendUnsubscribeConfirmation(String(subscriber.email))
      .catch((err) => {
        console.error("Failed to send unsubscribe confirmation email:", err);
      });

    await Subscriber.deleteOne({ email: validatedData.email });

    console.log(`Unsubscribe request for: ${validatedData.email}`);

    return NextResponse.json(
      { message: "Successfully unsubscribed from Curio Letter." },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    console.error("Unsubscribe error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
