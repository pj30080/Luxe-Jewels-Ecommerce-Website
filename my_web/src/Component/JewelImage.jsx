import { useState } from "react";

const FALLBACK_IMAGE = "/images/jewellery-fallback.svg";

function JewelImage({
  src,
  alt,
  className = "",
  style = {},
  lazy = true,
  fit = "cover",
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const effectiveSrc = !src || failedSrc === src ? FALLBACK_IMAGE : src;
  const isLoaded = loadedSrc === effectiveSrc || effectiveSrc === FALLBACK_IMAGE;

  return (
    <img
      src={effectiveSrc}
      alt={alt || "LUXE JEWELS Fine Jewellery"}
      loading={lazy ? "lazy" : "eager"}
      className={className}
      style={{
        objectFit: fit,
        opacity: isLoaded ? 1 : 0.65,
        transition: "opacity 0.28s ease",
        ...style,
      }}
      onLoad={() => setLoadedSrc(effectiveSrc)}
      onError={() => {
        if (effectiveSrc !== FALLBACK_IMAGE) {
          setFailedSrc(src);
        }
      }}
    />
  );
}

export default JewelImage;
