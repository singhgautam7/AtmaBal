import { isInstalled } from '@/components/install/install-help';

/**
 * Saves a file she made here. In the installed app an iPhone ignores download
 * links, so there the phone's own share sheet opens, with "Save" in it.
 */
export function saveFile(blob: Blob, name: string): void {
  const file = new File([blob], name, { type: blob.type });
  if (isInstalled() && navigator.canShare?.({ files: [file] })) {
    void navigator.share({ files: [file] }).catch(() => {}); // she closed the sheet
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
