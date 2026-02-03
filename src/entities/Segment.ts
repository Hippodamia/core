import { BuffContainer } from "../systems/BuffContainer";
import { SegmentProperty } from "../types";
import type { IRace } from "./Race";

export class Segment {
  constructor() {
    this.buffContainer = new BuffContainer<SegmentProperty>();
    this._property = {
      difficulty: 1,
    };
  }
  buffContainer: BuffContainer<SegmentProperty>;
  _property: SegmentProperty;

  get Property(): SegmentProperty {
    let property = this._property;
    return this.buffContainer.getModified(property);
  }

  set Property(value: SegmentProperty) {
    this._property = value;
  }

  next(race: IRace) {
    this.buffContainer.emit("segment.round.start", race, this);
    this.buffContainer.refresh(race, { segment: this });
    this.buffContainer.emit("segment.round.end", race, this);
  }
  toString() {
    return JSON.stringify({
      property: this.Property,
      buffs: this.buffContainer._buffs
    });
  }
}
