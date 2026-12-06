import { useMemo, useState, type FC, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { SegmentedControl } from 'glisse';
import { ExternalLink, Github } from 'lucide-react';
import { ProjectData, projects } from '../data/projects';

const filterOptions = ['All', 'Robotics', 'Control', 'Embedded', 'Vision', 'Automation'];

const ProjectCard: FC<{
  project: ProjectData;
  index: number;
  onSelect: (id: number, slug: string) => void;
}> = ({ project, index, onSelect }) => {
  const handleOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onSelect(project.id, project.slug);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="group relative flex flex-col glass-card overflow-hidden border-white/10 hover:-translate-y-1 hover:border-brand-purple-light shadow-lg shadow-black/20 hover:shadow-brand-purple/10 transition-all"
    >
      <div className="project-card-frame relative aspect-video overflow-hidden rounded-2xl border-b border-white/10 bg-brand-slate/10 sm:rounded-[1.5rem]">
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className="project-cover group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <span className="absolute left-2 top-2 z-10 rounded-full border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-white force-white backdrop-blur-md sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black/90 via-transparent to-transparent" />
      </div>

      <div className="relative flex flex-1 flex-col p-3 sm:p-4 lg:p-5">
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="block min-w-0 truncate font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-brand-purple-light sm:text-[10px]">
            {project.category}
          </span>
          <span className="hidden rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] uppercase tracking-wider text-brand-silver/70 lg:inline">
            {project.filter}
          </span>
        </div>

        <h3 className="mb-2 text-[11px] font-bold leading-snug text-white transition-colors group-hover:text-brand-purple-light sm:text-lg">
          <a href={`/projects/${project.slug}`} onClick={handleOpen} className="line-clamp-1 hover:text-brand-purple-light sm:line-clamp-2">
            {project.title}
          </a>
        </h3>

        <div className="mb-3 hidden sm:block">
          <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-brand-silver/70">
            {project.shortDescription}
          </p>
        </div>

        <div className="mb-3 hidden flex-wrap gap-1.5 lg:flex">
          {project.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-brand-silver/40">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-end gap-2 border-t border-white/10 pt-3 sm:justify-between">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title} on GitHub`}
            className="hidden items-center gap-1.5 text-xs text-brand-silver/80 transition-colors hover:text-white sm:inline-flex"
          >
            <Github size={14} />
            <span className="hidden xl:inline">GitHub</span>
          </a>
          <a
            href={`/projects/${project.slug}`}
            onClick={handleOpen}
            aria-label={`View ${project.title}`}
            className="btn-glass btn-glass-sm"
          >
            <span className="sm:hidden">More</span>
            <span className="hidden sm:inline">View Details</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectGallery = ({ onProjectSelect }: { onProjectSelect: (id: number, slug: string) => void }) => {
  const [filter, setFilter] = useState('All');

  const visibleProjects = useMemo(
    () => projects.filter((project) => filter === 'All' || project.filter === filter),
    [filter]
  );

  return (
    <section id="projects" className="py-24 px-4 sm:px-6 md:px-12 bg-brand-black">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Engineering Portfolio</h2>
          </div>
          <p className="max-w-xl text-sm text-brand-silver/60 leading-relaxed">
            Professional robotics, mechatronics, and manufacturing projects showcasing embedded design, control engineering, and applied automation prototypes.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-center sm:justify-between">
          <div className="hidden sm:block">
            <SegmentedControl
              aria-label="Filter projects"
              size="sm"
              items={filterOptions.map((value) => ({ value, label: value }))}
              value={filter}
              onValueChange={setFilter}
            />
          </div>

          <div className="flex flex-wrap gap-2 sm:hidden">
            {filterOptions.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-full px-3 py-1.5 text-[10px] uppercase tracking-widest transition-all ${
                  filter === item
                    ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20'
                    : 'bg-white/5 text-brand-silver/70 hover:bg-white/10'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brand-silver/40">
            {visibleProjects.length} {visibleProjects.length === 1 ? 'Project' : 'Projects'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
          {visibleProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} onSelect={onProjectSelect} />
          ))}
        </div>

      </div>
    </section>
  );
};

export default ProjectGallery;
