import { ConfirmDialog, type DialogState } from '../../../shared/components/ConfirmDialog';
import * as ImagePicker from 'expo-image-picker';
import { LoadMoreButton } from '../../../shared/components/LoadMoreButton';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors, gradients,brand, fonts, spacing, radius, typography, useTheme, type AppTheme } from '../../../shared/theme';
import { StatusBar } from 'react-native';   // or add it to your react-native import
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OwnerWorkspaceHeader } from '../../../shared/components/OwnerWorkspaceHeader';
import { SegmentedToggle } from '../../../shared/components/SegmentedToggle';
import { PressableScale } from '../../../shared/components/PressableScale';
import { GradientText } from '../../../shared/components/GradientText';
import {
  ServiceCategory,
  ServiceItem,
  formatRupee,
} from '../../../shared/api/mockData';
import {
  fetchCategories,
  fetchServices,
  createCategory,
  updateCategory,
  deleteCategory,
  createService,
  updateService,
  deleteService,
  durationLabelToMinutes,
  durationMinutesToLabel,
} from '../../../shared/services/service.service';

const SERVICE_PREVIEW_COUNT = 5;

const SEGS = [
  { key: 'categories' as const, label: 'Categories' },
  { key: 'serviceList' as const, label: 'Service list' },
];
export const ServicesScreen = () => {
  const navigation = useNavigation<any>();
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const insets = useSafeAreaInsets();
const dark = theme.mode === 'dark';
const rose = theme.mode === 'color' ? brand.rose : theme.textMuted;
const ph = theme.mode === 'color' ? brand.rose : theme.textMuted;
const onGrad = dark ? '#000000' : '#FFFFFF';
const grad = (theme.mode === 'color'
  ? ['#C27D88', '#6b4a3a', '#B56B78']
  : dark ? ['#FFFFFF', '#FFFFFF'] : theme.buttonGradient) as unknown as readonly [string, string, ...string[]];
const SEGMENT_GRADIENT = grad; // existing buttons below now follow the theme
const GradFill = () => (
  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
);
const filterGrad = (theme.mode === 'color'
  ? ['#A65770', '#6B3E49', '#934B62']
  : dark ? ['#FFFFFF', '#FFFFFF'] : theme.buttonGradient) as unknown as readonly [string, string, ...string[]];
const FilterFill = () => (
  <LinearGradient colors={filterGrad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
);
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);
  const [activeSegment, setActiveSegment] = useState<'categories' | 'serviceList'>('categories');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchInput = useRef<React.ComponentRef<typeof TextInput>>(null);
 const [categories, setCategories] = useState<ServiceCategory[]>([]);
const [services, setServices] = useState<ServiceItem[]>([]);
const [loadingServices, setLoadingServices] = useState(true);
const [firstLoad, setFirstLoad] = useState(true);
const [categoryDescriptions, setCategoryDescriptions] =
  useState<Record<string, string>>({});

const [serviceDescriptions, setServiceDescriptions] =
  useState<Record<string, string>>({});

const saveLock = useRef(false);
const [saving, setSaving] = useState<'category' | 'service' | null>(null);
const [deleting, setDeleting] = useState<'category' | 'service' | null>(null);
const [deleteDialog, setDeleteDialog] = useState<DialogState | null>(null);
const [saveNotice, setSaveNotice] = useState<string | null>(null);

const loadServicesData = async (quiet = false) => {
  try {
    setLoadingServices(true);

    const [categoryData, serviceData] = await Promise.all([
      fetchCategories(),
      fetchServices(),
    ]);

    const mappedCategories: ServiceCategory[] = categoryData.map(
      (category) => ({
        id: category.id,
        name: category.name,
        imageUrl: category.imageUrl ?? '',
        serviceCount: serviceData.filter(
          (service) =>
            service.category.toLowerCase() ===
            category.name.toLowerCase()
        ).length,
      })
    );

    const mappedServices: ServiceItem[] = serviceData.map((service) => ({
      id: service.id,
      name: service.name,
      category: service.category,
      price: service.price,
      duration: durationMinutesToLabel(service.durationMins),
      popular: service.isPopular,
    }));

    setCategories(mappedCategories);
    setServices(mappedServices);

    setCategoryDescriptions(
      Object.fromEntries(
        categoryData.map((category) => [
          category.id,
          category.description ?? '',
        ])
      )
    );

    setServiceDescriptions(
      Object.fromEntries(
        serviceData.map((service) => [
          service.id,
          service.description ?? '',
        ])
      )
    );
  } catch (error: any) {
    if (!quiet) Alert.alert(
      'Unable to load services',
      error?.response?.data?.message ??
        'Please check your internet connection and try again.'
    );
  } finally {
  setLoadingServices(false);
  setFirstLoad(false);
}
};

useEffect(() => {
  loadServicesData();
}, []);

  const categoryForm = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const serviceForm = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const focusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (focusTimer.current !== null) clearTimeout(focusTimer.current);
  }, []);

  const revealField = (form: React.RefObject<React.ComponentRef<typeof ScrollView> | null>, target: number) => {
    if (focusTimer.current !== null) clearTimeout(focusTimer.current);
    focusTimer.current = setTimeout(() => {
      form.current?.getScrollResponder()?.scrollResponderScrollNativeHandleToKeyboard(target, 24, true);
    }, 350);
  };

  // Category Modal State (Add or Edit)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [categoryPhoto, setCategoryPhoto] = useState<string | null>(null);

  const pickCategoryPhoto = async () => {
    Keyboard.dismiss();
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
      if (!result.canceled && result.assets[0]) setCategoryPhoto(result.assets[0].uri);
    } catch {
      Alert.alert('Could not open photos', 'Please try again.');
    }
  };
  

  // Service Modal State (Add or Edit)
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [serviceCategory, setServiceCategory] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  const [serviceDuration, setServiceDuration] = useState('60m');
  const [serviceDesc, setServiceDesc] = useState('');

  // Open Edit Category Modal
  const handleOpenEditCategory = (category: ServiceCategory) => {
  setEditingCategory(category);
  setCategoryPhoto(category.imageUrl ?? null);
  setCatName(category.name);
  setCatDesc(categoryDescriptions[category.id] ?? '');
  setIsCategoryModalOpen(true);
};

  // Open Add Category Modal
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCategoryPhoto(null);
    setCatDesc('');
    
    setIsCategoryModalOpen(true);
  };

  // Save Category (Create or Update)
  const handleSaveCategory = async () => {
  if (!catName.trim()) {
    Alert.alert('Required', 'Please enter a category name.');
    return;
  }

  if (saveLock.current) return;
  saveLock.current = true;
  setSaving('category');
  Keyboard.dismiss();
  try {
    if (editingCategory) {
      await updateCategory(editingCategory.id, {
        name: catName.trim(),
        description: catDesc.trim(),
        imageUri: categoryPhoto,
      });
    } else {
      await createCategory({
        name: catName.trim(),
        description: catDesc.trim(),
        imageUri: categoryPhoto,
      });
    }

    setIsCategoryModalOpen(false);
    setEditingCategory(null);
    setCatName('');
    setCatDesc('');
    setCategoryPhoto(null);

    setSaveNotice(
      editingCategory
        ? 'Category updated successfully.'
        : 'Category created successfully.'
    );
    void loadServicesData(true);
  } catch (error: any) {
    Alert.alert(
      'Unable to save category',
      error?.response?.data?.message ??
        'Please try again.'
    );
   } finally {
    saveLock.current = false;
    setSaving(null);
  }
};

  const confirmDelete = (kind: 'category' | 'service', id: string) => {
    if (saveLock.current) return;
    Keyboard.dismiss();
    setDeleteDialog({
      title: `Delete this ${kind}?`,
      message: 'This cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        if (saveLock.current) return;
        saveLock.current = true;
        setDeleting(kind);
        setDeleteDialog(null);
        try {
          if (kind === 'category') {
            await deleteCategory(id);
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
          } else {
            await deleteService(id);
            setIsServiceModalOpen(false);
            setEditingService(null);
          }
          setSaveNotice(kind === 'category' ? 'Category deleted successfully.' : 'Service deleted successfully.');
          await loadServicesData(true);
        } catch (error: any) {
          setDeleteDialog({
            title: `Unable to delete ${kind}`,
            message: error?.response?.data?.message ?? 'Please try again.',
            confirmLabel: 'OK',
            cancelLabel: 'Close',
            onConfirm: () => setDeleteDialog(null),
          });
        } finally {
          saveLock.current = false;
          setDeleting(null);
        }
      },
    });
  };

  // Click on a Category Card -> Switch to Service List and filter by that category
  const handleCategoryCardPress = (categoryName: string) => {
    setSearchQuery('');
    setFiltersOpen(false);
    setSelectedCategoryFilter(categoryName);
    setActiveSegment('serviceList');
  };

  // Open Edit Service Modal
  const handleOpenEditService = (service: ServiceItem) => {
  setEditingService(service);
  setServiceName(service.name);
  setServiceCategory(service.category);
  setServicePrice(service.price.toString());
  setServiceDuration(service.duration);
  setServiceDesc(serviceDescriptions[service.id] ?? '');
  setIsServiceModalOpen(true);
};

  // Open Add Service Modal
  const handleOpenAddService = () => {
    setEditingService(null);
    setServiceName('');
   setServiceCategory(
  selectedCategoryFilter || categories[0]?.name || ''
);
    setServicePrice('2500');
    setServiceDuration('1h');
    setServiceDesc('');
    setIsServiceModalOpen(true);
  };

  // Save Service (Create or Update)
  const handleSaveService = async () => {
  const name = serviceName.trim();
  const price = Number(servicePrice);
  const durationMins = durationLabelToMinutes(serviceDuration);

  if (!name) {
    Alert.alert('Required', 'Please enter a service name.');
    return;
  }

  if (!serviceCategory.trim()) {
    Alert.alert('Required', 'Please select a category.');
    return;
  }

  if (!servicePrice.trim() || !Number.isFinite(price) || price <= 0) {
    Alert.alert('Invalid price', 'Please enter a valid service price.');
    return;
  }

  if (!durationMins || durationMins <= 0) {
    Alert.alert('Invalid duration', 'Please enter a valid duration.');
    return;
  }

  if (saveLock.current) return;
  saveLock.current = true;
  setSaving('service');
  Keyboard.dismiss();
  try {
    const payload = {
      name,
      category: serviceCategory,
      description: serviceDesc.trim(),
      durationMins,
      bufferMins: 0,
      price,
      isPopular: editingService?.popular ?? false,
      isActive: true,
    };

    if (editingService) {
      await updateService(editingService.id, payload);
    } else {
      await createService(payload);
    }

    setIsServiceModalOpen(false);
    setEditingService(null);
    setServiceName('');
    setServicePrice('');
    setServiceDuration('60m');
    setServiceDesc('');

    setSaveNotice(
      editingService
        ? 'Service updated successfully.'
        : 'Service created successfully.'
    );
    void loadServicesData(true);
  } catch (error: any) {
    Alert.alert(
      'Unable to save service',
      error?.response?.data?.message ??
        'Please try again.'
    );
   } finally {
    saveLock.current = false;
    setSaving(null);
  }
};

  // Filter Services by Category and Search Text
  const query = searchQuery.trim().toLowerCase();
  const matchingCategories = categories.filter((category) => category.name.toLowerCase().includes(query));
  const categoryOptions = [
    { id: '__all__', name: null, label: `All (${services.length})` },
    ...matchingCategories.map((category) => ({
      id: category.id,
      name: category.name,
      label: `${category.name} (${services.filter((service) => service.category.toLowerCase() === category.name.toLowerCase()).length})`,
    })),
  ];
  const filteredServices = services.filter((s) => {
    const matchesCategory =
      !selectedCategoryFilter || selectedCategoryFilter === 'All'
        ? true
        : s.category.toLowerCase() === selectedCategoryFilter.toLowerCase();

    const matchesSearch =
      !query || s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
  const visibleServices = servicesExpanded ? filteredServices : filteredServices.slice(0, SERVICE_PREVIEW_COUNT);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle={theme.statusBar} />
<View>
  <OwnerWorkspaceHeader
    topInset={insets.top}
    eyebrow="THE TREATMENT MENU"
    title="Services & rituals"
    subtitle="See all Categories and Services"
    onProfilePress={() =>
      navigation.navigate('Profile', {
        name: 'Isabella Rossi',
        subtitle: 'Salon Owner & Director · ID OWN-0001',
        caption: 'OWNER WORKSPACE',
        initials: 'IR',
      })
    }
  />

</View>
<ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
  <View style={styles.toggleWrap}>
    <SegmentedToggle options={SEGS} value={activeSegment} onChange={(segment) => {
      setFiltersOpen(false);
      Keyboard.dismiss();
      setActiveSegment(segment);
    }} />
  </View>

        {/* ============================================================ */}
        {/* VIEW 1: CATEGORIES GRID                                      */}
        {/* ============================================================ */}
       {firstLoad ? (
  <View style={styles.loaderBox} accessible accessibilityRole="progressbar" accessibilityLabel="Loading services and categories" accessibilityState={{ busy: true }}>
    <ActivityIndicator size="large" color={theme.accent} />
    <Text style={styles.loaderText}>{activeSegment === 'categories' ? 'Loading categories…' : 'Loading services…'}</Text>
  </View>
) : activeSegment === 'categories' ? (
          <View>
            <View style={styles.sectionHeaderRow}>
  <View>
    <Text style={styles.subCaption}>SERVICE CATEGORIES</Text>
    <GradientText colors={theme.headingGradient} style={styles.subTitle}>Explore your menu</GradientText>
  </View>
  <TouchableOpacity accessibilityRole="button" accessibilityLabel="Add category" onPress={handleOpenAddCategory} activeOpacity={0.8} style={styles.addBtnWrap}>
    <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.addBtnGradient}>
      <Ionicons name="add" size={16} color={onGrad} style={{ marginRight: 2 }} />
      <Text style={styles.addBtnText}>Add</Text>
    </LinearGradient>
  </TouchableOpacity>
</View>

            {/* 2-Column Categories Grid */}
            <View style={styles.categoryGrid}>
              {(categoriesExpanded ? categories : categories.slice(0, 2)).map((cat) => {
                const count = services.filter((s) => s.category.toLowerCase() === cat.name.toLowerCase()).length;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={styles.categoryCard}
                    activeOpacity={0.88}
                    onPress={() => handleCategoryCardPress(cat.name)}
                  >
                    {cat.imageUrl ? <Image source={{ uri: cat.imageUrl }} style={styles.categoryImage} /> : null}
                    <View style={styles.categoryOverlay}>
  <View style={styles.categoryHeader}>
    <View style={styles.actionIconCircle}>
      <Ionicons name="eye-outline" size={15} color={colors.plumDeep} />
    </View>
    <TouchableOpacity
      style={styles.actionIconCircle}
      activeOpacity={0.8}
      onPress={(e) => {
        e.stopPropagation();
        handleOpenEditCategory(cat);
      }}
    >
      <Ionicons name="pencil" size={15} color={colors.plumDeep} />
    </TouchableOpacity>
  </View>
  <View>
    <Text style={styles.categoryName}>{cat.name}</Text>
    <Text style={styles.categoryServicesText}>{count > 0 ? count : cat.serviceCount} Services</Text>
  </View>
</View>
                  </TouchableOpacity>
                );
              })}
            </View>
            {categories.length > 2 && (
              <LoadMoreButton
                remaining={categoriesExpanded ? 0 : categories.length - 2}
                expanded={categoriesExpanded}
                onPress={() => setCategoriesExpanded(value => !value)}
              />
            )}
          </View>
        ) : (
          /* ============================================================ */
          /* VIEW 2: SERVICE LIST VIEW                                    */
          /* ============================================================ */
          <View>
            {/* Search Bar + Add Button */}
            
            <View style={styles.searchRow}>
  <View style={styles.searchBar}>
    <PressableScale accessibilityRole="button" accessibilityLabel="Search services" hitSlop={8} onPress={() => {
      setFiltersOpen(true);
      searchInput.current?.focus();
    }}>
      <Ionicons name="search" size={16} color={rose} />
    </PressableScale>
    <TextInput
      ref={searchInput}
      style={styles.searchInput}
      placeholder="Search treatments..."
      placeholderTextColor={theme.mode === 'light' ? '#000000' : ph}
      value={searchQuery}
      onFocus={() => setFiltersOpen(true)}
      onPressIn={() => setFiltersOpen(true)}
      onBlur={() => setFiltersOpen(false)}
      onChangeText={(text) => {
        setSearchQuery(text);
        setFiltersOpen(true);
      }}
    />
    <PressableScale accessibilityRole="button" accessibilityLabel="Category filters" accessibilityState={{ expanded: filtersOpen }} hitSlop={8} onPress={() => setFiltersOpen(!filtersOpen)}>
      <Ionicons name={filtersOpen ? 'chevron-up' : 'chevron-down'} size={16} color={rose} />
    </PressableScale>
  </View>
</View>

            {filtersOpen && <View style={styles.filterDropdown}>
              <ScrollView style={styles.filterDropdownScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled keyboardShouldPersistTaps="handled">
              {categoryOptions.map((filter, index) => {
                const selected = selectedCategoryFilter?.toLowerCase() === filter.name?.toLowerCase();
                return (
                  <PressableScale
                    key={filter.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[styles.filterOption, index > 0 && styles.filterOptionDivider, selected && styles.filterOptionSelected]}
                    onPress={() => {
                      setSelectedCategoryFilter(filter.name);
                      setSearchQuery('');
                      setFiltersOpen(false);
                      Keyboard.dismiss();
                    }}
                  >
                    <Text style={[styles.filterOptionText, selected && styles.filterOptionTextSelected]} numberOfLines={1}>{filter.label}</Text>
                    {selected && <Feather name="check" size={16} color={theme.accent} />}
                  </PressableScale>
                );
              })}
              {!matchingCategories.length && <Text style={styles.filterEmpty}>No matching categories</Text>}
              </ScrollView>
            </View>}

            {/* Showing Count Indicator */}
            <View style={styles.countRow}>
  <Text style={styles.showingText}>
    Showing <Text style={{ fontWeight: '700' }}>{visibleServices.length} of {filteredServices.length} services</Text>
    {selectedCategoryFilter && selectedCategoryFilter !== 'All' ? ` in ${selectedCategoryFilter}` : ''}
  </Text>
  <TouchableOpacity onPress={handleOpenAddService} activeOpacity={0.8} style={styles.addBtnWrap}>
    <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.addBtnGradient}>
      <Ionicons name="add" size={16} color={onGrad} style={{ marginRight: 2 }} />
      <Text style={styles.addBtnText}>Add</Text>
    </LinearGradient>
  </TouchableOpacity>
</View>

            {/* Service Rows */}
            {visibleServices.map((service) => (
              <TouchableOpacity key={service.id} style={styles.serviceRow} onPress={() => handleOpenEditService(service)} activeOpacity={0.8}>
  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.serviceAvatar}>
    <Text style={styles.serviceAvatarText}>{service.name.charAt(0)}</Text>
  </LinearGradient>
  <View style={styles.serviceInfo}>
    {service.popular && (
      <View style={styles.popularBadge}>
        <Text style={styles.popularBadgeText}>POPULAR</Text>
      </View>
    )}
    <Text style={styles.serviceName} numberOfLines={1}>{service.name}</Text>
    <Text style={styles.serviceCategoryText}>{service.category}</Text>
  </View>
  <View style={styles.servicePriceBlock}>
    <Text style={styles.servicePrice}>{formatRupee(service.price)}</Text>
    <Ionicons name="chevron-forward" size={18} color={theme.text} />
  </View>
</TouchableOpacity>
            ))}
            {filteredServices.length > SERVICE_PREVIEW_COUNT && (
              <LoadMoreButton
                remaining={servicesExpanded ? 0 : filteredServices.length - SERVICE_PREVIEW_COUNT}
                expanded={servicesExpanded}
                onPress={() => setServicesExpanded(value => !value)}
              />
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ============================================================ */}
      {/* MODAL 1: NEW / EDIT CATEGORY MODAL                           */}
      {/* ============================================================ */}
      <Modal visible={isCategoryModalOpen} transparent animationType="slide" onRequestClose={() => {
        if (deleteDialog) setDeleteDialog(null);
        else if (!saveLock.current) { setIsCategoryModalOpen(false); setEditingCategory(null); }
      }}>
        <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalCard}>
            {/* Modal Header */}
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>SERVICE CATEGORIES</Text>
                <Text style={styles.modalTitle}>
                  {editingCategory ? 'Edit category' : 'New category'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => {
                  setIsCategoryModalOpen(false);
                  setEditingCategory(null);
                }}
              >
                <Ionicons name="close" size={18} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView ref={categoryForm} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 520, flexShrink: 1 }}>
              {/* Category Name */}
              <View style={styles.inputHeaderRow}>
                <Text style={styles.inputLabel}>CATEGORY NAME</Text>
                <Text style={styles.charCounter}>{catName.length}/30</Text>
              </View>
              <TextInput onFocus={event => revealField(categoryForm, event.nativeEvent.target)}
                style={styles.modalInput}
                placeholder="e.g. Bridal Packages"
                placeholderTextColor={ph}
                value={catName}
                onChangeText={(t) => setCatName(t.slice(0, 30))}
                maxLength={30}
              />

              {/* Short Description */}
              <View style={styles.inputHeaderRow}>
                <Text style={styles.inputLabel}>SHORT DESCRIPTION</Text>
                <Text style={styles.optionalBadge}>optional</Text>
              </View>
              <TextInput onFocus={event => revealField(categoryForm, event.nativeEvent.target)}
                style={[styles.modalInput, { height: 70, textAlignVertical: 'top' }]}
                placeholder="What treatments does this category include?"
                placeholderTextColor={ph}
                multiline
                value={catDesc}
                onChangeText={setCatDesc}
              />

              {/* Category Photo */}
              <View style={styles.inputHeaderRow}>
                <Text style={styles.inputLabel}>CATEGORY PHOTO</Text>
                <Text style={styles.optionalBadge}>optional</Text>
              </View>
              <View style={styles.photoUploadRow}>
                <View style={styles.photoPreviewBox}>
                  {categoryPhoto ? (
                    <Image source={{ uri: categoryPhoto }} style={{ width: 68, height: 68, borderRadius: radius.md }} />
                  ) : (
                    <Ionicons name="image-outline" size={24} color={theme.textMuted} />
                  )}
                </View>
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <TouchableOpacity style={styles.uploadBtnWrap} activeOpacity={0.8} onPress={pickCategoryPhoto}>
  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.uploadBtn}>
    <Text style={styles.uploadBtnText}>Upload photo</Text>
  </LinearGradient>
