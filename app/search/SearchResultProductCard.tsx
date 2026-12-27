// components/SearchResultProductCard.tsx

import ProductDetailModal from '@/components/ProductDetailModal';
import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import {
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';

interface SearchResultProductCardProps {
  product: {
    category: string;
    description: string;
    establishment: {
      id: string;
      name: string;
      deliveryCost: number;
    };
    establishmentName: string;
    productId: string;
    imageUri?: string;
    imageUrl?: string;
    name: string;
    price: number;
  };
}

const SearchResultProductCard: React.FC<SearchResultProductCardProps> = ({
  product,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = (product?.imageUri || product?.imageUrl || '').trim();
  const showImage = Boolean(imageUrl) && !imageError;
  const formattedPrice = Number(product?.price || 0).toFixed(2);

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.card}
        onPress={handleOpenModal}
        activeOpacity={0.8}
      >
        <View style={styles.productImageWrapper}>
          {showImage ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.productImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.productPlaceholder}>
              <Ionicons
                name="fast-food-outline"
                size={24}
                color={Colors.secondary || Colors.primary || '#1E88E5'}
              />
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.name} numberOfLines={1}>
            {product.name}
          </Text>
          {!!product.establishmentName && (
            <Text style={styles.establishmentName} numberOfLines={1}>
              de {product.establishmentName}
            </Text>
          )}
          {!!product.description && (
            <Text style={styles.description} numberOfLines={1}>
              {product.description}
            </Text>
          )}
        </View>

        <Text style={styles.price}>${formattedPrice}</Text>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        onRequestClose={handleCloseModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ProductDetailModal
          product={product as any}
          onClose={handleCloseModal}
          deliveryCost={Number(product?.establishment?.deliveryCost || 0)}
          establishmentId={product?.establishment?.id || ''} 
          establishmentName={product?.establishment?.name || product?.establishmentName}
          visible={false}
        />
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: Sizes.radius,
    marginBottom: Sizes.smallPadding,
    padding: Sizes.smallPadding,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderLeftWidth: 4,
    borderLeftColor: Colors.secondary,
    elevation: 1,
  },
  productImageWrapper: {
    width: 60,
    height: 60,
    borderRadius: Sizes.radius,
    overflow: 'hidden',
    marginRight: Sizes.smallPadding + 2,
    backgroundColor: '#F3F4F6',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productPlaceholder: {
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
  establishmentName: {
    fontSize: 12,
    color: Colors.lightText,
    marginTop: 2,
  },
  description: {
    fontSize: 12,
    color: Colors.lightText,
    marginTop: 2,
  },
  price: {
    fontSize: Sizes.font,
    fontWeight: '800',
    color: Colors.text,
  },
});

export default SearchResultProductCard;