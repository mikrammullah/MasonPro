import { Task } from '../types';

export const TASKS: Task[] = [
  {
    id: 'tile-installation',
    name: 'Tile Installation',
    icon: 'grid',
    category: 'tiling',
  },
  {
    id: 'brick-laying',
    name: 'Brick Laying',
    icon: 'layers',
    category: 'brickwork',
  },
  {
    id: 'plastering',
    name: 'Plastering',
    icon: 'brush',
    category: 'plastering',
  },
  {
    id: 'drywall-installation',
    name: 'Drywall Install',
    icon: 'square',
    category: 'drywall',
  },
  {
    id: 'concrete-pour',
    name: 'Concrete Pour',
    icon: 'droplet',
    category: 'concrete',
  },
  {
    id: 'grouting',
    name: 'Grouting',
    icon: 'grid-3x3',
    category: 'tiling',
  },
  {
    id: 'stucco-finish',
    name: 'Stucco Finish',
    icon: 'wind',
    category: 'finishing',
  },
  {
    id: 'floor-screed',
    name: 'Floor Screed',
    icon: 'minus-square',
    category: 'concrete',
  },
  {
    id: 'waterproofing',
    name: 'Waterproofing',
    icon: 'shield',
    category: 'finishing',
  },
  {
    id: 'repointing',
    name: 'Repointing',
    icon: 'tool',
    category: 'brickwork',
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  tiling: 'Tiling',
  brickwork: 'Brickwork',
  plastering: 'Plastering',
  drywall: 'Drywall',
  concrete: 'Concrete',
  finishing: 'Finishing',
};

export const QUICK_QUESTIONS = [
  'How thick should mortar joints be for brick?',
  'What is the correct water-to-cement ratio?',
  'How long before I can walk on new tiles?',
  'How do I prevent cracks in plaster?',
  'What PPE do I need for concrete work?',
  'How do I cut tiles around corners?',
  'What causes efflorescence and how to fix it?',
  'How do I mix mortar for repointing?',
];
