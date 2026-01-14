declare module "telegram/events" {
    import { EventBuilder } from "telegram/events/common";
    
    export class NewMessage extends EventBuilder {
        constructor(params?: any);
    }
}

declare module "telegram/sessions" {
    export class StringSession {
        constructor(session?: string);
        save(): string;
    }
}