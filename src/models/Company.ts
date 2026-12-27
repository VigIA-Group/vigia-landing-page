export interface Company {
  name: string;
  slogan: string;
  shortDescription: string;
  whyToUse: ReasonToUse[];
  socialMedia: SocialMedum[];
}

export interface ReasonToUse {
  reason: string;
  icon: string;
  description: string;
}

export interface SocialMedum {
  name: string;
  url: string;
  icon: string;
}
