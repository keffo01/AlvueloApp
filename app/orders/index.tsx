import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Colors from '../../constants/colors';
import Sizes from '../../constants/Sizes';
import { useAuth } from '../../context/authContext';
import { UserService } from '../../services/user.service';

const MyOrdersScreen = () => {
  const { userData } = useAuth() as any;

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const fetchInProgress = useRef(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 55,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const fetchOrdersFromApi = useCallback(
    async (isRefresh = false, silent = false) => {
      if (fetchInProgress.current) return;

      fetchInProgress.current = true;
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (!silent) {
          setLoading(true);
        }
        setErrorMsg(null);

        const email = userData?.email;
        if (!email) {
          setOrders([]);
          setErrorMsg('No se encontró el correo del usuario en la sesión.');
          return;
        }
        
        const apiOrders = await UserService.getMyOrders(email);
        setOrders(apiOrders);
      } catch (error: any) {
        setErrorMsg(
          error?.message || 'Error al cargar el historial de órdenes.'
        );
      } finally {
        fetchInProgress.current = false;
        if (!silent) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [userData?.email]
  );

  useFocusEffect(
    useCallback(() => {
      void fetchOrdersFromApi();

      const interval = setInterval(() => {
        void fetchOrdersFromApi(false, true);
      }, 15000);

      const appStateSubscription = AppState.addEventListener(
        'change',
        (state) => {
          if (state === 'active') {
            void fetchOrdersFromApi(false, true);
          }
        }
      );

      return () => {
        clearInterval(interval);
        appStateSubscription.remove();
      };
    }, [fetchOrdersFromApi])
  );

  const primaryColor = Colors.primary || '#1E88E5';

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'inicio':
      case 'pendiente':
      case 'pendiente_pago':
      case 'pendiente_comercio':
        return { bg: '#FFF8E1', text: '#D97706', dot: '#F59E0B' };
      case 'pagado':
      case 'aceptado':
      case 'aceptada':
      case 'proceso':
      case 'preparando':
        return { bg: '#E0F2FE', text: '#0284C7', dot: '#0EA5E9' };
      case 'en camino':
        return { bg: '#E8F4FD', text: primaryColor, dot: primaryColor };
      case 'entregada':
      case 'entregado':
        return { bg: '#E8F5E9', text: '#2E7D32', dot: '#2E7D32' };
      case 'cancelada':
      case 'cancelado':
        return { bg: '#FFF5F5', text: '#D32F2F', dot: '#D32F2F' };
      default:
        return { bg: '#F1F5F9', text: '#475569', dot: '#64748B' };
    }
  };

  const toggleDetails = (orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  const renderItemDetails = (details: any) => {
    if (!details || typeof details !== 'object') return null;

    const entries = Object.entries(details).filter(
      ([key, val]) =>
        val !== undefined &&
        val !== null &&
        String(val).trim() !== '' &&
        key !== 'isCustomFavor'
    );

    if (entries.length === 0) return null;

    return (
      <View style={styles.itemDetailsBox}>
        {entries.map(([key, val]) => {
          const label =
            key === 'pickupLocation'
              ? 'Punto de recogida'
              : key === 'referencePrice'
                ? 'Precio de referencia'
                : key === 'mapsUrl'
                  ? 'Enlace de ubicación'
                  : key === 'fullDescription'
                    ? 'Descripción'
                    : key;

          const displayVal =
            key === 'referencePrice'
              ? `$${Number(val).toFixed(2)}`
              : String(val).trim();

          return (
            <Text key={key} style={styles.itemDetailLine}>
              • <Text style={styles.itemDetailKey}>{label}:</Text> {displayVal}
            </Text>
          );
        })}
      </View>
    );
  };

  const renderOrderItem = ({ item }: { item: any }) => {
    const orderId = String(item.orderId || '');
    const isExpanded = expandedOrderId === orderId;
    const statusLabel = item.orderStatus || item.status || 'PENDIENTE';
    const statusStyle = getStatusStyle(statusLabel);

    const orderPayload = item.orderData || {};
    const restaurantsGroup = Array.isArray(orderPayload.restaurants)
      ? orderPayload.restaurants
      : [];
    const imagesList = Array.isArray(orderPayload.images)
      ? orderPayload.images
      : [];

    const merchantNames =
      restaurantsGroup
        .map((r: any) => r.restaurantName || r.name)
        .filter(Boolean)
        .join(', ') || 'Comercio';

    const totalItemsCount = restaurantsGroup.reduce(
      (acc: number, group: any) =>
        acc +
        (group.items || []).reduce(
          (qSum: number, p: any) => qSum + Number(p.quantity || 1),
          0
        ),
      0
    );

    const headerImageUri =
      imagesList[0]?.publicUrl ||
      restaurantsGroup[0]?.imageUri ||
      'https://via.placeholder.com/150/eeeeee/cccccc?text=AlVuelo';

    const dateSource = item.createdAt || orderPayload.createdAt;
    const formattedDate = dateSource
      ? new Date(dateSource).toLocaleString([], {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Fecha no disponible';

    const subtotal = Number(orderPayload.subtotal || 0);
    const deliveryCost = Number(orderPayload.deliveryCost || 0);
    const total = Number(orderPayload.total ?? subtotal + deliveryCost);

    return (
      <View style={styles.orderCard}>
        <View style={styles.headerCard}>
          <View style={styles.avatarRing}>
            <Image source={{ uri: headerImageUri }} style={styles.restImage} />
          </View>

          <View style={styles.headerText}>
            <Text style={styles.restName} numberOfLines={2}>
              {merchantNames}
            </Text>
            <Text style={styles.orderDate} numberOfLines={1}>
              {formattedDate}
            </Text>
            <Text style={styles.orderCode} numberOfLines={1}>
              #{orderId}
            </Text>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <View
              style={[styles.statusDot, { backgroundColor: statusStyle.dot }]}
            />
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusLabel.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsRow}>
          <View style={styles.itemsPill}>
            <Ionicons
              name="bag-handle-outline"
              size={15}
              color={primaryColor}
            />
            <Text style={styles.itemsCount}>
              {totalItemsCount}{' '}
              {totalItemsCount === 1 ? 'producto' : 'productos'} •{' '}
              {restaurantsGroup.length || 1}{' '}
              {(restaurantsGroup.length || 1) === 1 ? 'comercio' : 'comercios'}
            </Text>
          </View>

          <Text style={[styles.totalAmount, { color: primaryColor }]}>
            ${total.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.reorderBtn}
          onPress={() => toggleDetails(orderId)}
          activeOpacity={0.75}
        >
          <Text style={[styles.reorderText, { color: primaryColor }]}>
            {isExpanded ? 'Ocultar Detalles' : 'Ver Detalles'}
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={primaryColor}
          />
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <Text style={styles.sectionSubtitle}>
              Detalle por Comercio / Servicio
            </Text>

            {restaurantsGroup.map((rest: any, rIdx: number) => {
              const restName =
                rest.restaurantName || rest.name || `Comercio ${rIdx + 1}`;
              const restSubtotal = (rest.items || []).reduce(
                (acc: number, prod: any) =>
                  acc + Number(prod.price || 0) * Number(prod.quantity || 1),
                0
              );

              return (
                <View
                  key={rest.restaurantId || rIdx}
                  style={styles.restaurantGroupContainer}
                >
                  <View style={styles.restaurantGroupHeader}>
                    <Ionicons
                      name="storefront-outline"
                      size={14}
                      color={primaryColor}
                    />
                    <Text
                      style={[
                        styles.restaurantGroupName,
                        { color: primaryColor },
                      ]}
                    >
                      {restName}
                    </Text>
                  </View>

                  {(rest.items || []).map((prod: any, pIdx: number) => {
                    const qty = Number(prod.quantity || 1);
                    const unitPrice = Number(prod.price || 0);
                    const prodTitle = String(prod.name || '').trim();

                    return (
                      <View key={prod.id || pIdx} style={styles.productBlock}>
                        <View style={styles.productRow}>
                          <Text style={styles.productQty}>{qty}x</Text>
                          <View style={styles.productInfoCol}>
                            <Text style={styles.productName}>{prodTitle}</Text>
                            <Text style={styles.productUnitPrice}>
                              ${unitPrice.toFixed(2)} c/u
                            </Text>
                          </View>
                          <Text style={styles.productPrice}>
                            ${(unitPrice * qty).toFixed(2)}
                          </Text>
                        </View>

                        {renderItemDetails(prod.details)}
                      </View>
                    );
                  })}

                  <View style={styles.subtotalRow}>
                    <Text style={styles.subtotalLabel}>
                      Subtotal {restName}:
                    </Text>
                    <Text style={styles.subtotalValue}>
                      ${restSubtotal.toFixed(2)}
                    </Text>
                  </View>
                </View>
              );
            })}

            {imagesList.length > 0 && (
              <View style={styles.imagesSection}>
                <Text style={styles.imagesTitle}>Fotos adjuntas</Text>
                <View style={styles.imagesRow}>
                  {imagesList.map((img: any, iIdx: number) =>
                    img?.publicUrl ? (
                      <Image
                        key={img.fileName || iIdx}
                        source={{ uri: img.publicUrl }}
                        style={styles.attachedImage}
                      />
                    ) : null
                  )}
                </View>
              </View>
            )}

            <View style={styles.dividerSmall} />

            <View style={styles.breakdownBox}>
              <View style={styles.breakdownLine}>
                <Text style={styles.breakdownLabel}>Subtotal productos:</Text>
                <Text style={styles.breakdownVal}>${subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.breakdownLine}>
                <Text style={styles.breakdownLabel}>Costo de envío:</Text>
                <Text style={styles.breakdownVal}>
                  ${deliveryCost.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.breakdownLine, styles.breakdownTotalLine]}>
                <Text style={styles.breakdownTotalLabel}>Total pagado:</Text>
                <Text
                  style={[styles.breakdownTotalVal, { color: primaryColor }]}
                >
                  ${total.toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.dividerSmall} />

            <View style={styles.metaDetailRow}>
              <Ionicons
                name="location-outline"
                size={15}
                color="#64748B"
                style={styles.metaDetailIcon}
              />
              <Text style={styles.detailInfoText}>
                <Text style={styles.detailLabel}>Dirección de entrega: </Text>
                {orderPayload.deliveryAddress || 'No especificada'}
              </Text>
            </View>

            <View style={styles.metaDetailRow}>
              <Ionicons
                name={
                  orderPayload.paymentMethod === 'cash'
                    ? 'cash-outline'
                    : 'card-outline'
                }
                size={15}
                color="#64748B"
                style={styles.metaDetailIcon}
              />
              <Text style={styles.detailInfoText}>
                <Text style={styles.detailLabel}>Método de pago: </Text>
                {orderPayload.paymentMethod === 'cash'
                  ? 'Efectivo'
                  : orderPayload.paymentMethod || 'Tarjeta'}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Historial de órdenes',
          headerStyle: { backgroundColor: primaryColor },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
        }}
      />

      <View style={[styles.topAccent, { backgroundColor: primaryColor }]} />

      <Animated.View
        style={[
          styles.listWrapper,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {loading && !refreshing ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={primaryColor} />
            <Text style={styles.loadingText}>Cargando tus órdenes...</Text>
          </View>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(item, index) => String(item.orderId || index)}
            renderItem={renderOrderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchOrdersFromApi(true)}
                colors={[primaryColor]}
                tintColor={primaryColor}
              />
            }
            ListHeaderComponent={
              <>
                {errorMsg && (
                  <View style={styles.errorBanner}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={18}
                      color="#D32F2F"
                    />
                    <Text style={styles.errorBannerText}>{errorMsg}</Text>
                    <TouchableOpacity
                      onPress={() => fetchOrdersFromApi(false)}
                      style={styles.retryBtn}
                    >
                      <Text
                        style={[styles.retryBtnText, { color: primaryColor }]}
                      >
                        Reintentar
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {orders.length > 0 && (
                  <View style={styles.summaryBanner}>
                    <View
                      style={[
                        styles.summaryIconBox,
                        { backgroundColor: '#E3F2FD' },
                      ]}
                    >
                      <Ionicons name="receipt" size={20} color={primaryColor} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.summaryTitle}>
                        {orders.length}{' '}
                        {orders.length === 1
                          ? 'pedido registrado'
                          : 'pedidos registrados'}
                      </Text>
                      <Text style={styles.summarySubtitle}>
                        Toca una orden para ver comercios, productos y entrega
                      </Text>
                    </View>
                  </View>
                )}
              </>
            }
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons
                    name="fast-food-outline"
                    size={44}
                    color={primaryColor}
                  />
                </View>
                <Text style={styles.emptyTitle}>
                  Aún no has realizado pedidos
                </Text>
                <Text style={styles.emptyText}>
                  Cuando hagas tu primer pedido en Al Vuelo, aparecerá aquí con
                  su estado y detalle.
                </Text>
              </View>
            }
          />
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background || '#F4F7FB',
  },
  topAccent: {
    height: 84,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  listWrapper: {
    flex: 1,
    marginTop: -56,
  },
  listContent: {
    paddingHorizontal: Sizes.padding || 16,
    paddingBottom: 36,
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: Sizes.padding || 16,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FED7D7',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#D32F2F',
    fontWeight: '600',
  },
  retryBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  retryBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  summaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    shadowColor: Colors.primary || '#1E88E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  summaryIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  summarySubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
  },
  restImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  headerText: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 8,
  },
  restName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  orderDate: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  orderCode: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemsCount: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  totalAmount: {
    fontWeight: '800',
    fontSize: 17,
  },
  reorderBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  reorderText: {
    fontWeight: '700',
    fontSize: 13,
    marginRight: 5,
  },
  expandedContent: {
    marginTop: 12,
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionSubtitle: {
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 10,
    fontSize: 13,
  },
  restaurantGroupContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  restaurantGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  restaurantGroupName: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  productBlock: {
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productQty: {
    fontWeight: '700',
    color: '#334155',
    width: 28,
    fontSize: 13,
  },
  productInfoCol: {
    flex: 1,
    paddingRight: 8,
  },
  productName: {
    color: '#1E293B',
    fontSize: 13,
    fontWeight: '600',
  },
  productUnitPrice: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 1,
  },
  productPrice: {
    fontWeight: '700',
    color: '#1E293B',
    fontSize: 13,
  },
  itemDetailsBox: {
    marginTop: 4,
    marginLeft: 28,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 7,
  },
  itemDetailLine: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
  },
  itemDetailKey: {
    fontWeight: '700',
    color: '#334155',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 6,
    marginTop: 2,
  },
  subtotalLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  subtotalValue: {
    fontSize: 12,
    color: '#1E293B',
    fontWeight: '700',
  },
  imagesSection: {
    marginBottom: 6,
  },
  imagesTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  imagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  attachedImage: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  dividerSmall: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
  },
  breakdownBox: {
    gap: 4,
  },
  breakdownLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  breakdownVal: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '700',
  },
  breakdownTotalLine: {
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  breakdownTotalLabel: {
    fontSize: 13,
    color: '#1E293B',
    fontWeight: '800',
  },
  breakdownTotalVal: {
    fontSize: 15,
    fontWeight: '800',
  },
  metaDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  metaDetailIcon: {
    marginTop: 2,
    marginRight: 8,
  },
  detailInfoText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  detailLabel: {
    fontWeight: '700',
    color: '#1E293B',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },
});

export default MyOrdersScreen;