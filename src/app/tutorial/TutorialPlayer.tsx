"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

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
  const index = Math.max(0, VIDEOS.findIndex((v) => v.id === hash));
  const video = VIDEOS[index];
  const box = useRef<HTMLDivElement>(null);

  // Kerangka tampil sampai poster video selesai diunduh (atau gagal).
  const [loaded, setLoaded] = useState<string[]>([]);
  const ready = loaded.includes(video.id);
  useEffect(() => {
    const images = VIDEOS.map(({ id }) => {
      const img = new Image();
      img.onload = img.onerror = () => setLoaded((l) => (l.includes(id) ? l : [...l, id]));
      img.src = `/tutorial/${id}.jpg`;
      return img;
    });
    return () => images.forEach((img) => (img.onload = img.onerror = null));
  }, []);

  // Video yang disembunyikan tidak boleh terus bersuara.
  useEffect(() => {
    box.current?.querySelectorAll("video").forEach((el) => {
      if (el.dataset.id !== video.id) el.pause();
    });
  }, [video.id]);

  function pick(id: string) {
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  // Geser pil dengan jari. pos = posisi pil dalam satuan tab (0 sampai 2), null kalau tidak digeser.
  const [drag, setDrag] = useState<number | null>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const gesture = useRef<{ x: number; from: number; step: number; moved: boolean; pos: number; lastX: number; lastT: number; speed: number } | null>(null);
  const swiped = useRef(false);
  const pos = drag ?? index;
  const near = Math.min(VIDEOS.length - 1, Math.max(0, Math.round(pos)));

  function down(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    swiped.current = false;
    const track = e.currentTarget.getBoundingClientRect();
    const live = pill.current!.getBoundingClientRect();
    // Mulai dari posisi pil di layar saat ini, jadi bisa ditangkap di tengah animasi.
    gesture.current = { x: e.clientX, from: (live.left - track.left - 4) / live.width, step: live.width, moved: false, pos: 0, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
  }

  function move(e: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g) return;
    // Tombol mouse sudah dilepas di luar halaman, jadi pointerup tidak pernah datang.
    if (e.pointerType === "mouse" && e.buttons === 0) return finish(e.timeStamp);
    if (!g.moved) {
      if (Math.abs(e.clientX - g.x) < 6) return; // masih dianggap ketukan
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = e.timeStamp - g.lastT;
    if (dt > 0) g.speed = (e.clientX - g.lastX) / dt;
    g.lastX = e.clientX;
    g.lastT = e.timeStamp;
    // Mentok di ujung kiri dan kanan.
    const next = g.from + (e.clientX - g.x) / g.step;
    g.pos = Math.min(VIDEOS.length - 1, Math.max(0, next));
    setDrag(g.pos);
  }

  // Satu-satunya jalan keluar dari geseran: dilepas, dibatalkan, kursor hilang, atau pindah jendela.
  function finish(time: number) {
    const g = gesture.current;
    gesture.current = null;
    if (!g?.moved) return;
    setDrag(null);
    swiped.current = true;
    // Lemparan cepat diteruskan sedikit ke arah gerakan; jari yang diam dulu tidak dilempar.
    const speed = time - g.lastT < 80 ? g.speed : 0;
    const target = Math.round(g.pos + (speed * 150) / g.step);
    pick(VIDEOS[Math.min(VIDEOS.length - 1, Math.max(0, target))].id);
  }

  useEffect(() => {
    const away = () => finish(performance.now());
    window.addEventListener("blur", away);
    return () => window.removeEventListener("blur", away);
  });

  return (
    <>
      <div
        role="group"
        aria-label="Pilih video"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => finish(e.timeStamp)}
        onPointerCancel={(e) => finish(e.timeStamp)}
        onLostPointerCapture={(e) => {
          // Di HP, tombol juga melepas capture saat geseran mulai; itu bukan akhir geseran.
          if (e.target === e.currentTarget) finish(e.timeStamp);
        }}
        // Keluar sebelum geseran dimulai: lupakan saja.
        onPointerLeave={() => {
          if (!gesture.current?.moved) gesture.current = null;
        }}
        // Setelah digeser, jangan sampai dihitung juga sebagai ketukan.
        onClickCapture={(e) => {
          if (swiped.current && e.detail > 0) e.stopPropagation();
          swiped.current = false;
        }}
        className="relative mt-4 grid touch-pan-y select-none grid-cols-3 rounded-full bg-cream p-1"
      >
        {/* Satu pil yang meluncur ke pilihan aktif. Hanya transform, supaya tetap mulus di HP lama. */}
        <span
          ref={pill}
          aria-hidden
          className={`absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-forest will-change-transform motion-reduce:transition-none ${
            drag === null ? "transition-transform duration-[600ms] ease-[cubic-bezier(0.45,0,0.15,1)]" : ""
          }`}
          style={{ transform: `translateX(${pos * 100}%)` }}
        />
        {VIDEOS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === video.id}
            onClick={() => pick(v.id)}
            className={`relative min-h-11 touch-manipulation whitespace-nowrap rounded-full px-1 text-[13px] font-semibold transition-[color,transform] duration-200 active:scale-[0.96] active:duration-75 motion-reduce:transition-none ${
              i === near ? "text-white" : "text-ink-soft hover:text-ink"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {/* Kotak ini berukuran persis video asli (720x1280), jadi halaman tidak loncat saat video muncul. */}
      <div
        ref={box}
        style={ready ? { backgroundImage: `url(/tutorial/${VIDEOS[near].id}.jpg)` } : undefined}
        className="bg-cover relative mx-auto mt-4 aspect-[9/16] w-[min(100%,calc(70dvh*9/16))] overflow-hidden rounded-2xl">
        <div
          role={ready ? undefined : "status"}
          aria-label={ready ? undefined : "Memuat video"}
          aria-hidden={ready || undefined}
          className={`absolute inset-0 bg-cream-deep ${ready ? "opacity-0" : "motion-safe:animate-pulse"}`}
        >
          <div className="absolute left-1/2 top-[11%] h-[3.5%] w-1/3 -translate-x-1/2 rounded-full bg-paper/70" />
          <div className="absolute left-1/2 top-[45%] h-[3.5%] w-3/4 -translate-x-1/2 rounded-full bg-paper/70" />
          <div className="absolute left-1/2 top-[50.5%] h-[3.5%] w-1/2 -translate-x-1/2 rounded-full bg-paper/70" />
          <div className="absolute inset-x-[6%] bottom-[4%] h-[1.2%] rounded-full bg-paper/70" />
        </div>
        {/* Ketiganya ditumpuk dan saling memudar, jadi ganti tab tidak berkedip.
            preload="none": video baru diunduh saat tombol putar ditekan. */}
        {VIDEOS.map((v, i) => {
          const active = v.id === video.id;
          // 0 = persis di tab ini, 1 = satu tab jauhnya. Saat digeser, nilainya mengikuti jari.
          const away = loaded.includes(v.id) ? Math.min(1, Math.abs(i - pos)) : 1;
          return (
            <video
              key={v.id}
              data-id={v.id}
              controls
              playsInline
              preload="none"
              width={720}
              height={1280}
              poster={`/tutorial/${v.id}.jpg`}
              src={`/tutorial/${v.id}.mp4`}
              aria-label={v.title}
              inert={!active}
              style={{ opacity: 1 - away, filter: `blur(${away * 16}px)` }}
              // Yang keluar mengabur, yang masuk menajam.
              className={`absolute inset-0 h-full w-full motion-reduce:blur-none! ${active ? "z-10" : ""} ${
                drag === null ? "transition-[opacity,filter] duration-[700ms] ease-[cubic-bezier(0.45,0,0.25,1)]" : ""
              }`}
            />
          );
        })}
      </div>
    </>
  );
}
