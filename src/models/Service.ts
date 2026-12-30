export interface ServiceImage {
  /** Ruta dentro de src/assets/services */
  src: string;
  alt: string;
}

export interface Service {
  /** Ancla de la sección, igual en todos los idiomas */
  id: string;
  serviceName: string;
  description: string;
  image: ServiceImage;
  features: Feature[];
}

export interface Feature {
  featureName: string;
  description: string;
  images: ServiceImage[];
}

export type Services = Service[];
