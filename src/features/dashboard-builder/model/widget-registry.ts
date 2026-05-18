import type { WidgetType, WidgetWidth } from './types'

export type WidgetMeta = {
  type: WidgetType
  label: string
  description: string
  icon: string
  defaultWidth: WidgetWidth
  group: 'asset' | 'spending' | 'advisor' | 'transaction'
}

export const WIDGET_REGISTRY: Record<WidgetType, WidgetMeta> = {
  'hero': { type: 'hero', label: '자산 총액', description: '전 도메인 합산 자산', icon: '💎', defaultWidth: 'full', group: 'asset' },
  'domain-summary': { type: 'domain-summary', label: '도메인 요약', description: '은행/증권/보험/카드 잔액', icon: '📊', defaultWidth: 'full', group: 'asset' },
  'flow-donut': { type: 'flow-donut', label: '지출 흐름', description: '고정비/변동비/비정기 비율', icon: '🍩', defaultWidth: 'half', group: 'spending' },
  'category-bar': { type: 'category-bar', label: '카테고리 TOP5', description: '카테고리별 지출 순위', icon: '📈', defaultWidth: 'half', group: 'spending' },
  'cashflow-line': { type: 'cashflow-line', label: '월별 캐시플로우', description: '수입 vs 지출 추이', icon: '📉', defaultWidth: 'half', group: 'spending' },
  'score': { type: 'score', label: '금융 점수', description: '오늘의 금융 건강 점수', icon: '🎯', defaultWidth: 'third', group: 'advisor' },
  'grass': { type: 'grass', label: '잔디밭', description: '90일 금융 점수 히트맵', icon: '🌱', defaultWidth: 'two-thirds', group: 'advisor' },
  'daily-report': { type: 'daily-report', label: '데일리 리포트', description: 'AI 일일 점검 결과', icon: '📋', defaultWidth: 'half', group: 'advisor' },
  'ai-chat': { type: 'ai-chat', label: 'AI 채팅', description: '금융 어드바이저 채팅', icon: '💬', defaultWidth: 'full', group: 'advisor' },
  'transactions': { type: 'transactions', label: '거래내역', description: '거래 목록 + 라벨', icon: '📑', defaultWidth: 'full', group: 'transaction' },
  'review-queue': { type: 'review-queue', label: '리뷰 대기', description: 'AI 확신도 낮은 거래', icon: '⚠️', defaultWidth: 'half', group: 'transaction' },
  'savings-progress': { type: 'savings-progress', label: '저축 목표', description: '월 저축 달성률', icon: '🎯', defaultWidth: 'third', group: 'advisor' },
}
