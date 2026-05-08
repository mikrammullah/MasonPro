import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { useTranslation } from 'react-i18next';

import { Colors } from '../constants/colors';
import { QUICK_QUESTIONS } from '../constants/tasks';
import { useChat } from '../hooks/useChat';
import { ChatBubble, TypingIndicator } from '../components/ChatBubble';
import { ChatMessage } from '../types';

export const AskAIScreen: React.FC = () => {
  const { t } = useTranslation();
  const { messages, isTyping, error, loadHistory, sendMessage, clearChat } = useChat();
  const [inputText, setInputText] = useState('');
  const [pendingImageUri, setPendingImageUri] = useState<string | null>(null);
  const [pendingImageBase64, setPendingImageBase64] = useState<string | null>(null);
  const [pendingImageMime, setPendingImageMime] = useState<string>('image/jpeg');
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, isTyping]);

  // ─── Photo ────────────────────────────────────────────────────────────────

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo library access in Settings.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPendingImageUri(asset.uri);
      setPendingImageBase64(asset.base64 ?? null);
      setPendingImageMime(asset.mimeType ?? 'image/jpeg');
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access in Settings.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      base64: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPendingImageUri(asset.uri);
      setPendingImageBase64(asset.base64 ?? null);
      setPendingImageMime(asset.mimeType ?? 'image/jpeg');
    }
  };

  const clearPendingImage = () => {
    setPendingImageUri(null);
    setPendingImageBase64(null);
  };

  // ─── Voice ────────────────────────────────────────────────────────────────

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Microphone access required for voice recording.');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      setRecording(rec);
      setIsRecording(true);
    } catch {
      Alert.alert('Error', 'Could not start recording.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    setRecording(null);
    // Voice transcription would require a Speech-to-Text API.
    // For now, notify the user.
    Alert.alert(
      'Voice Recorded',
      'Voice-to-text requires a transcription service. Type your question to send.',
    );
  };

  // ─── Send ─────────────────────────────────────────────────────────────────

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text && !pendingImageBase64) return;
    setInputText('');
    await sendMessage(
      text || 'What do you see in this image?',
      pendingImageBase64 ?? undefined,
      pendingImageMime,
      pendingImageUri ?? undefined,
    );
    clearPendingImage();
  };

  const handleQuickQuestion = (q: string) => {
    setInputText(q);
  };

  const handleClearChat = () => {
    Alert.alert(
      t('askAI.clearChat'),
      'This will delete the entire conversation.',
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.clear'), style: 'destructive', onPress: clearChat },
      ],
    );
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  const renderItem = ({ item }: { item: ChatMessage }) => <ChatBubble message={item} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('askAI.title')}</Text>
          <Text style={styles.subtitle}>{t('askAI.subtitle')}</Text>
        </View>
        {messages.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={handleClearChat}
            accessibilityRole="button"
            accessibilityLabel="Clear chat history"
          >
            <Feather name="trash-2" size={17} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Messages or empty state */}
        {messages.length === 0 && !isTyping ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Feather name="message-circle" size={36} color={Colors.primary} />
            </View>
            <Text style={styles.emptyText}>{t('askAI.emptyState')}</Text>

            {/* Quick questions */}
            <Text style={styles.quickLabel}>{t('askAI.quickQuestions')}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickScroll}
            >
              {QUICK_QUESTIONS.map((q, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.quickChip}
                  onPress={() => handleQuickQuestion(q)}
                  accessibilityRole="button"
                  accessibilityLabel={q}
                >
                  <Text style={styles.quickChipText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={isTyping ? <TypingIndicator /> : null}
          />
        )}

        {/* Error banner */}
        {error && (
          <View style={styles.errorBanner}>
            <Feather name="alert-circle" size={14} color={Colors.danger} />
            <Text style={styles.errorText}>{t('askAI.errorMessage')}</Text>
          </View>
        )}

        {/* Pending image preview */}
        {pendingImageUri && (
          <View style={styles.imagePreviewBar}>
            <Feather name="image" size={16} color={Colors.primary} />
            <Text style={styles.imagePreviewText}>Photo attached</Text>
            <TouchableOpacity onPress={clearPendingImage} accessibilityLabel="Remove photo">
              <Feather name="x-circle" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity
            style={styles.mediaBtn}
            onPress={handlePickImage}
            accessibilityRole="button"
            accessibilityLabel={t('askAI.addPhoto')}
          >
            <Feather name="image" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.mediaBtn}
            onPress={handleTakePhoto}
            accessibilityRole="button"
            accessibilityLabel="Take photo"
          >
            <Feather name="camera" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.mediaBtn, isRecording && styles.recordingBtn]}
            onPress={isRecording ? stopRecording : startRecording}
            accessibilityRole="button"
            accessibilityLabel={isRecording ? 'Stop recording' : t('askAI.recordVoice')}
          >
            <Feather
              name={isRecording ? 'mic-off' : 'mic'}
              size={20}
              color={isRecording ? Colors.danger : Colors.textSecondary}
            />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder={isRecording ? t('askAI.recording') : t('askAI.placeholder')}
            placeholderTextColor={Colors.textTertiary}
            multiline
            maxLength={500}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            accessibilityLabel="Message input"
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              (!inputText.trim() && !pendingImageBase64) && styles.sendBtnDisabled,
            ]}
            onPress={handleSend}
            disabled={(!inputText.trim() && !pendingImageBase64) || isTyping}
            accessibilityRole="button"
            accessibilityLabel={t('common.send')}
          >
            {isTyping ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Feather name="send" size={18} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  title: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  subtitle: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textTertiary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  quickScroll: { gap: 8, paddingRight: 16 },
  quickChip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    maxWidth: 260,
  },
  quickChipText: { fontSize: 13, color: Colors.textPrimary },
  messageList: { paddingVertical: 16, paddingBottom: 8 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FEF2F2',
  },
  errorText: { fontSize: 13, color: Colors.danger, flex: 1 },
  imagePreviewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.primaryLight,
  },
  imagePreviewText: { flex: 1, fontSize: 13, color: Colors.primaryDark, fontWeight: '600' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: 6,
  },
  mediaBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceAlt,
  },
  recordingBtn: { backgroundColor: '#FEE2E2' },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 110,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 20,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: Colors.borderStrong },
});
