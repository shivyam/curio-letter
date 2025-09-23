"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  EnvelopeIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

const interests = [
  { id: "science", label: "Science & Technology", emoji: "🔬" },
  { id: "history", label: "History & Culture", emoji: "📚" },
  { id: "space", label: "Space & Exploration", emoji: "🚀" },
  { id: "world", label: "World Knowledge", emoji: "🌍" },
  { id: "innovation", label: "Innovation & Ideas", emoji: "💡" },
  { id: "education", label: "Learning & Education", emoji: "🎓" },
  { id: "arts", label: "Arts & Creativity", emoji: "🎨" },
  { id: "nature", label: "Nature & Environment", emoji: "🌱" },
];

const signupSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  interests: z.array(z.string()).min(1, "Please select at least one interest"),
});

type SignupForm = z.infer<typeof signupSchema>;

export function NewsletterSignup() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      interests: [],
    },
  });

  const toggleInterest = (interestId: string) => {
    const newInterests = selectedInterests.includes(interestId)
      ? selectedInterests.filter((id) => id !== interestId)
      : [...selectedInterests, interestId];

    setSelectedInterests(newInterests);
    setValue("interests", newInterests);
  };

  const onSubmit = async (data: SignupForm) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setIsSuccess(true);
        reset();
        setSelectedInterests([]);
      } else {
        const errorData = await response.json();
        console.error("Subscription error:", errorData.error);
      }
    } catch (error) {
      console.error("Subscription error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div
        id="signup"
        className="bg-indigo-50 dark:bg-indigo-900/20 py-24 sm:py-32"
      >
        <div className="mx-auto max-w-2xl px-6 lg:px-8">
          <div className="text-center">
            <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
            <h2 className="mt-6 text-3xl font-semibold text-gray-900 dark:text-white">
              Welcome to CurioLetter!
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
              Thank you for subscribing! You&apos;ll receive your first
              newsletter soon with fascinating content tailored to your
              interests.
            </p>
            <button
              onClick={() => setIsSuccess(false)}
              className="mt-6 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-medium"
            >
              Subscribe another email →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="signup"
      className="bg-indigo-50 dark:bg-indigo-900/20 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-2xl px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold text-gray-900 dark:text-white sm:text-4xl">
            Start Your Learning Journey
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
            Join curious minds receiving daily knowledge that matters to you.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Personal Information */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="firstName"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                First Name
              </label>
              <input
                {...register("firstName")}
                type="text"
                id="firstName"
                className={cn(
                  "mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white sm:text-sm",
                  errors.firstName &&
                    "border-red-300 focus:border-red-500 focus:ring-red-500"
                )}
                placeholder="Enter your first name"
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                  <ExclamationCircleIcon className="h-4 w-4" />
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Last Name
              </label>
              <input
                {...register("lastName")}
                type="text"
                id="lastName"
                className={cn(
                  "mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white sm:text-sm",
                  errors.lastName &&
                    "border-red-300 focus:border-red-500 focus:ring-red-500"
                )}
                placeholder="Enter your last name"
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                  <ExclamationCircleIcon className="h-4 w-4" />
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block p-1 text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Email Address
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                {...register("email")}
                type="email"
                id="email"
                className={cn(
                  "block p-1 w-full pl-10 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-600 dark:text-white sm:text-sm",
                  errors.email &&
                    "border-red-300 focus:border-red-500 focus:ring-red-500"
                )}
                placeholder="you@example.com"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                <ExclamationCircleIcon className="h-4 w-4" />
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Interests Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
              Select Your Interests
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {interests.map((interest) => (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => toggleInterest(interest.id)}
                  className={cn(
                    "relative flex flex-col items-center p-4 text-sm font-medium rounded-lg border-2 transition-all duration-200 hover:scale-105",
                    selectedInterests.includes(interest.id)
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300"
                      : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500"
                  )}
                >
                  <span className="text-2xl mb-2">{interest.emoji}</span>
                  <span className="text-center leading-tight">
                    {interest.label}
                  </span>
                  {selectedInterests.includes(interest.id) && (
                    <CheckCircleIcon className="absolute -top-2 -right-2 h-6 w-6 text-indigo-500 bg-white dark:bg-gray-800 rounded-full" />
                  )}
                </button>
              ))}
            </div>
            {errors.interests && (
              <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                <ExclamationCircleIcon className="h-4 w-4" />
                {errors.interests.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200",
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 hover:scale-105"
              )}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Subscribing...
                </>
              ) : (
                <>
                  <EnvelopeIcon className="h-4 w-4" />
                  Subscribe to CurioLetter
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
