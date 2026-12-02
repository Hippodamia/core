import { expect, test, describe } from "bun:test";
import { RandomEvent, RandomEventManager, EventComponent } from '../src/systems/RandomEvent';
import { Race } from '../src/entities/Race';
import { Horse, HorseProperty } from '../src/entities/Horse';
import { Effect, EffectType, Buff } from '../src/types';
import { Track } from '../src/entities/Track';
import { HipComponent, HipEmitter } from '../src/systems/HipComponent';

describe('RandomEvent System', () => {
    test('register and pick event', () => {
        const event: RandomEvent = {
            name: 'TestEvent',
            type: EffectType.Neutral,
            desc: 'Test description',
            handler: (race, horse) => {
                // do nothing
            }
        };

        RandomEventManager.instance.register(event);
        const all = RandomEventManager.instance.getAll();
        expect(all).toContain(event);

        const race = new Race();
        const horse = new Horse(race, { id: 'test' });
        const picked = RandomEventManager.instance.pick(race, horse);
        // Since it's the only event and condition is undefined (true), it should be picked.
        // Wait, default weight logic might need checking.
        // Assuming default weight 1 if undefined.
        // But logic is: Math.random() * totalWeight.
        // If 1 candidate with weight 1, random is [0, 1). Always < 1. Should be picked.
        expect(picked.length).toBeGreaterThan(0);
        expect(picked[0].name).toBe('TestEvent');
    });

    /**
     * @type {Buff<HorseProperty>}
     */
    const buff_114514: Buff<HorseProperty> = {
        name: '昏睡红茶',
        type: EffectType.Negative,
        desc: '昏昏欲睡的力量',
        priority: 99,
        source: 'test',
        effects: [{
            name: 'sleep',
            modifier: (target, buff) => {
                target.speed = 0;
                return target
            },
            listeners: {
                // @ts-ignore
                'buff.end': (ctx: any) => {
                    // ctx.race.pushLog(ctx.horse, '%player%从昏睡中醒来');
                }
            }
        }]
    }

    test('Sleepy Red Tea Event', () => {
        const race = new Race();
        const horse = new Horse(race, { id: 'test', name: 'Tester' });

        const event: RandomEvent = {
            name: '14514.red_tea.v1',
            alias: '昏睡红茶1.0',
            type: EffectType.Negative,
            desc: '选手一饮而尽的红茶让其陷入了昏睡',
            handler: (race, horse) => {
                horse.buffContainer.add(buff_114514, 1)
            }
        };

        event.handler(race, horse);
        expect(horse.buffContainer.get().length).toBe(1);
        expect(horse.buffContainer.get()[0].name).toBe('昏睡红茶');
        expect(horse.Property.speed).toBe(0);
    });

    test('EventComponent Integration', () => {
        const component = new EventComponent();
        const race = new Race();
        const horse = new Horse(race, { id: 'test' });

        // Mock Math.random to ensure trigger
        const originalRandom = Math.random;
        Math.random = () => 0.05; // Force trigger (< 0.1)

        // Mock pick to return a specific event
        const originalPick = RandomEventManager.instance.pick;
        let triggered = false;
        RandomEventManager.instance.pick = () => [{
            name: 'MockEvent',
            type: EffectType.Neutral,
            desc: 'Mock',
            handler: () => { triggered = true; }
        }];

        component.emit("horse.round.start", race, horse);

        expect(triggered).toBe(true);

        // Restore
        // Restore
        Math.random = originalRandom;
        RandomEventManager.instance.pick = originalPick;
    });
});

import { registerAllStandardEvents, sleepy_red_tea } from '../src/events/standard_events';

describe('Standard Events', () => {
    test('register all', () => {
        registerAllStandardEvents();
        const all = RandomEventManager.instance.getAll();
        expect(all.length).toBeGreaterThan(0);
        expect(all.find(e => e.name === '14514.red_tea.v1')).toBeDefined();
    });

    test('sleepy_red_tea logic', () => {
        const race = new Race();
        const horse = new Horse(race, { id: 'test' });

        sleepy_red_tea.handler(race, horse);

        expect(horse.buffContainer.get().length).toBe(1);
        expect(horse.Property.speed).toBe(0);

        // Log check
        expect(race.logs.length).toBeGreaterThan(0);
        expect(race.logs[0].content).toContain('昏睡');
    });
});
describe('Round and track events', () => {
    /** 收集 emit 调用，多个 recorder 可共用一条时间线 */
    const recorder = (log: unknown[][]): HipComponent => ({
        emit(...args: unknown[]) {
            log.push(args);
        },
    });

    test('onRaceRoundStart emits round.start once with the upcoming round number', () => {
        const race = new Race();
        const log: unknown[][] = [];
        race.components.push(recorder(log));

        (race as any).onRaceRoundStart();

        expect(log.map(([event]) => event)).toEqual(['round.start']);
        expect(log[0]).toEqual(['round.start', race, race.round + 1]);
    });

    test('Track.next emits exactly one track.round.start and one track.round.end per round, even with several horses', () => {
        const race = new Race();
        const log: unknown[][] = [];
        race.components.push(recorder(log));

        const track = new Track();
        track.addHorse(new Horse(race, { id: 'a' }, 'A'));
        track.addHorse(new Horse(race, { id: 'b' }, 'B'));
        track.addHorse(new Horse(race, { id: 'c' }, 'C'));

        // track 的回合事件由其 buffContainer 发出
        track.buffContainer.emit = recorder(log).emit as any;

        track.next(race);

        const names = log.map(([event]) => event);
        expect(names.filter((e) => e === 'track.round.start')).toHaveLength(1);
        expect(names.filter((e) => e === 'track.round.end')).toHaveLength(1);
        expect(log).toContainEqual(['track.round.start', race, track]);
        expect(log).toContainEqual(['track.round.end', race, track]);
        // start before every horse turn, end after the last one
        expect(names[0]).toBe('track.round.start');
        expect(names[names.length - 1]).toBe('track.round.end');
    });

    test('Track.next emits one pair of track.round events per track per round', () => {
        const race = new Race();
        race.join({ id: 'a' }, 'A');
        race.join({ id: 'b' }, 'B');
        race.start();

        const log: unknown[][] = [];
        race.tracks.forEach((track) => {
            track.buffContainer.emit = recorder(log).emit as any;
        });

        race.next();

        const names = log.map(([event]) => event);
        expect(names.filter((e) => e === 'track.round.start')).toHaveLength(race.tracks.length);
        expect(names.filter((e) => e === 'track.round.end')).toHaveLength(race.tracks.length);
    });

    test('a plain object with only emit is assignable to HipComponent (name is optional)', () => {
        const bare: HipComponent = { emit() {} };
        const named: HipComponent = { emit() {}, name: 'x' };
        const emitter: HipEmitter = { emit() {} };

        expect(typeof bare.emit).toBe('function');
        expect(named.name).toBe('x');
        expect(typeof emitter.emit).toBe('function');
    });
});
