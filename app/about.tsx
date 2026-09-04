import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';

export default function AboutPage() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      {/* Seamless Blending Gradient Header */}
      <LinearGradient
        colors={colors.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 6 }]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={22} color={colors.headerButtonColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>About</Text>
        <View style={{ width: 36 }} />
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={[
          styles.card,
          {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(21, 49, 209, 0.03)',
            borderColor: isDark ? 'rgba(245, 158, 11, 0.18)' : 'rgba(21, 49, 209, 0.12)',
          }
        ]}>
          <View style={[
            styles.iconContainer,
            { backgroundColor: isDark ? 'rgba(245, 158, 11, 0.12)' : 'rgba(21, 49, 209, 0.08)' }
          ]}>
            <MaterialIcons name="info-outline" size={44} color={isDark ? '#F59E0B' : colors.primary} />
          </View>

          <Text style={[styles.title, { color: isDark ? '#F59E0B' : colors.primary }]}>
            ፈለገ መዝሙራት
          </Text>
          <Text style={[styles.version, { color: colors.textSecondary }]}>
            ስሪት 1.0.0
          </Text>

          <View style={[styles.divider, { backgroundColor: isDark ? '#F59E0B' : colors.primary }]} />

          <Text style={[styles.description, { color: colors.text }]}>
            ፈለገ መዝሙራት የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን መዝሙሮችን፣ መዝሙር ቃላትን፣
            እና መዝሙር መርሃ ግብሮችን በአንድ ቦታ ያካትታል። ይህ መተግበሪያ በመንፈሳዊ እድገትና
            በእምነት መሠረት የተመሰረተ ነው። መዝሙሮችን በቀላሉ ለመፈለግ፣ ለመያዝ እና
            ለመካፈል ያስችላል።
          </Text>

          <Text style={[styles.description, { color: colors.text }]}>
            ይህ መተግበሪያ በኢትዮጵያዊ መንፈሳዊ ባህላዊ እና ቅዱሳዊ ዜማ ባለሞያዎች በመተባበር
            ተዘጋጀ ሲሆን፣ የተጠቃሚዎች ልምድን ለማሻሻል በዘመናዊ ቴክኖሎጂ ተቀላቅሏል።
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.copyright, { color: colors.textSecondary }]}>
            © 2025 ፈለገ መዝሙራት፣ መብቱ በሙሉ የተጠበቀ ነው።
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 50,
  },
  card: {
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 36,
  },
  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  version: {
    fontSize: 14,
    marginBottom: 20,
  },
  divider: {
    width: 50,
    height: 3,
    borderRadius: 2,
    marginBottom: 20,
    opacity: 0.5,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  footer: {
    alignItems: 'center',
  },
  copyright: {
    fontSize: 12,
  },
});
