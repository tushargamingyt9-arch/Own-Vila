import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { storyAPI } from '../../src/services/api';
import { COLORS, SIZES } from '../../src/constants/theme';

export default function CreateStoryScreen() {
  const router = useRouter();
  const [media, setMedia] = useState(null);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);

  const pickMedia = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      setMedia(result.assets[0]);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your camera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      setMedia(result.assets[0]);
    }
  };

  const handleShare = async () => {
    if (!media) {
      Alert.alert('Error', 'Please select a photo');
      return;
    }

    setLoading(true);
    try {
      await storyAPI.createStory({ media: media.uri, caption });
      Alert.alert('Success', 'Story shared!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to share story');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {!media ? (
        <View style={styles.pickContainer}>
          <Ionicons name="camera-outline" size={80} color={COLORS.textLight} />
          <Text style={styles.pickTitle}>Add to your story</Text>

          <TouchableOpacity style={styles.pickButton} onPress={pickMedia}>
            <Ionicons name="images" size={22} color={COLORS.white} />
            <Text style={styles.pickButtonText}>Choose from Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.pickButton, styles.cameraButton]} onPress={takePhoto}>
            <Ionicons name="camera" size={22} color={COLORS.white} />
            <Text style={styles.pickButtonText}>Take a Photo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: media.uri }} style={styles.preview} resizeMode="cover" />

          <View style={styles.captionContainer}>
            <TextInput
              style={styles.captionInput}
              placeholder="Add a caption..."
              placeholderTextColor="rgba(255,255,255,0.7)"
              value={caption}
              onChangeText={setCaption}
              maxLength={500}
            />
          </View>

          <View style={styles.bottomActions}>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setMedia(null)}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shareButton, loading && styles.shareButtonDisabled]}
              onPress={handleShare}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <Text style={styles.shareButtonText}>Share Story</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  pickContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  pickTitle: {
    fontSize: SIZES.xxl,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 20,
    marginBottom: 30,
  },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.link,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cameraButton: {
    backgroundColor: '#333',
  },
  pickButtonText: {
    color: COLORS.white,
    fontSize: SIZES.lg,
    fontWeight: '600',
    marginLeft: 10,
  },
  previewContainer: {
    flex: 1,
  },
  preview: {
    flex: 1,
  },
  captionContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  captionInput: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: SIZES.lg,
    color: COLORS.white,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  changeButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  changeButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.md,
  },
  shareButton: {
    backgroundColor: COLORS.link,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  shareButtonDisabled: {
    opacity: 0.6,
  },
  shareButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: SIZES.md,
  },
});
