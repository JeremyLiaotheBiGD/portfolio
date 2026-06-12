import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="w-full max-w-2xl mx-auto px-6 pb-24">
      <section className="py-16 md:py-24">
        <h1 className="text-3xl md:text-4xl font-light tracking-tight">About</h1>
      </section>

      <div className="space-y-10 text-sm leading-relaxed text-zinc-600">
        {/* Portrait */}
        <section>
          <div className="relative aspect-[4/3] w-full max-w-md bg-zinc-100">
            <Image
              src="/works/DSC_5434.webp"
              alt="Jeremy Liao"
              fill
              sizes="(max-width: 768px) 100vw, 448px"
              className="object-cover"
              priority
            />
          </div>
        </section>

        <section className="space-y-1">
          <h2 className="text-base font-medium text-zinc-900">Contact</h2>
          <p>18621701566@163.com</p>
          <p>微信：LZW20061116</p>
        </section>
      </div>
    </div>
  );
}
