import type { ElementType, EventTypes, Plugin } from '@canvas-drag/core';

export interface CanvasDragProps {
  /** 画布的宽度 */
  width?: string | number;
  /** 画布的高度 */
  height?: string | number;
  /** canvasDrag的插件 */
  plugins: Plugin[];
  /** 是否禁用画布拖拽功能，如果是true禁止所有 */
  disabled?: boolean;
}

export interface GetParameter<T extends any[]> {
  ids: T['1'];
  elements: T['0'];
}

export interface CanvasDragEmits<T extends ElementType> {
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
