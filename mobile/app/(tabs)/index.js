import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { postAPI, storyAPI } from '../../src/services/api';
import { useAuth } from '../../src/contexts/AuthContext';
import { COLORS, SIZES } from '../../src/constants/theme';
import PostCard from '../../src/components/PostCard';
import StoryCircle from '../../src/components/StoryCircle';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchFeed = useCallback(async (pageNum = 1, refresh = false) => {
    try {
      const [feedRes, storiesRes] = await Promise.all([
        postAPI.getFeed(pageNum),
        pageNum === 1 ? storyAPI.getFeedStories() : null,
      ]);

      if (refresh || pageNum === 1) {
        setPosts(feedRes.data.posts);
      } else {
        setPosts((prev) => [...prev, ...feedRes.data.posts]);
      }

      setHasMore(feedRes.data.hasMore);

      if (storiesRes) {
        setStories(storiesRes.data);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchFeed(1, true);
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchFeed(nextPage);
    }
  };

  const renderStories = () => (
    <View style={styles.storiesContainer}>
      <FlatList
        data={[{ isAddStory: true }, ...stories]}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.storiesList}
        renderItem={({ item }) => {
          if (item.isAddStory) {
            return (
              <StoryCircle
                user={user}
                isAddStory
                onPress={() => router.push('/story/create')}
              />
            );
          }
          return (
            <StoryCircle
              user={item.user}
              hasUnviewed={item.hasUnviewed}
              onPress={() =>
                router.push({
                  pathname: '/story/view',
                  params: { stories: JSON.stringify(item.stories), userId: item.user._id },
                })
              }
            />
          );
        }}
      />
    </View>
  );

  const renderHeader = () => (
    <View>
      {renderStories()}
      <View style={styles.separator} />
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="camera-outline" size={64} color={COLORS.textLight} />
      <Text style={styles.emptyTitle}>Welcome to Instagram</Text>
      <Text style={styles.emptyText}>
        Follow people to start seeing their photos and videos.
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.link} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <PostCard post={item} />}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  storiesContainer: {
    paddingVertical: 10,
    backgroundColor: COLORS.white,
  },
  storiesList: {
    paddingHorizontal: 12,
  },
  separator: {
    height: 0.5,
    backgroundColor: COLORS.border,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: SIZES.xxl,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