</TouchableOpacity>
                  <Text style={styles.photoHelpText}>
                    Choose a photo from your device.
                  </Text>
                </View>
              </View>

              {/* Modal Buttons */}
              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={() => {
                    setIsCategoryModalOpen(false);
                    setEditingCategory(null);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.btnSecondaryText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnPrimaryOuter} onPress={handleSaveCategory} disabled={saving !== null || deleting !== null} accessibilityState={{ disabled: saving !== null || deleting !== null, busy: saving === 'category' }} activeOpacity={0.8}>
  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.btnPrimary}>
    {saving === 'category' && <ActivityIndicator size="small" color={onGrad} style={styles.buttonSpinner} />}
                    <Text style={styles.btnPrimaryText}>{saving === 'category' ? 'Saving…' : editingCategory ? 'Save changes' : 'Add category'}</Text>
  </LinearGradient>
</TouchableOpacity>
              </View>

              {/* Delete Option if Editing */}
              {editingCategory && (
                <PressableScale
                  style={[styles.btnPrimaryOuter, styles.deleteButton]}
                  disabled={saving !== null || deleting !== null}
                  onPress={() => confirmDelete('category', editingCategory.id)}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: saving !== null || deleting !== null, busy: deleting === 'category' }}
                >
                  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.btnPrimary}>
                    {deleting === 'category' && <ActivityIndicator size="small" color={onGrad} style={styles.buttonSpinner} />}
                    <Text style={styles.btnPrimaryText}>{deleting === 'category' ? 'Deleting…' : 'Delete this category'}</Text>
                  </LinearGradient>
                </PressableScale>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
        <ConfirmDialog inline dialog={deleteDialog} onClose={() => setDeleteDialog(null)} />
      </Modal>

      {/* ============================================================ */}
      {/* MODAL 2: NEW / EDIT SERVICE MODAL                            */}
      {/* ============================================================ */}
      <Modal visible={isServiceModalOpen} transparent animationType="slide" onRequestClose={() => {
        if (deleteDialog) setDeleteDialog(null);
        else if (!saveLock.current) {
          setIsServiceModalOpen(false);
          setEditingService(null);
        }
      }}>
        <KeyboardAvoidingView style={styles.modalBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalEyebrow}>SERVICE LIST</Text>
                <Text style={styles.modalTitle}>
                  {editingService ? 'Edit service' : 'New service'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => {
                  setIsServiceModalOpen(false);
                  setEditingService(null);
                }}
              >
                <Ionicons name="close" size={18} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView ref={serviceForm} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 520, flexShrink: 1 }}>
              <Text style={styles.inputLabel}>SERVICE NAME</Text>
              <TextInput onFocus={event => revealField(serviceForm, event.nativeEvent.target)}
                style={styles.modalInput}
                placeholder="e.g. Signature Balayage"
                placeholderTextColor={theme.textMuted}
                value={serviceName}
                onChangeText={setServiceName}
              />

              <Text style={styles.inputLabel}>CATEGORY</Text>
              <View style={styles.filterWrap}>
  {categories.map((cat) => {
    const count = services.filter(
      (service) =>
        service.category.toLowerCase() === cat.name.toLowerCase()
    ).length;

    const selected =
      serviceCategory.toLowerCase() === cat.name.toLowerCase();

    return (
      <TouchableOpacity
        key={cat.id}
        style={[
          styles.filterPill,
          selected && styles.filterPillActive,
        ]}
        onPress={() => setServiceCategory(cat.name)}
        activeOpacity={0.8}
      >
        {selected && <FilterFill />}
        <Text
          style={[
            styles.filterPillText,
            selected && styles.filterPillTextActive,
          ]}
        >
          {cat.name} ({count})
        </Text>
      </TouchableOpacity>
    );
  })}
