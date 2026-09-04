import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Text,
  ImageBackground,
  Dimensions,
  Platform,
  Easing,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import CategoryGrid from '@/components/ui/CategoryGrid';
import SearchOverlay from '@/components/ui/SearchOverlay';
import { CategoryInfo, Mezmur } from '@/types';

const { height, width } = Dimensions.get('window');
const HEADER_MAX_HEIGHT = height * 0.28;
const HEADER_MIN_HEIGHT = 100;
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

export default function HomePage() {
  const { colors, isDark } = useTheme();
  const { syncing, syncMezmurs } = useMezmur();
  const insets = useSafeAreaInsets();
  const [showSearch, setShowSearch] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (syncing) {
      spinAnim.setValue(0);
      animation = Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      animation.start();
    } else {
      spinAnim.setValue(0);
    }
    return () => {
      if (animation) animation.stop();
    };
  }, [syncing]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleCategoryPress = (category: CategoryInfo) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id, name: category.name },
    });
  };

  const handleMezmurPress = (mezmur: Mezmur) => {
    router.push({
      pathname: '/mezmur/[id]',
      params: { id: mezmur.id },
    });
  };

  const handleSync = () => {
    if (!syncing) syncMezmurs();
  };

  // Header animations
  const headerHeight = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: 'clamp',
  });

  const titleScale = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0.7],
    extrapolate: 'clamp',
  });

  const titleTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [0, -10],
    extrapolate: 'clamp',
  });

  // Move text horizontally from center → left
  const titleTranslateX = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [0, -width / 3], // move to left on collapse
    extrapolate: 'clamp',
  });

  const subtitleOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE / 2, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0.4, 0],
    extrapolate: 'clamp',
  });

  // Fade from image to solid background color
  const fadeToColor = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const titleColor = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: ['#FFFFFF', isDark ? '#FFFFFF' : colors.headerText],
    extrapolate: 'clamp',
  });

  const heroBlendOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Collapsing Header */}
      <Animated.View style={[styles.header, { height: headerHeight }]}>
        <ImageBackground
          source={require('@/assets/images/categories/headerfinal.png')}
          style={styles.imageBackground}
          resizeMode="cover"
          resizeMethod="resize"
        >
          {/* Bluish gradient ambient overlay */}
          <LinearGradient
            colors={
              isDark
                ? ['rgba(22, 42, 107, 0.65)', 'rgba(12, 23, 61, 0.3)', 'transparent', colors.background]
                : ['rgba(203, 224, 255, 0.6)', 'rgba(232, 242, 255, 0.25)', 'transparent', colors.background]
            }
            locations={[0, 0.35, 0.65, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          {/* Smoky Frosted Fade Overlay - seamlessly dissolves to 0 opacity at the bottom edge */}
          <Animated.View
            style={[
              styles.fadeOverlay,
              { opacity: fadeToColor },
            ]}
          >
            <LinearGradient
              colors={
                isDark
                  ? [
                      '#162a6b',
                      'rgba(18, 34, 90, 0.95)',
                      'rgba(14, 26, 72, 0.72)',
                      'rgba(10, 18, 52, 0.35)',
                      'rgba(0, 0, 0, 0)',
                    ]
                  : [
                      '#cbe0ff',
                      'rgba(203, 224, 255, 0.95)',
                      'rgba(218, 234, 255, 0.72)',
                      'rgba(235, 244, 255, 0.35)',
                      'rgba(255, 255, 255, 0)',
                    ]
              }
              locations={[0, 0.4, 0.68, 0.88, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          {/* Bottom smoky blend on hero image (fades out as you scroll) */}
          <Animated.View
            style={[
              styles.bottomBlend,
              { opacity: heroBlendOpacity },
            ]}
            pointerEvents="none"
          >
            <LinearGradient
              colors={['transparent', isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.55)', colors.background]}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          {/* Animated text container */}
          <View style={styles.overlay}>
            <Animated.View
              style={[
                styles.textContainer,
                {
                  transform: [
                    { scale: titleScale },
                    { translateY: titleTranslateY },
                    { translateX: titleTranslateX },
                  ],
                },
              ]}
            >
              <Animated.Text
                style={[
                  styles.headerTitle,
                  { color: titleColor },
                ]}
              >
                ፈለገ መዝሙራት
              </Animated.Text>
              <Animated.Text
                style={[styles.headerSubtitle, { opacity: subtitleOpacity }]}
              >
                
              </Animated.Text>
            </Animated.View>
          </View>
        </ImageBackground>

        {/* Floating buttons */}
        <View style={[styles.headerActions, { top: insets.top + 8 }]}>
          <TouchableOpacity
            style={[
              styles.headerButton,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(21, 49, 209, 0.12)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(21, 49, 209, 0.22)',
              }
            ]}
            onPress={handleSync}
            disabled={syncing}
            activeOpacity={0.7}
          >
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <MaterialIcons
                name="refresh"
                size={22}
                color={isDark ? '#FFFFFF' : colors.headerButtonColor}
              />
            </Animated.View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.headerButton,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(21, 49, 209, 0.12)',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(21, 49, 209, 0.22)',
              }
            ]}
            onPress={() => setShowSearch(true)}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="search"
              size={22}
              color={isDark ? '#FFFFFF' : colors.headerButtonColor}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Scroll Content */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingTop: HEADER_MAX_HEIGHT, paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        <CategoryGrid onCategoryPress={handleCategoryPress} />
      </Animated.ScrollView>

      <SearchOverlay
        visible={showSearch}
        onClose={() => setShowSearch(false)}
        onMezmurPress={handleMezmurPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    zIndex: 2,
  },
  imageBackground: { flex: 1 },
  fadeOverlay: {
    ...StyleSheet.absoluteFill,
  },
  bottomBlend: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center', // starts centered
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: -40,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  headerActions: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    gap: 10,
    zIndex: 3,
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  scrollView: { flex: 1 },
});
