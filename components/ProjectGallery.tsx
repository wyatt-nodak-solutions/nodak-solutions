"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ProjectScreen } from "@/constants/projects";

function screenshots([
  ,
  desktop,
  mobile,
  ,
  desktopAlt,
  mobileAlt,
]: ProjectScreen) {
  return {
    desktop: {
      src: `/assets/${desktop}.webp`,
      alt: desktopAlt,
      width: 1440,
      height: desktop.startsWith("proof-desktop-") ? 1050 : 960,
    },
    mobile: {
      src: `/assets/${mobile}.webp`,
      alt: mobileAlt,
      width: 780,
      height: 1688,
    },
  };
}

type Screenshot = ReturnType<typeof screenshots>["desktop"];

export default function ProjectGallery({
  screens,
}: {
  screens: readonly ProjectScreen[];
}) {
  const [selected, setSelected] = useState(0);
  const [enlarged, setEnlarged] = useState<Screenshot | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  return (
    <div className="wrap gallery">
      <div className="tabs" role="group" aria-label="Project screenshots">
        {screens.map(([label], index) => (
          <button
            key={label}
            type="button"
            aria-controls={`screen-${index}`}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      {screens.map((screen, index) => (
        <figure
          key={screen[0]}
          className="gallery-panel"
          id={`screen-${index}`}
          hidden={selected !== index}
        >
          <div className="shots">
            {Object.entries(screenshots(screen)).map(([device, image]) => (
              <button
                key={device}
                type="button"
                data-enlarge
                aria-label={`Enlarge ${screen[0].toLowerCase()} ${device} screenshot`}
                aria-haspopup="dialog"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  // Activating a thumbnail need not focus it. Give the native
                  // dialog the right element to return to when it closes.
                  event.currentTarget.focus({ preventScroll: true });
                  setEnlarged(image);
                  dialog.current?.showModal();
                }}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes={
                    device === "desktop"
                      ? "(max-width: 700px) 78vw, (max-width: 1440px) 60vw, 850px"
                      : "(max-width: 700px) 41vw, (max-width: 1440px) 17vw, 240px"
                  }
                  quality={82}
                  fetchPriority={
                    index === 0 && device === "desktop" ? "high" : "auto"
                  }
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </button>
            ))}
          </div>
          <figcaption>{screen[3]}</figcaption>
        </figure>
      ))}
      <dialog
        ref={dialog}
        aria-label="Screenshot viewer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => {
          // A prior close event can arrive after the next screenshot opened.
          if (
            !event.currentTarget.open &&
            document.activeElement === document.body
          ) {
            opener.current?.focus({ preventScroll: true });
          }
        }}
      >
        <button
          type="button"
          className="close"
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
        {enlarged && (
          <Image
            src={enlarged.src}
            alt={enlarged.alt}
            width={enlarged.width}
            height={enlarged.height}
            unoptimized
            loading="eager"
          />
        )}
      </dialog>
    </div>
  );
}
