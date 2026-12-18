const CLOUD = 'https://res.cloudinary.com/hqxti5zm/image/upload/f_png,q_auto,c_limit,w_360';

export const PARTNER_LOGOS = [
  { name: 'Bhutan Airlines', fullName: 'Tashi Air', src: `${CLOUD}/sacred-himalaya/partners/partner-bhutan-airlines.png` },
  { name: 'ABTO', fullName: 'Association of Bhutanese Tour Operators', src: `${CLOUD}/sacred-himalaya/partners/partner-abto.png` },
  { name: 'GAB', fullName: 'Guide Association of Bhutan', src: `${CLOUD}/sacred-himalaya/partners/partner-gab.png` },
  { name: 'Drukair', fullName: 'Royal Bhutan Airlines', src: `${CLOUD}/sacred-himalaya/partners/partner-drukair.png` },
  { name: 'Bhutan Believe', fullName: 'National Tourism Mark', src: `${CLOUD}/sacred-himalaya/partners/partner-bhutan-believe.png`, ink: true },
];

export function PartnersMarquee2027() {
  return (
    <section className="wash-dusk border-y border-[#C4A35A]/25 py-8">
      <div className="container">
        <p className="text-center text-[10px] font-medium tracking-[0.26em] text-[#4C463C] uppercase">
          Official Affiliations · Department of Tourism · Aviation & Guild Partners
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-8 md:gap-14">
          {PARTNER_LOGOS.map((p) => (
            <div key={p.name} className="group flex flex-col items-center gap-1.5" title={p.fullName}>
              <img
                src={p.src}
                alt={p.fullName}
                className={`h-9 w-auto object-contain opacity-80 transition duration-300 group-hover:opacity-100 md:h-11 ${
                  p.ink ? 'brightness-0 contrast-125' : ''
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
