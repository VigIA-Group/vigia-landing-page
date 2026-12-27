import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/services/{people_analytics,smart_production,smart_operations,smart_security}/*.{png,jpg}",
  { eager: true },
);

export function getServiceImage(src: string): ImageMetadata {
  const file = files[`../assets/services/${src}`];
  if (!file) throw new Error(`Imagen de servicio no encontrada: ${src}`);
  return file.default;
}
