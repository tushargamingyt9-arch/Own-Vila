import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { postAPI } from '../../src/services/api';
import { COLORS, SIZES } from '../../src/constants/theme';

export default function CreatePostScreen() {
  const router = useRouter();
  const [images, setImages] = useState([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  const pickImages = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 10,
    });

    if (!result.canceled) {
      setImages((prev) => [...prev, ...result.assets].slice(0, 10));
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
      setImages((prev) => [...prev, ...result.assets].slice(0, 10));
    }
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePost = async () => {
    if (images.length === 0) {
      Alert.alert('Error', 'Please select at least one image');
      return;
    }

    setLoading(true);
    try {
      await postAPI.createPost({
        images: images.map((img) => ({ uri: img.uri })),
        caption,
        location,
      });
      Alert.alert('Success', 'Post shared!', [
        { text: 'OK', onPress: () => {
          setImages([]);
          setCaption('');
          setLocation('');
          router.push('/(tabs)');
        }},
      ]);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      {images.length === 0 ? (
        <View style={styles.pickContainer}>
          <Ionicons name="images-outline" size={80} color={COLORS.textLight} />
          <Text style={styles.pickTitle}>Create a new post</Text>
          <Text style={styles.pickSubtitle}>Select photos from your gallery or take a new one</Text>

          <TouchableOpacity style={styles.pickButton} onPress={pickImages}>
            <Ionicons name="images" size={22} color={COLORS.white} />
            <Text style={styles.pickButtonText}>Choose from Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.pickButton, styles.cameraButton]} onPress={takePhoto}>
            <Ionicons name="camera" size={22} color={COLORS.white} />
            <Text style={styles.pickButtonText}>Take a Photo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, index) => index.toString()}
            renderItem={({ item, index }) => (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: item.uri }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close-circle" size={28} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            )}
          />

          <View style={styles.imageCountContainer}>
            <Text style={styles.imageCount}>{images.length}/10 photos</Text>
            <TouchableOpacity onPress={pickImages}>
              <Text style={styles.addMore}>+ Add more</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formContainer}>
            <TextInput
              style={styles.captionInput}
              placeholder="Write a caption..."
              placeholderTextColor={COLORS.textSecondary}
              value={caption}
              onChangeText={setCaption}
              multiline
              maxLength={2200}
            />

            <View style={styles.inputRow}>
              <Ionicons name="location-outline" size={22} color={COLORS.textSecondary} />
              <TextInput
                style={styles.locationInput}
                placeholder="Add location"
                placeholderTextColor={COLORS.textSecondary}
                value={location}
                onChangeText={setLocation}
              />
            </View>

            <TouchableOpacity
              style={[styles.shareButton, loading && styles.shareButtonDisabled]}
              onPress={handlePost}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.shareButtonText}>Share</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  pickContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  pickTitle: {
    fontSize: SIZES.xxl,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 8,
  },
  pickSubtitle: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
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
    backgroundColor: COLORS.text,
  },
  pickButtonText: {
    color: COLORS.white,
    fontSize: SIZES.lg,
    fontWeight: '600',
    marginLeft: 10,
  },
  imagePreviewContainer: {
    position: 'relative',
    width: 300,
    height: 300,
    marginRight: 8,
  },
  imagePreview: {
    width: 300,
    height: 300,
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  imageCountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  imageCount: {
    color: COLORS.textSecondary,
    fontSize: SIZES.sm,
  },
  addMore: {
    color: COLORS.link,
    fontSize: SIZES.md,
    fontWeight: '600',
  },
  formContainer: {
    paddingHorizontal: 16,
  },
  captionInput: {
    fontSize: SIZES.lg,
    color: COLORS.text,
    minHeight: 80,
    textAlignVertical: 'top',
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
    paddingVertical: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  locationInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: SIZES.lg,
    color: COLORS.text,
  },
  shareButton: {
    backgroundColor: COLORS.link,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  shareButtonDisabled: {
    opacity: 0.6,
  },
  shareButtonText: {
    color: COLORS.white,
    fontSize: SIZES.lg,
    fontWeight: '600',
  },
});