</View>

              <View style={styles.twoColumnRow}>
                <View style={{ flex: 1, marginRight: spacing.sm }}>
                  <Text style={styles.inputLabel}>DURATION</Text>
                  <TextInput onFocus={event => revealField(serviceForm, event.nativeEvent.target)}
                    style={styles.modalInput}
                    placeholder="e.g. 1h"
                    placeholderTextColor={theme.textMuted}
                    value={serviceDuration}
                    onChangeText={setServiceDuration}
                  />
                </View>

                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <Text style={styles.inputLabel}>PRICE (₹)</Text>
                  <TextInput onFocus={event => revealField(serviceForm, event.nativeEvent.target)}
                    style={styles.modalInput}
                    placeholder="e.g. 2500"
                    placeholderTextColor={theme.textMuted}
                    value={servicePrice}
                    onChangeText={setServicePrice}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Quick Duration Chips */}
              <View style={styles.chipsRow}>
                {['30m', '45m', '1h', '1h 15m', '1h 30m', '2h', '2h 30m'].map((chip) => (
                  <TouchableOpacity
                    key={chip}
                    style={[styles.chip, serviceDuration === chip && styles.chipActive]}
                    onPress={() => setServiceDuration(chip)}
                  >
                    {serviceDuration === chip && <FilterFill />}
                    <Text style={[styles.chipText, serviceDuration === chip && styles.chipTextActive]}>
                      {chip}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>DESCRIPTION</Text>
              <TextInput onFocus={event => revealField(serviceForm, event.nativeEvent.target)}
                style={[styles.modalInput, { height: 60 }]}
                placeholder="What does this service include?"
                placeholderTextColor={theme.textMuted}
                multiline
                value={serviceDesc}
                onChangeText={setServiceDesc}
              />

              {/* Action Buttons */}
              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={() => {
                    setIsServiceModalOpen(false);
                    setEditingService(null);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.btnSecondaryText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnPrimaryOuter}
                  onPress={() => {
                    if (!editingService) { void handleSaveService(); return; }
                    Keyboard.dismiss();
                    setDeleteDialog({
                      title: 'Save service changes?',
                      message: 'This will update the service in your list.',
                      confirmLabel: 'Save changes',
                      cancelLabel: 'Cancel',
                      onConfirm: () => {
                        setDeleteDialog(null);
                        void handleSaveService();
                      },
                    });
                  }} disabled={saving !== null || deleting !== null} accessibilityState={{ disabled: saving !== null || deleting !== null, busy: saving === 'service' }}
                  activeOpacity={0.8}
                >
                  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.btnPrimary}>
  {saving === 'service' && <ActivityIndicator size="small" color={onGrad} style={styles.buttonSpinner} />}
                    <Text style={styles.btnPrimaryText}>{saving === 'service' ? 'Saving…' : editingService ? 'Save changes' : 'Add service'}</Text>
</LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Delete Service Option if Editing */}
              {editingService && (
                <PressableScale
                  style={[styles.btnPrimaryOuter, styles.deleteButton]}
                  disabled={saving !== null || deleting !== null}
                  onPress={() => confirmDelete('service', editingService.id)}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: saving !== null || deleting !== null, busy: deleting === 'service' }}
                >
                  <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.btnPrimary}>
                    {deleting === 'service' && <ActivityIndicator size="small" color={onGrad} style={styles.buttonSpinner} />}
                    <Text style={styles.btnPrimaryText}>{deleting === 'service' ? 'Deleting…' : 'Delete this service'}</Text>
                  </LinearGradient>
                </PressableScale>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
        <ConfirmDialog inline dialog={deleteDialog} onClose={() => setDeleteDialog(null)} />
      </Modal>
      {saveNotice && (
        <View style={styles.saveNoticeOverlay} accessibilityViewIsModal>
          <View style={styles.saveNoticeCard}>
            <Ionicons name="checkmark-circle-outline" color={theme.accent} size={34} />
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.saveNoticeText}>{saveNotice}</Text>
            <TouchableOpacity accessibilityRole="button" onPress={() => setSaveNotice(null)} style={[styles.addBtnWrap, styles.doneButton]}>
              <LinearGradient colors={grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.addBtnGradient, styles.doneGradient]}>
                <Text style={[styles.addBtnText, { fontSize: 16 }]}>Done</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const makeStyles = (theme: AppTheme) => { 
  const rose = theme.mode === 'color' ? brand.rose : theme.textMuted;
  const border = theme.mode === 'color' ? brand.purple : theme.outline;
  const onGrad = theme.mode === 'dark' ? '#000000' : '#FFFFFF';
  return StyleSheet.create({
    saveNoticeOverlay: { ...StyleSheet.absoluteFill, zIndex: 100, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
    saveNoticeCard: { width: '100%', maxWidth: 420, borderRadius: 24, backgroundColor: theme.bg, padding: 32, gap: 18, alignItems: 'center' },
    doneButton: { width: '100%' },
    doneGradient: { width: '100%', minHeight: 56, justifyContent: 'center' },
    saveNoticeText: { fontFamily: fonts.sansMedium, color: theme.text, fontSize: 16, textAlign: 'center' },
    toggleWrap: { marginTop: spacing.md, marginBottom: spacing.md },
    loaderBox: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 12 },
    loaderText: { fontFamily: fonts.sansMedium, fontSize: 13, color: theme.textMuted },
    screen: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    headerSectionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    headerTextBox: {
      flex: 1,
    },
    profileAvatarBtn: {
      marginLeft: spacing.md,
      borderRadius: 26,
      shadowColor: '#2B0A3B',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 6,
    },
    profileAvatarGradient: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileAvatarText: {
      fontFamily: fonts.sansBold,
      fontSize: 16,
      color: '#FFFFFF',
    },
    addBtnWrap: {
      borderRadius: radius.pill,
      overflow: 'hidden',
      shadowColor: '#2B0A3B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
    addBtnGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: radius.pill,
    },
    addBtnText: { fontSize: 13, fontWeight: '700', color: onGrad, letterSpacing: 0.2 },
    headerSection: {
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    caption: {
      ...typography.captionTracked,
      color: theme.textMuted,
      marginBottom: spacing.xs,
    },
    title: {
      ...typography.serifH1,
      fontSize: 28,
      color: theme.text,
    },
    segmentedContainer: {
      flexDirection: 'row',
      backgroundColor: theme.mode === 'dark' ? '#1F0B2B' : '#22062C',
      borderRadius: radius.pill,
      padding: 3,
      marginBottom: spacing.lg,
    },
    segmentTab: {
      flex: 1,
      paddingVertical: 9,
      alignItems: 'center',
      borderRadius: radius.pill,
    },
    segmentTabActive: {
      backgroundColor: theme.surface,
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      elevation: 2,
    },
    segmentText: {
      fontSize: 13,
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.72)',
    },
    segmentTextActive: {
      color: theme.mode === 'dark' ? '#FFFFFF' : colors.plumDeep,
      fontWeight: '700',
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginBottom: spacing.md,
    },
    
    headerRightGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    addCategoryHeaderBtn: {
      borderRadius: radius.pill,
      overflow: 'hidden',
      shadowColor: colors.plumDeep,
      shadowOpacity: 0.2,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 3,
      elevation: 2,
    },
    addCategoryHeaderGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.pill,
    },
    addCategoryHeaderText: { fontSize: 11, fontWeight: '700', color: onGrad },
    subCaption: { fontFamily: fonts.sans, fontSize: 10, letterSpacing: 2, color: theme.text, marginBottom: 2 },
subTitle: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 34 },
    categoryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    categoryCard: { width: '48%', height: 200, borderRadius: 28, overflow: 'hidden', marginBottom: 12, backgroundColor: theme.surface },
    categoryImage: {
      width: '100%',
      height: '100%',
      position: 'absolute',
    },
    categoryOverlay: { flex: 1, padding: 12, justifyContent: 'space-between', backgroundColor: 'rgba(46, 42, 40, 0.30)' },
    categoryHeader: { flexDirection: 'row', justifyContent: 'flex-end', gap: 6 },
actionIconCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' },
categoryName: { fontFamily: fonts.heading, fontSize: 24, lineHeight: 30, color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
categoryServicesText: { fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.9)' },
searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, paddingHorizontal: 14, borderRadius: 14, backgroundColor: theme.card, boxShadow: '0px 6px 16px rgba(104, 51, 124, 0.12)' },
searchInput: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: theme.mode === 'light' ? '#000000' : theme.text },
    filterDropdown: { borderRadius: 16, overflow: 'hidden', backgroundColor: theme.surface, boxShadow: '0px 12px 28px rgba(43, 10, 59, 0.28)', marginBottom: spacing.md },
    filterDropdownScroll: { maxHeight: 240 },
    filterOption: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 16 },
    filterOptionDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.divider },
    filterOptionSelected: { backgroundColor: theme.accentSoft },
    filterOptionText: { flexShrink: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: theme.text },
    filterOptionTextSelected: { color: theme.accent },
    filterEmpty: { padding: 14, fontFamily: fonts.sans, fontSize: 13, color: theme.textMuted },
    addButtonOuter: {
      borderRadius: 22,
      overflow: 'hidden',
      shadowColor: colors.plumDeep,
      shadowOpacity: 0.25,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      elevation: 3,
    },
    addButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
    },
    filterWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: spacing.sm },
filterPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: theme.card, borderWidth: 1, borderColor: border, overflow: 'hidden' },
filterPillActive: { borderColor: 'transparent' },
filterPillText: { fontFamily: fonts.sansMedium, fontSize: 12, color: rose },
filterPillTextActive: { fontFamily: fonts.sansBold, fontSize: 12, color: onGrad },
countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: spacing.sm },
showingText: { fontFamily: fonts.sans, fontSize: 12, color: theme.text },

serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 14, borderRadius: 24, backgroundColor: theme.surface, boxShadow: '3px 6px 12px rgba(107, 74, 58, 0.28)' },
serviceAvatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
serviceAvatarText: { fontFamily: fonts.sansBold, fontSize: 18, color: onGrad },
serviceInfo: { flex: 1, gap: 2 },
serviceName: { fontFamily: fonts.heading, fontSize: 20, color: theme.text },
    serviceMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    serviceCategoryText: { fontFamily: fonts.sans, fontSize: 12, color: rose },
popularBadge: { alignSelf: 'flex-start', backgroundColor: '#3E8E6B22', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
popularBadgeText: { fontFamily: fonts.sansBold, fontSize: 8, letterSpacing: 1.2, color: '#2F7A58' },
servicePriceBlock: { flexDirection: 'row', alignItems: 'center', gap: 10 },
servicePrice: { fontFamily: fonts.heading, fontSize: 17, color: theme.text },
    editActionDots: {
      padding: 4,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalCard: { backgroundColor: theme.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: Platform.OS === 'ios' ? 36 : spacing.xl, maxHeight: '90%' },
    modalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: spacing.md,
    },
    modalEyebrow: { ...typography.captionTracked, fontSize: 10, color: theme.text, marginBottom: 2 },
modalTitle: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 36, color: theme.mode === 'color' ? brand.rose : theme.text },
modalCloseCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme.card, justifyContent: 'center', alignItems: 'center' },
    inputHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    inputLabel: { ...typography.captionTracked, fontSize: 10, color: theme.text, marginBottom: 6 },
