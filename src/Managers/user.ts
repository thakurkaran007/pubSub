import WebSocket from "ws";
import { SUBSCRIBE, UNSUBSCRIBE, type incomingMessage } from "./types/in.js";
import { SubscriptionManager } from "./subscriptionManager.js";
import type { OutgoingMessage } from "./types/out.js";

export interface User {
    id: string;
    socket: WebSocket | null;
    subscriptions: string[];
}

export class User implements User {
    constructor(id: string, socket: WebSocket | null) {
        this.id = id;
        this.socket = socket;
        this.subscriptions = [];
        this.addListener();
    }
    
    public subscribe(subscription: string) {
        this.subscriptions.push(subscription);
    }

    public unsubscribe(subscription: string) {
        this.subscriptions = this.subscriptions.filter(s => s != subscription);
    }

    emit(message: OutgoingMessage) {
        this.socket?.send(JSON.stringify(message));
    }

    private addListener() {
        this.socket?.on('message', (message: string) => {
            const parsedMessage: incomingMessage = JSON.parse(message);
            
            if (parsedMessage.method === SUBSCRIBE) {
                parsedMessage.params.forEach(s => SubscriptionManager.getInstance().subscribe(this.id, s));
            }

            if (parsedMessage.method === UNSUBSCRIBE) {
                parsedMessage.params.forEach(s => SubscriptionManager.getInstance().unsubscribe(this.id, s))
            }
        })
    }
}
