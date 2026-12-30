import React from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Project } from '../types';
import { ProjectVideo } from './ProjectVideo';
import { localizedHref } from '../src/routes';

const resolveImageSrc = (imagePath?: string) => {
  if (!imagePath) {
    return undefined;
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;

  return `${normalizedBase}${normalizedPath}`;
};

interface ProjectGridCardProps {
  project: Project;
  actionLabel?: string;
}

export const ProjectGridCard: React.FC<ProjectGridCardProps> = ({ project, actionLabel }) => {
  const { t, i18n } = useTranslation();
  const link = i18n.resolvedLanguage === 'ru' ? project.linkRu || project.link : project.link;
  const imageSrc = resolveImageSrc(project.image);
  const title = t(`projects.items.${project.id}.title`);
  const description = t(`projects.items.${project.id}.description`);
  const impact = t(`projects.items.${project.id}.impact`, { defaultValue: project.impact || '' });
  const category = t(`projects.items.${project.id}.category`, { defaultValue: project.category || '' });
  const status = t(`projects.items.${project.id}.status`, { defaultValue: project.status || '' });
  const isGitHubProject = link?.startsWith('https://github.com/');
  const isChromeExtension = link?.startsWith('https://chromewebstore.google.com/');

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-900/70 transition-all duration-300 hover:-translate-y-1 hover:border-teal-300/50 hover:bg-slate-800/70 hover:shadow-2xl hover:shadow-teal-950/20">
      {project.video ? (
        <div className="overflow-hidden border-b border-slate-800">
          <ProjectVideo video={project.video} poster={imageSrc} title={title} />
        </div>
      ) : imageSrc && (
        link ? (
          <a href={link} target="_blank" rel="noreferrer" className="block overflow-hidden border-b border-slate-800">
            <img
              src={imageSrc}
              width={project.imageWidth}
              height={project.imageHeight}
              loading="lazy"
              decoding="async"
              alt={title}
              className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </a>
        ) : (
          <div className="overflow-hidden border-b border-slate-800">
            <img src={imageSrc} alt={title} width={project.imageWidth} height={project.imageHeight} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
          </div>
        )
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {category && (
            <span className="rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1 text-[13px] font-medium text-teal-300">
              {category}
            </span>
          )}
          {status && (
            <span className="rounded-full border border-slate-700 px-3 py-1 text-[13px] font-medium text-slate-400">
              {status}
            </span>
          )}
        </div>

        <h2 className="text-lg font-semibold leading-snug text-slate-100">
          {link ? (
            <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 hover:text-teal-300">
              {title}
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
          ) : title}
        </h2>

        <p className="mt-3 text-base leading-7 text-slate-400">{description}</p>

        {impact && (
          <p className="mt-4 border-l border-teal-300/30 pl-3 text-base font-medium leading-7 text-slate-300">
            {impact}
          </p>
        )}

        <ul className="mt-5 flex flex-wrap gap-2" aria-label={t('projectsPage.card_tools')}>
          {project.tools.map((tool, index) => (
            <li
              key={tool}
              className="flex items-center rounded-full border border-teal-300/20 bg-teal-400/10 px-3 py-1 text-[13px] font-medium leading-5 text-teal-300 tech-tag-animate motion-reduce:animate-none"
              style={{ animationDelay: `${index * 0.4}s` }}
            >
              {tool}
            </li>
          ))}
        </ul>

        {link && (
          <div className="mt-auto flex flex-wrap gap-x-5 gap-y-3 pt-6">
            {project.variants?.length ? project.variants.map((variant) => (
              <a key={variant.href} href={variant.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-300 transition-colors hover:text-teal-300">
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t('projects.open_version', { version: variant.label })}
              </a>
            )) : (
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition-colors hover:text-teal-300"
            >
              {isGitHubProject ? <Github className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
              {actionLabel ?? t(isGitHubProject ? 'projectsPage.view_source' : isChromeExtension ? 'projectsPage.install_extension' : project.caseStudy ? 'projects.try_demo' : 'projectsPage.view_live_site')}
            </a>
            )}
            {project.caseStudy && <a href={localizedHref(project.caseStudy, i18n.resolvedLanguage === 'ru' ? 'ru' : 'en')} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-teal-300">{t('projects.read_case')}<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>}
          </div>
        )}
      </div>
    </article>
  );
};