charCounter: { fontSize: 10, color: rose },
optionalBadge: { fontSize: 10, fontStyle: 'italic', color: rose },
modalInput: { backgroundColor: theme.card, borderRadius: 14, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 12, color: theme.text, marginBottom: spacing.md, borderWidth: 1, borderColor: border },
    photoUploadRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    photoPreviewBox: {
      width: 72,
      height: 72,
      borderRadius: radius.md,
      backgroundColor: theme.bg,
      borderWidth: 1.5,
      borderColor: theme.divider,
      borderStyle: 'dashed',
      justifyContent: 'center',
      alignItems: 'center',
    },
    uploadBtnWrap: { alignSelf: 'flex-start', borderRadius: 20, overflow: 'hidden' },
    uploadBtn: { paddingHorizontal: 18, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
uploadBtnText: { color: onGrad, fontSize: 12, fontWeight: '700' },
photoHelpText: { fontSize: 10, color: rose, lineHeight: 14 },
    iconSelectionRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: spacing.md,
    },
    iconSelectCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent' },
iconSelectCircleActive: { borderColor: border },
    modalButtonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
      gap: 12,
    },
    btnSecondary: { flex: 1, paddingVertical: 14, borderRadius: radius.pill, backgroundColor: theme.bg, borderWidth: 1, borderColor: border, alignItems: 'center' },
