import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { useMediaStore } from "./editCreatives";
import { MediaItem } from "@/app/dashboard/ads-creatives/data/interface";

interface ProgressTrackerStore {
  isAbout: boolean;
  isCreativeSetup: boolean;
  isDestination: boolean;
  isReview: boolean;
  updateProgress: () => void;
}

export const useProgressTrackerStore = create<ProgressTrackerStore>()(
  subscribeWithSelector((set) => ({
    isAbout: false,
    isCreativeSetup: false,
    isDestination: false,
    isReview: false,
    updateProgress: () => {
      const { singleMediaItem } = useMediaStore.getState();
      
      // Check completion status for all items in mediaItems
      if (singleMediaItem?.MediaItem && singleMediaItem?.MediaItem?.length > 0) {
        const isAbout = !!singleMediaItem?.format;

        const isCreativeSetup = singleMediaItem?.MediaItem.every((item) => {
          const hasPrimaryText = item.primaryText?.some((text) => text.trim().length > 0) || false;
          const hasHeadline = item.headlines?.some((headline) => headline.trim().length > 0) || false;
          const hasDescription = item.descriptions?.some((desc) => desc.trim().length > 0) || false;
          return hasPrimaryText && hasHeadline && hasDescription;
        });

        const isDestination = singleMediaItem?.MediaItem.every((item) => {
          return !!item.cta && item.url?.trim().length > 0;
        });

        const isReview = isAbout && isCreativeSetup && isDestination;

        set({
          isAbout,
          isCreativeSetup,
          isDestination,
          isReview,
        });
      } else {
        // If no items exist, reset progress
        set({
          isAbout: false,
          isCreativeSetup: false,
          isDestination: false,
          isReview: false,
        });
      }
    },
  }))
);

// Subscribe to changes in mediaItems to update progress, using deep comparison
useProgressTrackerStore.subscribe(
  () => {
    useProgressTrackerStore.getState().updateProgress();
  },
  (state) => {
    const { singleMediaItem } = useMediaStore.getState();
    // Serialize mediaItems to ensure deep changes are detected
    return JSON.stringify(singleMediaItem?.MediaItem);
  },
  { fireImmediately: true, equalityFn: (a, b) => a === b }
);