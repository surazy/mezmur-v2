import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';

export default function NotFoundScreen() {
  const { colors, isDark } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={colors.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: colors.headerButtonBg, borderColor: colors.headerButtonBorder }]}>
          <MaterialIcons name="music-off" size={54} color={isDark ? '#F59E0B' : colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.headerText }]}>Page Not Found</Text>
        <Text style={[styles.message, { color: colors.headerTextSecondary }]}>
          The page or mezmur you are looking for is not available.
        </Text>
        
        <TouchableOpacity 
          style={[styles.homeButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/')}
          activeOpacity={0.8}
        >
          <Text style={styles.homeButtonText}>Return Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
    maxWidth: 280,
  },
  homeButton: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 22,
  },
  homeButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
