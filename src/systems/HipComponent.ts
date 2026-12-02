import type { HipEmitterTypes } from "../types";

/**
 * 任何拥有 emit 的对象都可以作为事件触发器
 */
export interface HipEmitter {
  emit(event: keyof HipEmitterTypes | string, ...args: any[]): void;
}

/**
 * 组件本质是一个事件触发器
 */
export interface HipComponent extends HipEmitter {
  name?: string;
}

/**
 * 内容管理，必须要提供获取一个随机内容和获取全部内容的实现
 */
export interface IContentManager<ContentType extends IContent> {
  getRandom: (filter: (content: ContentType) => boolean) => ContentType;
  getAll: () => ContentType[];
}

export interface IContent {
  name: string;
  desc: string;
}