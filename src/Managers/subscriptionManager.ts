import { type RedisClientType, createClient } from 'redis';
import { UserManager } from './userManager.js';
import type { OutgoingMessage } from './types/out.js';

export class SubscriptionManager {
    private static instance: SubscriptionManager;
    private subscriptions: Map<string, string[]> = new Map();
    private reverseSubscriptions: Map<string, string[]> = new Map();
    private redisClient: RedisClientType;

    private constructor() {
        this.redisClient = createClient();
        this.redisClient.connect();
    }

    public static getInstance() {
        if (!this.instance) {
            this.instance = new SubscriptionManager();
        }
        return this.instance;
    }

    public subscribe(userId: string,  channel: string) {
        if (!this.subscriptions.get(userId)?.includes(channel)) {
            return;
        }

        this.subscriptions.set(userId, (this.subscriptions.get(userId) || []).concat(channel));
        this.reverseSubscriptions.set(channel, (this.reverseSubscriptions.get(channel) || []).concat(userId));

        if (this.reverseSubscriptions.get(channel)?.length == 1) {
            this.redisClient.subscribe(channel, (message: string) => {
                this.sendMessage(channel, message);
            })
        }
    }

    private sendMessage(channel: string, message: string) {
        const parsedMessage: OutgoingMessage = JSON.parse(message);
        this.reverseSubscriptions.get(channel)?.forEach(userId => {
            UserManager.getInstance().getUser(userId)?.emit(parsedMessage);
        })
    }

    public unsubscribe(userId: string, channel: string) {
        const subs = this.subscriptions.get(userId)
        if (!subs) return;
        this.subscriptions = this.subscriptions.set(userId, subs.filter(s => s != channel));
        const revs = this.reverseSubscriptions.get(channel);
        if (revs) {
            this.reverseSubscriptions.set(channel, revs.filter(u => u != userId));
            if (this.reverseSubscriptions.get(channel)?.length == 0) {
                this.reverseSubscriptions.delete(channel);
                this.redisClient.unsubscribe(channel);
            }
        }
    }
    
    public userLeft(id: string) {
        const subs = this.subscriptions.get(id);
        if (subs) {
            subs.forEach(c => this.unsubscribe(id, c));
        }
    }
    getSubscriptions(userId: string) {
        return this.subscriptions.get(userId) || [];
    }
}