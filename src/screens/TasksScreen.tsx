import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { Task } from '../types';
import { TASKS } from '../constants/tasks';
import { Colors } from '../constants/colors';
import { TaskCard } from '../components/TaskCard';
import { WorkflowSection } from '../components/WorkflowSection';
import { useWorkflow } from '../hooks/useWorkflow';
import { cacheWorkflow } from '../services/storageService';

export const TasksScreen: React.FC = () => {
  const { t } = useTranslation();
  const { state, load, reset } = useWorkflow();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleTaskPress = (task: Task) => {
    setSelectedTask(task);
    setModalVisible(true);
    load(task.id, task.name);
  };

  const handleClose = () => {
    setModalVisible(false);
    reset();
    setSelectedTask(null);
  };

  const handleRefresh = () => {
    if (selectedTask) {
      load(selectedTask.id, selectedTask.name, true);
    }
  };

  const handleSaveOffline = async () => {
    if (state.status === 'success') {
      await cacheWorkflow(state.workflow);
      Alert.alert('Saved', `${selectedTask?.name} saved for offline use.`);
    }
  };

  const renderTask = ({ item, index }: { item: Task; index: number }) => (
    <View style={{ flex: 1, maxWidth: '50%' }}>
      <TaskCard task={item} onPress={handleTaskPress} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('tasks.title')}</Text>
          <Text style={styles.subtitle}>{t('tasks.subtitle')}</Text>
        </View>
      </View>

      {/* Task Grid */}
      <FlatList
        data={TASKS}
        renderItem={renderTask}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      />

      {/* Workflow Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleClose}
      >
        <SafeAreaView style={styles.modal} edges={['top', 'bottom']}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close workflow"
            >
              <Feather name="x" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>

            <Text style={styles.modalTitle} numberOfLines={1}>
              {selectedTask?.name ?? ''}
            </Text>

            <View style={styles.modalActions}>
              {state.status === 'success' && !state.fromCache && (
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={handleSaveOffline}
                  accessibilityRole="button"
                  accessibilityLabel="Save offline"
                >
                  <Feather name="download" size={18} color={Colors.primary} />
                </TouchableOpacity>
              )}
              {state.status === 'success' && (
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={handleRefresh}
                  accessibilityRole="button"
                  accessibilityLabel="Refresh workflow"
                >
                  <Feather name="refresh-cw" size={18} color={Colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Cache badge */}
          {state.status === 'success' && state.fromCache && (
            <View style={styles.cacheBadge}>
              <Feather name="wifi-off" size={12} color={Colors.primary} />
              <Text style={styles.cacheBadgeText}>{t('tasks.cachedBadge')}</Text>
            </View>
          )}

          {/* Content */}
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            {state.status === 'loading' && (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>{t('tasks.loadingWorkflow')}</Text>
              </View>
            )}

            {state.status === 'error' && (
              <View style={styles.errorBox}>
                <Feather name="wifi-off" size={32} color={Colors.textTertiary} />
                <Text style={styles.errorText}>{state.message}</Text>
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={handleRefresh}
                  accessibilityRole="button"
                >
                  <Text style={styles.retryBtnText}>{t('common.retry')}</Text>
                </TouchableOpacity>
              </View>
            )}

            {state.status === 'success' && (
              <>
                <WorkflowSection
                  title={t('tasks.materials')}
                  icon="package"
                  items={state.workflow.materials}
                  variant="default"
                />
                <WorkflowSection
                  title={t('tasks.tools')}
                  icon="tool"
                  items={state.workflow.tools}
                  variant="default"
                />
                <WorkflowSection
                  title={t('tasks.steps')}
                  icon="list"
                  items={state.workflow.steps}
                  variant="steps"
                />
                <WorkflowSection
                  title={t('tasks.tips')}
                  icon="star"
                  items={state.workflow.tips}
                  variant="tips"
                />
                <WorkflowSection
                  title={t('tasks.safety')}
                  icon="alert-triangle"
                  items={state.workflow.safety}
                  variant="safety"
                />
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  grid: {
    padding: 10,
  },
  // Modal
  modal: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modalTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cacheBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: Colors.primaryLight,
  },
  cacheBadgeText: {
    fontSize: 12,
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  modalScroll: { flex: 1 },
  modalContent: { padding: 16 },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  errorBox: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  errorText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  retryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
