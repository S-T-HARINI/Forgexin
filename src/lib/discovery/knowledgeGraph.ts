import { ALL_SPECIMENS } from '@/data/specimens';
import { CATEGORY_MAP } from '@/data/categories';
import type { GraphEdge, GraphNode } from '@/types/learning';

export interface KnowledgeGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const CORE_PRINCIPLES = [
  {
    id: 'prin-torque',
    label: 'Torque Multiplication',
    description: 'Trading rotational speed for multiplied twisting force across gear or lever ratios.',
    keywords: ['torque', 'gear', 'planetary', 'harmonic', 'differential'],
    color: '#f59e0b',
  },
  {
    id: 'prin-recip',
    label: 'Rotary ↔ Linear',
    description: 'Bidirectional conversion between shaft rotation and straight-line reciprocating travel.',
    keywords: ['piston', 'crankshaft', 'cam', 'ballscrew', 'hydraulic', 'reciprocating'],
    color: '#06b6d4',
  },
  {
    id: 'prin-rolling',
    label: 'Rolling Friction Control',
    description: 'Replacing sliding losses with hardened rolling elements inside raceways or screw nuts.',
    keywords: ['bearing', 'ball', 'ballscrew', 'cage'],
    color: '#10b981',
  },
  {
    id: 'prin-fluid',
    label: 'Fluid Energy Transfer',
    description: 'Pressure-force multiplication, centrifugal head generation, and flow throttling.',
    keywords: ['fluid', 'pump', 'hydraulic', 'valve', 'turbine', 'screw'],
    color: '#38bdf8',
  },
  {
    id: 'prin-feedback',
    label: 'Feedback & Regulation',
    description: 'Self-stabilizing mechanical control loops, damping, and isochronous timing.',
    keywords: ['governor', 'escapement', 'spring', 'damper', 'control'],
    color: '#f43f5e',
  },
  {
    id: 'prin-linkage',
    label: 'Articulated Linkages',
    description: 'Multi-bar planar and spatial chains transforming rotation into complex paths.',
    keywords: ['linkage', 'four-bar', 'wishbone', 'robot', 'swashplate', 'articulated'],
    color: '#a78bfa',
  },
];

export function buildKnowledgeGraph(): KnowledgeGraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const seenEdges = new Set<string>();

  const addEdge = (source: string, target: string, relation: string) => {
    const key = [source, target].sort().join('--') + ':' + relation;
    if (seenEdges.has(key)) return;
    seenEdges.add(key);
    edges.push({ id: `e-${edges.length}`, source, target, relation });
  };

  // Place 6 engineering principles in an inner hexagon
  const cx = 500;
  const cy = 320;
  CORE_PRINCIPLES.forEach((p, idx) => {
    const angle = (idx * Math.PI * 2) / CORE_PRINCIPLES.length - Math.PI / 2;
    nodes.push({
      id: p.id,
      label: p.label,
      type: 'principle',
      color: p.color,
      x: cx + Math.cos(angle) * 145,
      y: cy + Math.sin(angle) * 118,
      description: p.description,
    });
  });

  // Place all 20 specimens in an outer ring grouped by category order
  ALL_SPECIMENS.forEach((s, idx) => {
    const angle = (idx * Math.PI * 2) / ALL_SPECIMENS.length - Math.PI / 2;
    const cat = CATEGORY_MAP[s.category];
    const nodeId = `spec-${s.slug}`;
    nodes.push({
      id: nodeId,
      label: s.name,
      type: 'specimen',
      color: cat.accentColor,
      x: cx + Math.cos(angle) * 345,
      y: cy + Math.sin(angle) * 250,
      slug: s.slug,
      category: s.category,
      description: s.subtitle,
    });

    // Link specimen to matching principles
    CORE_PRINCIPLES.forEach((p) => {
      const text = [s.name, s.subtitle, ...s.sharedKeywords, ...s.engineeringPrinciples]
        .join(' ')
        .toLowerCase();
      if (p.keywords.some((kw) => text.includes(kw))) {
        addEdge(nodeId, p.id, 'applies');
      }
    });

    // Link related specimens
    s.relatedSlugs.forEach((rel) => {
      addEdge(nodeId, `spec-${rel}`, 'related');
    });
  });

  return { nodes, edges };
}

export function getConnectedNodeIds(nodeId: string, edges: GraphEdge[]): Set<string> {
  const connected = new Set<string>([nodeId]);
  edges.forEach((e) => {
    if (e.source === nodeId) connected.add(e.target);
    if (e.target === nodeId) connected.add(e.source);
  });
  return connected;
}
