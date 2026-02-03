import type { IHorse } from "../entities/Horse";
import type { IRace } from "../entities/Race";
import { EffectType } from "../types";
import { HipComponent } from "./HipComponent";

export interface RandomEvent {
    name: string;
    alias?: string;
    tags?: string[];
    type: EffectType;
    desc: string;
    weight?: number; // default 1

    /**
     * The condition function is called to determine if the event should be triggered.
     * 用于判断事件是否应该触发。
     * @param race 
     * @param horse 
     * @returns 
     */
    condition?: (race: IRace, horse: IHorse) => boolean;
    /**
     * The handler function is called when the event is triggered.
     * 事件触发时调用的函数。
     * @param race 
     * @param horse 
     */
    handler: (race: IRace, horse: IHorse) => void;
}

export class RandomEventManager {
    static instance = new RandomEventManager();
    private events: RandomEvent[] = [];

    register(event: RandomEvent) {
        this.events.push(event);
    }

    pick(race: IRace, horse: IHorse, count: number = 1): RandomEvent[] {
        let candidates = this.events.filter(e => e.condition ? e.condition(race, horse) : true);
        const result: RandomEvent[] = [];

        if (candidates.length === 0) return result;

        // Weighted random selection
        for (let i = 0; i < count; i++) {
            const totalWeight = candidates.reduce((sum, e) => sum + (e.weight ?? 1), 0);
            let random = Math.random() * totalWeight;

            for (const event of candidates) {
                const weight = event.weight ?? 1;
                if (random < weight) {
                    result.push(event);
                    break;
                }
                random -= weight;
            }
        }
        return result;
    }

    getAll(): RandomEvent[] {
        return this.events;
    }
}

import { EventEmitter } from "eventemitter3";
import { HipEmitterTypes } from "../types";

export class EventComponent extends EventEmitter<HipEmitterTypes> implements HipComponent {
    name: string = "EventSystem";

    constructor() {
        super();
        this.on("horse.round.start", this.onRoundStart.bind(this));
    }

    onRoundStart(race: IRace, horse: IHorse) {
        // 10% chance to trigger an event
        if (Math.random() < 0.1) {
            const events = RandomEventManager.instance.pick(race, horse, 1);
            events.forEach(event => {
                event.handler(race, horse);
            });
        }
    }
}
