export interface adsInterface {
    id: number,
    text: string,
    roas: number,
    amountSpent: number,
    selected: boolean
}


export type adCreative = {
    primaryText: string[];
    headlines: string[];
    descriptions: string[];
    cta: string;
    url: string;
    display: string;
    title?: string,
    media?: string[],
    isComplete?: boolean
};


export interface MediaItem {
  id: string | number;
  type: string;
  primaryText: string[];
  headlines: string[];
  descriptions: string[];
  cta: string;
  url: string;
  display: string;
  title: string;
  media: string;
  isCompleted: boolean;
  selected?: boolean
}

export interface CarouselItem {
  id: string | number;
  type: string;
  headlines: string;
  descriptions: string;
  url: string;
  title: string;
  media: string;
  isCompleted: boolean;
  selected?: boolean
}

export interface SingleMediaItems {
  id: string | number
  format: "single" | "carousel" | "flexible";
  MediaItem: MediaItem[]
}

export interface CarouselMediaItems {
  id: string | number
  format: "single" | "carousel" | "flexible";
  MediaItem: CarouselItem[];
  cta: string;
  primaryText: string;
  isCompleted: boolean
}


export interface MediaLibraryItem {
  id: number | string
  name: string
  size: string
  duration?: string
  url: string
  type: "image" | "video"
  selected?: boolean
}