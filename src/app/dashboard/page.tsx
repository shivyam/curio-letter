"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import {
  EnvelopeIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowLeftIcon,
  UserCircleIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type SearchForm = z.infer<typeof searchSchema>;

interface SubscriberData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  interests: string[];
  subscribedAt: string;
}

const interestLabels: Record<string, { label: string; emoji: string }> = {
  science: { label: "Science & Technology", emoji: "🔬" },
  history: { label: "History & Culture", emoji: "📚" },
  space: { label: "Space & Exploration", emoji: "🚀" },
  world: { label: "World Knowledge", emoji: "🌍" },
  innovation: { label: "Innovation & Ideas", emoji: "💡" },
  education: { label: "Learning & Education", emoji: "🎓" },
  arts: { label: "Arts & Creativity", emoji: "🎨" },
  nature: { label: "Nature & Environment", emoji: "🌱" },
};

export default function Dashboard() {
  const [subscriber, setSubscriber] = useState<SubscriberData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnsubscribing, setIsUnsubscribing] = useState(false);
  const [isUnsubscribed, setIsUnsubscribed] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
  });

  const searchSubscriber = async (data: SearchForm) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/subscribe?email=${encodeURIComponent(data.email)}`
      );

      if (response.ok) {
        const result = await response.json();
        setSubscriber(result.subscriber);
      } else if (response.status === 404) {
        setError("No subscription found for this email address.");
      } else {
        setError("An error occurred while searching for your subscription.");
      }
    } catch (err) {
      setError("Failed to search for subscription. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!subscriber) return;

    setIsUnsubscribing(true);

    try {
      const response = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: subscriber.email }),
      });

      if (response.ok) {
        setIsUnsubscribed(true);
      } else {
        setError("Failed to unsubscribe. Please try again.");
      }
    } catch (err) {
      setError("Failed to unsubscribe. Please try again.");
    } finally {
      setIsUnsubscribing(false);
    }
  };

  const resetView = () => {
    setSubscriber(null);
    setError(null);
    setIsUnsubscribed(false);
  };

  if (isUnsubscribed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900">
        <div className="container mx-auto px-6 py-16">
          <div className="max-w-2xl mx-auto">
            <div className="text-center">
              <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
              <h1 className="mt-6 text-3xl font-semibold text-gray-900 dark:text-white">
                You&apos;ve been unsubscribed
              </h1>
              <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
                We&apos;re sorry to see you go! You have been successfully
                unsubscribed from CurioLetter.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                  Back to Home
                </Link>
                <button
                  onClick={resetView}
                  className="inline-flex items-center gap-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Search Another Email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900">
      <div className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-semibold text-gray-900 dark:text-white mb-4">
              Subscription Dashboard
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Manage your CurioLetter subscription and preferences
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-4 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-medium"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Home
            </Link>
          </div>

          {!subscriber ? (
            /* Search Form */
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
              <div className="text-center mb-8">
                <UserCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                  Find Your Subscription
                </h2>
                <p className="mt-2 text-gray-600 dark:text-gray-300">
                  Enter your email address to view and manage your subscription
                </p>
              </div>

              <form
                onSubmit={handleSubmit(searchSubscriber)}
                className="max-w-md mx-auto"
              >
                <div className="mb-6">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      {...register("email")}
                      type="email"
                      id="email"
                      className={cn(
                        "block w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white",
                        errors.email &&
                          "border-red-300 focus:border-red-500 focus:ring-red-500"
                      )}
                      placeholder="Enter your email"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <ExclamationCircleIcon className="h-4 w-4" />
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {error && (
                  <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                    <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                      <ExclamationCircleIcon className="h-4 w-4" />
                      {error}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={cn(
                    "w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors",
                    isLoading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  )}
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Searching...
                    </>
                  ) : (
                    <>
                      <MagnifyingGlassIcon className="h-4 w-4" />
                      Find Subscription
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            /* Subscriber Details */
            <div className="space-y-8">
              {/* Subscriber Info */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <UserCircleIcon className="h-6 w-6" />
                    Subscription Details
                  </h2>
                  <button
                    onClick={resetView}
                    className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    Search Different Email
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      Subscriber
                    </h3>
                    <p className="mt-1 text-lg text-gray-900 dark:text-white">
                      {subscriber.firstName} {subscriber.lastName}
                    </p>
                    <p className="text-gray-600 dark:text-gray-300">
                      {subscriber.email}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      Subscribed Since
                    </h3>
                    <p className="mt-1 text-lg text-gray-900 dark:text-white">
                      {new Date(subscriber.subscribedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interests */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
                  <Cog6ToothIcon className="h-6 w-6" />
                  Your Interests
                </h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {subscriber.interests.map((interestId) => {
                    const interest = interestLabels[interestId];
                    return (
                      <div
                        key={interestId}
                        className="flex flex-col items-center p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg border border-indigo-200 dark:border-indigo-800"
                      >
                        <span className="text-2xl mb-2">
                          {interest?.emoji || "📖"}
                        </span>
                        <span className="text-sm font-medium text-center text-indigo-700 dark:text-indigo-300">
                          {interest?.label || interestId}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                  Manage Subscription
                </h2>
                <div className="space-y-4">
                  <p className="text-gray-600 dark:text-gray-300">
                    Need to make changes to your subscription? You can
                    unsubscribe at any time.
                  </p>
                  <button
                    onClick={handleUnsubscribe}
                    disabled={isUnsubscribing}
                    className={cn(
                      "inline-flex items-center gap-2 px-4 py-2 border border-red-300 dark:border-red-600 text-sm font-medium rounded-md transition-colors",
                      isUnsubscribing
                        ? "bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                        : "text-red-700 dark:text-red-400 bg-white dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                    )}
                  >
                    {isUnsubscribing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                        Unsubscribing...
                      </>
                    ) : (
                      "Unsubscribe from CurioLetter"
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
