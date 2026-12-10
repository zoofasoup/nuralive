import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import TrackedLink from "@/components/TrackedLink";
import { waLink } from "@/lib/config";
import TutorialPlayer from "./TutorialPlayer";

// Tujuan QR code di materi cetak. Alamat /tutorial sudah tercetak, jadi jangan
// diganti; videonya boleh diganti kapan saja di public/tutorial/.
export const metadata: Metadata = {
  title: "Cara Minum",
  description: "Video cara minum NurAlive Habbatussauda dan Madu Trigona.",
};

export default function TutorialPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-6">
      <Link href="/" aria-label="Beranda NurAlive" className="mx-auto block w-fit">
        <Logo />
      </Link>
      <h1 className="font-display mt-5 text-center text-[1.75rem] font-bold leading-tight tracking-[-0.02em] text-ink">Cara minumnya</h1>
      <p className="mt-1 text-center text-ink-soft">Pilih produk yang kamu punya.</p>
      <TutorialPlayer />
      <p className="mt-6 text-center text-sm text-ink-soft">
        Masih bingung soal takaran?{" "}
        <TrackedLink
          href={waLink("Halo NurAlive, saya mau tanya cara minumnya.")}
          event="Contact"
          params={{ channel: "whatsapp", placement: "tutorial" }}
          className="font-semibold text-forest underline"
        >
          Tanya via WhatsApp
        </TrackedLink>
      </p>
    </main>
  );
}
