import { getApp, getApps, initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
} from "firebase/firestore";
import {
  connectStorageEmulator,
  getStorage,
} from "firebase/storage";

// Keep the existing production Firebase project as the default so the
// deployed app does not require a new set of Vercel environment variables.
const productionFirebaseConfig = {
  apiKey: "AIzaSyA96eRCmUEdN4wDrNh-xlOIEmq5W4Dg8j8",
  authDomain: "taskly0.firebaseapp.com",
  projectId: "taskly0",
  storageBucket: "taskly0.firebasestorage.app",
  messagingSenderId: "834246235558",
  appId: "1:834246235558:web:1ff21e6e888c54b054ab67",
};

const useFirebaseEmulators =
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";

const emulatorFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (useFirebaseEmulators) {
  const missingValues = Object.entries(emulatorFirebaseConfig)
    .filter(([, value]) => !value?.trim())
    .map(([name]) => name);

  if (missingValues.length > 0) {
    throw new Error(
      `Missing demo Firebase emulator configuration: ${missingValues.join(", ")}`,
    );
  }

  if (!emulatorFirebaseConfig.projectId?.startsWith("demo-")) {
    throw new Error(
      "Firebase emulators may only be used with a demo-* project ID.",
    );
  }
}

const firebaseConfig = useFirebaseEmulators
  ? {
      apiKey: emulatorFirebaseConfig.apiKey!,
      authDomain: emulatorFirebaseConfig.authDomain!,
      projectId: emulatorFirebaseConfig.projectId!,
      storageBucket: emulatorFirebaseConfig.storageBucket!,
      messagingSenderId: emulatorFirebaseConfig.messagingSenderId!,
      appId: emulatorFirebaseConfig.appId!,
    }
  : productionFirebaseConfig;

function emulatorHost(name: string, value: string | undefined): string {
  const host = value?.trim();
  if (!host) {
    throw new Error(`Missing emulator host environment variable: ${name}`);
  }
  return host;
}

function emulatorPort(
  name: string,
  value: string | undefined,
  fallback: number,
): number {
  const port = Number(value ?? fallback);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid emulator port in ${name}`);
  }
  return port;
}

// Use direct NEXT_PUBLIC_* references here. Next.js statically replaces
// direct property access in the browser bundle; dynamic process.env[name]
// lookups are not inlined and would be undefined at runtime.
const emulatorEndpoints = useFirebaseEmulators
  ? {
      auth: {
        host: emulatorHost(
          "NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST",
          process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST,
        ),
        port: emulatorPort(
          "NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT",
          process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT,
          9099,
        ),
      },
      firestore: {
        host: emulatorHost(
          "NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST",
          process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST,
        ),
        port: emulatorPort(
          "NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT",
          process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT,
          8080,
        ),
      },
      storage: {
        host: emulatorHost(
          "NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST",
          process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST,
        ),
        port: emulatorPort(
          "NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_PORT",
          process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_PORT,
          9199,
        ),
      },
    }
  : null;

const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

declare global {
  interface Window {
    __TASKLY_FIREBASE_EMULATORS_CONNECTED__?: boolean;
  }
}

// Connect only in the browser, before application code can issue Firebase
// requests. The window guard prevents duplicate connections during Next.js HMR.
if (
  emulatorEndpoints &&
  typeof window !== "undefined" &&
  !window.__TASKLY_FIREBASE_EMULATORS_CONNECTED__
) {
  connectAuthEmulator(
    auth,
    `http://${emulatorEndpoints.auth.host}:${emulatorEndpoints.auth.port}`,
    { disableWarnings: true },
  );
  connectFirestoreEmulator(
    db,
    emulatorEndpoints.firestore.host,
    emulatorEndpoints.firestore.port,
  );
  connectStorageEmulator(
    storage,
    emulatorEndpoints.storage.host,
    emulatorEndpoints.storage.port,
  );
  window.__TASKLY_FIREBASE_EMULATORS_CONNECTED__ = true;
}
