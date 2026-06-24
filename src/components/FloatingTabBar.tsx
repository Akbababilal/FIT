import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavbar } from '../context/NavbarContext';

const TABS: { name: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { name: 'Ana Sayfa', icon: 'home-outline' },
  { name: 'Dersler',   icon: 'book-outline' },
  { name: 'Deneme',    icon: 'document-text-outline' },
  { name: 'Program',   icon: 'calendar-outline' },
  { name: 'Profil',    icon: 'person-outline' },
];

export default function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { translateY } = useNavbar();

  return (
    <Animated.View
      style={[
        styles.container,
        { bottom: insets.bottom + 14, transform: [{ translateY }] },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const tab = TABS[index];

        return (
          <TouchableOpacity
            key={route.key}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
            style={styles.tab}
            activeOpacity={0.75}
          >
            <View style={styles.iconArea}>
              {focused && <View style={styles.activePill} />}
              <Ionicons
                name={tab.icon}
                size={22}
                color={focused ? '#111111' : '#BBBBBB'}
              />
            </View>
            <Text style={[styles.label, focused && styles.labelActive]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: '#EBEBEB',
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconArea: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 30,
  },
  activePill: {
    position: 'absolute',
    top: -2,
    width: 18,
    height: 3,
    borderRadius: 99,
    backgroundColor: '#111111',
  },
  label: {
    fontSize: 9,
    fontWeight: '500',
    color: '#BBBBBB',
  },
  labelActive: {
    color: '#111111',
    fontWeight: '700',
  },
});
