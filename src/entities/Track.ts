import { BuffContainer } from "../systems/BuffContainer";
import type { IHorse } from "./Horse";
import { Segment } from "./Segment";
import type { IRace } from "./Race";
import { TrackProperty } from "../types";
import { json } from "stream/consumers";

export class Track {
    //初始化轨道内部的Segment(格)
    constructor(length = 26) {
        for (let i = 0; i < length; i++) {
            const segment = new Segment();
            this.segments.push(segment);
        }
        this.buffContainer = new BuffContainer<TrackProperty>();
        this._property = {
            condition: 100,
            weather: "Sunny",
        };
    }

    buffContainer: BuffContainer<TrackProperty>;
    _property: TrackProperty;

    get Property(): TrackProperty {
        let property = this._property;
        return this.buffContainer.getModified(property);
    }

    set Property(value: TrackProperty) {
        this._property = value;
    }

    horses: IHorse[] = [];
    segments: Segment[] = [];

    addHorse(horse: IHorse) {
        horse.track = this;
        this.horses.push(horse);
    }

    removeHorse(horse: IHorse) {
        this.horses.splice(this.horses.indexOf(horse), 1);
        horse.track = undefined;
    }

    next(race: IRace) {
        this.buffContainer.emit("track.round.start", race, this);
        this.segments.forEach(s => s.next(race));
        for (let horse of this.horses) {
            // race.components.forEach(c=>c.emit("track.round.end", race, this))
            horse.next(race, this);
        }
        this.buffContainer.emit("track.round.end", race, this);
        this.buffContainer.refresh(race, { track: this });
    }

    toString() {
        return JSON.stringify({
            segments: this.segments.map(s => s.toString()),
            horses: this.horses.map(h => h.toString()),
            property: this.Property,
            buffs: this.buffContainer._buffs,
        })
    }
}
