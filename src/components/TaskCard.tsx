import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Task } from '../types';
import { Colors } from '../constants/colors';

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
}

// Map task icon names to Feather icon names
const ICON_MAP: Record<string, keyof typeof Feather.glyphMap> = {
  grid: 'grid',
  layers: 'layers',
  brush: 'edit-2',
  square: 'square',
  droplet: 'droplet',
  'grid-3x3': 'grid',
  wind: 'wind',
  'minus-square': 'minus-square',
  shield: 'shield',
  tool: 'tool',
};

const CATEGORY_COLORS: Record<string, string> = {
  tiling: '#EA580C',
  brickwork: '#92400E',
  plastering: '#B45309',
  drywall: '#6B7280',
  concrete: '#374151',
  finishing: '#0F766E',
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, onPress }) => {
  const iconName = ICON_MAP[task.icon] ?? 'tool';
  const accentColor = CATEGORY_COLORS[task.category] ?? Colors.primary;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(task)}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`Open ${task.name} workflow`}
    >
      <View style={[styles.iconWrapper, { backgroundColor: accentColor + '18' }]}>
        <Feather name={iconName} size={26} color={accentColor} />
      </View>
      <Text style={styles.name} numberOfLines={2}>{task.name}</Text>
      <View style={[styles.categoryDot, { backgroundColor: accentColor }]} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    margin: 5,
    minHeight: 120,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.border,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 19,
    flex: 1,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
});
