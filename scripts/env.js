const fs = require("fs");
const path = require("path");

const defaults = {
  APP_NAME: "App",
  APP_SLUG: "app",
  APP_VERSION: "1.0.0",
  APP_DESCRIPTION: "A mobile and web app.",
  APP_AUTHOR: "Author",
  APP_AUTHOR_EMAIL: "contact@example.com",
  APP_PUBLISHER: "Publisher",
  EXPO_OWNER: "expo-owner",
  ANDROID_PACKAGE: "com.example.app",
  IOS_BUNDLE_IDENTIFIER: "com.example.app",
  IOS_BUILD_NUMBER: "1",
  SITE_URL: "https://example.com",
  PRIVACY_POLICY_URL: "https://example.com/privacy-policy.html",
  TERMS_URL: "https://example.com/terms-and-conditions.html",
  CONTACT_EMAIL: "contact@example.com",
  PUBLISHER_URL: "https://example.com",
  EAS_PROJECT_ID: "",
  DOMAIN: "example.com",
  WEB_ROOT: "/var/www/app/dist",
  ACCENT_COLOR: "#0a84ff",
  THEME_STORAGE_KEY: "app-theme",
  PRICE_CURRENCY: "USD",
  GOVERNING_LAW: "the Republic of Indonesia",
  SITE_INDEXABLE: "true",
  OFFLINE: "true",
};

function parseEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const values = {};
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function loadProjectEnv(root = path.join(__dirname, "..")) {
  const fromFiles = {
    ...defaults,
    ...parseEnvFile(path.join(root, ".env.example")),
    ...parseEnvFile(path.join(root, ".env")),
  };
  const merged = { ...fromFiles };
  for (const key of Object.keys(defaults)) {
    const override = process.env[key];
    if (override && override.trim() !== "") merged[key] = override.trim();
  }
  merged.SITE_URL = merged.SITE_URL.replace(/\/+$/, "");
  if (!merged.DOMAIN) {
    merged.DOMAIN = new URL(merged.SITE_URL).hostname;
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(merged.ACCENT_COLOR)) {
    merged.ACCENT_COLOR = defaults.ACCENT_COLOR;
  }
  if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(merged.THEME_STORAGE_KEY)) {
    merged.THEME_STORAGE_KEY = defaults.THEME_STORAGE_KEY;
  }
  if (merged.OFFLINE !== "true" && merged.OFFLINE !== "false") {
    merged.OFFLINE = defaults.OFFLINE;
  }
  if (merged.SITE_INDEXABLE !== "true" && merged.SITE_INDEXABLE !== "false") {
    merged.SITE_INDEXABLE = defaults.SITE_INDEXABLE;
  }
  return merged;
}

module.exports = { defaults, loadProjectEnv };
