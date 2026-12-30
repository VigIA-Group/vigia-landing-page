/**
 * Textos por idioma. El español (src/database) es la fuente de la estructura:
 * imágenes, íconos, enlaces e ids salen de ahí y el inglés solo aporta textos,
 * así las anclas coinciden en ambos idiomas.
 */
import companyEs from "../database/company.json";
import contactEs from "../database/contactCallActions.json";
import servicesEs from "../database/services.json";
import type { Company } from "../models/Company";
import type { Service } from "../models/Service";
import { getServiceId } from "../utils/serviceId";
import companyEn from "./company.en.json";
import contactEn from "./contact.en.json";
import servicesEn from "./services.en.json";
import uiEn from "./ui.en.json";
import uiEs from "./ui.es.json";

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export type Ui = typeof uiEs;

const baseServices: Service[] = servicesEs.map((service) => ({
  ...service,
  id: getServiceId(service.serviceName),
}));

const translatedServices: Service[] = baseServices.map((service, i) => {
  const text = servicesEn[i];
  return {
    ...service,
    serviceName: text.serviceName,
    description: text.description,
    image: { ...service.image, alt: text.imageAlt },
    features: service.features.map((feature, j) => ({
      featureName: text.features[j].featureName,
      description: text.features[j].description,
      images: feature.images.map((image, k) => ({
        ...image,
        alt: text.features[j].imageAlts[k],
      })),
    })),
  };
});

const translatedCompany: Company = {
  ...companyEs,
  ...companyEn,
  whyToUse: companyEs.whyToUse.map((item, i) => ({
    ...item,
    ...companyEn.whyToUse[i],
  })),
};

const content = {
  es: {
    ui: uiEs,
    company: companyEs as Company,
    contact: contactEs,
    services: baseServices,
  },
  en: {
    ui: uiEn satisfies Ui,
    company: translatedCompany,
    contact: contactEn,
    services: translatedServices,
  },
};

/** Ruta interna en el idioma dado: "/#services" pasa a "/en/#services". */
export const localizePath = (path: string, locale: Locale) =>
  locale === "es" || !path.startsWith("/") ? path : `/en${path}`;

/** Ruta sin el prefijo de idioma ni la barra final. */
export const basePath = (pathname: string) =>
  pathname.replace(/^\/en(?=\/|$)/, "").replace(/\/$/, "") || "/";

export function useContent(currentLocale: string | undefined) {
  const locale: Locale = currentLocale === "en" ? "en" : "es";
  return {
    locale,
    ...content[locale],
    href: (path: string) => localizePath(path, locale),
  };
}

export const localePaths = () => [
  { params: { locale: undefined } },
  { params: { locale: "en" } },
];
