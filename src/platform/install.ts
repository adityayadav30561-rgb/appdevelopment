/** Install prompts exist only on the web build; see install.web.ts. */
import { create } from 'zustand';

type InstallState = { canInstall: boolean; ios: boolean; installed: boolean };
export const useInstall = create<InstallState>(() => ({ canInstall: false, ios: false, installed: true }));
export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  return 'unavailable';
}
