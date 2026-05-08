import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { RootTabParamList } from '../types';
import { Colors } from '../constants/colors';
import { TasksScreen } from '../screens/TasksScreen';
import { AskAIScreen } from '../screens/AskAIScreen';
import { ProfileScreen } from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

const TAB_ICONS: Record<keyof RootTabParamList, FeatherIconName> = {
  Tasks: 'layers',
  AskAI: 'message-circle',
  Profile: 'user',
};

export const TabNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, size }) => {
          const iconName = TAB_ICONS[route.name as keyof RootTabParamList];
          return (
            <Feather
              name={iconName}
              size={22}
              color={focused ? Colors.tabBarActive : Colors.tabBarInactive}
            />
          );
        },
        tabBarActiveTintColor: Colors.tabBarActive,
        tabBarInactiveTintColor: Colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: Colors.tabBar,
          borderTopColor: 'rgba(255,255,255,0.08)',
          borderTopWidth: 0.5,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 22 : 10,
          height: Platform.OS === 'ios' ? 84 : 64,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
          letterSpacing: 0.3,
        },
      })}
    >
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{ tabBarLabel: t('tabs.tasks') }}
      />
      <Tab.Screen
        name="AskAI"
        component={AskAIScreen}
        options={{ tabBarLabel: t('tabs.askAI') }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: t('tabs.profile') }}
      />
    </Tab.Navigator>
  );
};
