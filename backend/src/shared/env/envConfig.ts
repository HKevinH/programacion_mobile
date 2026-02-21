import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (origins: string | undefined, fallback: string[]): string[] => {
    const parsed = (origins ?? '')
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);

    return parsed.length > 0 ? parsed : fallback;
};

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
        privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET ?? '',
        apiKey: process.env.FIREBASE_API_KEY ?? '',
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
};
