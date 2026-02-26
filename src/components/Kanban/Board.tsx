import React, { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Column } from './Column';
import { Card } from './Card';
import { KanbanColumn, PlotCard, ProjectData, Tag } from '../../types';
import { createPortal } from 'react-dom';

interface KanbanBoardProps {
  data: ProjectData;
  setData: React.Dispatch<React.SetStateAction<ProjectData>>;
  onCardClick: (card: PlotCard) => void;
  onAddCard: (columnId: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ data, setData, onCardClick, onAddCard }) => {
  const [activeColumn, setActiveColumn] = useState<KanbanColumn | null>(null);
  const [activeCard, setActiveCard] = useState<PlotCard | null>(null);

  const columnsId = useMemo(() => data.columnOrder, [data.columnOrder]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3, // 3px movement required before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function onDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === 'Column') {
      setActiveColumn(event.active.data.current.column);
      return;
    }

    if (event.active.data.current?.type === 'Card') {
      setActiveCard(event.active.data.current.card);
      return;
    }
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveCard = active.data.current?.type === 'Card';
    const isOverCard = over.data.current?.type === 'Card';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveCard) return;

    // Dragging a card over another card
    if (isActiveCard && isOverCard) {
      setData((prev) => {
        const activeCard = prev.cards[activeId];
        const overCard = prev.cards[overId];
        
        // Find columns
        const activeColumnId = Object.keys(prev.columns).find(colId => 
          prev.columns[colId].cardIds.includes(activeId as string)
        );
        const overColumnId = Object.keys(prev.columns).find(colId => 
          prev.columns[colId].cardIds.includes(overId as string)
        );

        if (!activeColumnId || !overColumnId) return prev;

        if (activeColumnId !== overColumnId) {
          // Moving between columns
          const activeColumn = prev.columns[activeColumnId];
          const overColumn = prev.columns[overColumnId];

          return {
            ...prev,
            columns: {
              ...prev.columns,
              [activeColumnId]: {
                ...activeColumn,
                cardIds: activeColumn.cardIds.filter(id => id !== activeId),
              },
              [overColumnId]: {
                ...overColumn,
                cardIds: [
                  ...overColumn.cardIds.slice(0, overColumn.cardIds.indexOf(overId as string)),
                  activeId as string,
                  ...overColumn.cardIds.slice(overColumn.cardIds.indexOf(overId as string)),
                ],
              },
            },
          };
        }
        
        // Same column sorting handled in DragEnd usually, but for visual feedback we can do it here too?
        // Actually, dnd-kit recommends doing arrayMove in DragOver for different containers
        return prev; 
      });
    }

    // Dragging a card over a column
    if (isActiveCard && isOverColumn) {
       setData((prev) => {
        const activeIdStr = activeId as string;
        const overIdStr = overId as string; // Column ID

        const activeColumnId = Object.keys(prev.columns).find(colId => 
          prev.columns[colId].cardIds.includes(activeIdStr)
        );

        if (!activeColumnId || activeColumnId === overIdStr) return prev;

        const activeColumn = prev.columns[activeColumnId];
        const overColumn = prev.columns[overIdStr];

        return {
          ...prev,
          columns: {
            ...prev.columns,
            [activeColumnId]: {
              ...activeColumn,
              cardIds: activeColumn.cardIds.filter(id => id !== activeIdStr),
            },
            [overIdStr]: {
              ...overColumn,
              cardIds: [...overColumn.cardIds, activeIdStr],
            },
          },
        };
      });
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveColumn(null);
    setActiveCard(null);

    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const isActiveColumn = active.data.current?.type === 'Column';
    
    if (isActiveColumn) {
      setData((prev) => {
        const oldIndex = prev.columnOrder.indexOf(activeId);
        const newIndex = prev.columnOrder.indexOf(overId);
        return {
          ...prev,
          columnOrder: arrayMove(prev.columnOrder, oldIndex, newIndex),
        };
      });
      return;
    }

    // Card sorting within same column (cross-column handled in DragOver)
    const isActiveCard = active.data.current?.type === 'Card';
    if (isActiveCard) {
       setData((prev) => {
          const activeColumnId = Object.keys(prev.columns).find(colId => 
            prev.columns[colId].cardIds.includes(activeId)
          );
          const overColumnId = Object.keys(prev.columns).find(colId => 
            prev.columns[colId].cardIds.includes(overId)
          );

          if (activeColumnId && overColumnId && activeColumnId === overColumnId) {
             const column = prev.columns[activeColumnId];
             const oldIndex = column.cardIds.indexOf(activeId);
             const newIndex = column.cardIds.indexOf(overId);
             
             return {
               ...prev,
               columns: {
                 ...prev.columns,
                 [activeColumnId]: {
                   ...column,
                   cardIds: arrayMove(column.cardIds, oldIndex, newIndex),
                 }
               }
             };
          }
          return prev;
       });
    }
  }

  return (
    <div className="h-full w-full overflow-x-auto overflow-y-hidden p-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="flex gap-4 h-full">
          <SortableContext items={columnsId}>
            {columnsId.map((colId) => {
              const column = data.columns[colId];
              const cards = column.cardIds.map(id => data.cards[id]).filter(Boolean);
              return (
                <Column
                  key={column.id}
                  column={column}
                  cards={cards}
                  tags={data.tags}
                  onAddCard={onAddCard}
                  onCardClick={onCardClick}
                />
              );
            })}
          </SortableContext>
        </div>

        {createPortal(
          <DragOverlay>
            {activeColumn && (
              <Column
                column={activeColumn}
                cards={activeColumn.cardIds.map(id => data.cards[id])}
                tags={data.tags}
                onAddCard={() => {}}
                onCardClick={() => {}}
              />
            )}
            {activeCard && (
              <Card
                card={activeCard}
                tags={data.tags}
                onClick={() => {}}
              />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
    </div>
  );
};
