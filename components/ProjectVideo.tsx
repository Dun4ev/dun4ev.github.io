import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Project } from '../types';

interface Props {
  video: NonNullable<Project['video']>;
  poster?: string;
  title: string;
}

const assetUrl = (path: string) => `${import.meta.env.BASE_URL || '/'}${path.replace(/^\//, '')}`;

export const ProjectVideo: React.FC<Props> = ({ video, poster, title }) => {
  const { t, i18n } = useTranslation();
  const previewRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [choice, setChoice] = useState<'auto' | 'play' | 'pause'>('auto');
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const fullUrl = assetUrl(i18n.resolvedLanguage === 'ru' ? video.fullRu : video.fullEn);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(motion.matches);
    syncMotion();
    motion.addEventListener('change', syncMotion);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(preview);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', syncMotion);
    };
  }, []);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    preview.muted = true;
    if (visible && !open && (choice === 'play' || (choice === 'auto' && !reducedMotion))) {
      void preview.play().catch(() => setPlaying(false));
    } else {
      preview.pause();
    }
  }, [visible, reducedMotion, choice, open]);

  const togglePreview = () => {
    const preview = previewRef.current;
    if (!preview) return;
    if (!preview.paused) {
      setChoice('pause');
      preview.pause();
    } else {
      setChoice('play');
      // Directly use the user gesture; a rejected play can be retried.
      preview.muted = true;
      void preview.play().catch(() => setPlaying(false));
    }
  };

  const openFull = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Keep the normal file link as a fallback, including modified clicks.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialogRef.current?.showModal) return;
    event.preventDefault();
    dialogRef.current.showModal();
    setOpen(true);
  };
  const closeFull = () => {
    setOpen(false);
    linkRef.current?.focus();
  };

  return (
    <>
      <div className="group/preview relative aspect-video w-full overflow-hidden bg-slate-900">
        <a ref={linkRef} href={fullUrl} onClick={openFull} aria-label={t('projects.watch_video', { title })} title={t('projects.watch_video', { title })} className="relative block h-full w-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-teal-300">
          <video ref={previewRef} src={assetUrl(video.preview)} poster={poster} muted playsInline loop preload="none" aria-hidden="true" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="h-full w-full object-cover" />
        </a>
        <button type="button" onClick={togglePreview} aria-label={t(playing ? 'projects.pause_preview' : 'projects.play_preview')} className="absolute bottom-1 right-1 rounded bg-black/75 px-2 py-1 text-xs font-medium text-white pointer-events-none opacity-0 transition-opacity group-hover/preview:pointer-events-auto group-hover/preview:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300">
          {t(playing ? 'projects.pause_preview' : 'projects.play_preview')}
        </button>
      </div>
      <dialog ref={dialogRef} onClose={closeFull} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }} aria-label={title} className="m-auto w-[min(94vw,1100px)] max-w-[94vw] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-black/80">
        <div className="flex min-h-12 items-center justify-between gap-4 px-4 py-2">
          <h3 className="font-semibold">{title}</h3>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label={t('projects.close_video')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>
        {open && <video key={fullUrl} src={fullUrl} controls autoPlay muted playsInline preload="metadata" className="block max-h-[76vh] w-full bg-black object-contain" aria-label={title} />}
      </dialog>
    </>
  );
};
