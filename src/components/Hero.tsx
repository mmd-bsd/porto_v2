import { motion, useScroll, useTransform } from 'framer-motion';
import { Button, Glass } from 'glisse';
import { ChevronRight, DownloadCloud, Linkedin } from 'lucide-react';
import profileImg from '../assets/profile.webp';
import heroRobot from '../assets/hero-robot.jpg';
import { site } from '../config/site';

const skillsList = [
  'STM32',
  'Raspberry Pi',
  'MATLAB',
  'Python',
  'SolidWorks',
  'Computer Vision',
  'Control Systems',
  'Robotics',
];

const Hero = () => {
  const { scrollY } = useScroll();
  const engineerOpacity = useTransform(scrollY, [0, 300], [0.2, 0]);
  const engineerX = useTransform(scrollY, [0, 300], [0, -60]);

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="about"
      data-theme="dark"
      data-glisse-refraction="on"
      className="relative min-h-screen flex items-center px-6 md:px-12 pt-14 pb-16 overflow-hidden bg-brand-black"
    >
      {/* Robotic background image (static, optimized ~98 kB).
          Marked so the one Glass pill above it can bend the photo. */}
      <img
        data-glisse-backdrop=""
        src={heroRobot}
        alt=""
        aria-hidden="true"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Dark overlays — fade the photo back and keep text readable */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-brand-black/90 via-brand-black/65 to-brand-black/95 pointer-events-none" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-brand-black/85 via-brand-black/45 to-transparent pointer-events-none" />

      {/* Fade-to-black mask at bottom — smooth scroll transition */}
      <div className="absolute bottom-0 left-0 right-0 h-40 z-30 bg-gradient-to-t from-brand-black via-brand-black/60 to-transparent pointer-events-none" />

      {/* Content */}
      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-7xl mx-auto w-full flex pt-24 pb-16 pointer-events-none"
      >
        <div className="w-full">
          {/* --- Name + Photo row --- */}
          <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end gap-10 mb-10 w-full pointer-events-none">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left pointer-events-none">
              <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.35em] text-brand-purple-light">
                01 / PROFILE
              </div>
              <h1 className="text-[2.7rem] md:text-[4rem] lg:text-[5.4rem] font-bold tracking-tighter text-white leading-[0.9]">
                MOHAMMAD
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-purple-light to-white hero-name-gradient">
                  BAGHERSAD
                </span>
              </h1>

              <Glass
                className="mt-6 hidden items-center gap-3 rounded-full px-4 py-2 md:inline-flex"
                style={{ borderRadius: 999 }}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white force-white">
                  Robotics &amp; Embedded Systems Engineer
                </span>
                <span className="h-3 w-px bg-white/20" aria-hidden="true" />
                <span className="text-[10px] uppercase tracking-[0.16em] text-brand-silver/70">
                  PhD Candidate · University of Tehran
                </span>
              </Glass>

              <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-center md:hidden">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white force-white">
                  Robotics &amp; Embedded Systems Engineer
                </span>
                <span className="hidden text-[10px] uppercase tracking-[0.16em] text-brand-silver/70 sm:inline">
                  · PhD Candidate, University of Tehran
                </span>
              </div>
            </div>

            {/* --- Profile photo --- */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: 'spring', stiffness: 200, damping: 20 }}
              className="shrink-0 pointer-events-auto"
            >
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 group">
                <motion.div
                  initial={{ opacity: 0.25, scale: 1 }}
                  whileHover={{ scale: 1.08, opacity: 0.55 }}
                  transition={{ duration: 0.6 }}
                  className="absolute -inset-4 rounded-full bg-brand-purple-light/15 blur-2xl"
                />
                <div className="relative rounded-full overflow-hidden border-4 border-white/10 glow-purple bg-brand-slate/50 group">
                  <motion.div
                    whileHover={{ scale: 1.4 }}
                    transition={{ duration: 0.5 }}
                    className="w-full h-full origin-center"
                  >
                    <img
                      src={profileImg}
                      alt="Mohammad Baghersad"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-black/40 via-transparent to-transparent opacity-40 transition-opacity duration-500 pointer-events-none" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* --- Bio --- */}
          <p className="text-lg md:text-xl text-brand-silver/80 max-w-3xl font-light leading-relaxed mb-10">
            Mohammad Baghersad is a mechatronics engineer and PhD candidate in Mechatronics
            Engineering at the University of Tehran, specializing in robotics, control systems,
            embedded design, and computer vision. Their work focuses on high-reliability
            prototypes using STM32, Raspberry Pi, MATLAB, Python, and SolidWorks for advanced
            automation projects.
          </p>

          {/* --- CTA Buttons ---
              Refraction is turned off here so the hero has exactly one Glass lens. */}
          <div
            data-glisse-refraction="off"
            className="flex flex-col sm:flex-row gap-4 items-center justify-center lg:justify-start pointer-events-auto"
          >
            <Button
              variant="filled"
              size="lg"
              onClick={scrollToProjects}
              icon={<ChevronRight />}
            >
              View Projects
            </Button>
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              href={site.cvPath}
              className="btn-glass"
              download
            >
              <DownloadCloud size={18} /> Download CV
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass"
            >
              <Linkedin size={18} /> Connect on LinkedIn
            </motion.a>
          </div>

          {/* --- Skill tags --- */}
          <div className="mt-10 flex flex-wrap gap-3 justify-center lg:justify-start pointer-events-auto">
            {skillsList.map((item) => (
              <motion.span
                key={item}
                whileHover={{
                  scale: 1.08,
                  borderColor: 'rgba(196, 181, 253, 0.4)',
                  color: 'rgba(196, 181, 253, 1)',
                }}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.25em] text-brand-silver/70 transition-colors"
              >
                {item}
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* --- Parallax "ENGINEER" background text --- */}
      <motion.div
        style={{ opacity: engineerOpacity, x: engineerX }}
        className="absolute right-0 bottom-20 hidden lg:block pointer-events-none"
      >
        <div className="text-[200px] font-bold text-white/[0.03] select-none font-mono">
          ENGINEER
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
