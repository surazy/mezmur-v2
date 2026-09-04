import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Strings } from '@/constants/strings';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import MezmurListItem from '@/components/ui/MezmurListItem';
import { Mezmur } from '@/types';
import { PDFService } from '@/services/pdfService';

export default function FavoritesPage() {
  const { colors, settings } = useTheme();
  const { mezmurs, userMezmurs, favorites, reorderFavorites } = useMezmur();
  const insets = useSafeAreaInsets();
  const [reorderMode, setReorderMode] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [exportingPDF, setExportingPDF] = useState(false);

  // Get actual mezmur objects from favorites list
  const favoriteMezmurs: Mezmur[] = favorites.map(favorite => {
    const allMezmurs = [...mezmurs, ...userMezmurs];
    return allMezmurs.find(m => m.id === favorite.mezmurId);
  }).filter(Boolean) as Mezmur[];

  // Deduplicate
  const uniqueFavoriteMezmurs = Array.from(new Set(favoriteMezmurs.map(m => m.id)))
    .map(id => favoriteMezmurs.find(m => m.id === id)!)
    .filter(Boolean);

  // Sort by most recently favorited - REMOVED to allow manual reordering
  // The order in 'favorites' array is the source of truth
  const sortedFavorites = uniqueFavoriteMezmurs;

  const handleMezmurPress = (mezmur: Mezmur) => {
    if (selectionMode) {
      toggleSelection(mezmur.id);
    } else if (reorderMode) {
      // Do nothing in reorder mode
      return;
    } else {
      router.push({
        pathname: '/mezmur/[id]',
        params: { id: mezmur.id, from: 'favorites' }
      });
    }
  };

  const toggleSelection = (mezmurId: string) => {
    setSelectedIds(prev =>
      prev.includes(mezmurId)
        ? prev.filter(id => id !== mezmurId)
        : [...prev, mezmurId]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === sortedFavorites.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(sortedFavorites.map(m => m.id));
    }
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedIds([]);
    if (reorderMode) setReorderMode(false);
  };

  const handleExportPDF = async () => {
    if (selectedIds.length === 0) {
      Alert.alert(Strings.pdf.noSelection, Strings.pdf.selectToExport);
      return;
    }

    setExportingPDF(true);
    try {
      // Get selected mezmurs
      const selectedMezmurs = sortedFavorites.filter(m => selectedIds.includes(m.id));

      const result = await PDFService.exportAndShare(
        selectedMezmurs,
        'Favorite Mezmurs',
        {
          fontSize: settings.fontSize,
          darkMode: settings.themeMode === 'dark'
        }
      );

      if (result.success) {
        setSelectionMode(false);
        setSelectedIds([]);
      } else {
        Alert.alert(Strings.pdf.exportError, result.error || Strings.pdf.failedExport);
      }
    } catch (error) {
      console.error('PDF export error:', error);
      Alert.alert(Strings.pdf.exportError, Strings.pdf.unexpectedError);
    } finally {
      setExportingPDF(false);
    }
  };

  const toggleReorderMode = () => {
    setReorderMode(!reorderMode);
    if (selectionMode) {
      setSelectionMode(false);
      setSelectedIds([]);
    }
  };

  const handleMoveUp = async (index: number) => {
    if (index > 0) {
      await reorderFavorites(index, index - 1);
    }
  };

  const handleMoveDown = async (index: number) => {
    if (index < sortedFavorites.length - 1) {
      await reorderFavorites(index, index + 1);
    }
  };

  const renderMezmur = ({ item, index }: { item: Mezmur; index: number }) => (
    <MezmurListItem
      mezmur={item}
      number={index + 1}
      onPress={() => handleMezmurPress(item)}
      showCheckbox={selectionMode}
      isSelected={selectedIds.includes(item.id)}
      onSelect={(selected) => {
        if (selected) {
          setSelectedIds(prev => [...prev, item.id]);
        } else {
          setSelectedIds(prev => prev.filter(id => id !== item.id));
        }
      }}
      showReorderControls={reorderMode}
      onMoveUp={() => handleMoveUp(index)}
      onMoveDown={() => handleMoveDown(index)}
      canMoveUp={index > 0}
      canMoveDown={index < sortedFavorites.length - 1}
    />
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
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.headerText }]}>
              {Strings.favorites.headerTitle}
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.headerTextSecondary }]}>
              {Strings.favorites.count(sortedFavorites.length)}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={toggleReorderMode}
              style={[
                styles.actionButton,
                { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder },
                reorderMode && styles.actionButtonActive
              ]}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name="swap-vert"
                size={20}
                color={colors.headerButtonColor}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={toggleSelectionMode}
              style={[
                styles.actionButton,
                { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder },
                selectionMode && styles.actionButtonActive
              ]}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={selectionMode ? "close" : "checklist"}
                size={20}
                color={colors.headerButtonColor}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Mode Indicators */}
        {(selectionMode || reorderMode) && (
          <View style={[styles.modeBar, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}>
            {reorderMode && (
              <Text style={[styles.modeText, { color: colors.headerText }]}>
                {Strings.favorites.reorderHint}
              </Text>
            )}
            {selectionMode && selectedIds.length > 0 && (
              <>
                <Text style={[styles.selectionText, { color: colors.headerText }]}>
                  {Strings.selection.selected(selectedIds.length)}
                </Text>
                <View style={styles.selectionActions}>
                  <TouchableOpacity onPress={handleSelectAll} style={styles.selectionAction}>
                    <MaterialIcons
                      name={selectedIds.length === sortedFavorites.length ? "remove-done" : "select-all"}
                      size={18}
                      color={colors.headerButtonColor}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleExportPDF}
                    style={styles.selectionAction}
                    disabled={exportingPDF}
                  >
                    {exportingPDF ? (
                      <ActivityIndicator size="small" color={colors.headerButtonColor} />
                    ) : (
                      <MaterialIcons name="picture-as-pdf" size={18} color={colors.headerButtonColor} />
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        )}
      </LinearGradient>

      {/* Content */}
      <FlatList
        data={sortedFavorites}
        renderItem={renderMezmur}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="favorite-border" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.text }]}>
              {Strings.favorites.emptyTitle}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              {Strings.favorites.emptySubtitle}
            </Text>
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
    marginRight: 12,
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
  actionButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderColor: '#00D4FF',
  },
  modeBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  modeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  selectionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  selectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  selectionAction: {
    padding: 4,
  },
  list: {
    flex: 1,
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
  },
});