import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CarouselMediaItems, MediaItem, SingleMediaItems, CarouselItem } from '@/app/dashboard/ads-creatives/data/interface';
import { generateNumericUUID } from '@/lib/util';

interface MediaStore {
  singleMediaItem: SingleMediaItems | null;
  carouselMediaItem: CarouselMediaItems[];
  isBulkEditVisible: boolean;
  setIsBulkEditVisible: (select: boolean) => void;
  selectedId: number | string | null;
  chosenIds: (string | number)[];
  toggleChosen: (id: number | string) => void;
  setSingleMediaItems: (items: SingleMediaItems) => void;
  setCarouselMediaItems: (items: CarouselMediaItems) => void;
  toggleSelection: (id: number | string) => void;
  addMedia: (newItem: MediaItem | CarouselItem) => void;
  addCarouselMediaItem: (carouselId: number | string, newItems: CarouselItem[]) => void;
  removeMedia: (id: string | number) => void;
  removeCarousel: (carouselId: string | number) => void;
  copyCarousel: (carouselId: string | number) => void;
  updateMediaItem: (id: string | number, updatedItem: Partial<MediaItem>) => void;
  updateCarouselMediaItem: (id: string | number, updatedItem: Partial<CarouselItem>) => void;
  editingInBulk: boolean;
  toggleEditingInBulk: (select: boolean) => void;
  isComplete: (string | number)[];
  setIsComplete: (id: number | string, isCompleted: boolean) => void;
  clearPersistedData: () => void;
  showPreview: boolean;
  setShowPreview: (value: boolean) => void;
  showConfirmation: boolean;
  setShowConfirmation: (value: boolean) => void;
}

