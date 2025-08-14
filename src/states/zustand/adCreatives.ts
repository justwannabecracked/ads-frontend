
import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { adCreative } from "@/app/dashboard/ads-creatives/data/interface";

type AdCreativeStore = {
  adCreative: adCreative;
  selectedMediaId: number | string | null;
  selected: boolean;
  setAdCreative: (newAdCreative: adCreative) => void;
  updateFormat: (format: "single" | "carousel" | "flexible") => void;
  updatePrimaryText: (primaryText: string[]) => void;
  updateHeadlines: (headlines: string[]) => void;
  updateDescriptions: (descriptions: string[]) => void;
  updateCta: (cta: string) => void;
  updateUrl: (url: string) => void;
  updateDisplay: (display: string) => void;
  toggleSelected: () => void;
  setSelectedMediaId: (id: number | string | null) => void;
};

const initialState: adCreative = {
  primaryText: [""],
  headlines: [""],
  descriptions: [""],
  cta: "",
  url: "",
  display: "",
};

export const useAdCreativeStore = create<AdCreativeStore>()(
  subscribeWithSelector((set, get) => ({
    adCreative: initialState,
    selectedMediaId: null,
    selected: false,
    setAdCreative: (newAdCreative) =>
      set((state) => ({
        adCreative: {
          ...state.adCreative,
          ...newAdCreative,
          primaryText: newAdCreative.primaryText?.length ? newAdCreative.primaryText : [""],
          headlines: newAdCreative.headlines?.length ? newAdCreative.headlines : [""],
          descriptions: newAdCreative.descriptions?.length ? newAdCreative.descriptions : [""],
        },
      })),
    updateFormat: (format) =>
      set((state) => ({
        adCreative: { ...state.adCreative, format },
      })),
    updatePrimaryText: (primaryText) =>
      set((state) => ({
        adCreative: {
          ...state.adCreative,
          primaryText: primaryText.length > 0 ? primaryText : [""],
        },
      })),
    updateHeadlines: (headlines) =>
      set((state) => ({
        adCreative: {
          ...state.adCreative,
          headlines: headlines.length > 0 ? headlines : [""],
        },
      })),
    updateDescriptions: (descriptions) =>
      set((state) => ({
        adCreative: {
          ...state.adCreative,
          descriptions: descriptions.length > 0 ? descriptions : [""],
        },
      })),
    updateCta: (cta) =>
      set((state) => ({
        adCreative: { ...state.adCreative, cta },
      })),
    updateUrl: (url) =>
      set((state) => ({
        adCreative: { ...state.adCreative, url },
      })),
    updateDisplay: (display) =>
      set((state) => ({
        adCreative: { ...state.adCreative, display },
      })),
    toggleSelected: () =>
      set((state) => ({
        selected: !state.selected,
      })),
    setSelectedMediaId: (id) =>
      set({ selectedMediaId: id }),
  }))
);