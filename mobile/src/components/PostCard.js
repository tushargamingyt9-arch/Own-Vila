import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SIZES, API_URL } from '../constants/theme';
import { postAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Avatar from './Avatar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PostCard = ({ post, onLikeUpdate }) => {
  const router = useRouter();
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likes?.includes(user?._id));
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [saved, setSaved] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleLike = useCallback(async () => {
    try {
      const newLiked = !liked;
      setLiked(newLiked);
      setLikesCount((prev) => (newLiked ? prev + 1 : prev - 1));
      const { data } = await postAPI.likePost(post._id);
      setLiked(data.liked);
      setLikesCount(data.likesCount);
      onLikeUpdate?.(post._id, data);
    } catch {
      setLiked(!liked);
      setLikesCount((prev) => (liked ? prev + 1 : prev - 1));
    }
  }, [liked, post._id, onLikeUpdate]);

  const handleSave = useCallback(async () => {
    try {
      setSaved(!saved);
      await postAPI.savePost(post._id);
    } catch {
      setSaved(!saved);
    }
  }, [saved, post._id]);

  const getImageUrl = (url) => {
    if (url?.startsWith('http')) return url;
    return `${API_URL}${url}`;
  };

  const timeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = [
      { label: 'y', seconds: 31536000 },
      { label: 'w', seconds: 604800 },
      { label: 'd', seconds: 86400 },
      { label: 'h', seconds: 3600 },
      { label: 'm', seconds: 60 },
    ];
    for (const interval of intervals) {
      const count = Math.floor(seconds / interval.seconds);
      if (count >= 1) return `${count}${interval.label}`;
    }
    return 'now';
  };

  const renderImage = ({ item }) => (
    <Image
      source={{ uri: getImageUrl(item.url) }}
      style={styles.postImage}
      resizeMode="cover"
    />
  );

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveImageIndex(viewableItems[0].index || 0);
    }
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => router.push(`/profile/${post.user?.username}`)}
      >
        <Avatar
          source={post.user?.avatar}
          size="small"
          name={post.user?.fullName}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.username}>{post.user?.username}</Text>
          {post.location ? (
            <Text style={styles.location}>{post.location}</Text>
          ) : null}
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </TouchableOpacity>

      {/* Images */}
      <FlatList
        data={post.images}
        renderItem={renderImage}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, index) => index.toString()}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
      />

      {/* Image dots indicator */}
      {post.images?.length > 1 && (
        <View style={styles.dotsContainer}>
          {post.images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === activeImageIndex && styles.activeDot,
              ]}
            />
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={26}
              color={liked ? COLORS.like : COLORS.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push(`/comments/${post._id}`)}
            style={styles.actionButton}
          >
            <Ionicons
              name="chatbubble-outline"
              size={24}
              color={COLORS.text}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons
              name="paper-plane-outline"
              size={24}
              color={COLORS.text}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleSave}>
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={COLORS.text}
          />
        </TouchableOpacity>
      </View>

      {/* Likes */}
      {likesCount > 0 && (
        <Text style={styles.likes}>
          {likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}
        </Text>
      )}

      {/* Caption */}
      {post.caption ? (
        <Text style={styles.caption}>
          <Text style={styles.captionUsername}>{post.user?.username} </Text>
          {post.caption}
        </Text>
      ) : null}

      {/* Comments preview */}
      {post.comments?.length > 0 && (
        <TouchableOpacity
          onPress={() => router.push(`/comments/${post._id}`)}
        >
          <Text style={styles.viewComments}>
            View all {post.comments.length} comments
          </Text>
        </TouchableOpacity>
      )}

      {/* Timestamp */}
      <Text style={styles.timestamp}>{timeSince(post.createdAt)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  username: {
    fontWeight: '600',
    fontSize: SIZES.md,
    color: COLORS.text,
  },
  location: {
    fontSize: SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  postImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.textLight,
    marginHorizontal: 3,
  },
  activeDot: {
    backgroundColor: COLORS.link,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginRight: 16,
  },
  likes: {
    fontWeight: '600',
    fontSize: SIZES.md,
    paddingHorizontal: 12,
    marginTop: 6,
    color: COLORS.text,
  },
  caption: {
    paddingHorizontal: 12,
    marginTop: 4,
    fontSize: SIZES.md,
    color: COLORS.text,
    lineHeight: 20,
  },
  captionUsername: {
    fontWeight: '600',
  },
  viewComments: {
    paddingHorizontal: 12,
    marginTop: 4,
    color: COLORS.textSecondary,
    fontSize: SIZES.md,
  },
  timestamp: {
    paddingHorizontal: 12,
    marginTop: 4,
    marginBottom: 4,
    color: COLORS.textSecondary,
    fontSize: SIZES.xs,
    textTransform: 'uppercase',
  },
});

export default PostCard;
