import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  FlatList,
  Dimensions,
  ListRenderItemInfo,
  Share
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
import { useMezmur } from '@/hooks/useMezmur';
import { Mezmur } from '@/types';
import { PDFService } from '@/services/pdfService';
import { Strings } from '@/constants/strings';

export default function MezmurDetailPage() {
  const { colors, settings, updateSettings, isDark } = useTheme();
  const { mezmurs, userMezmurs, favorites, addToFavorites, removeFromFavorites, addToHistory, isFavorite, getMezmursByCategory } = useMezmur();
  const insets = useSafeAreaInsets();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();

  const [mezmur, setMezmur] = useState<Mezmur | null>(null);
  const [activeMezmur, setActiveMezmur] = useState<Mezmur | null>(null);
  const [categoryMezmurs, setCategoryMezmurs] = useState<Mezmur[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);

  // Find and set mezmur when ID changes
  useEffect(() => {
    if (id) {
      const allMezmurs = [...mezmurs, ...userMezmurs];
      const foundMezmur = allMezmurs.find(m => m.id === id);

      if (foundMezmur) {
        setMezmur(foundMezmur);
        setActiveMezmur(foundMezmur);
        addToHistory(id);
      } else {
        setMezmur(null);
        setActiveMezmur(null);
      }
    }
  }, [id, mezmurs, userMezmurs]);

  // Update category list and current index when mezmur or context changes
  useEffect(() => {
    if (mezmur) {
      let playlist: Mezmur[] = [];

      if (from === 'favorites') {
        const allMezmurs = [...mezmurs, ...userMezmurs];
        // Reconstruct favorites list in order
        // Note: We should ideally respect the sort order from favorites page, 
        // but for now we'll just use the order in the favorites array (which is insertion order unless reordered)
        // Wait, favorites page does this:
        /*
          const sortedFavorites = uniqueFavoriteMezmurs.sort((a, b) => {
            const aFavorite = favorites.find(f => f.mezmurId === a.id);
            const bFavorite = favorites.find(f => f.mezmurId === b.id);
            return new Date(bFavorite?.addedAt || 0).getTime() - new Date(aFavorite?.addedAt || 0).getTime();
          });
        */
        // If I just map favorites, I get them in the order they are in the array.
        // Does reorderFavorites update the array order? Yes.
        // So I should just map the favorites array to mezmurs.

        playlist = favorites.map(f => allMezmurs.find(m => m.id === f.mezmurId)).filter(Boolean) as Mezmur[];

        // Deduplicate just in case
        playlist = Array.from(new Set(playlist.map(m => m.id)))
          .map(id => playlist.find(m => m.id === id)!)
          .filter(Boolean);

      } else {
        playlist = getMezmursByCategory(mezmur.category);
      }

      setCategoryMezmurs(playlist);

      const index = playlist.findIndex(m => m.id === mezmur.id);
      setCurrentIndex(index);
    }
  }, [mezmur, mezmurs, userMezmurs, favorites, getMezmursByCategory, from]);

  const handleFavoriteToggle = () => {
    if (!mezmur) return;

    if (isFavorite(mezmur.id)) {
      removeFromFavorites(mezmur.id);
    } else {
      addToFavorites(mezmur.id);
    }
  };

  const handleFontSizeChange = (increment: boolean) => {
    const newSize = increment ? settings.fontSize + 2 : settings.fontSize - 2;
    const clampedSize = Math.max(12, Math.min(24, newSize));
    updateSettings({ fontSize: clampedSize });
  };

  const handleShare = async () => {
    if (!mezmur) return;

    try {
      await Share.share({
        message: `${mezmur.title}\n\n${mezmur.lyrics}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleExportPDF = async () => {
    if (!mezmur) return;

    setExportingPDF(true);
    try {
      const result = await PDFService.exportAndShare(
        mezmur,
        undefined,
        {
          fontSize: settings.fontSize,
          darkMode: settings.themeMode === 'dark'
        }
      );

      if (!result.success) {
        Alert.alert(Strings.pdf.exportError, result.error || Strings.pdf.failedExport);
      }
    } catch (error) {
      console.error('PDF export error:', error);
      Alert.alert(Strings.pdf.exportError, Strings.pdf.unexpectedError);
    } finally {
      setExportingPDF(false);
    }
  };

  const handleAudioToggle = () => {
    if (!mezmur?.audio_url) return;

    // Audio playback implementation would go here
    setIsPlaying(!isPlaying);
    console.log(`${isPlaying ? 'Pausing' : 'Playing'} audio:`, mezmur.audio_url);
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);

    if (index >= 0 && index < categoryMezmurs.length) {
      const currentVisibleMezmur = categoryMezmurs[index];
      if (currentVisibleMezmur.id !== activeMezmur?.id) {
        setActiveMezmur(currentVisibleMezmur);
      }
    }
  };

  const handlePageChange = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);

    if (index !== currentIndex && index >= 0 && index < categoryMezmurs.length) {
      const nextMezmur = categoryMezmurs[index];
      // Preserve the 'from' param when navigating
      router.setParams({ id: nextMezmur.id, from });
    }
  };

  const getItemLayout = (_: any, index: number) => ({
    length: SCREEN_WIDTH,
    offset: SCREEN_WIDTH * index,
    index,
  });

  const renderMezmurItem = ({ item: currentMezmur, index }: ListRenderItemInfo<Mezmur>) => {
    const itemNumber = index + 1;
    return (
      <View style={{ width: SCREEN_WIDTH, flex: 1 }}>
        {/* Content */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={[
            styles.lyricsCard,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(21, 49, 209, 0.03)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(21, 49, 209, 0.08)',
            }
          ]}>
            {/* Title Header with Gradient Blue */}
            <View style={styles.lyricsTitleContainer}>
              <Text style={[styles.lyricsTitle, { color: isDark ? '#93c5fd' : '#1531d1' }]}>
                {currentMezmur.title}
              </Text>
              <LinearGradient
                colors={isDark 
                  ? ['#60a5fa', '#93c5fd', '#bfdbfe', 'transparent'] 
                  : ['#1531d1', '#3b82f6', '#93c5fd', 'transparent']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.lyricsTitleUnderline}
              />
            </View>

            <Text style={[
              styles.lyricsText,
              {
                color: colors.text,
                fontSize: settings.fontSize,
                lineHeight: settings.fontSize * 1.6
              }
            ]}>
              {currentMezmur.content}
            </Text>
          </View>

          {/* Mezmur Info */}
          <View style={[
            styles.infoSection,
            { borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)' }
          ]}>
            {currentMezmur.isUserAdded && (
              <>
                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                  {Strings.mezmur.source}
                </Text>
                <Text style={[styles.infoValue, { color: colors.accent }]}>
                  {Strings.mezmur.userAdded}
                </Text>
              </>
            )}
          </View>
        </ScrollView>
      </View>
    );
  };

  if (!mezmur || !activeMezmur || categoryMezmurs.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.notFound}>
          <MaterialIcons name="music-off" size={64} color={colors.textSecondary} />
          <Text style={[styles.notFoundText, { color: colors.text }]}>
            {Strings.mezmur.notFound}
          </Text>
        </View>
      </View>
    );
  }



  const activeIndex = activeMezmur 
    ? categoryMezmurs.findIndex(m => m.id === activeMezmur.id) 
    : currentIndex;
  const activeNumber = activeIndex >= 0 ? activeIndex + 1 : undefined;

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
            <View style={styles.headerTitleRow}>
              {activeNumber !== undefined && (
                <LinearGradient
                  colors={isDark 
                    ? ['rgba(96, 165, 250, 0.22)', 'rgba(37, 99, 235, 0.10)'] 
                    : ['rgba(21, 49, 209, 0.12)', 'rgba(96, 165, 250, 0.04)']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.headerNumberBadge,
                    {
                      borderColor: isDark ? 'rgba(96, 165, 250, 0.35)' : 'rgba(21, 49, 209, 0.22)',
                    }
                  ]}
                >
                  <Text style={[styles.headerNumberText, { color: isDark ? '#93c5fd' : '#1531d1' }]}>
                    #{activeNumber}
                  </Text>
                </LinearGradient>
              )}
              <Text style={[styles.headerTitle, { color: isDark ? '#93c5fd' : colors.headerText }]} numberOfLines={1}>
                {activeMezmur.title}
              </Text>
            </View>
            <LinearGradient
              colors={isDark 
                ? ['#60a5fa', '#93c5fd', '#bfdbfe', 'transparent'] 
                : ['#1531d1', '#3b82f6', '#93c5fd', 'transparent']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.headerTitleUnderline}
            />
            {activeMezmur.first_line && (
              <Text style={[styles.headerSubtitle, { color: colors.headerTextSecondary }]} numberOfLines={1}>
                {activeMezmur.first_line}
              </Text>
            )}
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => {
                if (isFavorite(activeMezmur.id)) {
                  removeFromFavorites(activeMezmur.id);
                } else {
                  addToFavorites(activeMezmur.id);
                }
              }}
              style={[styles.actionButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={isFavorite(activeMezmur.id) ? "favorite" : "favorite-border"}
                size={20}
                color={isFavorite(activeMezmur.id) ? "#F59E0B" : colors.headerButtonColor}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              style={[styles.actionButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
              activeOpacity={0.7}
            >
              <MaterialIcons name="share" size={20} color={colors.headerButtonColor} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Audio Controls (if present) */}
        {activeMezmur.audio_url && (
          <View style={[styles.audioControls, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}>
            <TouchableOpacity
              onPress={handleAudioToggle}
              style={[styles.audioButton, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.16)' : colors.primary }]}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={isPlaying ? "pause" : "play-arrow"}
                size={22}
                color="white"
              />
            </TouchableOpacity>
            <View style={styles.audioInfo}>
              <Text style={[styles.audioText, { color: colors.headerText }]}>
                {isPlaying ? Strings.mezmur.playing : Strings.mezmur.tapToPlay}
              </Text>
              {activeMezmur.audio_duration && (
                <Text style={[styles.audioDuration, { color: colors.headerTextSecondary }]}>
                  {Math.floor(activeMezmur.audio_duration / 60)}:{String(activeMezmur.audio_duration % 60).padStart(2, '0')}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Controls Bar: Font Adjuster + PDF Action */}
        <View style={styles.controlsRow}>
          <View style={[styles.fontCapsule, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}>
            <TouchableOpacity
              onPress={() => handleFontSizeChange(false)}
              style={styles.fontButton}
              disabled={settings.fontSize <= 12}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name="text-decrease"
                size={18}
                color={settings.fontSize <= 12 ? (isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(16, 36, 156, 0.25)') : colors.headerButtonColor}
              />
            </TouchableOpacity>

            <Text style={[styles.fontSizeText, { color: colors.headerText }]}>
              {settings.fontSize}px
            </Text>

            <TouchableOpacity
              onPress={() => handleFontSizeChange(true)}
              style={styles.fontButton}
              disabled={settings.fontSize >= 24}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name="text-increase"
                size={18}
                color={settings.fontSize >= 24 ? (isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(16, 36, 156, 0.25)') : colors.headerButtonColor}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleExportPDF}
            style={[styles.exportButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
            disabled={exportingPDF}
            activeOpacity={0.7}
          >
            {exportingPDF ? (
              <ActivityIndicator size="small" color={colors.headerButtonColor} />
            ) : (
              <MaterialIcons name="picture-as-pdf" size={19} color={colors.headerButtonColor} />
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <FlatList
        data={categoryMezmurs}
        renderItem={renderMezmurItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        scrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={currentIndex}
        getItemLayout={getItemLayout}
        onMomentumScrollEnd={handlePageChange}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        snapToInterval={SCREEN_WIDTH}
        decelerationRate="fast"
        style={styles.flatList}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: 14,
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
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  headerText: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerNumberBadge: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerNumberText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.3,
    flex: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  audioControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
  },
  audioButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  audioInfo: {
    flex: 1,
  },
  audioText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 1,
  },
  audioDuration: {
    fontSize: 12,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 10,
  },
  fontCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 18,
    borderWidth: 1,
  },
  fontButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSizeText: {
    fontSize: 13,
    fontWeight: '600',
    minWidth: 42,
    textAlign: 'center',
  },
  exportButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  lyricsCard: {
    paddingHorizontal: 20,
    paddingVertical: 26,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
  },
  lyricsTitleContainer: {
    alignItems: 'center',
    marginBottom: 22,
    paddingBottom: 4,
  },
  lyricsTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  lyricsTitleUnderline: {
    height: 2.5,
    width: 56,
    borderRadius: 1.5,
  },
  lyricsText: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  infoSection: {
    borderTopWidth: 1,
    paddingTop: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 8,
  },
  infoValue: {
    fontSize: 16,
    marginBottom: 8,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  notFoundText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  flatList: {
    flex: 1,
  },
});