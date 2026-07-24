import type { CanvasDragOptions, EventTypes, Plugin } from '@canvas-drag/core';

/**
 * 画布元素：仅要求 id，其余字段任意。
 * 位置信息可以直接放在顶层 top/left/width/height，
 * 也可以通过 fields 映射到任意嵌套路径（如 rect.left）。
 */
export type CanvasElement = { id: string;[key: string]: any };

export interface CanvasDragProps {
  /** 画布的宽度 */
  width?: string | number;
  /** 画布的高度 */
  height?: string | number;
  /** canvasDrag的插件 */
  plugins: Plugin[];
  /** 是否禁用画布拖拽功能，如果是true禁止所有 */
  disabled?: boolean;
  /**
   * 字段映射：指定从元素的哪个路径读取/写入位置信息
   * 例如元素结构为 {id: 1, rect: {left: 2, top: 2}} 时可配置 { left: 'rect.left', top: 'rect.top' }
   */
  fields?: CanvasDragOptions['fields'];
}

export interface GetParameter<T extends any[]> {
  ids: T['1'];
  elements: T['0'];
}

export interface CanvasDragEmits<T extends CanvasElement> {
  /** 元素拖拽 */
  (e: 'drag', data: GetParameter<Parameters<EventTypes['drag']>>): void;
  /** 元素缩放 */
  (e: 'scale', data: GetParameter<Parameters<EventTypes['scale']>>): void;
  /** 元素旋转 */
  (e: 'rotate', data: GetParameter<Parameters<EventTypes['rotate']>>): void;
  /** 元素发生变化 */
  (e: 'change', data: T[]): void;
  /** 碰撞元素 */
  (e: 'collision', data: string[]): void;
  /** 对应的插件里的自定义 */
  (e: 'custom', data: { type: string; data: any }): void;
  /** 拖拽结束 */
  (e: 'dragEnd', ids: string[]): void
}
