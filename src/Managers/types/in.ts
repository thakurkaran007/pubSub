export const SUBSCRIBE = "SUB";
export const UNSUBSCRIBE = "UNSUB";

export type SubscribeMessage = {
    method: typeof SUBSCRIBE;
    params: string[]
}

export type UnsubscribeMessage = {
    method: typeof UNSUBSCRIBE;
    params: string[]
}

export type incomingMessage = SubscribeMessage | UnsubscribeMessage;