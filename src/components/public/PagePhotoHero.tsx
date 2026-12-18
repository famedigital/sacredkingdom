import { lazy, Suspense, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FolioChapter, KineticHeadline } from '@/components/motion/KineticPrimitives';
import { optimizeCloudinaryUrl } from '@/lib/utils';

const HimalayanTerrainCanvas = lazy(() =>
  import('@/components/three/HimalayanTerrainCanvas').then((m) => ({ default: m.HimalayanTerrainCanvas }))
);

export function PagePhotoHero({
  index = '01',
  eyebrow,
  title,
  subtitle,
  image,
  children,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  image: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative flex min-h-[62svh] items-end overflow-hidden bg-[#0A0A0A] pt-32 pb-16 text-[#F4F1EA]">
      <motion.img
        src={optimizeCloudinaryUrl(image, 1440)}
        alt={title}
        fetchPriority="high"
        initial={{ scale: 1.08, opacity: 0.4 }}
        animate={{ scale: 1.0, opacity: 0.65 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="luxury-photo pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/55 to-black/45" />
      <Suspense fallback={null}>
        <HimalayanTerrainCanvas className="pointer-events-none absolute inset-0 opacity-65" intensity={0.65} />
      </Suspense>

      <div className="container relative z-10">
        <FolioChapter index={index} label={eyebrow} dark />
        <KineticHeadline>
          <h1 className="max-w-4xl font-accent text-[clamp(2.5rem,5vw,4.6rem)] leading-[1.02] font-medium">
            {title}
          </h1>
        </KineticHeadline>
        {subtitle ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E8D5A3]/85 md:text-lg">
            {subtitle}
          </p>
        ) : null}
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </section>
  );
}
