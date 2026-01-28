import { Global, Module } from '@nestjs/common';
import { firebaseFactory } from './firebase-app-factory';
import { FirestoreService } from './firestore.service';
import { RealtimeService } from './realtime.service';

@Global()
@Module({
    providers: [{ provide: 'FirebaseApp', useFactory: firebaseFactory },
        FirestoreService, RealtimeService],
    exports: ['FirebaseApp', FirestoreService, RealtimeService],
})
export class FirebaseModule { }
