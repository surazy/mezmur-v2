import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';

interface WelcomeSplashProps {
  onComplete?: () => void;
}

export default function WelcomeSplash({ onComplete = () => { } }: WelcomeSplashProps) {
  const { colors, isDark } = useTheme();

  // Staggered entrance animations
  const logoScale = useRef(new Animated.Value(0.78)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoFloat = useRef(new Animated.Value(1)).current;

  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(14)).current;

  const underlineScaleX = useRef(new Animated.Value(0)).current;

  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleTranslateY = useRef(new Animated.Value(10)).current;

  // Exit animations
  const exitOpacity = useRef(new Animated.Value(1)).current;
  const exitScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 1. Logo entrance (scale + fade)
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 42,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Subtle gentle breathing float on the logo while on screen
      Animated.loop(
        Animated.sequence([
          Animated.timing(logoFloat, {
            toValue: 1.025,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(logoFloat, {
            toValue: 1.0,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    });

    // 2. Title entrance (slight slide up + fade)
    Animated.parallel([
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 500,
        delay: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(titleTranslateY, {
        toValue: 0,
        duration: 500,
        delay: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 3. Signature Gradient Underline expands from center
    Animated.spring(underlineScaleX, {
      toValue: 1,
      friction: 5,
      tension: 48,
      delay: 380,
      useNativeDriver: true,
    }).start();

    // 4. Subtitle entrance
    Animated.parallel([
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 480,
        delay: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(subtitleTranslateY, {
        toValue: 0,
        duration: 480,
        delay: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // 5. Smooth exit transition at 2.3 seconds
    const exitTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(exitOpacity, {
          toValue: 0,
          duration: 420,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(exitScale, {
          toValue: 1.03,
          duration: 420,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        onComplete();
      });
    }, 2300);

    return () => clearTimeout(exitTimer);
  }, []);

  const logoBorderGradient = isDark
    ? (['#60a5fa', '#1531d1', '#38bdf8'] as const)
    : (['#1531d1', '#3b82f6', '#93c5fd'] as const);

  const underlineGradient = isDark
    ? (['#60a5fa', '#93c5fd', '#818cf8'] as const)
    : (['#1531d1', '#3b82f6', '#60a5fa'] as const);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: exitOpacity,
        },
      ]}
    >
      {/* App Color Theme Gradient Background */}
      <LinearGradient
        colors={colors.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        style={[
          styles.content,
          {
            transform: [{ scale: exitScale }],
          },
        ]}
      >
        {/* Animated Clean Circular Logo with Subtle Gradient Rim */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              shadowColor: isDark ? '#60a5fa' : '#1531d1',
              shadowOpacity: isDark ? 0.3 : 0.15,
              opacity: logoOpacity,
              transform: [
                { scale: logoScale },
                { scale: logoFloat },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={logoBorderGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoBorder}
          >
            <View
              style={[
                styles.logoInnerFrame,
                {
                  backgroundColor: isDark ? '#0c173d' : '#FFFFFF',
                },
              ]}
            >
              <Image
                source={require('@/assets/images/iconer.png')}
                style={styles.logo}
                resizeMode="cover"
              />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Animated Title */}
        <Animated.Text
          style={[
            styles.title,
            {
              color: colors.headerText,
              opacity: titleOpacity,
              transform: [{ translateY: titleTranslateY }],
            },
          ]}
        >
          ፈለገ መዝሙራት
        </Animated.Text>

        {/* Animated Signature Gradient Underline */}
        <Animated.View
          style={[
            styles.underlineWrapper,
            {
              transform: [{ scaleX: underlineScaleX }],
            },
          ]}
        >
          <LinearGradient
            colors={underlineGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.underline}
          />
        </Animated.View>

        {/* Animated Subtitle */}
        <Animated.Text
          style={[
            styles.subtitle,
            {
              color: colors.headerTextSecondary,
              opacity: subtitleOpacity,
              transform: [{ translateY: subtitleTranslateY }],
            },
          ]}
        >
          ፈለገ ብርሃን ሰንበት ትምሕርት ቤት
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 99999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoContainer: {
    marginBottom: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 6,
  },
  logoBorder: {
    padding: 2.5,
    borderRadius: 64,
  },
  logoInnerFrame: {
    borderRadius: 61,
    overflow: 'hidden',
  },
  logo: {
    width: 118,
    height: 118,
    borderRadius: 59,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  underlineWrapper: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 10,
  },
  underline: {
    height: 2.5,
    width: 48,
    borderRadius: 1.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    letterSpacing: 0.4,
  },
});



