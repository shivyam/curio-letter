import { NewsletterSignup } from "@/components/newsletter-signup";
import { Hero } from "@/components/hero";
import { Features } from "@/components/features";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900">
      <Hero />
      <Features />
      <NewsletterSignup />
    </div>
  );
}
