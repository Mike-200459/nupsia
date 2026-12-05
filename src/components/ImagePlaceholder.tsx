import { Image as ImageIcon } from "lucide-react";

interface ImagePlaceholderProps {
  src: string;
  placeholder: string;
  alt: string;
  aspectClass?: string;
  priority?: boolean;
}

export function ImagePlaceholder({
  src,
  placeholder,
  alt,
  aspectClass = "aspect-[4/3]",
  priority = false,
}: ImagePlaceholderProps) {
  if (src) {
    return (
      <div className={`overflow-hidden rounded-2xl bg-surface ring-1 ring-border shadow-soft ${aspectClass}`}>
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <figure
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/45 bg-surface-tinted/70 p-6 text-center ${aspectClass}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <ImageIcon className="h-6 w-6" aria-hidden="true" />
      </div>
      <figcaption className="mt-4 max-w-xs text-base font-semibold text-foreground">
        {placeholder}
      </figcaption>
      <span className="sr-only">{alt}</span>
    </figure>
  );
}