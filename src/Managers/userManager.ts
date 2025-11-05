import { SubscriptionManager } from "./subscriptionManager.js";
import { User } from "./user.js";
import WebSocket from "ws";

export class UserManager {
    private static instance: UserManager | null;
    private users: Map<string, User> = new Map();

    private constructor() {}
    
    static getInstance() {
        if (!this.instance) {
            this.instance = new UserManager();
        }
        return this.instance;
    }

    addUser(ws: WebSocket) {
        const id = this.randomId();
        const user: User = new User(id, ws);
        this.users.set(id, user);
        this.registerOnClose(id, ws);
    }

    public getUser(id: string) {
        return this.users.get(id);
    }
    private registerOnClose(id: string, ws: WebSocket) {
        ws.on('close', () => {
            this.users.delete(id);
            SubscriptionManager.getInstance().userLeft(id);
        })
    }

    randomId() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

}