btnSecondaryText: { fontSize: 13, fontWeight: '700', color: theme.text },
    btnPrimaryOuter: {
      flex: 1,
      borderRadius: radius.pill,
      overflow: 'hidden',
      shadowColor: colors.plumDeep,
      shadowOpacity: 0.25,
      shadowOffset: { width: 0, height: 2 },
      shadowRadius: 4,
      elevation: 3,
    },
    buttonSpinner: { marginRight: 8 },
    btnPrimary: {
      flexDirection: 'row',
      paddingVertical: 14,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnPrimaryText: { fontSize: 14, fontWeight: '700', color: onGrad },
    deleteButton: { flex: 0, marginTop: spacing.md },
    categoryChoicePill: {
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
      borderRadius: radius.pill,
      backgroundColor: theme.bg,
      marginRight: spacing.xs,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    categoryChoicePillActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    categoryChoicePillText: {
      fontSize: 12,
      color: theme.text,
      fontWeight: '600',
    },
    categoryChoicePillTextActive: {
      color: colors.white,
    },
    twoColumnRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: spacing.md,
    },
    chip: {
      backgroundColor: theme.bg,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: theme.divider,
    },
    chipActive: { overflow: 'hidden', borderColor: 'transparent' },
    chipText: {
      fontSize: 11,
      color: theme.text,
      fontWeight: '600',
    },
    chipTextActive: { color: onGrad },
  });
};
