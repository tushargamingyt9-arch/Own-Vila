import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/contexts/AuthContext';
import { userAPI } from '../../src/services/api';
import { COLORS, SIZES, API_URL } from '../../src/constants/theme';
import Avatar from '../../src/components/Avatar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 2;
const TILE_SIZE = (SCREEN_WIDTH - GRID_GAP * 2) / 3;

export default function UserProfileScreen() {
  const { username } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isOwnProfile = user?.username === username;

  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await userAPI.getProfile(username);
      setProfileData(data.user);
      setPosts(data.posts);
      setIsFollowing(
        data.user.followers?.some((f) => (f._id || f) === user?._id)
      );
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, [username, user?._id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleFollow = async () => {
    if (!profileData) return;
    setFollowLoading(true);
    try {
      const { data } = await userAPI.followUser(profileData._id);
      setIsFollowing(data.following);
      fetchProfile();
    } catch {
      // Silently fail
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessage = async () => {
    router.push(`/messages/${profileData._id}`);
  };

  const getImageUrl = (url) => {
    if (url?.startsWith('http')) return url;
    return `${API_URL}${url}`;
  };

  const renderHeader = () => (
    <View>
      <View style={styles.profileHeader}>
        <Avatar
          source={profileData?.avatar}
          size="xlarge"
          name={profileData?.fullName}
        />
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{posts.length}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {profileData?.followers?.length || 0}
            </Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {profileData?.following?.length || 0}
            </Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>
      </View>

      <View style={styles.bioContainer}>
        <Text style={styles.fullName}>{profileData?.fullName}</Text>
        {profileData?.bio ? (
          <Text style={styles.bio}>{profileData.bio}</Text>
        ) : null}
      </View>

      {!isOwnProfile && (
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[
              styles.followButton,
              isFollowing && styles.followingButton,
            ]}
            onPress={handleFollow}
            disabled={followLoading}
          >
            <Text
              style={[
                styles.followButtonText,
                isFollowing && styles.followingButtonText,
              ]}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.messageButton} onPress={handleMessage}>
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.tabSelector}>
        <View style={[styles.tab, styles.activeTab]}>
          <Ionicons name="grid" size={24} color={COLORS.text} />
        </View>
      </View>
    </View>
  );

  const renderGridItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/post/${item._id}`)}
      style={styles.gridItem}
    >
      <Image
        source={{ uri: getImageUrl(item.images?.[0]?.url) }}
        style={styles.gridImage}
      />
    </TouchableOpacity>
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
      <Stack.Screen options={{ title: username }} />
      <FlatList
        data={posts}
        keyExtractor={(item) => item._id}
        renderItem={renderGridItem}
        numColumns={3}
        ListHeaderComponent={renderHeader}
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
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  statsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginLeft: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: SIZES.xl,
    fontWeight: '600',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: SIZES.sm,
    color: COLORS.text,
    marginTop: 2,
  },
  bioContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  fullName: {
    fontWeight: '600',
    fontSize: SIZES.md,
    color: COLORS.text,
  },
  bio: {
    fontSize: SIZES.md,
    color: COLORS.text,
    marginTop: 2,
    lineHeight: 20,
  },
  buttonsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 8,
  },
  followButton: {
    flex: 1,
    backgroundColor: COLORS.link,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  followingButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  followButtonText: {
    fontWeight: '600',
    fontSize: SIZES.md,
    color: COLORS.white,
  },
  followingButtonText: {
    color: COLORS.text,
  },
  messageButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  messageButtonText: {
    fontWeight: '600',
    fontSize: SIZES.md,
    color: COLORS.text,
  },
  tabSelector: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.text,
  },
  gridItem: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    margin: GRID_GAP / 2,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.borderLight,
  },
});
