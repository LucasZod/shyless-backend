import { Inject, Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class RealtimeService {
    private db: admin.database.Database;

    constructor(@Inject("FirebaseApp") private firebaseApp: admin.app.App) {
        this.db = firebaseApp.database();
    }


    set(path: string, data: any): Promise<void> {
        return this.db.ref(path).set(data);
    }


    send(path: string, data: any): Promise<void> {
        return this.set(path, data);
    }


    push(path: string, data: any): admin.database.ThenableReference {
        return this.db.ref(path).push(data);
    }


    update(path: string, data: any): Promise<void> {
        return this.db.ref(path).update(data);
    }


    remove(path: string): Promise<void> {
        return this.db.ref(path).remove();
    }


    async get(path: string) {
        const snapshot = await this.db.ref(path).once('value');
        return snapshot.val();
    }


    ref(path: string): admin.database.Reference {
        return this.db.ref(path);
    }
}
