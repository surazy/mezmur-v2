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
  const { colors } = useTheme();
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
      const searchResults = searchMezmurs(query);
      setResults(searchResults);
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
      style={styles.recentItem}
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
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        {/* Search Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <MaterialIcons name="search" size={24} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              value={query}
              onChangeText={setQuery}
              placeholder="Search mezmurs..."
              placeholderTextColor={colors.textSecondary}
              autoFocus
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <MaterialIcons name="clear" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={[styles.closeText, { color: colors.primary }]}>Cancel</Text>
          </TouchableOpacity>
        </View>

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
                  No mezmurs found for "{query}"
                </Text>
              </View>
            }
          />
        ) : recentSearches.length > 0 ? (
          <View style={styles.recentContainer}>
            <View style={styles.recentHeader}>
              <Text style={[styles.recentTitle, { color: colors.text }]}>Recent Searches</Text>
              <TouchableOpacity onPress={clearRecentSearches}>
                <Text style={[styles.clearText, { color: colors.primary }]}>Clear All</Text>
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
    padding: 16,
    borderBottomWidth: 1,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginHorizontal: 8,
  },
  closeButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  closeText: {
    fontSize: 16,
    fontWeight: '500',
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
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '500',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  recentIcon: {
    marginRight: 14,
  },
  recentItemText: {
    fontSize: 16,
    flex: 1,
  },
});