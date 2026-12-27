export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const REQUIRED_KEYS: (keyof FirebaseEnvConfig)[] = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

export const ENV = {
  firebase: {
    apiKey: (import.meta.env.VITE_FIREBASE_API_KEY ?? '').trim(),
    authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '').trim(),
    projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '').trim(),
    storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '').trim(),
    messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '').trim(),
    appId: (import.meta.env.VITE_FIREBASE_APP_ID ?? '').trim(),
  } satisfies FirebaseEnvConfig,
  disableOfflineCache: import.meta.env.VITE_DISABLE_OFFLINE_CACHE === 'true',
  appUrl: (import.meta.env.VITE_APP_URL ?? 'https://witsave365.vercel.app').trim(),
  web3FormsAccessKey: (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '').trim(),
  founderApiUrl: (import.meta.env.VITE_FOUNDER_API_URL ?? '').trim(),
} as const;

export function getMissingFirebaseEnvKeys(): string[] {
  const keyMap: Record<keyof FirebaseEnvConfig, string> = {
    apiKey: 'VITE_FIREBASE_API_KEY',
    authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
    projectId: 'VITE_FIREBASE_PROJECT_ID',
    storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
    messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
    appId: 'VITE_FIREBASE_APP_ID',
  };
  return REQUIRED_KEYS.filter((k) => !ENV.firebase[k]).map((k) => keyMap[k]);
}

export function isFirebaseConfigured(): boolean {
  return getMissingFirebaseEnvKeys().length === 0;
}
