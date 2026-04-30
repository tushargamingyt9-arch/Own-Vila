import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import Avatar from './Avatar';

const StoryCircle = ({ user, hasUnviewed = true, isAddStory = false, onPress }) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.avatarWrapper}>
        {isAddStory ? (
          <View style={styles.addStoryContainer}>
            <Avatar source={user?.avatar} size="story" name={user?.fullName} />
            <View style={styles.addBadge}>
              <Text style={styles.addBadgeText}>+</Text>
            </View>
          </View>
        ) : (
          <Avatar
            source={user?.avatar}
            size="story"
            hasStory={hasUnviewed}
            name={user?.fullName || user?.username}
          />
        )}
      </View>
      <Text style={styles.username} numberOfLines={1}>
        {isAddStory ? 'Your story' : user?.username}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: 14,
    width: 72,
  },
  avatarWrapper: {
    marginBottom: 4,
  },
  addStoryContainer: {
    position: 'relative',
  },
  addBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.link,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  addBadgeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  username: {
    fontSize: SIZES.xs,
    color: COLORS.text,
    textAlign: 'center',
  },
});

export default StoryCircle;
