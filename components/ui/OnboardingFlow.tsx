import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Strings } from '@/constants/strings';
import { useTheme } from '@/hooks/useTheme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface OnboardingFlowProps {
  onComplete: () => void;
}

interface OnboardingPage {
  id: number;
  step: string;
  title: string;
  subtitle: string;
  description: string;
}

const onboardingPages: OnboardingPage[] = [
  {
    id: 1,
    step: '01',
    title: 'ፈለገ መዝሙራት',
    subtitle: 'በፈለገ ብርሃን ሰንበት ትምህርት ቤት የቀረበ \n ከ600 በላይ መዝሙራትን በአንድ ላይ ሰብስቦ የያዘ የመዝሙር መተግበሪያ',
    description: '',
  },
  {
    id: 2,
    step: '02',
    title: 'በምድብ የተደራጁ',
    subtitle: 'በደብሩ ንግሶች መሰረት በ16 ምድቦች የተዋቀር እንዲሁም እርሶ የወደዷቸውን መዝሙራት በተወዳጆች ስር ማስቀመጥ ይችላሉ',
    description: '',
  },
  {
    id: 3,
    step: '03',
    title: 'የግል መዝሙራት',
    subtitle: 'በመተግበሪያው ላይ የማይገኙ መዝሙራትን ራስዎ ማስገባት እና ማስቀመጥ ይችላሉ',
    description: '',
  },
  {
    id: 4,
    step: '04',
    title: 'ከመስመር ውጭ',
    subtitle: 'ያለ ምንም የኢንተርኔት አገልግሎት መዝሙራትን ግጥሞችን ማግኘት ይችላሉ',
    description: '',
  }
];

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [currentPage, setCurrentPage] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentPage < onboardingPages.length - 1) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      scrollViewRef.current?.scrollTo({
        x: nextPage * screenWidth,
        animated: true
      });
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      scrollViewRef.current?.scrollTo({
        x: prevPage * screenWidth,
        animated: true
      });
    }
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const page = Math.round(offsetX / screenWidth);
    if (page !== currentPage) {
      setCurrentPage(page);
    }
  };

  const gradientUnderline = isDark
    ? (['#60a5fa', '#93c5fd', '#818cf8'] as const)
    : (['#1531d1', '#3b82f6', '#60a5fa'] as const);

  const buttonGradient = isDark
    ? (['#2563eb', '#1d4ed8'] as const)
    : (['#1531d1', '#2563eb'] as const);

  const renderPage = (page: OnboardingPage, index: number) => {
    const opacity = scrollX.interpolate({
      inputRange: [
        (index - 1) * screenWidth,
        index * screenWidth,
        (index + 1) * screenWidth,
      ],
      outputRange: [0, 1, 0],
      extrapolate: 'clamp',
    });

    const scale = scrollX.interpolate({
      inputRange: [
        (index - 1) * screenWidth,
        index * screenWidth,
        (index + 1) * screenWidth,
      ],
      outputRange: [0.92, 1, 0.92],
      extrapolate: 'clamp',
    });

    const translateX = scrollX.interpolate({
      inputRange: [
        (index - 1) * screenWidth,
        index * screenWidth,
        (index + 1) * screenWidth,
      ],
      outputRange: [screenWidth * 0.22, 0, -screenWidth * 0.22],
      extrapolate: 'clamp',
    });

    return (
      <View key={page.id} style={styles.page}>
        <Animated.View
          style={[
            styles.pageContent,
            {
              paddingTop: insets.top + 40,
              paddingBottom: insets.bottom + 120,
              opacity,
              transform: [
                { scale },
                { translateX }
              ]
            }
          ]}
        >
          {/* Elegant Step Badge Pill */}
          <View
            style={[
              styles.stepBadge,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(21, 49, 209, 0.08)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(21, 49, 209, 0.16)',
              },
            ]}
          >
            <Text
              style={[
                styles.stepText,
                { color: isDark ? '#93c5fd' : '#1531d1' },
              ]}
            >
              {page.step}
            </Text>
          </View>

          {/* Text Content */}
          <View style={styles.textContainer}>
            <Text style={[styles.pageTitle, { color: colors.headerText }]}>
              {page.title}
            </Text>

            {/* Signature Gradient Underline */}
            <LinearGradient
              colors={gradientUnderline}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.underline}
            />

            <Text style={[styles.pageSubtitle, { color: isDark ? '#93c5fd' : '#2563eb' }]}>
              {page.subtitle}
            </Text>

            <Text
              style={[
                styles.pageDescription,
                {
                  color: isDark ? 'rgba(255, 255, 255, 0.78)' : '#475569',
                },
              ]}
            >
              {page.description}
            </Text>
          </View>
        </Animated.View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* App Theme Gradient Background */}
      <LinearGradient
        colors={colors.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Animated.ScrollView
        ref={scrollViewRef as any}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: true,
            listener: (event: any) => handleScroll(event)
          }
        )}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {onboardingPages.map(renderPage)}
      </Animated.ScrollView>

      {/* Static Bottom Controls */}
      <View
        pointerEvents="box-none"
        style={[styles.bottomContainer, { paddingBottom: insets.bottom + 20 }]}
      >
        {/* Page Indicators */}
        <View style={styles.indicatorContainer}>
          {onboardingPages.map((_, i) => {
            const isActive = i === currentPage;
            return isActive ? (
              <LinearGradient
                key={i}
                colors={gradientUnderline}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.indicator, styles.indicatorActive]}
              />
            ) : (
              <View
                key={i}
                style={[
                  styles.indicator,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255, 255, 255, 0.2)'
                      : 'rgba(21, 49, 209, 0.18)',
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Navigation Buttons */}
        <View style={styles.navigationContainer}>
          <TouchableOpacity
            onPress={handlePrevious}
            style={[
              styles.navButton,
              styles.prevButton,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(21, 49, 209, 0.06)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(21, 49, 209, 0.16)',
                opacity: currentPage === 0 ? 0.3 : 1,
              },
            ]}
            disabled={currentPage === 0}
          >
            <MaterialIcons
              name="chevron-left"
              size={22}
              color={isDark ? '#FFFFFF' : '#1531d1'}
            />
            <Text
              style={[
                styles.prevButtonText,
                { color: isDark ? '#FFFFFF' : '#1531d1' },
              ]}
            >
              {Strings.onboarding.previous}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNext}
            activeOpacity={0.85}
            style={styles.nextButtonWrapper}
          >
            <LinearGradient
              colors={buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>
                {currentPage === onboardingPages.length - 1
                  ? Strings.onboarding.getStarted
                  : Strings.onboarding.next}
              </Text>
              <MaterialIcons
                name={currentPage === onboardingPages.length - 1 ? 'check' : 'chevron-right'}
                size={22}
                color="#FFFFFF"
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* Skip Button */}
      <TouchableOpacity
        style={[styles.skipButton, { top: insets.top + 12 }]}
        onPress={onComplete}
        activeOpacity={0.8}
      >
        <BlurView
          intensity={isDark ? 30 : 50}
          tint={isDark ? 'dark' : 'light'}
          style={[
            styles.skipButtonBlur,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.07)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(21, 49, 209, 0.16)',
            },
          ]}
        >
          <Text
            style={[
              styles.skipButtonText,
              { color: isDark ? '#93c5fd' : '#1531d1' },
            ]}
          >
            {Strings.onboarding.skip}
          </Text>
        </BlurView>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  scrollView: {
    flex: 1,
  },
  page: {
    width: screenWidth,
    flex: 1,
  },
  pageContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  stepBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 26,
  },
  stepText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  pageTitle: {
    fontSize: screenHeight < 700 ? 28 : 34,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  underline: {
    height: 3,
    width: 52,
    borderRadius: 1.5,
    marginTop: 10,
    marginBottom: 12,
  },
  pageSubtitle: {
    fontSize: screenHeight < 700 ? 15 : 17,
    textAlign: 'center',
    marginBottom: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  pageDescription: {
    fontSize: screenHeight < 700 ? 14 : 16,
    textAlign: 'center',
    lineHeight: screenHeight < 700 ? 22 : 25,
    maxWidth: 320,
    letterSpacing: 0.2,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  indicatorActive: {
    width: 26,
    height: 8,
    borderRadius: 4,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 105,
    justifyContent: 'center',
    borderWidth: 1,
  },
  prevButton: {},
  prevButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 3,
  },
  nextButtonWrapper: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#1531d1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 12,
    minWidth: 125,
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
    marginHorizontal: 4,
  },
  skipButton: {
    position: 'absolute',
    right: 18,
    zIndex: 20,
  },
  skipButtonBlur: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  skipButtonText: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});