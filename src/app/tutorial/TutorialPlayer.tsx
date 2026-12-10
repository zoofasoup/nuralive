"use client";

import { useSyncExternalStore } from "react";

const VIDEOS = [
  { id: "nuralive", label: "NurAlive", title: "Cara minum NurAlive Habbatussauda" },
  { id: "madu", label: "Madu", title: "Cara minum Madu Trigona" },
  { id: "nuralive-madu", label: "NurAlive + Madu", title: "Cara minum NurAlive dengan Madu Trigona" },
];

// Pilihan disimpan di alamat (/tutorial#madu), jadi bisa dibagikan langsung ke satu video.
function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export default function TutorialPlayer() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const video = VIDEOS.find((v) => v.id === hash) ?? VIDEOS[0];

  function pick(id: string) {
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return (
    <>
      <div role="group" aria-label="Pilih video" className="mt-4 grid grid-cols-[1fr_1fr_1.5fr] gap-1 rounded-full bg-cream p-1">
        {VIDEOS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === video.id}
            onClick={() => pick(v.id)}
            className={`min-h-11 rounded-full px-2 text-sm font-semibold transition-colors ${
              v.id === video.id ? "bg-forest text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {/* preload="none": video baru diunduh saat tombol putar ditekan. */}
      <video
        key={video.id}
        controls
        playsInline
        preload="none"
        poster={`/tutorial/${video.id}.jpg`}
        src={`/tutorial/${video.id}.mp4`}
        aria-label={video.title}
        className="mx-auto mt-4 aspect-[9/16] max-h-[70dvh] max-w-full rounded-2xl bg-cream"
      />
    </>
  );
}
