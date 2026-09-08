/** 沿用发布配置的官网；站点通过 legal 参数打开对应正式文档。 */
export const privacyLinks = {
  privacy: 'https://appdock.link/dailyWeight/?legal=privacy',
  terms: 'https://appdock.link/dailyWeight/?legal=terms',
} as const;

export type PrivacyDocument = keyof typeof privacyLinks;
