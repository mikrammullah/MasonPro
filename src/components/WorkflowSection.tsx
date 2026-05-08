import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

type SectionVariant = 'default' | 'steps' | 'tips' | 'safety';

interface WorkflowSectionProps {
  title: string;
  icon: keyof typeof Feather.glyphMap;
  items: string[];
  variant?: SectionVariant;
  defaultExpanded?: boolean;
}

const VARIANT_STYLES: Record<SectionVariant, {
  headerBg: string;
  headerText: string;
  itemBg: string;
  accentColor: string;
  borderLeft?: string;
}> = {
  default: {
    headerBg: Colors.surfaceAlt,
    headerText: Colors.textPrimary,
    itemBg: Colors.surface,
    accentColor: Colors.primary,
  },
  steps: {
    headerBg: '#FFF7ED',
    headerText: '#9A3412',
    itemBg: Colors.surface,
    accentColor: Colors.primary,
  },
  tips: {
    headerBg: Colors.warningLight,
    headerText: '#92400E',
    itemBg: Colors.warningLight,
    accentColor: Colors.warning,
    borderLeft: Colors.warning,
  },
  safety: {
    headerBg: '#FEE2E2',
    headerText: '#991B1B',
    itemBg: '#FEF2F2',
    accentColor: Colors.danger,
    borderLeft: Colors.danger,
  },
};

export const WorkflowSection: React.FC<WorkflowSectionProps> = ({
  title,
  icon,
  items,
  variant = 'default',
  defaultExpanded = true,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const vs = VARIANT_STYLES[variant];

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(prev => !prev);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.header, { backgroundColor: vs.headerBg }]}
        onPress={toggle}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
      >
        <View style={styles.headerLeft}>
          <Feather name={icon} size={16} color={vs.accentColor} />
          <Text style={[styles.headerText, { color: vs.headerText }]}>{title}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={[styles.count, { color: vs.accentColor }]}>{items.length}</Text>
          <Feather
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={vs.accentColor}
          />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.content}>
          {items.map((item, idx) => (
            <View
              key={idx}
              style={[
                styles.item,
                { backgroundColor: vs.itemBg },
                vs.borderLeft ? { borderLeftWidth: 3, borderLeftColor: vs.borderLeft } : null,
              ]}
            >
              {variant === 'steps' ? (
                <View style={styles.stepRow}>
                  <View style={[styles.stepNum, { backgroundColor: vs.accentColor }]}>
                    <Text style={styles.stepNumText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.itemText}>{item}</Text>
                </View>
              ) : variant === 'default' ? (
                <View style={styles.chipRow}>
                  <View style={[styles.bullet, { backgroundColor: vs.accentColor }]} />
                  <Text style={styles.itemText}>{item}</Text>
                </View>
              ) : (
                <View style={styles.chipRow}>
                  <Feather
                    name={variant === 'safety' ? 'alert-triangle' : 'star'}
                    size={13}
                    color={vs.accentColor}
                    style={styles.variantIcon}
                  />
                  <Text style={styles.itemText}>{item}</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginLeft: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  count: {
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: 10,
    gap: 6,
    flexDirection: 'column',
  },
  item: {
    borderRadius: 6,
    padding: 10,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    flexShrink: 0,
  },
  variantIcon: {
    marginTop: 2,
    flexShrink: 0,
  },
  itemText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
    flex: 1,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
});
