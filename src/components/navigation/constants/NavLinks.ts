import { LANDING_ROUTES } from "../../../utils/path-builder/LandingRoutes";
import { PRICE_ROUTES } from "../../../utils/path-builder/PriceRoutes";

export const NAV_LINKS = [
  { key: "why", href: LANDING_ROUTES.whyToUse },
  { key: "pricing", href: PRICE_ROUTES.calculator },
  { key: "about", href: LANDING_ROUTES.footer },
] as const;
