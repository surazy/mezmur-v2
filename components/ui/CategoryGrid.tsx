import React, { useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  ImageBackground, 
  Pressable 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';
import { CategoryInfo } from '@/types';
import { CATEGORIES } from '@/constants/categories';
import { useMezmur } from '@/hooks/useMezmur';

interface CategoryGridProps {
  onCategoryPress: (category: CategoryInfo) => void;
}

interface CategoryCardProps {
  item: CategoryInfo;
  count: number;
  onPress: (category: CategoryInfo) => void;
  colors: any;
  isDark: boolean;
}

const CategoryCard = React.memo(({ item, count, onPress, colors, isDark }: CategoryCardProps) => {
  const animatedValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(animatedValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(animatedValue, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    onPress(item);
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      android_disableSound
      pressRetentionOffset={{ top: 20, left: 20, right: 20, bottom: 20 }} // Prevents accidental taps while scrolling
    >
      <Animated.View
        style={[
          styles.categoryCard,
          { 
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.06)',
            shadowColor: isDark ? colors.primary : '#000',
            elevation: isDark ? 8 : 4,
            transform: [{ scale: animatedValue }],
          }
        ]}
      >
        <ImageBackground
          source={item.image}
          resizeMode="cover"
          style={styles.backgroundImage}
          resizeMethod="resize"
        >
          <LinearGradient
            colors={
              isDark 
                ? ['rgba(0,0,0,0.2)', 'rgba(10, 20, 50, 0.65)', 'rgba(0,0,0,0.92)']
                : ['rgba(0,0,0,0.1)', 'rgba(16, 36, 130, 0.35)', 'rgba(0,0,0,0.85)']
            }
            style={styles.overlay}
          >
            <View style={styles.cardContent}>
              <Text 
                style={styles.categoryName}
                numberOfLines={2}
              >
                {item.name}
              </Text>

              <LinearGradient
                colors={isDark 
                  ? ['#60a5fa', '#93c5fd', '#bfdbfe', 'transparent'] 
                  : ['#38bdf8', '#60a5fa', '#93c5fd', 'transparent']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.categoryTitleUnderline}
              />
              <View style={styles.countBadge}>
                <Text style={styles.categoryCount}>
                  {count} መዝሙራት
                </Text>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Animated.View>
    </Pressable>
  );
});

export default function CategoryGrid({ onCategoryPress }: CategoryGridProps) {
  const { colors, isDark } = useTheme();
  const { getMezmursByCategory } = useMezmur();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {CATEGORIES.map((item) => {
        const count = getMezmursByCategory(item.id).length;
        return (
          <CategoryCard
            key={item.id}
            item={item}
            count={count}
            onPress={onCategoryPress}
            colors={colors}
            isDark={isDark}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingBottom: 32,
  },
  categoryCard: {
    height: 160,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  cardContent: {
    padding: 16,
  },
  categoryName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#93c5fd',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0, 0, 0, 0.95)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  categoryTitleUnderline: {
    height: 2.5,
    width: 42,
    borderRadius: 1.5,
    marginTop: 3,
    marginBottom: 8,
  },
  countBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  categoryCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
});
