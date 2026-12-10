import { useEffect, useRef, useState } from "react";
import { mobileImage } from "./landing-content";
import TiltedGridHero from "./tilted-grid-hero";

const figures = [
  { value: "1000+", label: "Dự án đã thực hiện" },
  { value: "10", label: "Năm thành lập" },
  { value: "Tốt", label: "Năng lực tài chính" },
  { value: "5", label: "Kho bãi và trung tâm bảo hành" },
];

const bkePhotos = [
  { file: "bke-01.jpg", alt: "Kho hàng thiết bị Hoymiles của BKE Solar" },
  { file: "bke-02.jpg", alt: "Hệ thống điện mặt trời trên công trình" },
  { file: "bke-03.jpg", alt: "Thiết bị và kho hàng chính hãng của BKE" },
  { file: "bke-04.jpg", alt: "Dự án điện mặt trời của BKE Solar" },
  { file: "bke-05.jpg", alt: "Năng lực thi công và phân phối của BKE Solar" },
  { file: "bke-06.jpeg", alt: "Công trình và thiết bị BKE Solar" },
];

const slides = bkePhotos.map(({ file, alt }) => ({
  src: import.meta.env.BASE_URL + "portfolio-media/" + file,
  alt,
}));

const mobileSlides = bkePhotos.map(({ file, alt }) => ({ src: mobileImage(file), alt }));
const galleryHeight = "h-[clamp(10.5rem,23vw,17.5rem)] w-full";

export default function BkeProfileSection({ mobile = false }: { mobile?: boolean }) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [gallery, setGallery] = useState({ loaded: false, inView: false });

  useEffect(() => {
    const element = galleryRef.current;
    if (!mobile || !element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setGallery(({ loaded }) => ({
        loaded: loaded || entry.isIntersecting,
        inView: entry.isIntersecting,
      }));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [mobile]);

  return (
    <section id="gf-bke-solar" tabIndex={mobile ? -1 : undefined} aria-labelledby="bke-title" className={`grid place-items-center bg-white px-5 py-10 text-slate-950 sm:px-10 ${mobile ? "" : "min-h-svh"}`}>
      <div className="w-full max-w-5xl">
        <header className="text-center">
          <h3 id="bke-title" className="flex items-center justify-center gap-x-2 text-[clamp(1rem,5.4vw,1.8rem)] leading-tight font-semibold tracking-tight whitespace-nowrap sm:gap-x-3 sm:text-[clamp(1.8rem,4.5vw,3.5rem)]">
            <span>đội ngũ &amp; tiềm lực BKE Solar</span>
            <img className="size-[1.05em] shrink-0 object-contain" src={mobile ? mobileImage("bke-logo.png") : import.meta.env.BASE_URL + "bke-logo.png"} alt="Logo BKE" loading={mobile ? "lazy" : undefined} decoding={mobile ? "async" : undefined} />
          </h3>
          <p className="mt-2 text-[clamp(1rem,2.4vw,1.65rem)] leading-snug font-medium text-blue-800">
            để khách hàng yên tâm gửi trọn niềm tin
          </p>
        </header>
        <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-slate-200 py-5 text-center sm:grid-cols-4">
          {figures.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm leading-tight text-slate-700">{label}</dt>
              <dd className="text-3xl leading-none font-semibold tabular-nums text-blue-900 sm:text-4xl">{value}</dd>
            </div>
          ))}
        </dl>
        <dl className="mt-6 grid gap-4 text-center text-sm leading-snug text-balance sm:grid-cols-3 sm:gap-6 sm:text-base">
          <div>
            <dt className="font-semibold">Chính hãng Tier 1</dt>
            <dd className="mt-1 text-slate-700">Phân phối ủy quyền Sungrow/Hoymiles.</dd>
          </div>
          <div>
            <dt className="font-semibold">Giải pháp toàn diện</dt>
            <dd className="mt-1 text-slate-700">Dân dụng &amp; Công nghiệp</dd>
          </div>
          <div>
            <dt className="font-semibold">Hỗ trợ kỹ thuật và bảo hành</dt>
            <dd className="mt-1 text-slate-700">Đồng hành cùng hãng cấp cao nhất</dd>
          </div>
        </dl>
        <div className="mt-5" role="group" aria-label="Ảnh BKE Solar">
          <ul className="sr-only">
            {slides.map(({ alt }) => <li key={alt}>{alt}</li>)}
          </ul>
          <div ref={galleryRef} id="bke-image-slider" className={galleryHeight}>
            {(!mobile || gallery.loaded) && (
              <TiltedGridHero
                className="size-full"
                images={mobile ? mobileSlides : slides}
                tileHeight={72}
                axis={50}
                curve={56}
                speed={4}
                paused={paused || (mobile && !gallery.inView)}
              />
            )}
          </div>
          <div className="flex justify-end motion-reduce:hidden">
            <button
              type="button"
              aria-controls="bke-image-slider"
              aria-label={paused ? "Phát ảnh" : "Tạm dừng ảnh"}
              onClick={() => setPaused(!paused)}
              className="grid size-8 place-items-center rounded text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <span aria-hidden="true" className={paused
                ? "ml-0.5 h-0 w-0 border-y-[5px] border-l-8 border-y-transparent border-l-current"
                : "h-2.5 w-2 border-x-2 border-current"
              } />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
