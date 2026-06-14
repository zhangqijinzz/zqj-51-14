import type {
  Product,
  DiscountRule,
  StallItem,
  ConfigDiff,
  SimulationSnapshot,
  MetricsComparison,
  SimulationResult,
} from '@/types';
import { AnalyticsService } from '@/services/AnalyticsService';
import { scenes } from '@/data/scenes';

function formatValue(val: unknown): string {
  if (val === null || val === undefined) return '-';
  if (typeof val === 'number') return val.toString();
  if (typeof val === 'boolean') return val ? '是' : '否';
  return String(val);
}

function compareProducts(oldProducts: Product[], newProducts: Product[]): ConfigDiff[] {
  const diffs: ConfigDiff[] = [];
  const oldMap = new Map(oldProducts.map((p) => [p.id, p]));
  const newMap = new Map(newProducts.map((p) => [p.id, p]));

  const trackedFields: (keyof Product)[] = ['cost', 'price', 'stock'];

  newProducts.forEach((newP) => {
    const oldP = oldMap.get(newP.id);
    if (!oldP) {
      diffs.push({
        id: `product-added-${newP.id}`,
        category: 'product',
        changeType: 'added',
        name: newP.name,
        emoji: newP.emoji,
        oldValue: null,
        newValue: '新增商品',
      });
    } else {
      trackedFields.forEach((field) => {
        if (oldP[field] !== newP[field]) {
          const fieldLabels: Record<string, string> = {
            cost: '成本',
            price: '售价',
            stock: '库存',
          };
          diffs.push({
            id: `product-${field}-${newP.id}`,
            category: 'product',
            changeType: 'modified',
            name: newP.name,
            emoji: newP.emoji,
            field: fieldLabels[field] || field,
            oldValue: formatValue(oldP[field]),
            newValue: formatValue(newP[field]),
          });
        }
      });
    }
  });

  oldProducts.forEach((oldP) => {
    if (!newMap.has(oldP.id)) {
      diffs.push({
        id: `product-removed-${oldP.id}`,
        category: 'product',
        changeType: 'removed',
        name: oldP.name,
        emoji: oldP.emoji,
        oldValue: '存在',
        newValue: null,
      });
    }
  });

  return diffs;
}

function compareDiscountRules(
  oldRules: DiscountRule[],
  newRules: DiscountRule[]
): ConfigDiff[] {
  const diffs: ConfigDiff[] = [];
  const oldMap = new Map(oldRules.map((r) => [r.id, r]));
  const newMap = new Map(newRules.map((r) => [r.id, r]));

  newRules.forEach((newR) => {
    const oldR = oldMap.get(newR.id);
    if (!oldR) {
      diffs.push({
        id: `discount-added-${newR.id}`,
        category: 'discount',
        changeType: 'added',
        name: newR.name,
        oldValue: null,
        newValue: `新增折扣：${newR.name}`,
      });
    } else {
      const isModified =
        oldR.type !== newR.type ||
        oldR.threshold !== newR.threshold ||
        oldR.value !== newR.value ||
        oldR.bundleCount !== newR.bundleCount;
      if (isModified) {
        diffs.push({
          id: `discount-modified-${newR.id}`,
          category: 'discount',
          changeType: 'modified',
          name: newR.name,
          oldValue: `${oldR.type}:${oldR.value}`,
          newValue: `${newR.type}:${newR.value}`,
        });
      }
    }
  });

  oldRules.forEach((oldR) => {
    if (!newMap.has(oldR.id)) {
      diffs.push({
        id: `discount-removed-${oldR.id}`,
        category: 'discount',
        changeType: 'removed',
        name: oldR.name,
        oldValue: `折扣：${oldR.name}`,
        newValue: null,
      });
    }
  });

  return diffs;
}

function compareScene(
  oldSceneId: string | null,
  newSceneId: string | null
): ConfigDiff[] {
  const diffs: ConfigDiff[] = [];

  if (oldSceneId !== newSceneId) {
    const oldScene = oldSceneId ? scenes.find((s) => s.id === oldSceneId) : null;
    const newScene = newSceneId ? scenes.find((s) => s.id === newSceneId) : null;

    diffs.push({
      id: 'scene-changed',
      category: 'scene',
      changeType: 'modified',
      name: '经营场景',
      oldValue: oldScene ? `${oldScene.emoji} ${oldScene.name}` : '未选择',
      newValue: newScene ? `${newScene.emoji} ${newScene.name}` : '未选择',
    });
  }

  return diffs;
}

