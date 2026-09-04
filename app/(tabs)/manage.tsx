import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useMezmur } from '@/hooks/useMezmur';
import { Strings } from '@/constants/strings';


interface ManageSectionProps {
  title: string;
  icon: string;
  count?: number;
  onPress: () => void;
  color?: string;
}

function ManageSection({ title, icon, count, onPress, color }: ManageSectionProps) {
  const { colors, isDark } = useTheme();

  const iconColor = color || (isDark ? '#93c5fd' : '#1531d1');
  const iconBg = isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(21, 49, 209, 0.08)';
  const iconBorder = isDark ? 'rgba(96, 165, 250, 0.28)' : 'rgba(21, 49, 209, 0.18)';

  return (
    <TouchableOpacity
      style={[
        styles.section,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(21, 49, 209, 0.08)',
        }
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[
        styles.sectionIcon,
        {
          backgroundColor: iconBg,
          borderColor: iconBorder,
        }
      ]}>
        <MaterialIcons name={icon as any} size={22} color={iconColor} />
      </View>
      <View style={styles.sectionContent}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
        {count !== undefined && (
          <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
            {count} items
          </Text>
        )}
      </View>
      <MaterialIcons name="chevron-right" size={20} color={isDark ? 'rgba(255, 255, 255, 0.35)' : colors.textSecondary} />
    </TouchableOpacity>
  );
}

export default function ManagePage() {
  const { colors, settings, updateSettings, toggleTheme, isDark } = useTheme();
  const { favorites, userMezmurs } = useMezmur();
  const insets = useSafeAreaInsets();
  const [aboutVisible, setAboutVisible] = useState(false);

  const handleThemePress = () => toggleTheme();
  const handleFavoritesPress = () => router.push('/favorites');
  const handleUserMezmursPress = () => router.push('/my-mezmurs');

  const handleSocialMediaPress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
    } catch (error) {
      console.error('Error opening URL:', error);
    }
  };

  const handleAboutPress = () => router.push('/about');

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Seamless Blending Gradient Header */}
      <LinearGradient
        colors={colors.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.header, {
          paddingTop: insets.top + 8,
        }]}
      >
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>
          {Strings.manage.headerTitle}
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.headerTextSecondary }]}>
          {Strings.manage.headerSubtitle}
        </Text>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* MY CONTENT */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>{Strings.manage.myContent}</Text>
          <ManageSection
            title={Strings.manage.myMezmurs}
            icon="library-music"
            count={userMezmurs.length}
            onPress={handleUserMezmursPress}
          />
        </View>

        {/* SETTINGS */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>{Strings.manage.settings}</Text>
          <ManageSection
            title={`${Strings.manage.themePrefix}: ${settings.themeMode === 'auto' ? Strings.manage.themeAuto : settings.themeMode === 'dark' ? Strings.manage.themeDark : Strings.manage.themeLight}`}
            icon="palette"
            onPress={handleThemePress}
          />
        </View>

        {/* SOCIAL */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>{Strings.manage.connectWithUs}</Text>
          <View
            style={[
              styles.socialMediaContainer,
              {
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(21, 49, 209, 0.08)',
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.socialIcon,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(21, 49, 209, 0.04)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.1)',
                }
              ]}
              onPress={() =>
                handleSocialMediaPress('https://youtube.com/@felegebirhansundayschool27')
              }
              activeOpacity={0.7}
            >
              <FontAwesome name="youtube-play" size={24} color="#FF0000" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.socialIcon,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(21, 49, 209, 0.04)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.1)',
                }
              ]}
              onPress={() => handleSocialMediaPress('https://tiktok.com/@felege_birhan27')}
              activeOpacity={0.7}
            >
              <MaterialIcons name="tiktok" size={24} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.socialIcon,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(21, 49, 209, 0.04)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.1)',
                }
              ]}
              onPress={() => handleSocialMediaPress('https://instagram.com/felegebirhan27')}
              activeOpacity={0.7}
            >
              <FontAwesome name="instagram" size={24} color="#E4405F" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.socialIcon,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(21, 49, 209, 0.04)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(21, 49, 209, 0.1)',
                }
              ]}
              onPress={() => handleSocialMediaPress('https://t.me/felegebirhan27')}
              activeOpacity={0.7}
            >
              <FontAwesome name="telegram" size={24} color="#0088cc" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ABOUT */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>{Strings.manage.information}</Text>
          <ManageSection title={Strings.manage.about} icon="info" onPress={handleAboutPress} />
        </View>
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  content: { flex: 1, padding: 16 },
  group: { marginBottom: 28 },
  groupTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
  },
  sectionContent: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  sectionCount: { fontSize: 13 },
  socialMediaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  socialIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
