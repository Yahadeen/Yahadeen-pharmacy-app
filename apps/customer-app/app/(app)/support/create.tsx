import React, { useState } from 'react';
import { View, StyleSheet, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useToast } from '@/src/state/ToastProvider';
import { supabase } from '@/src/lib/supabase';
import { type SupportTicketCategory } from '@pharmago/shared';
import { useTheme } from '@/src/theme';
import { Screen, ScreenHeader } from '@/src/components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'general_chat', label: 'Pharmacy Chat & Advice' },
  { value: 'product_issue', label: 'Medicine Availability' },
  { value: 'order_issue', label: 'Order Inquiry' },
  { value: 'delivery_issue', label: 'Delivery Query' },
  { value: 'other', label: 'General Inquiry' },
];

export default function CreateSupportTicketScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const toast = useToast();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<string>('general_chat');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim()) {
      toast.error('Please enter a subject or message');
      return;
    }

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/support/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          order_id: orderId || null,
          subject: subject.trim(),
          category,
          description: description.trim() || subject.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.show('Message sent to pharmacy branch successfully');
        if (data.ticket?.id) {
          router.replace(`/(app)/support/${data.ticket.id}`);
        } else {
          router.replace('/(app)/support');
        }
      } else {
        toast.error(data.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error creating ticket:', error);
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.gutter}>
        <ScreenHeader
          title="Direct Pharmacy Chat"
          subtitle="Message your assigned Yahadeen Pharmacy branch"
          onBack={() => router.back()}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom + 24, 32) }]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Category</Text>
        <View style={styles.categoriesContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.value}
              style={[
                styles.categoryButton,
                category === cat.value
                  ? { backgroundColor: colors.primary, borderColor: colors.primary }
                  : { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={() => setCategory(cat.value)}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === cat.value ? { color: colors.onPrimary } : { color: colors.text },
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Subject / Topic</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
          placeholder="e.g. Inquiring about Amoxil 500mg availability"
          placeholderTextColor={colors.faintText}
          value={subject}
          onChangeText={setSubject}
          maxLength={100}
        />

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Message Details</Text>
        <TextInput
          style={[
            styles.input,
            styles.textArea,
            { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
          ]}
          placeholder="Describe what you need or ask your questions here..."
          placeholderTextColor={colors.faintText}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={5}
          maxLength={1000}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: colors.primary },
            (!subject.trim() || loading) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!subject.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Send Message to Pharmacy</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gutter: { paddingHorizontal: 20, paddingTop: 8 },
  scrollContent: { paddingHorizontal: 20 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 16,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    borderWidth: 1,
  },
  textArea: {
    height: 110,
  },
  submitButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
