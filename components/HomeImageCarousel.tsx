"use client";

import { useEffect, useState } from "react";

export type CarouselImage = {
  src: string;
  alt: string;
  credit?: string;
  creditUrl?: string;
};

type HomeImageCarouselProps = {
  images: CarouselImage[];
  label: string;
};

export default function HomeImageCarousel({ images, label }: HomeImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % images.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [images.length]);

  const showImage = (index: number) => {
    setActiveIndex((index + images.length) % images.length);
  };

  return (
    <div className="overflow-hidden border border-white/70 bg-white p-2 shadow-[0_24px_70px_rgba(48,53,43,0.16)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#e8dec4]">
        {images.map((image, index) => (
          <img
            key={image.src}
            src={image.src}
            alt={image.alt}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${index === activeIndex ? "opacity-100" : "opacity-0"}`}
            loading={index === 0 ? "eager" : "lazy"}
          />
        ))}
        <span className="absolute left-4 top-4 bg-[#fffdf8]/95 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-800">
          {label}
        </span>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/65 to-transparent px-4 pb-4 pt-12 text-white">
          {images[activeIndex].credit && (
            images[activeIndex].creditUrl ? (
              <a
                href={images[activeIndex].creditUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] underline decoration-white/60 underline-offset-2"
              >
                Photo : {images[activeIndex].credit}
              </a>
            ) : (
              <span className="text-[10px]">Photo : {images[activeIndex].credit}</span>
            )
          )}
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Photo précédente"
              onClick={() => showImage(activeIndex - 1)}
              className="flex h-9 w-9 items-center justify-center border border-white/70 text-lg transition-colors hover:bg-white hover:text-olive-800"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Photo suivante"
              onClick={() => showImage(activeIndex + 1)}
              className="flex h-9 w-9 items-center justify-center border border-white/70 text-lg transition-colors hover:bg-white hover:text-olive-800"
            >
              ›
            </button>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-2 pb-1 pt-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-olive-700">
          {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
        <div className="flex gap-2" aria-label="Choisir une photo">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Afficher la photo ${index + 1}`}
              aria-current={index === activeIndex}
              onClick={() => showImage(index)}
              className={`h-1.5 w-7 transition-colors ${index === activeIndex ? "bg-gold-600" : "bg-olive-200 hover:bg-olive-400"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}