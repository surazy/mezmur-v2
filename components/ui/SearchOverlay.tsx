import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
  Keyboard
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import { Mezmur } from '@/types';
import MezmurListItem from './MezmurListItem';

interface SearchOverlayProps {
  visible: boolean;
  onClose: () => void;
  onMezmurPress: (mezmur: Mezmur) => void;
}

const RECENT_SEARCHES_KEY = 'recent_searches_list';

export default function SearchOverlay({ visible, onClose, onMezmurPress }: SearchOverlayProps) {
  const { colors, isDark } = useTheme();
  const { searchMezmurs, mezmurs, userMezmurs } = useMezmur();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Mezmur[]>([]);
  const [recentSearches, setRecentSearches] = useState<Mezmur[]>([]);

  useEffect(() => {
    if (visible) {
      loadRecentSearches();
    }
  }, [visible, mezmurs, userMezmurs]);

  useEffect(() => {
    if (query.trim()) {
      const timer = setTimeout(() => {
        const searchResults = searchMezmurs(query);
        setResults(searchResults);
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setResults([]);
    }
  }, [query, searchMezmurs]);

  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        const ids: string[] = JSON.parse(stored);
        const allMezmurs = [...mezmurs, ...userMezmurs];
        const loaded = ids
          .map(id => allMezmurs.find(m => m.id === id))
          .filter((m): m is Mezmur => !!m);
        setRecentSearches(loaded);
      } else {
        setRecentSearches([]);
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  };

  const saveToRecentSearches = async (id: string) => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      let ids: string[] = stored ? JSON.parse(stored) : [];
      ids = ids.filter(x => x !== id);
      ids.unshift(id);
      ids = ids.slice(0, 10);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(ids));
      await loadRecentSearches();
    } catch (error) {
      console.error('Error saving recent search:', error);
    }
  };

  const clearRecentSearches = async () => {
    try {
      await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
      setRecentSearches([]);
    } catch (error) {
      console.error('Error clearing recent searches:', error);
    }
  };

  const handleClose = () => {
    setQuery('');
    setResults([]);
    Keyboard.dismiss();
    onClose();
  };

  const handleMezmurPress = async (mezmur: Mezmur) => {
    await saveToRecentSearches(mezmur.id);
    handleClose();
    onMezmurPress(mezmur);
  };

  const renderMezmur = ({ item, index }: { item: Mezmur; index: number }) => (
    <MezmurListItem
      mezmur={item}
      number={index + 1}
      onPress={() => handleMezmurPress(item)}
    />
  );

  const renderRecentItem = ({ item }: { item: Mezmur }) => (
    <TouchableOpacity
      style={[
        styles.recentItem,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.05)',
        }
      ]}
      onPress={() => handleMezmurPress(item)}
      activeOpacity={0.7}
    >
      <MaterialIcons name="history" size={20} color={colors.textSecondary} style={styles.recentIcon} />
      <Text style={[styles.recentItemText, { color: colors.text }]} numberOfLines={1}>
        {item.title}
      </Text>
      <MaterialIcons name="chevron-right" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Seamless Blending Gradient Search Header */}
        <LinearGradient
          colors={colors.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 8 }]}
        >
          <View style={[
            styles.searchContainer,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.85)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(21, 49, 209, 0.15)',
            }
          ]}>
            <MaterialIcons
              name="search"
              size={22}
              color={isDark ? 'rgba(255, 255, 255, 0.7)' : colors.headerTextSecondary}
            />
            <TextInput
              style={[styles.searchInput, { color: isDark ? '#FFFFFF' : '#1A1A1A' }]}
              value={query}
              onChangeText={setQuery}
              placeholder="መዝሙር ፈልግ..."
              placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.4)'}
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <MaterialIcons
                  name="clear"
                  size={18}
                  color={isDark ? 'rgba(255, 255, 255, 0.7)' : colors.headerTextSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={handleClose}
            style={[styles.closeButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
            activeOpacity={0.7}
          >
            <MaterialIcons name="close" size={20} color={colors.headerButtonColor} />
          </TouchableOpacity>
        </LinearGradient>

        {/* Search Results */}
        {query.length > 0 ? (
          <FlatList
            data={results}
            renderItem={renderMezmur}
            keyExtractor={(item) => item.id}
            style={styles.results}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <MaterialIcons name="search-off" size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                   "{query}"  የሚል መዝሙር የለም
                </Text>
              </View>
            }
          />
        ) : recentSearches.length > 0 ? (
          <View style={styles.recentContainer}>
            <View style={styles.recentHeader}>
              <Text style={[styles.recentTitle, { color: colors.text }]}>የቅርብ ጊዜ ፍለጋዎች</Text>
              <TouchableOpacity onPress={clearRecentSearches}>
                <Text style={[styles.clearText, { color: colors.primary }]}>አጽዳ</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={recentSearches}
              renderItem={renderRecentItem}
              keyExtractor={(item) => `recent_${item.id}`}
              showsVerticalScrollIndicator={false}
            />
          </View>
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="search" size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Search mezmurs by title, description, or lyrics
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 1,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    marginHorizontal: 8,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  results: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  recentContainer: {
    flex: 1,
    paddingTop: 16,
    paddingHorizontal: 14,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginVertical: 4,
    borderWidth: 1,
  },
  recentIcon: {
    marginRight: 12,
  },
  recentItemText: {
    fontSize: 15,
    flex: 1,
  },
});