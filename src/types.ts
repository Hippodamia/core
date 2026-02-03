import type { IHorse } from "./entities/Horse";
import type { IRace } from "./entities/Race";
import { EventEmitter } from "eventemitter3";
import { Track } from "./entities/Track";
import { Segment } from "./entities/Segment";

interface RaceLog {
  player: string;
  content: string;
  round: number;
}

/**
 * 一个最简单的表示用户元数据的方式
 */
interface UserInfo {
  name?: string;
  id: string;
  channel?: string;
}

/**
 * 效果的类型
 */
enum EffectType {
  /**
   * 正面效果
   */
  Positive = 0,
  /**
   * 负面效果
   */
  Negative = 1,
  /**
   * 中立效果
   */
  Neutral = 2,
}

/**
 * 马的状态
 */
enum HorseStatus {
  /**
   * 正常
   */
  NORMAL = 0,
  /**
   * 死亡，不会在主循环中计算
   */
  DEAD = 1,
  /**
   * 离场，不会在主循环中计算
   */
  LEFT = 2,
  /**
   * 无法选中，状态下不应该被取随机玩家方法返回
   */
  UNABLE_SELECT = 3,
}

interface TrackProperty {
  condition: number; // 0-100, 100 is best
  weather: string;
}

interface SegmentProperty {
  difficulty: number;
}

/**
 * 一个Buff的基础信息
 */
type BuffInfo = {
  name: string; //Buff名称
  source: string; //来源
  type: EffectType; //效果类型，
  desc: string; //简单描述
  doc?: string; //由doc提供
  canStack?: boolean; //是否可以叠加
  priority?: number; //应为1-100,优先级越大，越会在后面处理
};

export type HipEmitterTypes = {
  // race events
  "race.start": (race: IRace) => void /** 赛事开始 */;

  // round events
  /**
   * 新一轮开始
   * @param round 当前轮数
   */
  "round.start": (race: IRace, round: number) => void /** 新一轮开始 */;
  "round.end": (race: IRace, round: number) => void /** 新一轮结束 */;

  // horse events
  "horse.round.start": (
    race: IRace,
    horse: IHorse
  ) => void /** 新一轮的选手回合开始 */;
  "horse.round.end": (
    race: IRace,
    horse: IHorse
  ) => void /** 新一轮的选手回合结束 */;

  /**
   * @param moved 尝试移动距离
   * @returns 是否允许移动
   */
  "horse.move": (
    race: IRace,
    horse: IHorse,
    move: number
  ) => boolean /** 选手移动 */;
  /**
   * @param moved 真实移动距离
   */
  "horse.moved": (
    race: IRace,
    horse: IHorse,
    moved: number
  ) => void /** 选手移动完毕 */;

  // segment events
  "segment.round.start": (
    race: IRace,
    segment: Segment
  ) => void /** 新一轮的赛道格子开始 */;
  "segment.round.end": (
    race: IRace,
    segment: Segment
  ) => void /** 新一轮的赛道格子结束 */;

  // track events
  "track.round.start": (
    race: IRace,
    track: Track
  ) => void /** 新一轮的赛道开始 */;
  "track.round.end": (race: IRace, track: Track) => void /** 新一轮的赛道结束 */;

  // buff events
  "buff.end": (ctx: {
    race: IRace;
    horse?: IHorse;
    track?: Track;
    segment?: Segment;
    buff: BuffInfo;
  }) => void /** 效果结束 */;
  "buff.effect": (ctx: {
    race: IRace;
    horse?: IHorse;
    track?: Track;
    segment?: Segment;
    buff: BuffInfo;
  }) => void /** 效果作用于目标时 */;

  [key: string]: (...args: any[]) => void;
};

// 定义一个泛型类型Effect，它包含以下属性：
interface Effect<T> {
  name: string;
  // listeners属性是一个对象，它的键是HipEmitterTypes的键，值是HipEmitterTypes的值
  listeners?: { [K in keyof HipEmitterTypes]?: HipEmitterTypes[K] };
  // modifier属性是一个函数，它的参数是target和buff，返回值是T
  modifier?: (target: T, buff: BuffWithTime<T>) => T;
}

// 定义一个泛型类型Buff，它继承自BuffInfo，并且包含以下属性：
type Buff<T> = BuffInfo & {
  effects: Effect<T>[];
  // listener属性是一个EventEmitter，它的类型是HipEmitterTypes
  listener?: EventEmitter<HipEmitterTypes>;
};

// 定义一个类型BuffWithTime，它是一个联合类型，包含Buff类型和times、remains、stacks属性
type BuffWithTime<T> = Buff<T> & {
  // times属性，表示Buff的次数
  times: number;
  // remains属性，表示Buff的剩余次数
  remains: number;
  // stacks属性，表示Buff的堆叠次数
  stacks: number;
};


export type { UserInfo, Buff, BuffWithTime, RaceLog, Effect, TrackProperty, SegmentProperty };
export { EffectType, HorseStatus };
