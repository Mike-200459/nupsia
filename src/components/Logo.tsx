import { useQuery } from "@tanstack/react-query";
import { loadMedia } from "@/lib/media-api";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({ className = "", width = 120, height = 40 }: LogoProps) {
  const { data: media } = useQuery({
    queryKey: ["media"],
    queryFn: loadMedia,
  });

  const logoUrl = media?.logo || "/images/default/logo.png";

  return (
    <img
      src={logoUrl}
      alt="Nusia Logo"
      className={className}
      style={{ width: `${width}px`, height: `${height}px`, objectFit: "contain" }}
    />
  );
}
