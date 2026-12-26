'use client';

import { IconDownload } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n/client';

/** Saves one right as a picture, on the phone only. */
export function SaveImageButton({ title, answer, list }: { title: string; answer: string; list: string[] }) {
  const t = useT('common');
  const save = async () => {
    const { saveImage } = await import('@/components/ui/save-image');
    saveImage({ title, answer, list: [...list, t('guide.reviewLawyerNone')], site: `${t('brand')} · atmabal.in` });
  };
  return (
    <Button variant="outline" className="self-start text-[16px]" onClick={save} data-noprint>
      <IconDownload size={18} />
      {t('guide.saveImage')}
    </Button>
  );
}
