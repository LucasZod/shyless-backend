import { Inject, Injectable } from "@nestjs/common";
import * as admin from "firebase-admin";

@Injectable()
export class FirestoreService {
    private firestore: admin.firestore.Firestore;

    constructor(@Inject('FirebaseApp') private firebaseApp: admin.app.App) {
        this.firestore = firebaseApp.firestore();
    }


    saveConversation(userId: string, data: any) {
        return this.firestore
            .collection('conversations')
            .doc(userId)
            .collection('messages')
            .add(data)
    }


    async set(collection: string, docId: string, data: any) {
        return await this.firestore
            .collection(collection)
            .doc(docId)
            .set(data, { merge: true });
    }

    async get(collection: string, docId: string) {
        const doc = await this.firestore
            .collection(collection)
            .doc(docId)
            .get();

        return doc.exists ? doc.data() : null;
    }

    async add(collection: string, data: any) {
        return await this.firestore
            .collection(collection)
            .add(data);
    }

    async update(collection: string, docId: string, data: any) {
        return await this.firestore
            .collection(collection)
            .doc(docId)
            .update(data);
    }

    async delete(collection: string, docId: string) {
        return await this.firestore
            .collection(collection)
            .doc(docId)
            .delete();
    }

    async query(
        collection: string,
        where: Array<{ field: string; operator: admin.firestore.WhereFilterOp; value: any }>,
        orderBy?: { field: string; direction: 'asc' | 'desc' },
        limit?: number
    ) {
        let query: admin.firestore.Query = this.firestore.collection(collection);


        where.forEach(condition => {
            query = query.where(condition.field, condition.operator, condition.value);
        });


        if (orderBy) {
            query = query.orderBy(orderBy.field, orderBy.direction);
        }


        if (limit) {
            query = query.limit(limit);
        }

        const snapshot = await query.get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
}