function compareStallItems(
  oldItems: StallItem[],
  newItems: StallItem[]
): ConfigDiff[] {
  const diffs: ConfigDiff[] = [];
  const oldMap = new Map(oldItems.map((i) => [i.id, i]));
  const newMap = new Map(newItems.map((i) => [i.id, i]));

  const typeLabels: Record<string, string> = {
    product: '商品',
    signboard: '招牌',
    lightstrip: '灯带',
    pricetag: '价签',
  };

  newItems.forEach((newItem) => {
    if (!oldMap.has(newItem.id)) {
      diffs.push({
        id: `stall-added-${newItem.id}`,
        category: 'stallItem',
        changeType: 'added',
        name: `${typeLabels[newItem.type] || newItem.type} - ${newItem.name}`,
        emoji: newItem.emoji,
        oldValue: null,
        newValue: '已添加',
      });
    }
  });

  oldItems.forEach((oldItem) => {
    if (!newMap.has(oldItem.id)) {
      diffs.push({
        id: `stall-removed-${oldItem.id}`,
        category: 'stallItem',
        changeType: 'removed',
        name: `${typeLabels[oldItem.type] || oldItem.type} - ${oldItem.name}`,
        emoji: oldItem.emoji,
        oldValue: '存在',
        newValue: null,
      });
    }
  });

  return diffs;
}

export function compareSimulationConfigs(
  snapshot: SimulationSnapshot,
  currentProducts: Product[],
  currentDiscountRules: DiscountRule[],
  currentSceneId: string | null,
  currentStallItems: StallItem[]
): ConfigDiff[] {
  const productDiffs = compareProducts(snapshot.products, currentProducts);
  const discountDiffs = compareDiscountRules(
    snapshot.discountRules,
    currentDiscountRules
  );
  const sceneDiffs = compareScene(snapshot.selectedSceneId, currentSceneId);
  const stallDiffs = compareStallItems(snapshot.stallItems, currentStallItems);

  return [...productDiffs, ...discountDiffs, ...sceneDiffs, ...stallDiffs];
}

export function createSimulationSnapshot(
  products: Product[],
  discountRules: DiscountRule[],
  selectedSceneId: string | null,
  stallItems: StallItem[],
  simulationHours: number,
  simulationResults: SimulationResult[]
): SimulationSnapshot {
  const summary = AnalyticsService.calculateSummary(simulationResults);

  return {
    timestamp: Date.now(),
    products: JSON.parse(JSON.stringify(products)),
    discountRules: JSON.parse(JSON.stringify(discountRules)),
    selectedSceneId,
    stallItems: JSON.parse(JSON.stringify(stallItems)),
    simulationHours,
    totalRevenue: summary.totalRevenue,
    totalProfit: summary.totalProfit,
    avgConversionRate: summary.avgConversionRate,
  };
}

export function calculateMetricsComparison(
  snapshot: SimulationSnapshot,
  currentResults: SimulationResult[]
): MetricsComparison {
  const currentSummary = AnalyticsService.calculateSummary(currentResults);

  const revenueChange = currentSummary.totalRevenue - snapshot.totalRevenue;
  const revenueChangePercent =
    snapshot.totalRevenue > 0
      ? (revenueChange / snapshot.totalRevenue) * 100
      : currentSummary.totalRevenue > 0
      ? 100
      : 0;

  const profitChange = currentSummary.totalProfit - snapshot.totalProfit;
  const profitChangePercent =
    snapshot.totalProfit > 0
      ? (profitChange / snapshot.totalProfit) * 100
      : currentSummary.totalProfit > 0
      ? 100
      : snapshot.totalProfit < 0
      ? -100
      : 0;

  const conversionChange =
    currentSummary.avgConversionRate - snapshot.avgConversionRate;

  return {
    revenueChange: Math.round(revenueChange * 100) / 100,
    revenueChangePercent: Math.round(revenueChangePercent * 100) / 100,
    profitChange: Math.round(profitChange * 100) / 100,
    profitChangePercent: Math.round(profitChangePercent * 100) / 100,
    conversionChange: Math.round(conversionChange * 100) / 100,
  };
}

export function groupDiffsByCategory(diffs: ConfigDiff[]): Record<string, ConfigDiff[]> {
  return diffs.reduce(
    (acc, diff) => {
      if (!acc[diff.category]) {
        acc[diff.category] = [];
      }
      acc[diff.category].push(diff);
      return acc;
    },
    {} as Record<string, ConfigDiff[]>
  );
}
