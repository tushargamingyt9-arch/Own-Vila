import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, API_URL } from '../constants/theme';

const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?background=ddd&color=999&size=200&name=';

const Avatar = ({ source, size = 'medium', hasStory = false, onPress, name = '' }) => {
  const avatarSize = SIZES.avatar[size] || size;
  const borderWidth = hasStory ? 2.5 : 0;
  const gap = hasStory ? 2 : 0;

  const getImageUri = () => {
    if (source && typeof source === 'string' && source.length > 0) {
      if (source.startsWith('http')) return source;
      return `${API_URL}${source}`;
    }
    return `${DEFAULT_AVATAR}${encodeURIComponent(name)}`;
  };

  const avatar = (
    <View
      style={[
        styles.container,
        {
          width: avatarSize + (borderWidth + gap) * 2,
          height: avatarSize + (borderWidth + gap) * 2,
        },
      ]}
    >
      {hasStory && (
        <View style={[styles.storyBorder, { borderRadius: (avatarSize + (borderWidth + gap) * 2) / 2 }]}>
          <View style={{ width: avatarSize + (borderWidth + gap) * 2, height: avatarSize + (borderWidth + gap) * 2, borderRadius: (avatarSize + (borderWidth + gap) * 2) / 2, borderWidth: borderWidth, borderColor: COLORS.storyBorder }} />
        </View>
      )}
      <Image
        source={{ uri: getImageUri() }}
        style={[
          styles.image,
          {
            width: avatarSize,
            height: avatarSize,
            borderRadius: avatarSize / 2,
            position: 'absolute',
            top: borderWidth + gap,
            left: borderWidth + gap,
          },
        ]}
      />
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress}>{avatar}</TouchableOpacity>;
  }

  return avatar;
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  image: {
    backgroundColor: COLORS.borderLight,
  },
});

export default Avatar;
