import type { CanvasDragOptions, ElementType } from "../types";

export function isTouchEvent(e: any): e is TouchEvent {
  return Object.prototype.toString.call(e) == "[object TouchEvent]";
}

export function getMouseSite(e: MouseEvent | TouchEvent, zoom = 1) {
  if (isTouchEvent(e)) {
    const touche = e.touches[0];
    return { clientX: touche.clientX / zoom, clientY: touche.clientY / zoom };
  }

  return { clientX: e.clientX / zoom, clientY: e.clientY / zoom };
}

export function getRect(el: Element | null) {
  const rect = el?.getBoundingClientRect();
  return {
    top: rect?.top || 0,
    left: rect?.left || 0,
    width: rect?.width || 0,
    height: rect?.height || 0,
    el: el as HTMLElement,
  };
}

export function getAttrValue(target: HTMLElement, name: string) {
  return target.closest(`[data-${name}]`)?.getAttribute(`data-${name}`) || null;
}

/** 内部使用的位置字段 */
const RECT_KEYS = ["top", "left", "width", "height", "angle"] as const;

type FieldsMap = NonNullable<CanvasDragOptions["fields"]>;

/** 按路径获取值，如 getByPath(obj, 'rect.left') */
export function getByPath(obj: any, path: string): any {
  if (!path) return undefined;
  return path
    .split(".")
    .reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

/**
 * 按路径设置值，如 setByPath(obj, 'rect.left', 10)
 * 沿途会克隆各层对象，避免修改到共享/原始的嵌套对象
 */
export function setByPath(obj: any, path: string, value: any): void {
  if (!path) return;
  const keys = path.split(".");
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const next = cur[key];
    cur[key] = next && typeof next == "object" ? { ...next } : {};
    cur = cur[key];
  }
  cur[keys[keys.length - 1]] = value;
}

/**
 * 入口规范化：把 fields 指定路径的值映射到顶层 top/left/width/height/angle
 * 供内部插件与数学计算直接读取
 */
export function normalizeElement<T extends ElementType>(
  el: T,
  fields?: FieldsMap,
): T {
  if (!fields) return el;
  const result: any = { ...el };
  for (const key of RECT_KEYS) {
    const path = fields[key];
    if (path) result[key] = getByPath(el, path);
  }
  return result;
}

/**
 * 出口还原：把内部顶层 top/left/width/height/angle 写回 fields 指定路径
 * 让使用方拿到与传入结构一致的元素
 */
export function denormalizeElement<T extends ElementType>(
  el: T,
  fields?: FieldsMap,
): T {
  if (!fields) return el;
  const result: any = { ...el };
  for (const key of RECT_KEYS) {
    const path = fields[key];
    if (!path) continue;
    setByPath(result, path, (el as any)[key]);
    // 若映射路径不是顶层同名属性，移除内部镜像的顶层属性，保持原始结构
    if (path !== key) delete result[key];
  }
  return result;
}
