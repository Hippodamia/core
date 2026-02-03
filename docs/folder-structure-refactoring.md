# 文件夹结构重构

## 概述

为了提高代码的可维护性和组织性，我们将项目的文件夹结构重新组织，按照职责将代码分为 `entities`（游戏实体）和 `systems`（系统组件）两个主要模块。

## 新的文件夹结构

```
src/
├── entities/          # 游戏实体
│   ├── Race.ts       # 赛马比赛
│   ├── Horse.ts      # 马
│   ├── Track.ts      # 赛道
│   ├── Segment.ts    # 赛道段
│   └── index.ts      # 统一导出
├── systems/           # 系统组件
│   ├── HipComponent.ts    # 组件基类
│   ├── BuffContainer.ts   # Buff容器
│   ├── RandomEvent.ts     # 随机事件系统
│   └── index.ts           # 统一导出
├── events/            # 事件定义
│   ├── standard_events.ts # 标准事件
│   └── index.ts           # 统一导出
├── types.ts           # 类型定义
├── utils.ts           # 工具函数
└── index.ts           # 主入口
```

## 模块说明

### 1. entities/ - 游戏实体

包含游戏中的核心实体类，这些是游戏世界中的"物体"：

- **Race.ts** - 赛马比赛的核心逻辑
  - 管理比赛状态、回合、玩家
  - 控制游戏流程
  - 提供 `IRace` 接口

- **Horse.ts** - 马的实现
  - 马的属性、状态、移动
  - Buff 管理
  - 提供 `IHorse` 接口

- **Track.ts** - 赛道
  - 赛道属性和状态
  - 管理赛道上的马和赛道段

- **Segment.ts** - 赛道段
  - 赛道段的属性
  - 段级别的 Buff 管理

### 2. systems/ - 系统组件

包含提供功能支持的系统级组件：

- **HipComponent.ts** - 组件基类
  - 事件发射器基类
  - 所有组件的基础

- **BuffContainer.ts** - Buff 容器
  - 管理 Buff 的添加、移除、刷新
  - 处理 Buff 的优先级和堆叠

- **RandomEvent.ts** - 随机事件系统
  - 随机事件接口定义
  - 事件管理器
  - 事件组件

### 3. events/ - 事件定义

包含具体的事件实现：

- **standard_events.ts** - 标准事件集合
  - 昏睡红茶系列
  - 其他标准事件

## 变更详情

### 文件移动

**移动到 entities/**
- `src/Horse.ts` → `src/entities/Horse.ts`
- `src/Race.ts` → `src/entities/Race.ts`
- `src/Track.ts` → `src/entities/Track.ts`
- `src/Segment.ts` → `src/entities/Segment.ts`

**移动到 systems/**
- `src/BuffContainer.ts` → `src/systems/BuffContainer.ts`
- `src/HipComponent.ts` → `src/systems/HipComponent.ts`
- `src/RandomEvent.ts` → `src/systems/RandomEvent.ts`

### Import 路径更新

所有文件的 import 路径都已更新以反映新的结构：

**entities 内部引用：**
```typescript
// entities/Horse.ts
import { BuffContainer } from "../systems/BuffContainer";
import { Track } from "./Track";
import { HorseStatus, UserInfo } from "../types";
import type { IRace } from "./Race";
```

**systems 内部引用：**
```typescript
// systems/BuffContainer.ts
import { Buff, BuffWithTime, HipEmitterTypes } from "../types";
import type { IHorse } from "../entities/Horse";
import type { IRace } from "../entities/Race";
```

**测试文件引用：**
```typescript
// tests/buff.test.ts
import { Race } from '../src/entities/Race';
import { Horse } from '../src/entities/Horse';
import { Track } from '../src/entities/Track';
```

### 导出结构

**主入口 (src/index.ts):**
```typescript
export * from "./entities";
export * from "./systems";
export * from "./utils";
export * from "./types";
```

**entities/index.ts:**
```typescript
export * from "./Horse";
export * from "./Race";
export * from "./Track";
export * from "./Segment";
```

**systems/index.ts:**
```typescript
export * from "./BuffContainer";
export * from "./HipComponent";
export * from "./RandomEvent";
```

## 优势

### 1. **清晰的职责分离**
- 游戏实体和系统组件分开
- 每个模块有明确的职责
- 降低耦合度

### 2. **更好的可维护性**
- 相关代码组织在一起
- 易于查找和修改
- 减少认知负担

### 3. **便于扩展**
- 新增实体放在 `entities/`
- 新增系统放在 `systems/`
- 新增事件放在 `events/`
- 清晰的扩展路径

### 4. **模块化导入**
- 可以按模块导入：`import { Race, Horse } from '@hippodamia/core/entities'`
- 也可以从主入口导入：`import { Race, Horse } from '@hippodamia/core'`
- 灵活的导入方式

### 5. **符合游戏开发最佳实践**
- 类似 ECS (Entity Component System) 模式
- 实体和系统分离
- 易于理解和维护

## 测试结果

所有测试通过，确保重构没有破坏现有功能：

```bash
bun test

✓ buff.effect.horse
✓ buff.effect.track
✓ RandomEvent System > register and pick event
✓ RandomEvent System > Sleepy Red Tea Event
✓ RandomEvent System > EventComponent Integration
✓ Standard Events > register all
✓ Standard Events > sleepy_red_tea logic
✓ horse.modify

8 pass
0 fail
22 expect() calls
```

## 迁移指南

### 对于外部使用者

如果您从 `@hippodamia/core` 导入，**无需任何修改**：

```typescript
// ✅ 仍然有效
import { Race, Horse, Track, Segment } from '@hippodamia/core';
import { BuffContainer, HipComponent, RandomEvent } from '@hippodamia/core';
```

### 对于内部开发者

如果您在项目内部开发，需要注意新的文件位置：

```typescript
// ❌ 旧的路径（不再有效）
import { Race } from './Race';
import { Horse } from './Horse';

// ✅ 新的路径
import { Race } from './entities/Race';
import { Horse } from './entities/Horse';

// ✅ 或者从模块导入
import { Race, Horse } from './entities';
```

## 未来扩展建议

### 1. 可以考虑进一步细分

如果项目继续增长，可以考虑：

```
src/
├── entities/
│   ├── race/      # 赛事相关
│   ├── horse/     # 马相关
│   └── track/     # 赛道相关
├── systems/
│   ├── buff/      # Buff系统
│   ├── event/     # 事件系统
│   └── component/ # 组件系统
```

### 2. 添加更多模块

```
src/
├── entities/
├── systems/
├── events/
├── ai/            # AI 系统
├── network/       # 网络相关
└── ui/            # UI 相关
```

## 总结

这次文件夹结构重构：

1. ✅ **提高了代码组织性** - 按职责分组
2. ✅ **增强了可维护性** - 易于查找和修改
3. ✅ **便于扩展** - 清晰的扩展路径
4. ✅ **符合最佳实践** - 类似 ECS 模式
5. ✅ **完全向后兼容** - 外部 API 不变
6. ✅ **所有测试通过** - 功能完整

这为 Hippodamia Core 项目建立了一个清晰、可扩展的代码结构。
