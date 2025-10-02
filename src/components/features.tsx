'use client';

import {
  BeakerIcon,
  BookOpenIcon,
  GlobeAltIcon,
  RocketLaunchIcon,
  LightBulbIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const features = [
  {
    name: 'Science & Technology',
    description:
      'Discover the latest breakthroughs, fascinating experiments, and cutting-edge innovations that are shaping our world.',
    icon: BeakerIcon,
  },
  {
    name: 'History & Culture',
    description:
      'Uncover hidden stories, ancient mysteries, and cultural insights that bring the past to life and enrich your understanding.',
    icon: BookOpenIcon,
  },
  {
    name: 'World Knowledge',
    description:
      'Explore geography, languages, global events, and diverse perspectives from around the world to expand your horizons.',
    icon: GlobeAltIcon,
  },
  {
    name: 'Space & Exploration',
    description:
      'Journey through the cosmos with astronomical discoveries, space missions, and the wonders of the universe.',
    icon: RocketLaunchIcon,
  },
  {
    name: 'Innovation & Ideas',
    description:
      'Get inspired by creative solutions, entrepreneurial stories, and breakthrough thinking that drives progress.',
    icon: LightBulbIcon,
  },
  {
    name: 'Learning & Education',
    description:
      'Enhance your knowledge with educational insights, learning techniques, and academic discoveries across all fields.',
    icon: AcademicCapIcon,
  },
];

export function Features() {
  return (
    <div id="features" className="bg-white dark:bg-gray-900 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base/7 font-semibold text-indigo-600 dark:text-indigo-400">
            Knowledge Categories
          </h2>
          <p className="mt-2 text-pretty text-4xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-balance">
            Choose Your Learning Journey
          </p>
          <p className="mt-6 text-lg/8 text-gray-600 dark:text-gray-300">
            Select from diverse topics and receive personalized content that
            matches your curiosity. Each newsletter is carefully curated to
            deliver fascinating insights in your areas of interest.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-2 lg:gap-y-16">
            {features.map((feature) => (
              <div key={feature.name} className="relative pl-16">
                <dt className="text-base/7 font-semibold text-gray-900 dark:text-white">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
                    <feature.icon
                      aria-hidden="true"
                      className="h-6 w-6 text-white"
                    />
                  </div>
                  {feature.name}
                </dt>
                <dd className="mt-2 text-base/7 text-gray-600 dark:text-gray-300">
                  {feature.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
