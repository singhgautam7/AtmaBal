/**
 * Runs in <head>, before React, so the browser's one offer to install is not
 * missed. It is kept in memory only, and no banner is shown.
 */
export const INSTALL_SCRIPT = `addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.installPrompt=e;dispatchEvent(new Event('installchange'))});addEventListener('appinstalled',function(){window.installPrompt=null;window.installDone=true;dispatchEvent(new Event('installchange'))})`;

export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    installPrompt?: InstallPromptEvent | null;
    installDone?: boolean;
  }
}
