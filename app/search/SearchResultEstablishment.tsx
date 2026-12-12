// components/SearchResultEstablishment.tsx

import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';

interface SearchResultEstablishmentProps {
  establishment: {
    id: string;
    name?: string;
    tags?: string[] | string;
    rating?: number | string;
    logoUrl?: string;
    imageUri?: string;
    imageUrl?: string;
    logo?: string;
  };
}

const SearchResultEstablishment: React.FC<SearchResultEstablishmentProps> = ({
  establishment,
}) => {
  const [imageError, setImageError] = useState(false);

  const imageUrl = (
    establishment?.logoUrl ||
    establishment?.imageUri ||
    establishment?.imageUrl ||
    establishment?.logo ||
    ''
  ).trim();

  const showImage = Boolean(imageUrl) && !imageError;

  const formattedTags = Array.isArray(establishment?.tags)
    ? establishment.tags.filter(Boolean).join(' • ')
    : typeof establishment?.tags === 'string'
      ? establishment.tags
      : '';

  const numericRating = Number(establishment?.rating);
  const hasRating = Number.isFinite(numericRating) && numericRating > 0;

  return (
    <Link href={`/establishment/${establishment.id}`} asChild>
      <TouchableOpacity style={styles.card} activeOpacity={0.8}>
        <View style={styles.imageWrapper}>
          {showImage ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.logoImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons
                name="storefront-outline"
                size={26}
                color={Colors.primary || '#1E88E5'}
              />
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.name} numberOfLines={1}>
            {establishment?.name || 'Comercio'}
          </Text>

          {!!formattedTags && (
            <Text style={styles.tags} numberOfLines={1}>
              {formattedTags}
            </Text>
          )}

          {hasRating && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.rating}>{numericRating.toFixed(1)}</Text>
            </View>
          )}
        </View>

        <Ionicons
          name="chevron-forward"
          size={20}
          color={Colors.lightText || '#94A3B8'}
        />
      </TouchableOpacity>
    </Link>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: Sizes.radius,
    marginBottom: Sizes.smallPadding,
    padding: Sizes.smallPadding,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    elevation: 1,
  },
  imageWrapper: {
    width: 62,
    height: 62,
    borderRadius: Sizes.radius,
    overflow: 'hidden',
    marginRight: Sizes.smallPadding + 2,
    backgroundColor: Colors.background || '#F3F4F6',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  infoContainer: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: Sizes.font,
    fontWeight: '700',
    color: Colors.text,
  },
  tags: {
    fontSize: 12,
    color: Colors.lightText,
    marginTop: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  rating: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.rating || '#D97706',
  },
});

export default SearchResultEstablishment;