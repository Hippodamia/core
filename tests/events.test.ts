import { Race } from '../src/Race';
import { Track } from '../src/Track';
import { Horse } from '../src/Horse';
import { HipComponent, HipEmitter } from '../src/HipComponent';

const fakeComponent = () => ({ emit: jest.fn() });

test('onRaceRoundStart emits round.start (and not round.end) with the upcoming round number', () => {
    const race = new Race();
    const component = fakeComponent();
    race.components.push(component);

    (race as any).onRaceRoundStart();

    const events = component.emit.mock.calls.map(([event]) => event);
    expect(events).toEqual(['round.start']);
    expect(component.emit).toHaveBeenCalledWith('round.start', race, race.round + 1);
});

test('Track.next emits exactly one track.round.start and one track.round.end per round, even with several horses', () => {
    const race = new Race();
    const component = fakeComponent();
    race.components.push(component);

    const track = new Track();
    track.addHorse(new Horse(race, { id: 'a' }, 'A'));
    track.addHorse(new Horse(race, { id: 'b' }, 'B'));
    track.addHorse(new Horse(race, { id: 'c' }, 'C'));

    track.next(race);

    const events = component.emit.mock.calls.map(([event]) => event);
    expect(events.filter((e) => e === 'track.round.start')).toHaveLength(1);
    expect(events.filter((e) => e === 'track.round.end')).toHaveLength(1);
    expect(component.emit).toHaveBeenCalledWith('track.round.start', race, track);
    expect(component.emit).toHaveBeenCalledWith('track.round.end', race, track);
    // start before every horse turn, end after the last one
    expect(events[0]).toBe('track.round.start');
    expect(events[events.length - 1]).toBe('track.round.end');
});

test('Track.next emits one pair of track.round events per track per round', () => {
    const race = new Race();
    const component = fakeComponent();
    race.components.push(component);

    race.join({ id: 'a' }, 'A');
    race.join({ id: 'b' }, 'B');
    race.start();

    component.emit.mockClear();
    race.next();

    const events = component.emit.mock.calls.map(([event]) => event);
    expect(events.filter((e) => e === 'track.round.start')).toHaveLength(race.tracks.length);
    expect(events.filter((e) => e === 'track.round.end')).toHaveLength(race.tracks.length);
});

test('a plain object with only emit is assignable to HipComponent (name is optional)', () => {
    const bare: HipComponent = { emit() {} };
    const named: HipComponent = { emit() {}, name: 'x' };
    const emitter: HipEmitter = { emit() {} };

    expect(typeof bare.emit).toBe('function');
    expect(named.name).toBe('x');
    expect(typeof emitter.emit).toBe('function');
});
