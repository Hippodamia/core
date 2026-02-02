# Race 类型系统重构

## 概述

将 `Race` 类重构为接口+实现模式，以优化类型系统。

## 变更内容

### 1. 新增 `IRace` 接口

在 `Race.ts` 中新增了 `IRace` 接口，定义了赛马游戏的核心契约：

```typescript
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
  getHorses(): Horse[];
  getOthers(excludes: Horse[]): Horse[];
  getRaceResult(): { ... };

  // 日志管理
  pushLog(horse: Horse, content: string): void;

  // 序列化
  toString(): string;
}
```

### 2. `Race` 类实现 `IRace` 接口

```typescript
class Race implements IRace {
  // ... 实现细节
}
```

### 3. 更新所有引用

将项目中所有对 `Race` 类的类型引用更新为 `IRace` 接口：

- `types.ts` - 所有事件类型定义
- `RandomEvent.ts` - 随机事件接口和管理器
- `Track.ts` - 赛道类
- `Segment.ts` - 赛道段类
- `Horse.ts` - 马类
- `BuffContainer.ts` - Buff容器类

## 优势

### 1. **更好的类型安全**
接口定义了公共契约，确保所有实现都遵循相同的规范。

### 2. **更容易测试**
可以创建 `IRace` 的 mock 实现用于单元测试，无需依赖完整的 `Race` 类。

### 3. **更好的扩展性**
可以有多个 `IRace` 的实现，例如：
- `StandardRace` - 标准赛马
- `TournamentRace` - 锦标赛模式
- `MockRace` - 测试用的模拟实现

### 4. **解决循环依赖**
使用接口可以打破循环依赖，因为接口只定义类型，不包含实现。

### 5. **更清晰的 API**
接口明确展示了 `Race` 的公共 API，隐藏了私有实现细节（如 `onRaceRoundStart`、`onRaceRoundEnd`、`simplify` 等私有方法）。

## 使用示例

### 创建 Race 实例

```typescript
import { Race, RaceConfig } from '@hippodamia/core';

const config: RaceConfig = {
  speed: 10,
  length: 20,
  mode: "pure"
};

const race = new Race(config);
```

### 使用 IRace 类型

```typescript
import type { IRace } from '@hippodamia/core';

function processRace(race: IRace) {
  console.log(`Round: ${race.round}`);
  console.log(`Ended: ${race.ended}`);
  
  const horses = race.getHorses();
  // ... 处理逻辑
}
```

### 创建 Mock 实现（用于测试）

```typescript
import type { IRace, RaceConfig } from '@hippodamia/core';

class MockRace implements IRace {
  tracks = [];
  round = 0;
  components = [];
  logs = [];
  players = [];
  ended = false;
  mode = "pure";
  config: RaceConfig = { speed: 10, length: 20, mode: "pure" };
  isStarted = false;

  onRaceStart() {}
  join() { return true; }
  start() {}
  next() {}
  getHorses() { return []; }
  getOthers() { return []; }
  getRaceResult() { return { winners: [], ranks: [] }; }
  pushLog() {}
  toString() { return ""; }
}
```

## 测试结果

所有现有测试通过，确保重构没有破坏现有功能：

```
✓ buff.effect.horse
✓ buff.effect.track
✓ Standard Events > register all
✓ Standard Events > sleepy_red_tea logic
✓ horse.modify
✓ Random Events > register and pick event

8 pass
0 fail
```

## 迁移指南

对于现有代码，大部分情况下不需要修改：

1. **如果你只是创建和使用 Race 实例**：无需修改
2. **如果你在函数参数中使用 Race 类型**：建议改为 `IRace`
3. **如果你需要访问私有方法**：继续使用 `Race` 类型

### 推荐做法

```typescript
// ✅ 推荐：使用接口类型
function handleRace(race: IRace) {
  // ...
}

// ⚠️ 可以，但不推荐：使用具体类
function handleRace(race: Race) {
  // ...
}
```

## 总结

这次重构通过引入 `IRace` 接口，提升了代码的类型安全性、可测试性和可扩展性，同时保持了向后兼容性。
