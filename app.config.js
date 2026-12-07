const { withAndroidManifest, withProjectBuildGradle } = require('@expo/config-plugins');

const telegramClientId = process.env.EXPO_PUBLIC_TELEGRAM_OIDC_CLIENT_ID || process.env.EXPO_PUBLIC_TELEGRAM_BOT_ID || '8319181574';
const telegramAppId = process.env.EXPO_PUBLIC_TELEGRAM_APP_ID || (process.env.NODE_ENV === 'production' ? '731553455' : '112396380');
const telegramHost = `app${telegramAppId}-login.tg.dev`;
const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '849559330972-bn0deoee271ra367kds05j72vlt6vms0.apps.googleusercontent.com';
const googleAndroidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '849559330972-eo76kc966avdk44g9h3qnhjcv80eqkf4.apps.googleusercontent.com';

/** Expo Config Plugin to inject Telegram Login Manifest Activity & Gradle Repositories */
const withTelegramLogin = (config) => {
  let updatedConfig = withAndroidManifest(config, (cfg) => {
    const androidManifest = cfg.modResults;
    const application = androidManifest.manifest.application[0];
    
    // Check if TelegramLoginCallbackActivity is already added
    const existingActivity = application.activity?.find(
      (a) => a.$['android:name'] === 'com.tankua.telegramlogin.TelegramLoginCallbackActivity'
    );

    // Ensure queries section has Telegram package for Android 11+ package visibility
    if (!androidManifest.manifest.queries) {
      androidManifest.manifest.queries = [{}];
    }
    const queriesObj = androidManifest.manifest.queries[0] || {};
    if (!queriesObj.package) queriesObj.package = [];
    const tgPackages = ['org.telegram.messenger', 'org.telegram.messenger.web', 'org.telegram.messenger.beta'];
    tgPackages.forEach((pkg) => {
      const exists = queriesObj.package.some((p) => p.$?.['android:name'] === pkg);
      if (!exists) {
        queriesObj.package.push({ $: { 'android:name': pkg } });
      }
    });

    if (!existingActivity) {
      if (!application.activity) application.activity = [];
      application.activity.push({
        $: {
          'android:name': 'com.tankua.telegramlogin.TelegramLoginCallbackActivity',
          'android:exported': 'true',
          'android:launchMode': 'singleTask',
        },
        'intent-filter': [
          {
            $: { 'android:autoVerify': 'true' },
            action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
            category: [
              { $: { 'android:name': 'android.intent.category.DEFAULT' } },
              { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
            ],
            data: [
              {
                $: {
                  'android:scheme': 'https',
                  'android:host': telegramHost,
                  'android:pathPrefix': '/tglogin',
                },
              },
            ],
          },
        ],
      });
    }
    return cfg;
  });

  // The Telegram Login SDK is published on GitHub Packages. Gradle 9 resolves the
  // module's dependencies with the root project's repositories, so the repo has to
  // be declared there; android/ is regenerated on EAS, so inject it at prebuild.
  updatedConfig = withProjectBuildGradle(updatedConfig, (cfg) => {
    const repoUrl = 'https://maven.pkg.github.com/TelegramMessenger/telegram-login-android';
    if (cfg.modResults.language !== 'groovy' || cfg.modResults.contents.includes(repoUrl)) {
      return cfg;
    }
    const anchor = /allprojects\s*\{\s*repositories\s*\{/;
    if (!anchor.test(cfg.modResults.contents)) {
      throw new Error('withTelegramLogin: could not find allprojects.repositories in android/build.gradle');
    }
    cfg.modResults.contents = cfg.modResults.contents.replace(
      anchor,
      (match) => `${match}
    maven {
      url = uri("${repoUrl}")
      content { includeGroup("org.telegram") }
      credentials {
        username = project.findProperty("gpr.user") ?: System.getenv("GITHUB_USERNAME") ?: ""
        password = project.findProperty("gpr.key") ?: System.getenv("GITHUB_TOKEN") ?: ""
      }
    }`,
    );
    return cfg;
  });

  return updatedConfig;
};

/** @type {import('expo/config').ExpoConfig} */
export default ({ config }) => {
  const baseExpo = config.expo || {};
  return {
    ...config,
    expo: {
      ...baseExpo,
      name: 'Tankua',
      slug: 'tankua',
      scheme: 'tankua',
      version: '1.0.0',
      orientation: 'portrait',
      icon: './assets/icon.png',
      userInterfaceStyle: 'light',
      assetBundlePatterns: ['**/*'],
      ios: {
        supportsTablet: true,
        bundleIdentifier: 'com.tankua.app',
        icon: {
          light: './assets/ios-light.png',
          dark: './assets/ios-dark.png',
          tinted: './assets/ios-tinted.png',
        },
      },
      android: {
        softwareKeyboardLayoutMode: 'pan',
        adaptiveIcon: {
          foregroundImage: './assets/android-adaptive-icon.png',
          backgroundColor: '#FFB800',
        },
        package: 'com.tankua.co',
        permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'CAMERA'],
      },
      web: {
        favicon: './assets/favicon.png',
      },
      plugins: [
        '@react-native-google-signin/google-signin',
        'expo-font',
        'expo-sharing',
        'expo-status-bar',
        'expo-web-browser',
        [
          'expo-notifications',
          {
            icon: './assets/notification-icon.png',
            color: '#D4A017',
          },
        ],
        [
          'expo-splash-screen',
          {
            backgroundColor: '#FFB800',
            image: './assets/splash-icon.png',
            resizeMode: 'contain',
            imageWidth: 288,
            dark: {
              backgroundColor: '#000000',
              image: './assets/splash-icon-dark.png',
              resizeMode: 'contain',
              imageWidth: 288,
            },
            android: { imageWidth: 288 },
          },
        ],
        [
          'expo-build-properties',
          {
            android: {
              // R8 shrinks and obfuscates release code (Play's DEX optimisation check) and
              // the bundle carries the mapping file, so Play can still decode crash reports.
              enableMinifyInReleaseBuilds: true,
              enableShrinkResourcesInReleaseBuilds: true,
              // The Telegram login SDK and our module are reached by reflection and intents;
              // keep them whole so R8 can't strip or rename what they need.
              extraProguardRules: [
                '-keep class org.telegram.login.** { *; }',
                '-keep class com.tankua.telegramlogin.** { *; }',
                '-dontwarn org.telegram.login.**',
              ].join('\n'),
            },
          },
        ],
        withTelegramLogin,
      ],
      extra: {
        eas: {
          projectId: 'c3026ea0-7f03-4a03-ad0a-6dda9f747582',
        },
        telegramClientId: telegramClientId,
        telegramAppId: telegramAppId,
        telegramAuthMode: process.env.EXPO_PUBLIC_TELEGRAM_AUTH_MODE || 'native',
        googleWebClientId,
        googleAndroidClientId,
      },
    },
  };
};

