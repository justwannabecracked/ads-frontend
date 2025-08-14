import { create } from 'zustand';

interface SidebarStore {
    isOpen: boolean;
    open: () => void;
    close: () => void;
    setIsOpen: (value: boolean) => void;
  }
  
  const useModalStore = create<SidebarStore>((set) => ({
    isOpen: true,
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    setIsOpen: (value) => set({ isOpen: value }),
  }));
  
  export default useModalStore;
  // ... existing code ...