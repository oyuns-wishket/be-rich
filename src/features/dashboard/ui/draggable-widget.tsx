'use client'

import { useRef } from 'react'

type DraggableWidgetProps = {
  id: string
  index: number
  onDragStart: (index: number) => void
  onDragOver: (index: number) => void
  onDragEnd: () => void
  isDragging: boolean
  isOver: boolean
  children: React.ReactNode
}

export function DraggableWidget({
  id,
  index,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging,
  isOver,
  children,
}: DraggableWidgetProps) {
  const dragRef = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={dragRef}
      data-widget-id={id}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        onDragStart(index)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        onDragOver(index)
      }}
      onDragEnd={onDragEnd}
      onDrop={(e) => {
        e.preventDefault()
      }}
      style={{
        opacity: isDragging ? 0.5 : 1,
        transform: isDragging ? 'scale(0.98)' : 'scale(1)',
        borderTop: isOver ? '2px solid #6366f1' : '2px solid transparent',
        transition: 'opacity 0.15s ease, transform 0.15s ease, border-color 0.15s ease',
        cursor: isDragging ? 'grabbing' : 'grab',
        position: 'relative',
      }}
      className="group"
    >
      {/* Drag handle — visible on hover */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '-20px',
          transform: 'translateY(-50%)',
          opacity: 0,
          transition: 'opacity 0.15s ease',
          fontSize: '16px',
          color: 'var(--color-txt-secondary, #9ca3af)',
          userSelect: 'none',
          pointerEvents: 'none',
          lineHeight: 1,
        }}
        className="group-hover:opacity-100"
        aria-hidden="true"
      >
        ⠿
      </div>

      {children}
    </div>
  )
}
