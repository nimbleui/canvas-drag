import {
  CanvasAction,
  ElementType,
  EventTypes,
  PluginType,
  RectInfo,
} from '../types';
import { getBoundingBox, getSelectionBounds } from './math';

interface OptionsType<K extends keyof CanvasAction> {
  type: K;
  data: PluginType;
  payload: CanvasAction[K];
  elements: ElementType[];
  emit: <K extends keyof EventTypes>(
    type: K,
    ...args: Parameters<EventTypes[K]>
  ) => void;
}

/** 更新元素信息 */
function UPDATE_ELEMENT(options: OptionsType<'UPDATE_ELEMENT'>) {
  const { elements, payload, data, emit } = options;

  const selected: Record<string, RectInfo> = {};
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const value = payload[el.id];
    if (!value) continue;
    Object.assign(el, value);
    selected[el.id] = el;
  }

  emit(
    'change',
    elements.map((el) => ({ ...el })),
  );
  emit('selectBounds', getSelectionBounds(data.selectIds, selected));

  const tool = options.data.activeTool;
  if (tool && tool != 'canvas')
    emit(tool, payload as any, options.data.selectIds);
}

/** 选择元素ID */
function SELECT_ELEMENT_IDS(options: OptionsType<'SELECT_ELEMENT_IDS'>) {
  const { data, payload, emit, elements } = options;

  data.selectIds = [];
  data.selected = {};
  for (let i = 0; i < payload.length; i++) {
    const id = payload[i];
    const el = elements.find((el) => el.id == id);
    if (el && !el.disabled) {
      data.selectIds.push(id);
      data.selected[id] = { ...el };
    }
  }
  const bounds = getSelectionBounds(data.selectIds, data.selected);
  data.selectBound = null;
  if (bounds) {
    const react = getBoundingBox(bounds);
    data.selectBound = {
      left: react.minX,
      top: react.minY,
      width: react.width,
      height: react.height,
    };
  }
  emit('select', payload);
  emit('selectBounds', bounds);
}

/** 更新选择元素的大小 */
function SELECT_BOX(options: OptionsType<'SELECT_BOX'>) {
  const { payload, emit } = options;
  emit('selectBox', payload);
}

/** 更新辅助线 */
function UPDATE_GUIDES(options: OptionsType<'UPDATE_GUIDES'>) {
  const { payload, emit } = options;
  emit('guides', payload);
}

/** 更新碰撞信息 */
function UPDATE_COLLISION(options: OptionsType<'UPDATE_COLLISION'>) {
  const { payload, emit } = options;
  emit('collision', payload);
}

/** 更新缩放比例 */
function UPDATE_ZOOM(options: OptionsType<'UPDATE_ZOOM'>) {
  const { payload, emit } = options;
  options.data.zoom = payload.zoom;
  options.data.translateX = payload.x;
  options.data.translateY = payload.y;
  emit('zoom', payload);
}

/** 自定义事件 */
function CUSTOM_EVENT(options: OptionsType<'CUSTOM_EVENT'>) {
  const { emit, payload } = options;
  emit('custom', payload.type, payload.data);
}

export function handleDispatch<K extends keyof CanvasAction>(
  options: OptionsType<K>,
) {
  const { type } = options;
  const funcs = {
    UPDATE_ELEMENT,
    SELECT_ELEMENT_IDS,
    SELECT_BOX,
    UPDATE_GUIDES,
    UPDATE_COLLISION,
    UPDATE_ZOOM,
    CUSTOM_EVENT,
  };
  funcs[type](options as any);
}
