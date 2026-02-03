import { RandomEvent, RandomEventManager } from "../systems/RandomEvent";
import { Buff, EffectType } from "../types";
import { HorseProperty } from "../entities/Horse";

const buff_114514: Buff<HorseProperty> = {
    name: '昏睡红茶',
    type: EffectType.Negative,
    desc: '昏昏欲睡的力量',
    priority: 99,
    source: 'system',
    effects: [{
        name: 'sleep',
        modifier: (target, buff) => {
            target.speed = 0;
            return target;
        },
        listeners: {
            'buff.end': (ctx) => {
                ctx.race.pushLog(ctx.horse!, '%player%从昏睡中醒来');
            }
        }
    }]
};

export const sleepy_red_tea: RandomEvent = {
    name: '14514.red_tea.v1',
    alias: '昏睡红茶1.0',
    type: EffectType.Negative,
    desc: '选手一饮而尽的红茶让其陷入了昏睡',
    handler: (race, horse) => {
        race.pushLog(horse, '%player%一饮而尽了红茶,立即感到昏昏沉沉,陷入了昏睡.');
        horse.buffContainer.add(buff_114514, 1);
    }
};

export const improved_sleepy_red_tea: RandomEvent = {
    name: '14514.red_tea.v2',
    alias: '改良版昏睡红茶2.0',
    type: EffectType.Negative,
    desc: '选手发现路边有一瓶新款红茶,偷偷喝下,结果顿感不妙,有100%(此处模拟逻辑为受抗性影响)概率陷入昏睡,持续2回合.',
    handler: (race, horse) => {
        if (Math.random() < 1.0 * (1 - horse.Property.effect_resistance)) {
            horse.buffContainer.add(buff_114514, 2);
            race.pushLog(horse, '%player%一饮而尽了新款红茶,立即感到昏昏沉沉,陷入了昏睡.');
        } else {
            race.pushLog(horse, '%player%一饮而尽了新款红茶,但没有陷入昏睡.');
        }
    }
};

export const infinite_red_tea: RandomEvent = {
    name: '114514.red_tea.infinity',
    alias: '无限红茶?',
    type: EffectType.Negative,
    desc: '为什么这杯昏睡红茶喝不完！原来是SCP-114514无限红茶！选手陷入持续999回合的眩晕状态.',
    handler: (race, horse) => {
        race.pushLog(horse, '%player%发觉这杯红茶怎么也喝不完,原来这是无限红茶！他立即陷入了眩晕状态.');
        horse.buffContainer.add(buff_114514, 999);
    }
};

export const yelling_on_floor: RandomEvent = {
    name: 'player.yelling',
    alias: '哼哼啊啊啊',
    type: EffectType.Negative,
    desc: '选手躺在地上,大声叫嚷,吵得其他选手也无法专心比赛',
    handler: (race, horse) => {
        race.pushLog(horse, '%player%躺在地上大声叫嚷,使其他选手无法专心比赛.');
        let all_horses = race.getOthers([horse]);
        all_horses.forEach(other => {
            race.pushLog(horse, `因为%player%的叫嚷,${other.raw_display}的速度下降了`);
            other.buffContainer.add({
                name: '哼哼啊啊啊',
                type: EffectType.Negative,
                desc: '被吵到的力量',
                priority: 2,
                source: 'player.yelling',
                effects: [{
                    name: 'noise_debuff',
                    modifier: (target, buff) => {
                        target.speed -= 10;
                        return target;
                    }
                }]
            }, 2);
        });
    }
};

export const sleepy_tea_bomb: RandomEvent = {
    name: 'xianbei.red_tea_bomb',
    alias: '仙贝红茶炸弹递送员',
    type: EffectType.Negative,
    desc: '选手发明出了可以必定昏睡的红茶炸弹,穿上小马快递服,每回合随机给一个选手投掷红茶炸弹,必定陷入1回合昏睡状态.',
    handler: (race, horse) => {
        const conveyer: Buff<HorseProperty> = {
            name: '仙贝红茶炸弹递送员',
            type: EffectType.Neutral,
            desc: '随机给一个选手投掷红茶炸弹',
            priority: 1,
            source: 'xianbei.red_tea_bomb',
            effects: [{
                name: 'bomb_delivery',
                listeners: {
                    'horse.round.start': (race, horse) => {
                        const others = race.getOthers([horse]);
                        if (others.length > 0) {
                            const target = others[Math.floor(Math.random() * others.length)];
                            race.pushLog(horse, `%player%向${target.raw_display}投掷了一颗红茶炸弹,使其入昏睡状态`);
                            // Apply sleep buff to target
                            // We need to define exactly what happens. The user said "falls asleep".
                            // Logic implies adding buff_114514 to target.
                            // However, we can't access buff_114514 easily if it's not exported or if we want to be clean.
                            // I'll reuse the logic from handler or context.
                            // Since I can't easily reference the external var inside this object in a clean way without closures, I'll just redefine or assume it works because it's in the same file.
                            target.buffContainer.add(buff_114514, 1);
                        }
                    }
                }
            }]
        };
        horse.buffContainer.add(conveyer, 4);
    }
};

export function registerAllStandardEvents() {
    RandomEventManager.instance.register(sleepy_red_tea);
    RandomEventManager.instance.register(improved_sleepy_red_tea);
    RandomEventManager.instance.register(infinite_red_tea);
    RandomEventManager.instance.register(yelling_on_floor);
    RandomEventManager.instance.register(sleepy_tea_bomb);
}
