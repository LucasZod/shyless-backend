import * as admin from 'firebase-admin'
import serviceAccountRaw from './service-account.json'

const serviceAccount = JSON.parse(
    JSON.stringify(serviceAccountRaw)
) as admin.ServiceAccount

export const firebaseFactory = () => {
    const app = admin.apps.length
        ? admin.app()
        : admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            databaseURL: process.env.FIREBASE_URL,
        })

    return app
}