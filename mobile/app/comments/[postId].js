import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { commentAPI } from '../../src/services/api';
import { useAuth } from '../../src/contexts/AuthContext';
import { COLORS, SIZES } from '../../src/constants/theme';
import Avatar from '../../src/components/Avatar';

export default function CommentsScreen() {
  const { postId } = useLocalSearchParams();
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchComments = useCallback(async () => {
    try {
      const { data } = await commentAPI.getComments(postId);
      setComments(data.comments);
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    setSending(true);
    try {
      const { data } = await commentAPI.addComment(postId, {
        text: newComment.trim(),
      });
      setComments((prev) => [data, ...prev]);
      setNewComment('');
    } catch {
      // Silently fail
    } finally {
      setSending(false);
    }
  };

  const timeSince = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = [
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

  const renderComment = ({ item }) => (
    <View style={styles.commentItem}>
      <Avatar
        source={item.user?.avatar}
        size="small"
        name={item.user?.fullName}
      />
      <View style={styles.commentContent}>
        <Text style={styles.commentText}>
          <Text style={styles.commentUsername}>{item.user?.username} </Text>
          {item.text}
        </Text>
        <View style={styles.commentMeta}>
          <Text style={styles.commentTime}>{timeSince(item.createdAt)}</Text>
          {item.likes?.length > 0 && (
            <Text style={styles.commentLikes}>
              {item.likes.length} {item.likes.length === 1 ? 'like' : 'likes'}
            </Text>
          )}
          <TouchableOpacity>
            <Text style={styles.commentReply}>Reply</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity style={styles.commentLikeButton}>
        <Ionicons name="heart-outline" size={14} color={COLORS.textSecondary} />
      </TouchableOpacity>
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        data={comments}
        keyExtractor={(item) => item._id}
        renderItem={renderComment}
        contentContainerStyle={styles.commentsList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No comments yet</Text>
            <Text style={styles.emptyText}>Start the conversation.</Text>
          </View>
        }
      />

      <View style={styles.inputContainer}>
        <Avatar source={user?.avatar} size="small" name={user?.fullName} />
        <TextInput
          style={styles.input}
          placeholder="Add a comment..."
          placeholderTextColor={COLORS.textSecondary}
          value={newComment}
          onChangeText={setNewComment}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          onPress={handleAddComment}
          disabled={!newComment.trim() || sending}
        >
          <Text
            style={[
              styles.postButton,
              (!newComment.trim() || sending) && styles.postButtonDisabled,
            ]}
          >
            Post
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  commentsList: {
    paddingVertical: 8,
  },
  commentItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
  },
  commentText: {
    fontSize: SIZES.md,
    color: COLORS.text,
    lineHeight: 20,
  },
  commentUsername: {
    fontWeight: '600',
  },
  commentMeta: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 16,
  },
  commentTime: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
  },
  commentLikes: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  commentReply: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  commentLikeButton: {
    paddingLeft: 8,
    paddingTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: SIZES.md,
    color: COLORS.text,
    maxHeight: 80,
  },
  postButton: {
    color: COLORS.link,
    fontWeight: '600',
    fontSize: SIZES.md,
    marginLeft: 8,
  },
  postButtonDisabled: {
    opacity: 0.4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: SIZES.xxl,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
  },
});
