import creative1 from "../../../../../public/images/creative1.png"
import creative2 from "../../../../../public/images/creative2.png"

export type creative = {
    id: number
    title: string
    image?: string
    carousel?: string[]
    video?: string
    videoCarousel?: string
    status: string
    amountSpent: number
    roas: number
    lastUpdated: string
    created: string
  }

  export type FormatBreakdown = {
    singleImageVideo: number
    carousel: number
    other: number
  }
  
  export type CreativeKit = {
    id: number
    name: string
    creator: string
    createdDate: string // Consider `Date` if you plan to parse/format it
    activeCount: number
    inactiveCount: number
    roas: number
    spend: number // If you want to do calculations, convert this to number
    ctr: number
    formats: FormatBreakdown
    thumbnails: string[]
    totalMedia: number
  }
  

export const mockCreatives: creative[] = [
  {
    id: 1,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    carousel: [creative1.src, creative2.src],
    status: "inactive",
    amountSpent: 134,
    roas: 0.2,
    lastUpdated: "Today",
    created: "15 May 2025",
  },
  {
    id: 2,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    image: creative2.src,
    status: "inactive",
    amountSpent: 204,
    roas: 0.2,
    lastUpdated: "Today",
    created: "20 May 2025",
  },
  {
    id: 3,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    carousel: [creative1.src, creative2.src],
    status: "active",
    amountSpent: 34,
    roas: 0.2,
    lastUpdated: "Today",
    created: "15 May 2025",
  },
  {
    id: 4,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    image: creative2.src,
    status: "active",
    amountSpent: 159,
    roas: 0.2,
    lastUpdated: "Today",
    created: "15 May 2025",
  },
  {
    id: 5,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    image: creative1.src,
    status: "active",
    amountSpent: 200,
    roas: 0.2,
    lastUpdated: "Today",
    created: "18 May 2025",
  },
  {
    id: 6,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    image: creative2.src,
    status: "inactive",
    amountSpent: 85,
    roas: 0.2,
    lastUpdated: "Today",
    created: "15 May 2025",
  },
  {
    id: 7,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    image: creative1.src,
    status: "inactive",
    amountSpent: 360,
    roas: 0.2,
    lastUpdated: "Today",
    created: "15 May 2025",
  },
  {
    id: 8,
    title: "Say goodbye to dull skin! Our new Vitamin C serum restores your natural",
    carousel: [
        creative2.src, creative1.src, creative1.src, creative2.src
    ],
    status: "inactive",
    amountSpent: 234,
    roas: 0.2,
    lastUpdated: "Today",
    created: "15 May 2025",
  },
]
export const mockCreativeKits: CreativeKit[] = [
  {
    id: 1,
    name: "Summer Promo Kit",
    creator: "Mary J",
    createdDate: "5 May 2025",
    activeCount: 12,
    inactiveCount: 4,
    roas: 2.3,
    spend: 1.2,
    ctr: 3.3,
    formats: {
      singleImageVideo: 34,
      carousel: 23,
      other: 1,
    },
    thumbnails: [creative1.src, creative2.src, creative1.src],
    totalMedia: 23,
  },
  {
    id: 2,
    name: "Summer Promo Kit",
    creator: "Mary J",
    createdDate: "5 May 2025",
    activeCount: 12,
    inactiveCount: 4,
    roas: 2.3,
    spend: 1.2,
    ctr: 3.3,
    formats: {
      singleImageVideo: 34,
      carousel: 23,
      other: 1,
    },
    thumbnails: [creative1.src, creative1.src, creative2.src],
    totalMedia: 23,
  },
  {
    id: 3,
    name: "Summer Promo Kit",
    creator: "Mary J",
    createdDate: "5 May 2025",
    activeCount: 12,
    inactiveCount: 4,
    roas: 2.3,
    spend: 1.2,
    ctr: 3.3,
    formats: {
      singleImageVideo: 34,
      carousel: 23,
      other: 1,
    },
    thumbnails: [creative2.src, creative2.src, creative1.src],
    totalMedia: 23,
  },
  {
    id: 4,
    name: "Summer Promo Kit",
    creator: "Mary J",
    createdDate: "5 May 2025",
    activeCount: 12,
    inactiveCount: 4,
    roas: 2.3,
    spend: 1.2,
    ctr: 3.3,
    formats: {
      singleImageVideo: 34,
      carousel: 23,
      other: 1,
    },
    thumbnails: [creative2.src, creative1.src, creative1.src],
    totalMedia: 23,
  },
]