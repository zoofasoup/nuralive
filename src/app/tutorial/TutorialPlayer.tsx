"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const VIDEOS = [
  { id: "nuralive", label: "NurAlive", left: 0, width: 2, title: "Cara minum NurAlive Habbatussauda" },
  { id: "madu", label: "Madu", left: 2, width: 2, title: "Cara minum Madu Trigona" },
  { id: "nuralive-madu", label: "NurAlive + Madu", left: 4, width: 3, title: "Cara minum NurAlive dengan Madu Trigona" },
];

// Pilihan disimpan di alamat (/tutorial#madu), jadi bisa dibagikan langsung ke satu video.
function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export default function TutorialPlayer() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const video = VIDEOS.find((v) => v.id === hash) ?? VIDEOS[0];

  // Kerangka tampil sampai poster video selesai diunduh (atau gagal).
  const [loaded, setLoaded] = useState<string[]>([]);
  const ready = loaded.includes(video.id);
  useEffect(() => {
    const img = new Image();
    const done = () => setLoaded((l) => (l.includes(video.id) ? l : [...l, video.id]));
    img.onload = done;
    img.onerror = done;
    img.src = `/tutorial/${video.id}.jpg`;
    return () => {
      img.onload = img.onerror = null;
    };
  }, [video.id]);

  function pick(id: string) {
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return (
    <>
      <div role="group" aria-label="Pilih video" className="relative mt-4 grid grid-cols-[2fr_2fr_3fr] rounded-full bg-cream p-1">
        {/* Satu pil yang meluncur ke pilihan aktif, mulai dari posisinya saat itu juga kalau disela. */}
        <span
          aria-hidden
          className="absolute inset-y-1 rounded-full bg-forest transition-[left,width] duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          style={{
            left: `calc(0.25rem + (100% - 0.5rem) * ${video.left / 7})`,
            width: `calc((100% - 0.5rem) * ${video.width / 7})`,
          }}
        />
        {VIDEOS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === video.id}
            onClick={() => pick(v.id)}
            className={`relative min-h-11 touch-manipulation rounded-full px-2 text-sm font-semibold transition-[color,transform] duration-200 active:scale-[0.96] active:duration-75 motion-reduce:transition-none ${
              v.id === video.id ? "text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {/* Kotak ini berukuran persis video asli (720x1280), jadi halaman tidak loncat saat video muncul. */}
      <div className="relative mx-auto mt-4 aspect-[9/16] w-[min(100%,calc(70dvh*9/16))] overflow-hidden rounded-2xl">
        {/* Kerangka tetap di bawah, video memudar masuk di atasnya. */}
          <div
            role={ready ? undefined : "status"}
            aria-label={ready ? undefined : "Memuat video"}
            aria-hidden={ready || undefined}
            className={`absolute inset-0 bg-cream-deep ${ready ? "" : "motion-safe:animate-pulse"}`}
          >
            <div className="absolute left-1/2 top-[11%] h-[3.5%] w-1/3 -translate-x-1/2 rounded-full bg-paper/70" />
            <div className="absolute left-1/2 top-[45%] h-[3.5%] w-3/4 -translate-x-1/2 rounded-full bg-paper/70" />
            <div className="absolute left-1/2 top-[50.5%] h-[3.5%] w-1/2 -translate-x-1/2 rounded-full bg-paper/70" />
            <div className="absolute inset-x-[6%] bottom-[4%] h-[1.2%] rounded-full bg-paper/70" />
          </div>
        {/* preload="none": video baru diunduh saat tombol putar ditekan. */}
        <video
          key={video.id}
          controls
          playsInline
          preload="none"
          width={720}
          height={1280}
          poster={`/tutorial/${video.id}.jpg`}
          src={`/tutorial/${video.id}.mp4`}
          aria-label={video.title}
          className={`absolute inset-0 h-full w-full transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transform-none ${ready ? "scale-100 opacity-100" : "scale-[0.98] opacity-0"}`}
        />
      </div>
    </>
  );
}
