import Image from "next/image";
import CardSurface from "@/components/CardSurface";

export default function ProjectMedia({
  title = "Görsel",
  src,
  alt,
}: {
  title?: string;
  src?: string;
  alt: string;
}) {
  return (
   <CardSurface className="p-5">
      <div className="text-sm font-semibold">{title}</div>

      {!src ? (
        <>
          <div className="mt-4 h-40 rounded-md border border-ddo-white/10 bg-ddo-black" />
          <div className="mt-2 text-xs text-dim">{alt}</div>
        </>
      ) : (
        <>
          <div className="mt-4 overflow-hidden rounded-md border border-ddo-white/10">
            <Image
              src={src}
              alt={alt}
              width={1200}
              height={675}
              className="h-auto w-full"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 800px"
              priority={false}
            />
          </div>
          <div className="mt-2 text-xs text-dim">{alt}</div>
        </>
      )}
    </CardSurface>
  );
}
