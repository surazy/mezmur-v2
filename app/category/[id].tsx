import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
  Share
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import MezmurListItem from '@/components/ui/MezmurListItem';
import { Mezmur } from '@/types';
import { SupabaseService } from '@/services/supabaseService';
import { PDFService } from '@/services/pdfService';
import { Strings } from '@/constants/strings';

export default function CategoryPage() {
  const { colors, settings, isDark } = useTheme();
  const { getMezmursByCategory } = useMezmur();
  const insets = useSafeAreaInsets();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();

  const [mezmurs, setMezmurs] = useState<Mezmur[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);

  useEffect(() => {
    loadCategoryMezmurs();
  }, [id]);

  const loadCategoryMezmurs = async () => {
    setLoading(true);
    try {
      // Try to fetch from Supabase first
      const result = await SupabaseService.fetchMezmursByCategory(id);

      if (result.success && result.mezmurs.length > 0) {
        setMezmurs(result.mezmurs);
      } else {
        // Fallback to local mezmurs
        const localMezmurs = getMezmursByCategory(id as any);
        setMezmurs(localMezmurs);
      }
    } catch (error) {
      console.error('Error loading category mezmurs:', error);
      // Fallback to local mezmurs
      const localMezmurs = getMezmursByCategory(id as any);
      setMezmurs(localMezmurs);
    } finally {
      setLoading(false);
    }
  };

  const handleMezmurPress = (mezmur: Mezmur) => {
    if (selectionMode) {
      toggleSelection(mezmur.id);
    } else {
      router.push({
        pathname: '/mezmur/[id]',
        params: { id: mezmur.id }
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
    if (selectedIds.length === mezmurs.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(mezmurs.map(m => m.id));
    }
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedIds([]);
  };

  const handleShare = async () => {
    if (selectedIds.length === 0) {
      Alert.alert(Strings.pdf.noSelection, Strings.pdf.selectToExport);
      return;
    }

    try {
      const selectedMezmurs = mezmurs.filter(m => selectedIds.includes(m.id));
      const categoryName = decodeURIComponent(name || 'Category');
      const message = selectedMezmurs.map(m => `${m.title}\n\n${m.lyrics}`).join('\n\n---\n\n');

      await Share.share({
        message: `${categoryName}\n\n${message}`,
      });

      setSelectionMode(false);
      setSelectedIds([]);
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleExportPDF = async () => {
    if (selectedIds.length === 0) {
      Alert.alert(Strings.pdf.noSelection, Strings.pdf.selectToExport);
      return;
    }

    setExportingPDF(true);
    try {
      // Get selected mezmurs
      const selectedMezmurs = mezmurs.filter(m => selectedIds.includes(m.id));
      const categoryName = decodeURIComponent(name || 'Category');

      const result = await PDFService.exportAndShare(
        selectedMezmurs,
        `${categoryName} - መዝሙራት`,
        {
          fontSize: settings.fontSize,
          darkMode: settings.themeMode === 'dark'
        }
      );

      if (result.success) {
        // Exit selection mode after successful export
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
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={22} color={colors.headerButtonColor} />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: isDark ? '#93c5fd' : colors.headerText }]} numberOfLines={1}>
              {decodeURIComponent(name || '')}
            </Text>
            <LinearGradient
              colors={isDark 
                ? ['#60a5fa', '#93c5fd', '#bfdbfe', 'transparent'] 
                : ['#1531d1', '#3b82f6', '#93c5fd', 'transparent']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.headerTitleUnderline}
            />
            <Text style={[styles.headerSubtitle, { color: colors.headerTextSecondary }]}>
              {Strings.category.mezmurCount(mezmurs.length)}
            </Text>
          </View>

          <View style={styles.headerActions}>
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
        {selectionMode && (
          <View style={[styles.modeBar, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}>
            {selectedIds.length > 0 && (
              <>
                <Text style={[styles.selectionText, { color: colors.headerText }]}>
                  {Strings.selection.selected(selectedIds.length)}
                </Text>
                <View style={styles.selectionActions}>
                  <TouchableOpacity onPress={handleSelectAll} style={styles.selectionAction}>
                    <MaterialIcons
                      name={selectedIds.length === mezmurs.length ? "remove-done" : "select-all"}
                      size={18}
                      color={colors.headerButtonColor}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleShare}
                    style={styles.selectionAction}
                    disabled={exportingPDF}
                  >
                    {exportingPDF ? (
                      <ActivityIndicator size="small" color={colors.headerButtonColor} />
                    ) : (
                      <MaterialIcons name="share" size={18} color={colors.headerButtonColor} />
                    )}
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
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            {Strings.loading.mezmurs}
          </Text>
        </View>
      ) : (
        <FlatList
          data={mezmurs}
          renderItem={renderMezmur}
          keyExtractor={(item) => item.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="music-off" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.text }]}>
                {Strings.category.emptyTitle}
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                {Strings.category.emptySubtitle}
              </Text>
            </View>
          }
        />
      )}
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
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  headerTitleUnderline: {
    height: 2,
    width: 38,
    borderRadius: 1,
    marginTop: 2,
    marginBottom: 3,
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
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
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
  },
});