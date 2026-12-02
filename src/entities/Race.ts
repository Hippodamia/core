import { Track } from "./Track";
import { RaceLog, UserInfo } from "../types";
import { Horse, type IHorse } from "./Horse";
import { shuffle } from "../utils";
import { HipComponent } from "../systems/HipComponent";

export interface RaceConfig {
  speed: number;
  length: number;
  mode: string;
}

/**
 * Race 接口定义了赛马游戏的核心契约
 * 这个接口描述了一个赛马比赛应该具有的所有公共属性和方法
 */
export interface IRace {
  // 状态属性
  readonly tracks: Track[];
  readonly round: number;
  readonly components: HipComponent[];
  readonly logs: RaceLog[];
  readonly players: (UserInfo & { display: string })[];
  readonly ended: boolean;
  readonly mode: RaceConfig["mode"];
  readonly config: RaceConfig;
  readonly isStarted: boolean;

  // 生命周期方法
  onRaceStart(): void;

  // 玩家管理
  join(user: UserInfo, display: string): boolean;

  // 游戏控制
  start(): void;
  next(): void;

  // 查询方法
  getHorses(): IHorse[];
  getOthers(excludes: IHorse[]): IHorse[];
  getRaceResult(): {
    winners: Array<{
      won: boolean;
      step: number;
      user: UserInfo;
      display: string;
    }>;
    ranks: Array<{
      won: boolean;
      step: number;
      user: UserInfo;
      display: string;
    }>;
  };

  // 日志管理
  pushLog(horse: IHorse, content: string): void;

  // 序列化
  toString(): string;
}

/**
 * Race 类实现了 IRace 接口
 * 提供了赛马游戏的具体实现
 */
class Race implements IRace {
  tracks: Track[] = [];
  round: number = 0;
  components: HipComponent[] = [];
  logs: RaceLog[] = [];
  players: (UserInfo & { display: string })[] = [];

  ended: boolean = false;

  mode: RaceConfig["mode"] = "pure";

  config: RaceConfig;

  public isStarted: boolean = false;

  constructor(config: RaceConfig = { speed: 10, length: 20, mode: "pure" }) {
    this.config = config;
    this.mode = config.mode;
  }

  onRaceStart() { }

  private onRaceRoundStart() {
    this.components.forEach((x) => x.emit("round.start", this, this.round + 1));
  }

  private onRaceRoundEnd() {
    this.components.forEach((x) => x.emit("round.end", this, this.round));
  }
  /**
   * Joins a user to the game.
   *
   * @param user - The user information.
   * @param display - The display name for the user.
   * @return Returns true if the user is successfully joined, false otherwise.
   */
  public join(user: UserInfo, display: string): boolean {
    //将用户信息构造为player信息，并在start后进行初始化
    if (this.players.find((x) => x.id == user.id)) {
      return false;
    }
    this.players.push({ ...user, display });
    return true;
  }

  public start(): void {
    this.isStarted = true;
    //打乱players数组，并为每一个player构建track
    for (const player of shuffle(this.players)) {
      let track: Track;
      this.tracks.push((track = new Track()));

      let horse = new Horse(this, player, player.display);
      horse.track = track;
      track.horses = [horse];

      // TODO 允许赛场自定义基础速度与其他基础属性
    }
  }

  public next(): void {
    this.logs = [];

    //赛场回合逻辑
    this.onRaceRoundStart();
    for (let track of this.tracks) {
      track.next(this);
    }
    this.onRaceRoundEnd();
    this.round++;

    //检查超出
    this.tracks.forEach((track) =>
      track.horses.forEach((horse) => {
        if (horse.step > track.segments.length)
          horse.step = track.segments.length;
      })
    );

    //检查winner
    if (
      this.tracks.findIndex(
        (track) =>
          track.horses.findIndex(
            (horse) => horse.step >= track.segments.length
          ) >= 0
      ) >= 0
    ) {
      //win
      this.ended = true;
      //console.log("WINNER WINNER CHICKEN DINNER!");
    }
  }

  getHorses(): IHorse[] {
    let horses: IHorse[] = [];
    this.tracks.forEach((t) => {
      horses.push(...t.horses);
    });
    return horses;
  }

  getOthers(excludes: IHorse[]): IHorse[] {
    return this.tracks
      .flatMap((t) => t.horses)
      .filter((x) => !excludes.includes(x));
  }

  pushLog(horse: IHorse, content: string): void {
    this.logs.push({
      player: horse.display,
      content: content.replace("%player%", horse.raw_display),
      round: this.round,
    });
  }

  getRaceResult() {
    const horses = this.getHorses().map((x) => {
      return {
        won: x.step >= (x.track?.segments.length ?? 0),
        step: x.step,
        user: x.user,
        display: x.raw_display,
      };
    });

    return {
      winners: horses.filter((x) => x.won),
      ranks: horses.sort((a, b) => b.step - a.step),
    };
  }

  public toString(): string {
    return JSON.stringify(this.simplify(), undefined, 2);
  }

  private simplify() {
    return {
      horses: this.getHorses().map((x) => x.simplify()),
      players: this.players,
      round: this.round,
      ended: this.ended,
      logs: this.logs,
      mode: this.mode,
      config: this.config,
      isStarted: this.isStarted,
      components: this.components.map((c) => c.name),
    }
  }
}

export { Race };
