"use client";
export default function SliderIntroCard({
  eyebrow = "",
  title = "",
  color = "bg-[#E52B18]",
  mobile = false,
}) {
  return (
    <article
      className={`relative flex w-full flex-col justify-start gap-4 overflow-hidden rounded-[5px] p-5 text-white sm:p-6 lg:p-7 xl:p-8 ${
        mobile
          ? "min-h-[240px] sm:min-h-[280px]"
          : "min-h-[315px] sm:min-h-[350px] lg:min-h-[420px] xl:min-h-[450px]"
      } ${color}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:25px_25px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-white/30 blur-[70px]"
      />

      {eyebrow && (
        <p className="relative z-10 text-[22px] font-semibold leading-snug sm:text-[24px] lg:text-[26px]">
          {eyebrow}
        </p>
      )}

      <h2 className="relative z-10 max-w-[500px] text-[18px] font-medium leading-[1.18] tracking-[-0.025em] sm:text-[20px] md:text-[16px] lg:text-[20px] xl:text-[20px]">
        {title}
      </h2>
    </article>
  );
}
