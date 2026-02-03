# Horse 类型系统重构

## 概述

将 `Horse` 类重构为接口+实现模式，以优化类型系统。这次重构遵循了之前 `Race` 类重构的相同模式。

## 变更内容

### 1. 新增 `IHorse` 接口

在 `Horse.ts` 中新增了 `IHorse` 接口，定义了赛马的核心契约：

```typescript
export interface IHorse {
    // 状态属性
    readonly race: IRace;
    readonly user: UserInfo;
    readonly buffContainer: BuffContainer<HorseProperty>;
    step: number;
    track?: Track;
    raw_display: string;
    last_moved: number;

    // 属性访问器
    readonly Property: HorseProperty;

    // 显示名称
    readonly display: string;

    // 游戏循环方法
    next(race: IRace, track: Track): number;
    move(step: number, ignoreStatus?: boolean): void;
    getRandomSteps(): number;

    // 属性修改
    modify(value: Partial<HorseProperty>, isCover?: boolean): void;

    // 序列化
    toString(): string;
    simplify(): {
        property: HorseProperty;
        step: number;
        last_moved: number;
        buffs: Array<{ name: string; stacks: number; times: number }>;
        user: UserInfo;
        raw_display: string;
    };
}
```

### 2. `Horse` 类实现 `IHorse` 接口

```typescript
export class Horse implements IHorse {
  // ... 实现细节
}
```

### 3. 更新所有引用

将项目中所有对 `Horse` 类的类型引用更新为 `IHorse` 接口：

- ✅ `types.ts` - 所有事件类型定义
- ✅ `Track.ts` - 赛道类
- ✅ `RandomEvent.ts` - 随机事件系统
- ✅ `Race.ts` - 赛马类（接口和实现）
- ✅ `BuffContainer.ts` - Buff容器类

## 优势

### 1. **更好的类型安全**
接口定义了公共契约，确保所有实现都遵循相同的规范。

### 2. **更容易测试**
可以创建 `IHorse` 的 mock 实现用于单元测试，无需依赖完整的 `Horse` 类。

### 3. **更好的扩展性**
可以有多个 `IHorse` 的实现，例如：
- `StandardHorse` - 标准马
- `SuperHorse` - 超级马
- `MockHorse` - 测试用的模拟实现

### 4. **解决循环依赖**
使用接口可以打破循环依赖，因为接口只定义类型，不包含实现。

### 5. **更清晰的 API**
接口明确展示了 `Horse` 的公共 API，隐藏了私有实现细节（如 `_property`、`onHorseRoundStart`、`onHorseRoundEnd` 等私有方法）。

### 6. **与 IRace 接口协同工作**
`IHorse` 接口使用 `IRace` 接口作为类型，形成了一个完整的类型系统，提高了整体的类型安全性和灵活性。

## 使用示例

### 创建 Horse 实例

```typescript
import { Horse, IRace } from '@hippodamia/core';

const race: IRace = new Race();
const user = { id: '123', name: 'Player1' };

const horse = new Horse(race, user, '🐎');
```

### 使用 IHorse 类型

```typescript
import type { IHorse, IRace } from '@hippodamia/core';

function processHorse(horse: IHorse) {
  console.log(`Display: ${horse.display}`);
  console.log(`Step: ${horse.step}`);
  console.log(`Speed: ${horse.Property.speed}`);
  
  // 移动马
  horse.move(2);
}

function processRace(race: IRace) {
  const horses = race.getHorses(); // 返回 IHorse[]
  horses.forEach(processHorse);
}
```

### 创建 Mock 实现（用于测试）

```typescript
import type { IHorse, IRace, HorseProperty } from '@hippodamia/core';

class MockHorse implements IHorse {
  race: IRace;
  user = { id: 'test', name: 'Test' };
  buffContainer = new BuffContainer<HorseProperty>();
  step = 0;
  track = undefined;
  raw_display = 'Mock';
  last_moved = 0;

  get Property() {
    return {
      speed: 10,
      effect_resistance: 0,
      luck: 1,
      status: HorseStatus.NORMAL,
      display: 'Mock'
    };
  }

  get display() { return 'Mock'; }

  next() { return 0; }
  move() {}
  getRandomSteps() { return 1; }
  modify() {}
  toString() { return ''; }
  simplify() {
    return {
      property: this.Property,
      step: 0,
      last_moved: 0,
      buffs: [],
      user: this.user,
      raw_display: 'Mock'
    };
  }

  constructor(race: IRace) {
    this.race = race;
  }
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

8 pass
0 fail
22 expect() calls
```

## 迁移指南

对于现有代码，大部分情况下不需要修改：

1. **如果你只是创建和使用 Horse 实例**：无需修改
2. **如果你在函数参数中使用 Horse 类型**：建议改为 `IHorse`
3. **如果你需要访问私有方法或属性**：继续使用 `Horse` 类型

### 推荐做法

```typescript
// ✅ 推荐：使用接口类型
function handleHorse(horse: IHorse) {
  // ...
}

function handleRace(race: IRace) {
  const horses: IHorse[] = race.getHorses();
  // ...
}

// ⚠️ 可以，但不推荐：使用具体类
function handleHorse(horse: Horse) {
  // ...
}
```

## 与 Race 重构的协同

`IHorse` 和 `IRace` 接口形成了一个完整的类型系统：

```typescript
// IRace 使用 IHorse
interface IRace {
  getHorses(): IHorse[];
  getOthers(excludes: IHorse[]): IHorse[];
  pushLog(horse: IHorse, content: string): void;
}

// IHorse 使用 IRace
interface IHorse {
  readonly race: IRace;
  next(race: IRace, track: Track): number;
}
```

这种相互引用通过接口实现，避免了循环依赖问题，同时提供了强类型检查。

## 总结

这次重构通过引入 `IHorse` 接口，提升了代码的类型安全性、可测试性和可扩展性，同时保持了向后兼容性。与之前的 `IRace` 接口一起，形成了一个完整、灵活的类型系统。
