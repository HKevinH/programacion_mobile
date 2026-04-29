import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (origins: string | undefined, fallback: string[]): string[] => {
    const parsed = (origins ?? '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);

    return parsed.length > 0 ? parsed : fallback;
};

const parsePrivateKey = (privateKey: string | undefined): string => {
    const normalized = (privateKey ?? '').trim();
    const withoutWrappingQuotes =
        (normalized.startsWith('"') && normalized.endsWith('"')) ||
        (normalized.startsWith("'") && normalized.endsWith("'"))
            ? normalized.slice(1, -1)
            : normalized;

    return withoutWrappingQuotes.replace(/\\n/g, '\n');
};

const parsePrivateKeyFromBase64 = (privateKeyBase64: string | undefined): string => {
    const normalized = (privateKeyBase64 ?? '').trim();
    if (!normalized) {
        return '';
    }

    const withoutWrappingQuotes =
        (normalized.startsWith('"') && normalized.endsWith('"')) ||
        (normalized.startsWith("'") && normalized.endsWith("'"))
            ? normalized.slice(1, -1)
            : normalized;

    return parsePrivateKey(Buffer.from(withoutWrappingQuotes, 'base64').toString('utf-8'));
};

const firebasePrivateKey =
    parsePrivateKeyFromBase64(process.env.FIREBASE_PRIVATE_KEY_BASE64) ||
    parsePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

export const envConfig = {
    // -- Server --
    port: parseInt(process.env.PORT ?? '3000', 10),
    nodeEnv: process.env.NODE_ENV ?? 'development',
    httpCorsOrigins: parseOrigins(process.env.HTTP_CORS_ORIGIN, [
        'http://localhost:4200',
        'http://localhost:8100',
        'capacitor://localhost',
        'ionic://localhost',
    ]),
    wsCorsOrigins: parseOrigins(
        process.env.WS_CORS_ORIGIN ?? process.env.HTTP_CORS_ORIGIN,
        [
            'http://localhost:4200',
            'http://localhost:8100',
            'https://localhost',
            'capacitor://localhost',
            'ionic://localhost',
        ]
    ),

    // -- Firebase --
    firebase: {
        serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH ?? '',
        projectId: process.env.FIREBASE_PROJECT_ID ?? '',
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? '',
        privateKey: firebasePrivateKey,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET ?? '',
        apiKey: process.env.FIREBASE_API_KEY ?? '',
    },
    openRouter: {
        apiKey: process.env.OPENROUTER_API_KEY ?? '',
        model: process.env.OPENROUTER_MODEL ?? 'openai/gpt-4o-mini',
        siteUrl: process.env.OPENROUTER_SITE_URL ?? '',
        appName: process.env.OPENROUTER_APP_NAME ?? 'mobile-courts-recommender',
    },
    gemini: {
        apiKey: process.env.GEMINI_API_KEY ?? '',
        model: process.env.GEMINI_MODEL ?? 'gemini-1.5-flash',
        baseUrl: process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com',
    },
    ai: {
        provider: (process.env.AI_PROVIDER ?? 'openrouter').toLowerCase(),
    },

    get isDevelopment(): boolean {
        return this.nodeEnv === 'development';
    },

    get isProduction(): boolean {
        return this.nodeEnv === 'production';
    },

    get hasFirebaseServiceAccountFile(): boolean {
        return this.firebase.serviceAccountPath.length > 0;
    },

    get hasFirebaseInlineCredentials(): boolean {
        return (
            this.firebase.projectId.length > 0 &&
            this.firebase.clientEmail.length > 0 &&
            this.firebase.privateKey.length > 0
        );
    },

    get hasOpenRouter(): boolean {
        return this.openRouter.apiKey.length > 0;
    },

    get hasGemini(): boolean {
        return this.gemini.apiKey.length > 0;
    },
};
