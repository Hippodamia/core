import { expect, test } from "bun:test";
import { Race } from '../src/entities/Race';
import { Horse } from '../src/entities/Horse';
import { HorseStatus } from '../src/types';

test('horse.modify', () => {
    const race = new Race();
    const me = new Horse(race, { id: 'me' });

    const speed = me.Property.speed;
    const status = me.Property.status;

    me.modify({
        speed: +2,
        status: HorseStatus.LEFT
    });
    expect(me.Property.speed).toBe(speed + 2);
    expect(me.Property.status).toBe(HorseStatus.LEFT);

    me.modify({
        speed: +2,
        status: HorseStatus.DEAD

    }, true); // 覆盖变动，主要是针对int类型，可以不适用增量模式

    expect(me.Property.speed).toBe(2);
    expect(me.Property.status).toBe(HorseStatus.DEAD);

});
