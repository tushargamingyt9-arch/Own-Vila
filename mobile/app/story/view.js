import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { storyAPI } from '../../src/services/api';
import { COLORS, SIZES, API_URL } from '../../src/constants/theme';
import Avatar from '../../src/components/Avatar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const STORY_DURATION = 5000;

export default function StoryViewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [storiesData, setStoriesData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress] = useState(new Animated.Value(0));

  useEffect(() => {
    if (params.stories) {
      try {
        const parsed = JSON.parse(params.stories);
        setStoriesData(parsed);
      } catch {
        router.back();
      }
    }
  }, [params.stories]);

  const currentStory = storiesData[currentIndex];

  const startProgress = useCallback(() => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: STORY_DURATION,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        if (currentIndex < storiesData.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          router.back();
        }
      }
    });
  }, [currentIndex, storiesData.length, progress, router]);

  useEffect(() => {
    if (currentStory) {
      storyAPI.viewStory(currentStory._id).catch(() => {});
      startProgress();
    }
    return () => progress.stopAnimation();
  }, [currentIndex, currentStory, startProgress, progress]);

  const handlePress = (event) => {
    const x = event.nativeEvent.locationX;
    if (x < SCREEN_WIDTH / 3) {
      if (currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    } else {
      if (currentIndex < storiesData.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        router.back();
      }
    }
  };

  const getImageUrl = (url) => {
    if (url?.startsWith('http')) return url;
    return `${API_URL}${url}`;
  };

  const timeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = [
      { label: 'h', seconds: 3600 },
      { label: 'm', seconds: 60 },
    ];
    for (const interval of intervals) {
      const count = Math.floor(seconds / interval.seconds);
      if (count >= 1) return `${count}${interval.label} ago`;
    }
    return 'Just now';
  };

  if (!currentStory) return null;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={1}
      onPress={handlePress}
    >
      <Image
        source={{ uri: getImageUrl(currentStory.media?.url) }}
        style={styles.storyImage}
        resizeMode="cover"
      />

      {/* Progress bars */}
      <View style={styles.progressContainer}>
        {storiesData.map((_, index) => (
          <View key={index} style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width:
                    index < currentIndex
                      ? '100%'
                      : index === currentIndex
                      ? progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        })
                      : '0%',
                },
              ]}
            />
          </View>
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Avatar
            source={currentStory.user?.avatar}
            size="small"
            name={currentStory.user?.fullName || currentStory.user?.username}
          />
          <Text style={styles.username}>
            {currentStory.user?.username || 'User'}
          </Text>
          <Text style={styles.time}>{timeSince(currentStory.createdAt)}</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={28} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Caption */}
      {currentStory.caption ? (
        <View style={styles.captionContainer}>
          <Text style={styles.caption}>{currentStory.caption}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  storyImage: {
    ...StyleSheet.absoluteFillObject,
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 50,
    gap: 4,
  },
  progressBar: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.md,
    marginLeft: 10,
  },
  time: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: SIZES.sm,
    marginLeft: 8,
  },
  captionContainer: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  caption: {
    color: COLORS.white,
    fontSize: SIZES.lg,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
