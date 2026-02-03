import { expect, test } from "bun:test";
import { Race } from '../src/entities/Race';
import { Horse } from '../src/entities/Horse';
import { Track } from '../src/entities/Track';
import { Buff, Effect, EffectType, TrackProperty } from '../src/types';
import { HorseProperty } from '../src/entities/Horse';

test('buff.effect.horse', () => {
    const race = new Race();
    const horse = new Horse(race, { id: 'test' });
    const originalSpeed = horse.Property.speed;

    const speedEffect: Effect<HorseProperty> = {
        name: 'SpeedUp',
        modifier: (target) => {
            target.speed += 10;
            return target;
        }
    };

    const speedBuff: Buff<HorseProperty> = {
        name: 'SpeedBuff',
        type: EffectType.Positive,
        desc: 'Speed up',
        effects: [speedEffect],
        source: 'test'
    };

    horse.buffContainer.add(speedBuff, 2);

    expect(horse.Property.speed).toBe(originalSpeed + 10);

    // Round 1
    horse.buffContainer.refresh(race, { horse });
    expect(horse.Property.speed).toBe(originalSpeed + 10);

    // Round 2 (expires after this check presumably, depending on when refresh is called vs logic)
    // refresh decrements. times=2.
    // 1st refresh: remains 1.
    // 2nd refresh: remains 0. Expires.
    horse.buffContainer.refresh(race, { horse });

    // Should be gone or gone after this?
    // refresh implementation: if remains <= 0 -> remove.
    // So 2nd refresh sets remains to 0 -> removes.

    expect(horse.buffContainer.get().length).toBe(0);
    expect(horse.Property.speed).toBe(originalSpeed);
});

test('buff.effect.track', () => {
    const track = new Track();
    const originalCondition = track.Property.condition;

    const conditionEffect: Effect<TrackProperty> = {
        name: 'BetterCondition',
        modifier: (target) => {
            target.condition += 20;
            return target;
        }
    };

    const conditionBuff: Buff<TrackProperty> = {
        name: 'GoodWeather',
        type: EffectType.Positive,
        desc: 'Good weather',
        effects: [conditionEffect],
        source: 'god'
    };

    track.buffContainer.add(conditionBuff, 1);

    expect(track.Property.condition).toBe(originalCondition + 20);
});
