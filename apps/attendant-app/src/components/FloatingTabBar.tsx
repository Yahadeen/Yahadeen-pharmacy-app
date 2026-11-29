/**
 * Compact Telegram-style floating tab bar for the attendant app: a very compact,
 * closely packed pill centered at the bottom of the screen. Inactive tabs are compact
 * icon-only pills, and the active tab smoothly expands into a brand-colored pill with its icon and title.
 */
import { Feather } from '@expo/vector-icons';
import { RADIUS, SPACE } from '@pharmago/shared';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/src/theme';

export type TabItem = {
  /** Must match the route file name in `app/(app)/(tabs)/`. */
  name: string;
  title: string;
  icon: keyof typeof Feather.glyphMap;
};

const SPRING = { damping: 22, stiffness: 240, mass: 0.6 } as const;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TabButton({
  item,
  focused,
  onPress,
  onLongPress,
}: {
  item: TabItem;
  focused: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}) {
  const { colors } = useTheme();
  const progress = useDerivedValue(() => withSpring(focused ? 1 : 0, SPRING), [focused]);

  const animatedStyle = useAnimatedStyle(() => {
    // Inactive width = 46px (icon only), active width expands to ~92px
    const width = 46 + progress.value * 46;
    return {
      width,
      backgroundColor: focused ? colors.primary : 'transparent',
    };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    maxWidth: progress.value * 65,
    marginLeft: progress.value * 4,
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={item.title}
      onPress={onPress}
      onLongPress={onLongPress}
      style={[styles.item, animatedStyle]}
    >
      <Feather name={item.icon} size={18} color={focused ? colors.onPrimary : colors.mutedText} />
      <Animated.Text
        numberOfLines={1}
        style={[styles.itemLabel, labelStyle, { color: colors.onPrimary }]}
      >
        {item.title}
      </Animated.Text>
    </AnimatedPressable>
  );
}

export function FloatingTabBar({
  state,
  navigation,
  tabs,
}: Pick<BottomTabBarProps, 'state' | 'navigation'> & { tabs: TabItem[] }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.barWrap, { bottom: insets.bottom > 0 ? insets.bottom : 12 }]}
    >
      <BlurView
        intensity={75}
        tint={colors.blurTint}
        style={[styles.bar, { borderColor: colors.glassBorder, shadowColor: colors.shadow }]}
      >
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]} />
        {state.routes.map((route, index) => {
          const item = tabs.find((t) => t.name === route.name);
          if (!item) return null;

          const focused = state.index === index;
          const press = () => {
            void Haptics.selectionAsync();
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            }
          };

          return (
            <TabButton key={route.key} item={item} focused={focused} onPress={press} />
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  barWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: RADIUS.pill,
    zIndex: 1,
  },
  itemLabel: { fontSize: 12, fontWeight: '800', overflow: 'hidden' },
});
