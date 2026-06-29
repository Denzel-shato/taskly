import { type Profile } from "@/app/dashboard/page";
import { create } from "zustand";
interface AuthStore {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
}
export const useAuthstore = create<AuthStore>((set) => ({
  profile: null,
  setProfile: (profile:Profile | null) => set({ profile }),
}));