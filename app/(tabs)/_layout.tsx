import React, { useRef, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Animated, Platform, View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { Strings } from '@/constants/strings';

function TabIcon({ name, color, focused }: any) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1.18 : 1,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }).start();
  }, [focused]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <MaterialIcons name={name} size={26} color={color} />
    </Animated.View>
  );
}

export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const activeTintColor = isDark ? '#60a5fa' : '#1531d1';
  const inactiveTintColor = isDark ? '#A0AEC0' : '#64748B';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Tabs
        screenOptions={{
          headerShown: false,

          // Frosted glass background with subtle theme gradient
          tabBarBackground: () => (
            <View style={[StyleSheet.absoluteFill, { borderRadius: 24, overflow: 'hidden' }]} pointerEvents="none">
              <BlurView
                intensity={Platform.OS === 'ios' ? 85 : 95}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
              <LinearGradient
                colors={
                  isDark
                    ? ['rgba(18, 24, 48, 0.9)', 'rgba(10, 14, 28, 0.95)']
                    : ['rgba(255, 255, 255, 0.94)', 'rgba(238, 245, 255, 0.97)']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </View>
          ),

          // Floating frosted bar styling
          tabBarStyle: {
            position: 'absolute',
            bottom: Math.max(insets.bottom, 10) + 6,
            left: 20,
            right: 20,
            height: 64,
            backgroundColor: 'transparent',
            borderRadius: 24,
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(21, 49, 209, 0.12)',
            overflow: 'hidden',

            // Floating soft shadow
            shadowColor: '#000',
            shadowOpacity: isDark ? 0.4 : 0.1,
            shadowOffset: { width: 0, height: 6 },
            shadowRadius: 16,
            elevation: 10,

            paddingBottom: Platform.OS === 'ios' ? 8 : 6,
            paddingTop: 6,
          },

          tabBarActiveTintColor: activeTintColor,
          tabBarInactiveTintColor: inactiveTintColor,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarIconStyle: {
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: Strings.tabs.mezmurs,
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name="music-note"
                color={color}
                focused={focused}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="favorites"
          options={{
            title: Strings.tabs.favorites,
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name="favorite"
                color={color}
                focused={focused}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="manage"
          options={{
            title: Strings.tabs.manage,
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name="settings"
                color={color}
                focused={focused}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}
