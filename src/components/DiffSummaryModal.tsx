import { X, Check, TrendingUp, TrendingDown, Minus, ShoppingBag, Gift, MapPin, Layers } from 'lucide-react';
import type { ConfigDiff } from '@/types';
import { groupDiffsByCategory } from '@/lib/diffUtils';

interface DiffSummaryModalProps {
  isOpen: boolean;
  diffs: ConfigDiff[];
  onConfirm: () => void;
  onCancel: () => void;
}

const categoryIcons: Record<string, { icon: JSX.Element; label: string; color: string }> = {
  product: {
    icon: <ShoppingBag className="w-4 h-4" />,
    label: '商品配置',
    color: 'text-orange-500',
  },
  discount: {
    icon: <Gift className="w-4 h-4" />,
    label: '折扣规则',
    color: 'text-purple-500',
  },
  scene: {
    icon: <MapPin className="w-4 h-4" />,
    label: '经营场景',
    color: 'text-blue-500',
  },
  stallItem: {
    icon: <Layers className="w-4 h-4" />,
    label: '摊位布置',
    color: 'text-green-500',
  },
};

const changeTypeLabels: Record<string, { label: string; color: string }> = {
  added: { label: '新增', color: 'bg-green-100 text-green-700' },
  removed: { label: '删除', color: 'bg-red-100 text-red-700' },
  modified: { label: '修改', color: 'bg-yellow-100 text-yellow-700' },
};

function formatDiffValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined || value === '-') return '-';
  return String(value);
}

export default function DiffSummaryModal({
  isOpen,
  diffs,
  onConfirm,
  onCancel,
}: DiffSummaryModalProps) {
  if (!isOpen) return null;

  const groupedDiffs = groupDiffsByCategory(diffs);
  const categories = Object.keys(groupedDiffs);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-orange-50 to-pink-50">
          <div>
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="text-2xl">🔍</span>
              参数变化对比
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              与上次模拟相比，共发现 {diffs.length} 处配置变更
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {categories.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                <Check className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">暂无配置变化</h3>
              <p className="text-gray-500 mt-2">所有参数与上次模拟一致</p>
            </div>
          ) : (
            <div className="space-y-6">
              {categories.map((category) => {
                const categoryInfo = categoryIcons[category];
                const categoryDiffs = groupedDiffs[category];
                return (
                  <div key={category}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`${categoryInfo.color}`}>
                        {categoryInfo.icon}
                      </div>
                      <h3 className="font-bold text-gray-800">
                        {categoryInfo.label}
                      </h3>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                        {categoryDiffs.length} 项变更
                      </span>
                    </div>
                    <div className="bg-gray-50 rounded-xl overflow-hidden">
                      {categoryDiffs.map((diff, idx) => {
                        const changeInfo = changeTypeLabels[diff.changeType];
                        return (
                          <div
                            key={diff.id}
                            className={`px-4 py-3 ${
                              idx > 0 ? 'border-t border-gray-100' : ''
                            } hover:bg-gray-100/50 transition-colors`}
                          >
                            <div className="flex items-start gap-3">
                              {diff.emoji && (
                                <span className="text-xl">{diff.emoji}</span>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-gray-800 text-sm">
                                    {diff.name}
                                  </span>
                                  {diff.field && (
                                    <span className="text-xs text-gray-500">
                                      · {diff.field}
                                    </span>
                                  )}
                                  <span
                                    className={`px-2 py-0.5 text-xs rounded-full font-medium ${changeInfo.color}`}
                                  >
                                    {changeInfo.label}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                  {diff.oldValue !== null &&
                                    diff.oldValue !== undefined && (
                                      <div className="flex items-center gap-1">
                                        <span className="text-gray-400">旧值:</span>
                                        <span className="text-red-500 line-through">
                                          {formatDiffValue(diff.oldValue)}
                                        </span>
                                      </div>
                                    )}
                                  {(diff.oldValue !== null &&
                                    diff.oldValue !== undefined) &&
                                    diff.newValue !== null &&
                                    diff.newValue !== undefined && (
                                      <span className="text-gray-300">→</span>
                                    )}
                                  {diff.newValue !== null &&
                                    diff.newValue !== undefined && (
                                      <div className="flex items-center gap-1">
                                        <span className="text-gray-400">新值:</span>
                                        <span className="text-green-600 font-medium">
                                          {formatDiffValue(diff.newValue)}
                                        </span>
                                      </div>
                                    )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-xl font-medium text-white bg-gradient-to-r from-orange-500 to-pink-500 hover:shadow-lg hover:shadow-orange-500/30 transition-all flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            确认开始模拟
          </button>
        </div>
      </div>
    </div>
  );
}