export const useMediaStore = create<MediaStore>()(
  persist(
    (set, get) => ({
      singleMediaItem: null,
      carouselMediaItem: [],
      editingInBulk: false,
      toggleEditingInBulk: (select) => set({ editingInBulk: select }),
      isBulkEditVisible: false,
      setIsBulkEditVisible: (select) => set({ isBulkEditVisible: select }),
      selectedId: null,
      chosenIds: [],
      toggleChosen: (id) =>
        set((state) => ({
          chosenIds: state.chosenIds.includes(id)
            ? state.chosenIds.filter((chosenId) => chosenId !== id)
            : [...state.chosenIds, id],
          showPreview: false,
        })),
      setSingleMediaItems: (items) =>
        set(() => ({
          singleMediaItem: items,
        })),
      setCarouselMediaItems: (items) =>
        set((state) => {
          const existingIndex = state.carouselMediaItem.findIndex(c => c.id === items.id);
          const allMediaItemsComplete = items.MediaItem.every(item => item.isCompleted);
          const destinationComplete = items.primaryText?.trim().length > 0 && items.cta?.trim().length > 0;
          const updatedItems = {
            ...items,
            isCompleted: items.isCompleted !== undefined ? items.isCompleted : (allMediaItemsComplete && destinationComplete),
          };
          if (existingIndex !== -1) {
            const updatedCarouselItems = [...state.carouselMediaItem];
            updatedCarouselItems[existingIndex] = updatedItems;
            return { carouselMediaItem: updatedCarouselItems };
          }
          return { carouselMediaItem: [...state.carouselMediaItem, updatedItems] };
        }),
      toggleSelection: (id) =>
        set((state) => ({
          selectedId: state.selectedId === id ? null : id,
          showPreview: false,
        })),
      addMedia: (newItem) =>
        set((state) => {
          if (state.singleMediaItem?.format === 'single') {
            return {
              singleMediaItem: {
                ...state.singleMediaItem,
                MediaItem: [...state.singleMediaItem.MediaItem, newItem as MediaItem],
              },
              showPreview: false,
            };
          } else if (state.carouselMediaItem?.length > 0) {
            const lastCarouselIndex = state.carouselMediaItem.length - 1;
            const updatedCarouselItems = [...state.carouselMediaItem];
            if (updatedCarouselItems[lastCarouselIndex]?.format === 'carousel') {
              updatedCarouselItems[lastCarouselIndex] = {
                ...updatedCarouselItems[lastCarouselIndex],
                MediaItem: [...updatedCarouselItems[lastCarouselIndex].MediaItem, newItem as CarouselItem],
                isCompleted: [...updatedCarouselItems[lastCarouselIndex].MediaItem, newItem as CarouselItem]
                  .every(item => item.isCompleted) &&
                  updatedCarouselItems[lastCarouselIndex].primaryText?.trim().length > 0 &&
                  updatedCarouselItems[lastCarouselIndex].cta?.trim().length > 0,
              };
            }
            return {
              carouselMediaItem: updatedCarouselItems,
              showPreview: false,
            };
          }
          return {};
        }),
      addCarouselMediaItem: (carouselId, newItems) =>
        set((state) => {
          const carousel = state.carouselMediaItem.find((carousel) => carousel.id === carouselId);
          if (!carousel) {
            console.warn(`Carousel with ID ${carouselId} not found.`);
            return state;
          }
          const currentItemCount = carousel.MediaItem.length;
          const newItemCount = newItems.length;
          if (currentItemCount + newItemCount > 10) {
            console.warn(`Cannot add ${newItemCount} items. Maximum of 10 media items allowed per carousel.`);
            return state;
          }
          const updatedItems = newItems.map(item => ({
            ...item,
            isCompleted: item.headlines?.trim().length > 0 &&
                        item.descriptions?.trim().length > 0 &&
                        item.url?.trim().length > 0,
          }));
          const updatedCarouselItems = state.carouselMediaItem.map((carousel) =>
            carousel.id === carouselId
              ? {
                  ...carousel,
                  MediaItem: [...carousel.MediaItem, ...updatedItems],
                  isCompleted: [...carousel.MediaItem, ...updatedItems].every(item => item.isCompleted) &&
                              carousel.primaryText?.trim().length > 0 &&
                              carousel.cta?.trim().length > 0,
                }
              : carousel
          );
          return {
            carouselMediaItem: updatedCarouselItems,
            showPreview: false,
          };
        }),
      removeMedia: (id) => {
        console.log('Removing Media Item ID:', id);
        set((state) => {
          if (state.carouselMediaItem?.length > 0) {
            const updatedCarouselItems = state.carouselMediaItem.map((carousel) => {
              const filteredMediaItems = carousel.MediaItem.filter((item) => item.id !== id);
              const allItemsComplete = filteredMediaItems.every(item => item.isCompleted);
              const destinationComplete = carousel.primaryText?.trim().length > 0 && carousel.cta?.trim().length > 0;
              return {
                ...carousel,
                MediaItem: filteredMediaItems,
                isCompleted: allItemsComplete && destinationComplete,
              };
            });
            return {
              carouselMediaItem: updatedCarouselItems,
              selectedId: state.selectedId === id ? null : state.selectedId,
              chosenIds: state.chosenIds.filter((chosenId) => chosenId !== id),
              isComplete: state.isComplete.filter((completedId) => completedId !== id),
              showPreview: false,
            };
          }
          return {};
        });
      },
      removeCarousel: (carouselId) =>
        set((state) => ({
          carouselMediaItem: state.carouselMediaItem.filter((carousel) => carousel.id !== carouselId),
          selectedId: state.selectedId === carouselId ? null : state.selectedId,
          chosenIds: state.chosenIds.filter((chosenId) => chosenId !== carouselId),
          isComplete: state.isComplete.filter((completedId) => completedId !== carouselId),
          showPreview: false,
        })),
      copyCarousel: (carouselId) =>
        set((state) => {
          const carousel = state.carouselMediaItem.find((carousel) => carousel.id === carouselId);
          if (!carousel) {
            console.warn(`Carousel with ID ${carouselId} not found.`);
            return state;
          }
          const newCarouselId = `${Date.now()}-${generateNumericUUID()}`;
          const newMediaItems = carousel.MediaItem.map((item) => ({
            ...item,
            id: `${Date.now()}-${generateNumericUUID()}`,
            isCompleted: item.headlines?.trim().length > 0 &&
                        item.descriptions?.trim().length > 0 &&
                        item.url?.trim().length > 0,
          }));
          const allItemsComplete = newMediaItems.every(item => item.isCompleted);
          const destinationComplete = carousel.primaryText?.trim().length > 0 && carousel.cta?.trim().length > 0;
          const newCarousel: CarouselMediaItems = {
            ...carousel,
            id: newCarouselId,
            MediaItem: newMediaItems,
            isCompleted: allItemsComplete && destinationComplete,
          };
          return {
            carouselMediaItem: [...state.carouselMediaItem, newCarousel],
            showPreview: true,
          };
        }),
      updateMediaItem: (id, updatedItem) =>
        set((state) => {
          if (state.singleMediaItem?.format === 'single') {
            return {
              singleMediaItem: {
                ...state.singleMediaItem,
                MediaItem: state.singleMediaItem.MediaItem.map((item) =>
                  item.id === id ? { ...item, ...updatedItem } : item
                ),
              },
            };
          }
          return {};
        }),
      updateCarouselMediaItem: (id, updatedItem) =>
        set((state) => {
          if (state.carouselMediaItem?.length > 0) {
            const updatedCarouselItems = state.carouselMediaItem.map((carousel) => {
              const updatedMediaItems = carousel.MediaItem.map((item) => {
                if (item.id === id) {
                  const newItem = { ...item, ...updatedItem };
                  newItem.isCompleted = newItem.headlines?.trim().length > 0 &&
                             newItem.descriptions?.trim().length > 0 &&
                             newItem.url?.trim().length > 0;
                  return newItem;
                }
                return item;
              });
              const allItemsComplete = updatedMediaItems.every(item => item.isCompleted);
              const destinationComplete = carousel.primaryText?.trim().length > 0 && carousel.cta?.trim().length > 0;
              return {
                ...carousel,
                MediaItem: updatedMediaItems,
                isCompleted: allItemsComplete && destinationComplete,
              };
            });
            return {
              carouselMediaItem: updatedCarouselItems,
            };
          }
          return {};
        }),
      isComplete: [],
      setIsComplete: (id, isCompleted) =>
        set((state) => ({
          isComplete: isCompleted
            ? state.isComplete.includes(id)
              ? state.isComplete
              : [...state.isComplete, id]
            : state.isComplete.filter((completedId) => completedId !== id),
          showPreview: false,
        })),
      showPreview: false,
      setShowPreview: (value) => set({ showPreview: value }),
      showConfirmation: false,
      setShowConfirmation: (value) => {
        set({ showConfirmation: value });
        if (value) {
          setTimeout(() => {
            set({
              showConfirmation: false,
              editingInBulk: false,
              isBulkEditVisible: false,
              chosenIds: [],
              selectedId: get().chosenIds[0] || null,
            });
          }, 5000);
        }
      },
      clearPersistedData: () =>
        set(() => ({
          singleMediaItem: null,
          carouselMediaItem: [],
          editingInBulk: false,
          isBulkEditVisible: false,
          selectedId: null,
          chosenIds: [],
          isComplete: [],
          showPreview: false,
          showConfirmation: false,
        })),
    }),
    {
      name: 'media-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);