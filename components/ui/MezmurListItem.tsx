import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import { Mezmur } from '@/types';

interface MezmurListItemProps {
  mezmur: Mezmur;
  onPress: () => void;
  showCheckbox?: boolean;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
  number?: number;
  showReorderControls?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export default function MezmurListItem({
  mezmur,
  onPress,
  showCheckbox = false,
  isSelected = false,
  onSelect,
  number,
  showReorderControls = false,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true
}: MezmurListItemProps) {
  const { colors, isDark } = useTheme();
  const { isFavorite } = useMezmur();
  const favorite = isFavorite(mezmur.id);

  const handleSelect = () => {
    onSelect?.(!isSelected);
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(21, 49, 209, 0.08)',
        }
      ]}
      onPress={showCheckbox ? handleSelect : onPress}
      activeOpacity={0.7}
    >
      {/* Ambient Gradient Glow */}
      <LinearGradient
        colors={isDark 
          ? ['rgba(37, 99, 235, 0.10)', 'rgba(99, 102, 241, 0.03)', 'transparent'] 
          : ['rgba(21, 49, 209, 0.06)', 'rgba(96, 165, 250, 0.02)', 'transparent']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0.85, y: 0.85 }}
        style={styles.cardGradient}
        pointerEvents="none"
      />

      {/* Number Badge */}
      {number !== undefined && (
        <LinearGradient
          colors={isDark ? ['#2563eb', '#1d4ed8'] : ['#1531d1', '#2563eb']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.numberBadge}
        >
          <Text style={styles.numberText}>
            {number}
          </Text>
        </LinearGradient>
      )}

      {showCheckbox && (
        <View style={[styles.checkbox, { marginLeft: number !== undefined ? 8 : 0 }]}>
          <MaterialIcons
            name={isSelected ? 'check-box' : 'check-box-outline-blank'}
            size={24}
            color={isSelected ? (isDark ? '#60a5fa' : colors.primary) : (isDark ? 'rgba(255, 255, 255, 0.4)' : colors.textSecondary)}
          />
        </View>
      )}

      <View style={[styles.content, { marginLeft: (number !== undefined || showCheckbox) ? 0 : 16 }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? '#93c5fd' : '#1531d1' }]} numberOfLines={2}>
            {mezmur.title}
          </Text>
          <View style={styles.indicators}>
            {mezmur.audio_url && (
              <MaterialIcons name="play-circle-outline" size={20} color={isDark ? '#60a5fa' : colors.primary} />
            )}
            {favorite && (
              <MaterialIcons name="favorite" size={18} color="#F59E0B" />
            )}
            {mezmur.isUserAdded && (
              <MaterialIcons name="person" size={18} color={isDark ? 'rgba(255, 255, 255, 0.6)' : colors.textSecondary} />
            )}
          </View>
        </View>

        {/* Gradient Accent Underline */}
        <LinearGradient
          colors={isDark 
            ? ['#60a5fa', '#93c5fd', '#bfdbfe', 'transparent'] 
            : ['#1531d1', '#3b82f6', '#93c5fd', 'transparent']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.titleGradientUnderline}
        />

        <Text style={[styles.description, { color: isDark ? 'rgba(255, 255, 255, 0.62)' : '#64748B' }]} numberOfLines={2}>
          {mezmur.first_line || mezmur.description}
        </Text>
      </View>

      {/* Reorder Controls */}
      {showReorderControls && (
        <View style={styles.reorderControls}>
          <TouchableOpacity
            style={[
              styles.reorderButton,
              {
                backgroundColor: canMoveUp
                  ? (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.08)')
                  : (isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)'),
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.12)',
              }
            ]}
            onPress={onMoveUp}
            disabled={!canMoveUp}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="keyboard-arrow-up"
              size={18}
              color={canMoveUp ? (isDark ? '#FFFFFF' : colors.primary) : (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)')}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.reorderButton,
              {
                backgroundColor: canMoveDown
                  ? (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.08)')
                  : (isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)'),
                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.12)',
              }
            ]}
            onPress={onMoveDown}
            disabled={!canMoveDown}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="keyboard-arrow-down"
              size={18}
              color={canMoveDown ? (isDark ? '#FFFFFF' : colors.primary) : (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)')}
            />
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 14,
    alignItems: 'flex-start',
    borderRadius: 16,
    marginHorizontal: 14,
    marginVertical: 5,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  numberBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  numberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.15,
    flex: 1,
    marginRight: 8,
    lineHeight: 22,
  },
  titleGradientUnderline: {
    height: 2,
    width: 36,
    borderRadius: 1,
    marginTop: 2,
    marginBottom: 5,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 12,
    fontWeight: '500',
  },
  reorderControls: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginLeft: 12,
  },
  reorderButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});