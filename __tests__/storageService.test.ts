import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService } from '@/services/storageService';

beforeEach(() => {
  AsyncStorage.clear();
});

describe('StorageService', () => {
  const mockMezmurs = [
    {
      id: '1',
      title: 'Test Mezmur',
      description: 'Test',
      content: 'Lyrics here',
      lyrics: 'Lyrics here',
      language: 'am',
      category: 'yohanes' as const,
      first_line: 'First line',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      isUserAdded: false,
      syncedFromServer: false,
    },
  ];

  it('should return empty array when no mezmurs stored', async () => {
    const mezmurs = await StorageService.getMezmurs();
    expect(mezmurs).toEqual([]);
  });

  it('should save and retrieve mezmurs', async () => {
    await StorageService.saveMezmurs(mockMezmurs);
    const mezmurs = await StorageService.getMezmurs();
    expect(mezmurs).toHaveLength(1);
    expect(mezmurs[0].title).toBe('Test Mezmur');
  });

  it('should save and retrieve favorites', async () => {
    const favorites = [{ mezmurId: '1', addedAt: new Date().toISOString() }];
    await StorageService.saveFavorites(favorites);
    const result = await StorageService.getFavorites();
    expect(result).toHaveLength(1);
    expect(result[0].mezmurId).toBe('1');
  });

  it('should save and retrieve history', async () => {
    const history = [{ mezmurId: '1', viewedAt: new Date().toISOString() }];
    await StorageService.saveHistory(history);
    const result = await StorageService.getHistory();
    expect(result).toHaveLength(1);
  });

  it('should return default settings when none stored', async () => {
    const settings = await StorageService.getSettings();
    expect(settings).toEqual({
      fontSize: 16,
      themeMode: 'auto',
      autoSync: true,
    });
  });

  it('should save and retrieve settings', async () => {
    const settings = { fontSize: 20, themeMode: 'dark' as const, autoSync: false };
    await StorageService.saveSettings(settings);
    const result = await StorageService.getSettings();
    expect(result.fontSize).toBe(20);
    expect(result.themeMode).toBe('dark');
  });

  it('should save and retrieve category orders', async () => {
    const orders = { yohanes: ['id1', 'id2'], meskel: ['id3'] };
    await StorageService.saveCategoryOrders(orders);
    const result = await StorageService.getCategoryOrders();
    expect(result.yohanes).toEqual(['id1', 'id2']);
    expect(result.mezkel).toBeUndefined();
  });

  it('should clear category orders', async () => {
    await StorageService.saveCategoryOrders({ yohanes: ['id1'] });
    await StorageService.clearCategoryOrders();
    const result = await StorageService.getCategoryOrders();
    expect(result).toEqual({});
  });
});
