import { CheckIcon, ChevronRightIcon } from '@heroicons/react/solid';
import React, { useState } from 'react';

const steps = [
  { name: 'Media upload', status: 'complete' },
  { name: 'About Ad', status: 'complete' },
  { name: 'Ad Copy', status: 'current' },
  { name: 'Destination', status: 'upcoming' },
  { name: 'Review', status: 'upcoming' },
];

export default function Stepper() {
  return (
    <nav aria-label="Progress" className="flex items-center justify-center">
      <ol role="list" className="flex items-center space-x-2">
        {steps.map((step, index) => (
          <li key={step.name} className="flex items-center">
            <div className="flex items-center">
              {/* Step Item */}
              <span
                className={classNames(
                  step.status === 'complete'
                    ? 'bg-indigo-600 text-white'
                    : step.status === 'current'
                    ? 'bg-indigo-100 text-indigo-600'
                    : 'bg-gray-200 text-gray-600',
                  'relative flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md'
                )}
                aria-current={step.status === 'current' ? 'step' : undefined}
              >
                {step.status === 'complete' ? (
                  <>
                    <CheckIcon className="w-5 h-5 mr-2" aria-hidden="true" />
                    {step.name}
                  </>
                ) : (
                  step.name
                )}
              </span>

              {/* Arrow Separator */}
              {index < steps.length - 1 && (
                <ChevronRightIcon
                  className="w-5 h-5 text-gray-300 mx-2"
                  aria-hidden="true"
                />
              )}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Utility function for conditional class names
export function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}