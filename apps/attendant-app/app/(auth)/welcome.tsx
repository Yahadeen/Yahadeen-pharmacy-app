import { Feather } from '@expo/vector-icons';
import { BRAND, RADIUS, SPACE } from '@pharmago/shared';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/src/state/SessionProvider';

const FEATURES = [
  {
    icon: 'list',
    title: 'Order Queue',
    desc: 'Verify prescriptions & advance fulfillment steps',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.12)',
  },
  {
    icon: 'package',
    title: 'Stock Audit',
    desc: 'Monitor inventory levels & log batch movements',
    color: '#4ADE80',
    bg: 'rgba(74, 222, 128, 0.12)',
  },
  {
    icon: 'message-square',
    title: 'Live Support',
    desc: 'Chat directly with customers & delivery riders',
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.12)',
  },
] as const;

export default function Welcome() {
  const router = useRouter();
  const { wrongAppError } = useSession();

  return (
    <View style={styles.root}>
      {/* Deep Rich Gradient Background */}
      <LinearGradient
        colors={['#030712', '#081530', '#0B2554', '#051126']}
        locations={[0, 0.35, 0.75, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Glow Orbs */}
      <View style={styles.glowOrbTop} />
      <View style={styles.glowOrbBottom} />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Header Brand Badge */}
          <Animated.View entering={FadeIn.duration(450)} style={styles.header}>
            <View style={styles.logoFrame}>
              <Image
                source={require('../../assets/images/logo.png')}
                style={styles.logo}
                contentFit="contain"
              />
            </View>
            <View style={styles.brandTitleGroup}>
              <Text style={styles.brandName}>Yahadeen Pharm Go</Text>
              <View style={styles.staffTag}>
                <View style={styles.activeDot} />
                <Text style={styles.staffTagText}>Staff Operations Console</Text>
              </View>
            </View>
          </Animated.View>

          {/* Hero Headline */}
          <Animated.View entering={FadeInDown.delay(120).duration(500)} style={styles.hero}>
            <Text style={styles.title}>Pharmacy Counter & Queue Operations</Text>
            <Text style={styles.subtitle}>
              Streamline order fulfillment, verify digital prescriptions, audit stock in real time, and coordinate delivery.
            </Text>
          </Animated.View>

          {/* Error / Wrong App Warning if applicable */}
          {!!wrongAppError && (
            <Animated.View entering={FadeInDown.delay(160).duration(400)} style={styles.noticeBox}>
              <Feather name="alert-circle" size={18} color="#FCA5A5" />
              <Text style={styles.noticeText}>{wrongAppError}</Text>
            </Animated.View>
          )}

          {/* Interactive Live Queue Preview Card */}
          <Animated.View entering={FadeInUp.delay(200).duration(550)} style={styles.previewCard}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardHeaderLabel}>LIVE WORKSPACE PULSE</Text>
                <Text style={styles.cardHeaderTitle}>Fulfillment Counter</Text>
              </View>
              <View style={styles.livePill}>
                <View style={styles.livePulseDot} />
                <Text style={styles.livePillText}>Online</Text>
              </View>
            </View>

            {/* Metric Chips Row */}
            <View style={styles.metricsRow}>
              <View style={styles.metricChip}>
                <Text style={styles.metricValue}>7</Text>
                <Text style={styles.metricLabel}>Pending Queue</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricChip}>
                <Text style={styles.metricValue}>12m</Text>
                <Text style={styles.metricLabel}>Avg. Pack Time</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricChip}>
                <Text style={styles.metricValue}>100%</Text>
                <Text style={styles.metricLabel}>Rx Verified</Text>
              </View>
            </View>

            {/* Featured Active Order Item */}
            <View style={styles.activeOrderBox}>
              <View style={styles.orderIconCircle}>
                <Feather name="clock" size={18} color="#0036B6" />
              </View>
              <View style={styles.orderInfo}>
                <View style={styles.orderHeaderRow}>
                  <Text style={styles.orderCode}>Order #YD-410084</Text>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: '#10BF41' }}>NEW</Text>
                </View>
                <Text style={styles.orderDesc}>Amlodipine 5mg x2 · Prescription Attached</Text>
              </View>
              <Feather name="chevron-right" size={18} color="#94A3B8" />
            </View>
          </Animated.View>

          {/* Feature Highlights Grid */}
          <View style={styles.featureList}>
            {FEATURES.map((item, idx) => (
              <Animated.View
                key={item.title}
                entering={FadeInDown.delay(280 + idx * 80).duration(450)}
                style={styles.featureCard}
              >
                <View style={[styles.featureIconBox, { backgroundColor: item.bg }]}>
                  <Feather name={item.icon as any} size={20} color={item.color} />
                </View>
                <View style={styles.featureCopy}>
                  <Text style={styles.featureTitle}>{item.title}</Text>
                  <Text style={styles.featureDesc}>{item.desc}</Text>
                </View>
              </Animated.View>
            ))}
          </View>

          {/* Primary Action Buttons */}
          <Animated.View entering={FadeInUp.delay(500).duration(500)} style={styles.actionGroup}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(auth)/login')}
              style={({ pressed }) => [styles.btnPrimary, pressed && styles.btnPressed]}
            >
              <LinearGradient
                colors={['#FFFFFF', '#F1F5F9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.btnGradient}
              >
                <Text style={styles.btnPrimaryText}>Sign in to Workspace</Text>
                <View style={styles.btnIconBadge}>
                  <Feather name="arrow-right" size={16} color="#0036B6" />
                </View>
              </LinearGradient>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(auth)/signup' as any)}
              style={({ pressed }) => [styles.btnSecondary, pressed && styles.btnPressed]}
            >
              <Text style={styles.btnSecondaryText}>Staff Onboarding & Invitation</Text>
            </Pressable>
          </Animated.View>

          {/* Footer Disclaimer */}
          <Text style={styles.footerNote}>
            Restricted to authorized pharmacy personnel. Contact your administrator for access credentials.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#030712' },
  safe: { flex: 1 },

  glowOrbTop: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(0, 54, 182, 0.25)',
    filter: 'blur(50px)',
  },
  glowOrbBottom: {
    position: 'absolute',
    bottom: 40,
    left: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(16, 191, 65, 0.15)',
    filter: 'blur(60px)',
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: SPACE.xl,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.xl * 1.5,
    justifyContent: 'center',
  },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    marginBottom: SPACE.lg,
  },
  logoFrame: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  logo: { width: 40, height: 40 },
  brandTitleGroup: { flex: 1 },
  brandName: { fontSize: 18, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.3 },
  staffTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },
  staffTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  /* Hero */
  hero: { marginBottom: SPACE.xl },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: SPACE.sm,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
    color: '#94A3B8',
  },

  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    padding: SPACE.md,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: SPACE.lg,
  },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '700', color: '#FECDD3' },

  /* Preview Card */
  previewCard: {
    borderRadius: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    padding: SPACE.lg,
    marginBottom: SPACE.xl,
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACE.md,
  },
  cardHeaderLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  cardHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4ADE80',
  },
  livePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4ADE80',
  },

  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: SPACE.md,
    paddingHorizontal: SPACE.xs,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: SPACE.md,
  },
  metricChip: { alignItems: 'center', flex: 1 },
  metricValue: { fontSize: 18, fontWeight: '900', color: '#FFFFFF' },
  metricLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', marginTop: 2 },
  metricDivider: { width: 1, height: 24, backgroundColor: 'rgba(255, 255, 255, 0.1)' },

  activeOrderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: '#FFFFFF',
  },
  orderIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 54, 182, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderInfo: { flex: 1 },
  orderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderCode: { fontSize: 13, fontWeight: '800', color: '#0F172A' },
  orderDesc: { fontSize: 11, fontWeight: '600', color: '#64748B', marginTop: 2 },

  /* Features List */
  featureList: { gap: SPACE.sm, marginBottom: SPACE.xl },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    padding: SPACE.md,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  featureIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCopy: { flex: 1 },
  featureTitle: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  featureDesc: { fontSize: 12, fontWeight: '500', color: '#94A3B8', marginTop: 2 },

  /* Actions */
  actionGroup: { gap: SPACE.md, marginBottom: SPACE.lg },
  btnPrimary: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  btnGradient: {
    minHeight: 56,
    paddingHorizontal: SPACE.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.md,
  },
  btnPrimaryText: { fontSize: 16, fontWeight: '900', color: '#0F172A' },
  btnIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 54, 182, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  btnSecondary: {
    minHeight: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  btnSecondaryText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },

  btnPressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },

  footerNote: {
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    color: '#64748B',
  },
});
