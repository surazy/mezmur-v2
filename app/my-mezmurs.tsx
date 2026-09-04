import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import MezmurListItem from '@/components/ui/MezmurListItem';
import { Mezmur } from '@/types';

export default function MyMezmurasPage() {
  const { colors, isDark } = useTheme();
  const { userMezmurs, deleteUserMezmur } = useMezmur();
  const insets = useSafeAreaInsets();

  const showWebAlert = (title: string, message: string, buttons?: any[]) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`${title}\n\n${message}`);
      if (confirmed && buttons?.[1]?.onPress) {
        buttons[1].onPress();
      }
    } else {
      Alert.alert(title, message, buttons);
    }
  };

  const handleMezmurPress = (mezmur: Mezmur) => {
    router.push({
      pathname: '/mezmur/[id]',
      params: { id: mezmur.id }
    });
  };

  const handleDeleteMezmur = (mezmur: Mezmur) => {
    showWebAlert(
      'Delete Mezmur',
      `Are you sure you want to delete "${mezmur.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteUserMezmur(mezmur.id)
        }
      ]
    );
  };

  const renderMezmur = ({ item, index }: { item: Mezmur; index: number }) => (
    <View style={styles.mezmurContainer}>
      <MezmurListItem
        mezmur={item}
        number={index + 1}
        onPress={() => handleMezmurPress(item)}
      />
      <TouchableOpacity
        style={[
          styles.deleteButton,
          {
            backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)',
            borderColor: isDark ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.2)',
          }
        ]}
        onPress={() => handleDeleteMezmur(item)}
        activeOpacity={0.7}
      >
        <MaterialIcons name="delete-outline" size={20} color={isDark ? '#f87171' : '#dc2626'} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Seamless Blending Gradient Header */}
      <LinearGradient
        colors={colors.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.header, {
          paddingTop: insets.top + 6,
        }]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={22} color={colors.headerButtonColor} />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.headerText }]}>My Mezmurs</Text>
            <Text style={[styles.headerSubtitle, { color: colors.headerTextSecondary }]}>
              {userMezmurs.length} personal mezmurs
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push('/add-mezmur')}
              style={[styles.actionButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
              activeOpacity={0.7}
            >
              <MaterialIcons name="add" size={22} color={colors.headerButtonColor} />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Content */}
      <FlatList
        data={userMezmurs}
        renderItem={renderMezmur}
        keyExtractor={(item) => item.id}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="music-note" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              No personal mezmurs yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              Create your first mezmur using the "Add New Mezmur" button
            </Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/add-mezmur')}
            >
              <MaterialIcons name="add" size={24} color="white" />
              <Text style={styles.addButtonText}>Add New Mezmur</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  modeBar: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  modeText: {
    color: 'white',
    fontSize: 14,
    fontStyle: 'italic',
  },
  list: {
    flex: 1,
  },
  mezmurContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});