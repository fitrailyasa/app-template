import type { ConfigContext, ExpoConfig } from "expo/config";

type ProjectEnv = {
  APP_NAME: string;
  APP_SLUG: string;
  APP_VERSION: string;
  APP_DESCRIPTION: string;
  APP_AUTHOR: string;
  APP_AUTHOR_EMAIL: string;
  APP_PUBLISHER: string;
  EXPO_OWNER: string;
  ANDROID_PACKAGE: string;
  IOS_BUNDLE_IDENTIFIER: string;
  IOS_BUILD_NUMBER: string;
  SITE_URL: string;
  PRIVACY_POLICY_URL: string;
  TERMS_URL: string;
  CONTACT_EMAIL: string;
  PUBLISHER_URL: string;
  EAS_PROJECT_ID: string;
  DOMAIN: string;
  WEB_ROOT: string;
  ACCENT_COLOR: string;
  THEME_STORAGE_KEY: string;
  PRICE_CURRENCY: string;
  GOVERNING_LAW: string;
  SITE_INDEXABLE: string;
  OFFLINE: string;
};

const { loadProjectEnv } = require("./scripts/env.js") as {
  loadProjectEnv: (root?: string) => ProjectEnv;
};

const env = loadProjectEnv(__dirname);

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: env.APP_NAME,
  slug: env.APP_SLUG,
  owner: env.EXPO_OWNER,
  version: env.APP_VERSION,
  description: env.APP_DESCRIPTION,
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "dark",
  ios: {
    supportsTablet: true,
    bundleIdentifier: env.IOS_BUNDLE_IDENTIFIER,
    buildNumber: env.IOS_BUILD_NUMBER,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: env.ANDROID_PACKAGE,
    predictiveBackGestureEnabled: false,
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
  },
  web: {
    bundler: "metro",
    output: "single",
    favicon: "./assets/favicon.png",
    name: env.APP_NAME,
    description: env.APP_DESCRIPTION,
  },
  plugins: [
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#ffffff",
      },
    ],
  ],
  extra: {
    author: env.APP_AUTHOR,
    authorEmail: env.APP_AUTHOR_EMAIL,
    publisher: env.APP_PUBLISHER,
    contactEmail: env.CONTACT_EMAIL,
    publisherUrl: env.PUBLISHER_URL,
    siteUrl: env.SITE_URL,
    privacyPolicyUrl: env.PRIVACY_POLICY_URL,
    termsUrl: env.TERMS_URL,
    domain: env.DOMAIN,
    webRoot: env.WEB_ROOT,
    accentColor: env.ACCENT_COLOR,
    themeStorageKey: env.THEME_STORAGE_KEY,
    priceCurrency: env.PRICE_CURRENCY,
    governingLaw: env.GOVERNING_LAW,
    eas: {
      projectId: env.EAS_PROJECT_ID,
    },
  },
});
