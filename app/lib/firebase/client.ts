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

const requiredFirebaseValues = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyA96eRCmUEdN4wDrNh-xlOIEmq5W4Dg8j8",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "taskly0.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "taskly0",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "taskly0.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "834246235558",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:834246235558:web:1ff21e6e888c54b054ab67",
};

const missingFirebaseValues = Object.entries(requiredFirebaseValues)
  .filter(([, value]) => !value?.trim())
  .map(([name]) => name);

if (missingFirebaseValues.length > 0) {
  throw new Error(
    `Missing required Firebase environment variables: ${missingFirebaseValues.join(", ")}`,
  );
}

const appEnvironment = process.env.NEXT_PUBLIC_APP_ENV || "production";
const hostEnvironment = process.env.NEXT_PUBLIC_HOST_ENV || "production";
const allowedAppEnvironments = [
  "development",
  "test",
  "staging",
  "production",
] as const;

if (
  !appEnvironment ||
  !allowedAppEnvironments.includes(
    appEnvironment as (typeof allowedAppEnvironments)[number],
  )
) {
  throw new Error(
    "NEXT_PUBLIC_APP_ENV must be development, test, staging, or production.",
  );
}

const firebaseConfig = {
  apiKey: requiredFirebaseValues.apiKey!,
  authDomain: requiredFirebaseValues.authDomain!,
  projectId: requiredFirebaseValues.projectId!,
  storageBucket: requiredFirebaseValues.storageBucket!,
  messagingSenderId: requiredFirebaseValues.messagingSenderId!,
  appId: requiredFirebaseValues.appId!,
};

const isProductionDeployment =
  appEnvironment === "production" && hostEnvironment === "production";

if (appEnvironment === "production" && !isProductionDeployment) {
  throw new Error(
    "Production Firebase requires both NEXT_PUBLIC_APP_ENV and the host deployment environment to be production.",
  );
}

if (firebaseConfig.projectId === "taskly0" && !isProductionDeployment) {
  throw new Error(
    "The taskly0 Firebase project is production-only. Use the demo project and emulators for local development and tests.",
  );
}

const useFirebaseEmulators =
  process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";

if (appEnvironment === "test" && !useFirebaseEmulators) {
  throw new Error("The test environment must use Firebase emulators.");
}

if (
  firebaseConfig.projectId.startsWith("demo-") &&
  !useFirebaseEmulators
) {
  throw new Error(
    "Demo Firebase project IDs must use the local Firebase emulators.",
  );
}

if (
  useFirebaseEmulators &&
  (!["development", "test"].includes(appEnvironment) ||
    !firebaseConfig.projectId.startsWith("demo-"))
) {
  throw new Error(
    "Firebase emulators are only permitted with a demo-* project in development or test.",
  );
}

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
