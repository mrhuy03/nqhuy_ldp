import { useEffect, useRef } from "react";

const photos = [
  { file: "bke-02.jpg", alt: "Công trình điện mặt trời BKE", position: "col-start-1 row-start-1 row-span-2" },
  { file: "huy-01-final.JPEG", alt: "Ảnh Huy 1", position: "col-start-2 row-start-1 row-span-2" },
  { file: "huy-02-final.JPEG", alt: "Ảnh Huy 2", position: "col-start-1 row-start-3 row-span-2" },
  { file: "huy-03-final.JPEG", alt: "Ảnh Huy 3", position: "col-start-2 row-start-3 row-span-2" },
];

const channels: { label: string; href?: string; icon: "phone" | "tiktok" | "linkedin" }[] = [
  { label: "0971.602.743", href: "https://zalo.me/0971602743", icon: "phone" },
  { label: "TikTok Huy", href: "https://www.tiktok.com/@huynangluongxanh68", icon: "tiktok" },
  { label: "LinkedIn Huy", href: "https://www.linkedin.com/in/nguyenquanghuy03-profile/", icon: "linkedin" },
];

function ContactIcon({ icon }: { icon: (typeof channels)[number]["icon"] }) {
  if (icon === "phone") {
    return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4H5a1 1 0 0 0-1 1 15 15 0 0 0 15 15 1 1 0 0 0 1-1v-3l-5-2-1 2a11 11 0 0 1-6-6l2-1z" /></svg>;
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor">
      {icon === "tiktok"
        ? <path d="M14 3h3a5 5 0 0 0 4 4v3a8 8 0 0 1-4-1.2V15a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z" />
        : <path d="M5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3.5 9h3v11h-3zM9 9h3v1.6a4 4 0 0 1 3.5-1.9c3 0 4.5 1.7 4.5 5V20h-3v-6c0-1.7-.6-2.5-2-2.5-1.7 0-3 1.1-3 3V20H9z" />}
    </svg>
  );
}

export default function ContactGallerySection() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.reveal = "visible";
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} id="gf-contact" aria-labelledby="contact-title" className="contact-gallery grid min-h-svh place-items-center bg-white px-5 py-12 text-slate-950 sm:px-10">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-9 md:grid-cols-2 md:gap-12">
        <div className="contact-gallery__content">
          <h2 id="contact-title" className="text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.07] font-semibold tracking-tight text-balance">
            hi vọng em Huy được đồng hành cùng quý khách hàng
            <span className="mt-2 block text-blue-800">“chuyển đổi Xanh”</span>
          </h2>
          <ul className="mt-6 grid w-full max-w-64 gap-3" aria-label="Kênh liên hệ">
            {channels.map(({ label, href, icon }) => {
              const classes = "flex min-h-11 items-center gap-3 rounded-lg bg-blue-800 px-4 py-2.5 font-semibold text-white";
              const content = <><ContactIcon icon={icon} /><span>{label}</span></>;
              return (
                <li key={icon}>
                  {href
                    ? <a className={classes + " hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"} href={href} target="_blank" rel="noopener noreferrer">{content}</a>
                    : <span className={classes} aria-disabled="true">{content}</span>}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="grid h-[clamp(17rem,62vw,25rem)] grid-cols-2 grid-rows-[0.45fr_1fr_0.45fr_1fr_0.45fr] gap-3 sm:gap-4">
          {photos.map(({ file, alt, position }) => (
            <div key={file} className={"contact-gallery__photo overflow-hidden rounded-xl shadow-md " + position}>
              <img className="size-full object-cover" src={import.meta.env.BASE_URL + "portfolio-media/" + file} alt={alt} loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
