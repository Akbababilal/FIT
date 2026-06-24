import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';

import { NavbarProvider } from '../context/NavbarContext';
import FloatingTabBar from '../components/FloatingTabBar';
import { Colors } from '../constants/colors';
import { ExamResult } from '../types/exam';

import HomeScreen from '../screens/HomeScreen';
import SubjectsScreen from '../screens/SubjectsScreen';
import ExamScreen from '../screens/ExamScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import StatsScreen from '../screens/StatsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SubjectDetailScreen from '../screens/SubjectDetailScreen';
import TopicDetailScreen from '../screens/TopicDetailScreen';
import CameraScreen from '../screens/CameraScreen';
import ExamResultScreen from '../screens/ExamResultScreen';
import WeakTopicsScreen from '../screens/WeakTopicsScreen';
import ManualEntryScreen from '../screens/ManualEntryScreen';
import SmartScheduleScreen from '../screens/SmartScheduleScreen';
import GoalScreen from '../screens/GoalScreen';
import MyBooksScreen from '../screens/MyBooksScreen';
import AddBookScreen from '../screens/AddBookScreen';
import MyVideosScreen from '../screens/MyVideosScreen';
import AddVideoScreen from '../screens/AddVideoScreen';
import DataManagementScreen from '../screens/DataManagementScreen';
import VideoDetailScreen, { VideoDetailParams } from '../screens/VideoDetailScreen';
import PomodoroScreen from '../screens/PomodoroScreen';
import ConfidenceScreen from '../screens/ConfidenceScreen';
import EgoMapScreen from '../screens/EgoMapScreen';

// ── Tip Güvenliği ─────────────────────────────────────────────────────────────

export type RootStackParamList = {
  MainTabs: undefined;
  SubjectDetail: { subjectId: string; subjectName: string };
  TopicDetail: { subjectId: string; topicId: string; topicName: string };
  Camera: undefined;
  ExamResult: { result: ExamResult };
  WeakTopics: { result: ExamResult };
  ManualEntry: { examType: string };
  SmartSchedule: undefined;
  Stats: undefined;
  GoalScreen: undefined;
  MyBooks: undefined;
  AddBook: { bookId?: string } | undefined;
  MyVideos: undefined;
  AddVideo: { videoId?: string } | undefined;
  DataManagement: undefined;
  Pomodoro: undefined;
  Confidence: { result: ExamResult };
  EgoMap: undefined;
};

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator<RootStackParamList>();

function TabNavigator() {
  return (
    <NavbarProvider>
      <Tab.Navigator
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Ana Sayfa" component={HomeScreen} />
        <Tab.Screen name="Dersler"   component={SubjectsScreen} />
        <Tab.Screen name="Deneme"    component={ExamScreen} />
        <Tab.Screen name="Program"   component={ScheduleScreen} />
        <Tab.Screen name="Profil"    component={ProfileScreen} />
      </Tab.Navigator>
    </NavbarProvider>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs"      component={TabNavigator} />
        <Stack.Screen name="SubjectDetail" component={SubjectDetailScreen} />
        <Stack.Screen name="TopicDetail"   component={TopicDetailScreen} />
        <Stack.Screen name="Camera"        component={CameraScreen} />
        <Stack.Screen name="Stats"         component={StatsScreen} />
        <Stack.Screen name="GoalScreen"    component={GoalScreen} />
        <Stack.Screen name="MyBooks"       component={MyBooksScreen} />
        <Stack.Screen name="MyVideos"      component={MyVideosScreen} />
        <Stack.Screen name="DataManagement" component={DataManagementScreen} />
        <Stack.Screen
          name="Pomodoro"
          component={PomodoroScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="Confidence"
          component={ConfidenceScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen name="EgoMap" component={EgoMapScreen} />
        <Stack.Screen
          name="ExamResult"
          component={ExamResultScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="WeakTopics"
          component={WeakTopicsScreen}
          options={{ presentation: 'card' }}
        />
        <Stack.Screen name="ManualEntry" component={ManualEntryScreen} />
        <Stack.Screen
          name="SmartSchedule"
          component={SmartScheduleScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="AddBook"
          component={AddBookScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="AddVideo"
          component={AddVideoScreen}
          options={{ presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
