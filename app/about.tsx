import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';

export default function AboutPage() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const gradientUnderline = isDark
    ? (['#60a5fa', '#93c5fd', '#818cf8'] as const)
    : (['#1531d1', '#3b82f6', '#60a5fa'] as const);

  const logoBorderGradient = isDark
    ? (['#60a5fa', '#1531d1', '#38bdf8'] as const)
    : (['#1531d1', '#3b82f6', '#93c5fd'] as const);

  const handleOpenLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error('Error opening link:', error);
    }
  };

  const features = [
    {
      icon: 'library-music',
      title: 'ከ600 በላይ መዝሙራት',
      desc: 'በርካታ የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ መንፈሳዊ መዝሙራትን በግጥምና በድምፅ በአንድ ላይ አጠቃሎ የያዘ።',
    },
    {
      icon: 'category',
      title: 'በደብሩ ንግሶች መሰረት በ16 ምድቦች የተዋቀረ',
      desc: 'እንደ ወቅቱ፣ በዓላት፣ አፅዋማትና ቅዱሳን የተከፋፈሉ መዝሙራትን በቀላሉ ለማግኘት የሚያስችል ምደባ።',
    },
    {
      icon: 'cloud-off',
      title: 'ሙሉ በሙሉ ከመስመር ውጭ (Offline)',
      desc: 'ያለ ምንም የኢንተርኔት ግንኙነት መዝሙራትንና ግጥሞችን በየትኛውም ቦታና ጊዜ ማንበብና ማግኘት።',
    },
    {
      icon: 'playlist-add',
      title: 'የግል መዝሙራት ማካተቻ',
      desc: 'በመተግበሪያው ላይ የማይገኙ አዳዲስ መዝሙራትን ራስዎ በማስገባት የግል የመዝሙር ስብስብዎን ማበልጸግ።',
    },
    {
      icon: 'favorite',
      title: 'ተወዳጆች (Favorites)',
      desc: 'የወደዷቸውን መዝሙራት ለይተው ማስቀመጥና እንደ ፍላጎትዎ ቅደም ተከተላቸውን ማስተካከል።',
    },
    {
      icon: 'picture-as-pdf',
      title: 'የህትመትና የፒዲኤፍ (PDF) ዝግጅት',
      desc: 'መዝሙራትን ለህትመትና ለማጋራት በሚያመች ባለሁለት ዓምድ (2-Column Hymnal) ጥራት ወዳለው PDF መቀየር።',
    },
    {
      icon: 'format-size',
      title: ' የገጽታ ማስተካከያ',
      desc: 'የፊደል መጠንን እንደ ፍላጎትዎ ማስተካከል እንዲሁም ለዓይን ምቹ የሆነ የብርሃንና የጨለማ (Light & Dark) ገጽታ።',
    },
  ];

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
        <Text style={[styles.headerTitle, { color: colors.headerText }]}>ስለ መተግበሪያው</Text>
        <View style={{ width: 36 }} />
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(21, 49, 209, 0.03)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(21, 49, 209, 0.12)',
            },
          ]}
        >
          {/* Logo with Gradient Rim */}
          <View
            style={[
              styles.logoContainer,
              {
                shadowColor: isDark ? '#60a5fa' : '#1531d1',
              },
            ]}
          >
            <LinearGradient
              colors={logoBorderGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBorder}
            >
              <View
                style={[
                  styles.logoInner,
                  { backgroundColor: isDark ? '#0c173d' : '#FFFFFF' },
                ]}
              >
                <Image
                  source={require('@/assets/images/iconer.png')}
                  style={styles.logo}
                  resizeMode="cover"
                />
              </View>
            </LinearGradient>
          </View>

          <Text style={[styles.title, { color: colors.headerText }]}>
            ፈለገ መዝሙራት
          </Text>

          {/* Signature Gradient Underline */}
          <LinearGradient
            colors={gradientUnderline}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.underline}
          />

          <Text style={[styles.version, { color: isDark ? '#93c5fd' : '#2563eb' }]}>
            ስሪት 2.0.0
          </Text>

          <View
            style={[
              styles.schoolBadge,
              {
                backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(21, 49, 209, 0.07)',
                borderColor: isDark ? 'rgba(96, 165, 250, 0.3)' : 'rgba(21, 49, 209, 0.18)',
              },
            ]}
          >
            <Text style={[styles.schoolBadgeText, { color: isDark ? '#93c5fd' : '#1531d1' }]}>
              ✦ ፈለገ ብርሃን ሰንበት ትምህርት ቤት ✦
            </Text>
          </View>

          <Text style={[styles.introText, { color: colors.text }]}>
            «ፈለገ መዝሙራት» የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተክርስቲያን መንፈሳዊ መዝሙራትን በዘመናዊ፣ ምቹና ጥራት ባለው ቴክኖሎጂ ለምእመናን፣ ለዘማሪያንና ለሰንበት ትምህርት ቤት ተማሪዎች ተደራሽ ለማድረግ በፈለገ ብርሃን ሰንበት ትምህርት ቤት የተዘጋጀ ይፋዊ የመዝሙር መተግበሪያ ነው።
          </Text>
        </View>

        {/* Features Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.headerText }]}>
            ዋና ዋና አገልግሎቶች
          </Text>
        </View>

        <View style={styles.featuresList}>
          {features.map((item, index) => (
            <View
              key={index}
              style={[
                styles.featureCard,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.035)' : 'rgba(21, 49, 209, 0.025)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(21, 49, 209, 0.09)',
                },
              ]}
            >
              <View
                style={[
                  styles.featureIconContainer,
                  {
                    backgroundColor: isDark ? 'rgba(59, 130, 246, 0.16)' : 'rgba(21, 49, 209, 0.08)',
                    borderColor: isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(21, 49, 209, 0.18)',
                  },
                ]}
              >
                <MaterialIcons
                  name={item.icon as any}
                  size={24}
                  color={isDark ? '#93c5fd' : '#1531d1'}
                />
              </View>

              <View style={styles.featureTextContainer}>
                <Text style={[styles.featureTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                  {item.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Feedback Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.headerText }]}>
            አስተያየትና ጥቆማ
          </Text>
        </View>

        <View
          style={[
            styles.feedbackCard,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(21, 49, 209, 0.03)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(21, 49, 209, 0.12)',
            },
          ]}
        >
          <Text style={[styles.feedbackIntro, { color: colors.text }]}>
            መተግበሪያውን ይበልጥ ለማሻሻል፣ ማንኛውንም ገንቢ አስተያየት ካለዎት በቴሌግራም ያግኙን።
          </Text>

          <TouchableOpacity
            style={[
              styles.telegramButton,
              {
                backgroundColor: isDark ? 'rgba(0, 136, 204, 0.14)' : 'rgba(0, 136, 204, 0.08)',
                borderColor: isDark ? 'rgba(0, 136, 204, 0.35)' : 'rgba(0, 136, 204, 0.22)',
              },
            ]}
            onPress={() => handleOpenLink('https://t.me/surazy16')}
            activeOpacity={0.7}
          >
            <View style={styles.telegramIconContainer}>
              <FontAwesome name="telegram" size={28} color="#0088cc" />
            </View>
            <View style={styles.telegramTextContainer}>
              <Text style={[styles.telegramTitle, { color: colors.text }]}>
                ቴሌግራም (Telegram)
              </Text>
              <Text style={styles.telegramHandle}>
                @surazy16
              </Text>
            </View>
            <MaterialIcons
              name="arrow-forward-ios"
              size={15}
              color={isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.35)'}
            />
          </TouchableOpacity>
        </View>

        {/* Church & Bible Verse Card */}
        <View
          style={[
            styles.verseCard,
            {
              backgroundColor: isDark ? 'rgba(59, 130, 246, 0.08)' : 'rgba(21, 49, 209, 0.04)',
              borderColor: isDark ? 'rgba(96, 165, 250, 0.22)' : 'rgba(21, 49, 209, 0.15)',
            },
          ]}
        >
          <Text style={[styles.verseText, { color: colors.text }]}>
            «እግዚአብሔርን አመስግኑ፤ ለስሙም ዘምሩ፤ ድንቅ ሥራውንም ተናገሩ።»
          </Text>
          <Text style={[styles.verseRef, { color: isDark ? '#93c5fd' : '#1531d1' }]}>
            መዝሙረ ዳዊት ፻፬ ፥ ፩ - ፪
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.copyright, { color: colors.textSecondary }]}>
            © {new Date().getFullYear()} ፈለገ መዝሙራት
          </Text>
          <Text style={[styles.copyrightSub, { color: colors.textSecondary }]}>
            ፈለገ ብርሃን ሰንበት ትምህርት ቤት • መብቱ በሕግ የተጠበቀ ነው።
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
    padding: 16,
  },
  heroCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 24,
  },
  logoContainer: {
    marginBottom: 14,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  logoBorder: {
    padding: 2.5,
    borderRadius: 50,
  },
  logoInner: {
    borderRadius: 47,
    overflow: 'hidden',
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  underline: {
    height: 3,
    width: 44,
    borderRadius: 1.5,
    marginTop: 6,
    marginBottom: 8,
  },
  version: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    letterSpacing: 0.4,
  },
  schoolBadge: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  schoolBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  introText: {
    fontSize: 14.5,
    lineHeight: 23,
    textAlign: 'center',
  },
  sectionHeader: {
    marginBottom: 14,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  featuresList: {
    gap: 12,
    marginBottom: 24,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 14,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 2,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 21,
  },
  featureDesc: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  feedbackCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 24,
  },
  feedbackIntro: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  telegramButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  telegramIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 136, 204, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  telegramTextContainer: {
    flex: 1,
  },
  telegramTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  telegramHandle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0088cc',
  },
  verseCard: {
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 24,
  },
  verseText: {
    fontSize: 15,
    fontWeight: '600',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 8,
  },
  verseRef: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  copyright: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 4,
  },
  copyrightSub: {
    fontSize: 11.5,
    textAlign: 'center',
  },
});

