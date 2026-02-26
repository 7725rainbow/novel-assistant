import React, { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Character, CharacterRelationship } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface CharacterMapProps {
  characters: Character[];
  relationships: CharacterRelationship[];
  onAddRelationship: (rel: CharacterRelationship) => void;
  onDeleteRelationship: (id: string) => void;
}

const initialNodes: Node[] = [];
const initialEdges: Edge[] = [];

export const CharacterMap: React.FC<CharacterMapProps> = ({
  characters,
  relationships,
  onAddRelationship,
  onDeleteRelationship,
}) => {
  // Convert characters to nodes
  const nodes = useMemo(() => {
    return characters.map((char, index) => ({
      id: char.id,
      position: { x: 100 + (index % 3) * 250, y: 100 + Math.floor(index / 3) * 150 },
      data: { label: char.name },
      style: { 
        background: '#fff', 
        border: '1px solid #e5e7eb', 
        borderRadius: '8px', 
        padding: '10px',
        width: 150,
        textAlign: 'center',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)'
      },
    }));
  }, [characters]);

  // Convert relationships to edges
  const edges = useMemo(() => {
    return relationships.map((rel) => ({
      id: rel.id,
      source: rel.sourceId,
      target: rel.targetId,
      label: rel.label,
      type: 'floating', // or 'default', 'straight', 'step', 'smoothstep', 'bezier'
      markerEnd: {
        type: MarkerType.ArrowClosed,
      },
      style: { stroke: '#6366f1' },
      labelStyle: { fill: '#6366f1', fontWeight: 700 },
    }));
  }, [relationships]);

  const [nodesState, setNodes, onNodesChange] = useNodesState(nodes);
  const [edgesState, setEdges, onEdgesChange] = useEdgesState(edges);

  // Sync props to state when they change (e.g. added from outside)
  // Note: This simple sync might reset positions if not careful. 
  // For a real app, we'd persist node positions in ProjectData.
  // Here we just re-calc if characters length changes to avoid jumping.
  // A better way is to only update if IDs mismatch.
  
  // For MVP, let's just use the memoized nodes/edges directly in ReactFlow 
  // but ReactFlow needs internal state for dragging.
  // We'll use an effect to update nodes only if count changes to preserve drag positions temporarily.
  
  React.useEffect(() => {
    setNodes((nds) => {
      // Merge existing positions with new nodes
      return nodes.map(n => {
        const existing = nds.find(en => en.id === n.id);
        return existing ? { ...n, position: existing.position } : n;
      });
    });
  }, [nodes, setNodes]);

  React.useEffect(() => {
    setEdges(edges);
  }, [edges, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const newRel: CharacterRelationship = {
        id: uuidv4(),
        sourceId: params.source,
        targetId: params.target,
        label: '关系', // Default label, could prompt user
      };
      onAddRelationship(newRel);
    },
    [onAddRelationship],
  );

  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    // Simple delete on click for MVP, or prompt
    if (window.confirm('删除这条关系连线吗?')) {
      onDeleteRelationship(edge.id);
    }
  }, [onDeleteRelationship]);

  return (
    <div className="h-full w-full bg-stone-50">
      <ReactFlow
        nodes={nodesState}
        edges={edgesState}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onEdgeClick={onEdgeClick}
        fitView
      >
        <Controls />
        <MiniMap />
        <Background gap={12} size={1} />
      </ReactFlow>
      
      <div className="absolute top-4 left-4 bg-white/90 p-3 rounded-lg shadow-sm border border-stone-200 text-xs text-stone-500 pointer-events-none">
        <p className="font-bold text-stone-700 mb-1">操作指南</p>
        <ul className="list-disc list-inside space-y-1">
          <li>拖动节点调整位置</li>
          <li>从一个节点的句柄拖动到另一个节点以建立关系</li>
          <li>点击连线可删除关系</li>
        </ul>
      </div>
    </div>
  );
};
