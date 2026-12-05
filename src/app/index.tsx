import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  addItem,
  deleteItem,
  ItemStatus,
  LostFoundItem,
  subscribeToItems,
  toggleItemStatus,
  updateItem,
} from "../../services/itemService";

type FilterOption = "All" | ItemStatus;

export default function HomeScreen() {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<FilterOption>("All");

  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [contact, setContact] = useState<string>("");
  const [status, setStatus] = useState<ItemStatus>("Lost");
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = subscribeToItems(
      (data) => {
        setItems(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore Listener Error:", error);
        Alert.alert("Connection Error", "Could not sync with Firebase.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "All") return items;
    return items.filter((item) => item.status === filter);
  }, [items, filter]);

  const lostCount = items.filter((i) => i.status === "Lost").length;
  const foundCount = items.filter((i) => i.status === "Found").length;

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setLocation("");
    setContact("");
    setStatus("Lost");
    setSubmitting(false);
    setModalVisible(true);
  };

  const openEditModal = (item: LostFoundItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setLocation(item.location);
    setContact(item.contact);
    setStatus(item.status);
    setSubmitting(false);
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!title.trim() || !location.trim() || !contact.trim()) {
      Alert.alert("Missing Fields", "Please fill in all fields before saving.");
      return;
    }

    const payload = { title, location, contact, status };
    const currentEditingId = editingId;

    setSubmitting(true);

    const actionPromise = currentEditingId
      ? updateItem(currentEditingId, payload)
      : addItem(payload);

    actionPromise.catch((error) => {
      console.error("Save Error:", error);
      Alert.alert("Error", "Failed to save item to Firebase.");
    });

    setTitle("");
    setLocation("");
    setContact("");
    setEditingId(null);
    setSubmitting(false);
    setModalVisible(false);
  };

  const handleToggleStatus = (item: LostFoundItem) => {
    toggleItemStatus(item.id, item.status).catch((error) => {
      console.error("Toggle Error:", error);
      Alert.alert("Error", "Could not update status.");
    });
  };

  const handleDelete = (item: LostFoundItem) => {
    Alert.alert(
      "Delete Notice",
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteItem(item.id).catch((error) => {
              console.error("Delete Error:", error);
              Alert.alert("Error", "Could not delete item.");
            });
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: LostFoundItem }) => {
    const isLost = item.status === "Lost";
    return (
      <View style={styles.card}>
        <View style={styles.cardTopRow}>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View
            style={[
              styles.badge,
              isLost ? styles.lostBadge : styles.foundBadge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                isLost ? styles.lostBadgeText : styles.foundBadgeText,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={15} color="#64748b" />
          <Text style={styles.metaText}>{item.location}</Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="call-outline" size={15} color="#64748b" />
          <Text style={styles.metaText}>{item.contact}</Text>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.toggleBtn}
            onPress={() => handleToggleStatus(item)}
          >
            <Ionicons
              name={isLost ? "checkmark-circle-outline" : "help-circle-outline"}
              size={16}
              color="#2563eb"
            />
            <Text style={styles.toggleBtnText}>
              {isLost ? "Mark as Found" : "Mark as Lost"}
            </Text>
          </TouchableOpacity>

          <View style={styles.iconActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => openEditModal(item)}
            >
              <Ionicons name="create-outline" size={18} color="#475569" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash-outline" size={18} color="#dc2626" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.fixedTop}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Campus Lost & Found</Text>
            <Text style={styles.headerSubtitle}>Live Cloud Sync via Firebase</Text>
          </View>
          <TouchableOpacity style={styles.postBtn} onPress={openCreateModal}>
            <Ionicons name="add" size={20} color="#ffffff" />
            <Text style={styles.postBtnText}>Post</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.lostStatCard]}>
            <Text style={[styles.statNumber, styles.lostStatNumber]}>
              {lostCount}
            </Text>
            <Text style={styles.statLabel}>Lost Items</Text>
          </View>
          <View style={[styles.statCard, styles.foundStatCard]}>
            <Text style={[styles.statNumber, styles.foundStatNumber]}>
              {foundCount}
            </Text>
            <Text style={styles.statLabel}>Found Items</Text>
          </View>
        </View>

        <View style={styles.filterRow}>
          {(["All", "Lost", "Found"] as FilterOption[]).map((tab) => {
            const active = filter === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilter(tab)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centerState}>
              <Ionicons name="cloud-done-outline" size={48} color="#94a3b8" />
              <Text style={styles.emptyTitle}>No items posted yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap "+ Post" to add the first notice to Firebase.
              </Text>
            </View>
          }
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Notice" : "Post New Notice"}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#334155" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Status</Text>
            <View style={styles.statusToggleRow}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "Lost" && styles.statusLostSelected,
                ]}
                onPress={() => setStatus("Lost")}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === "Lost" && styles.statusSelectedText,
                  ]}
                >
                  Lost
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "Found" && styles.statusFoundSelected,
                ]}
                onPress={() => setStatus("Found")}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === "Found" && styles.statusSelectedText,
                  ]}
                >
                  Found
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Item Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Blue Casio Calculator"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Main Library 2nd Floor"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.label}>Contact Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., 0771234567"
              keyboardType="phone-pad"
              value={contact}
              onChangeText={setContact}
            />

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSave}
              disabled={submitting}
            >
              <Text style={styles.submitBtnText}>
                {submitting
                  ? "Saving..."
                  : editingId
                  ? "Update Notice"
                  : "Publish to Cloud"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  fixedTop: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: "#f8fafc",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: { fontSize: 22, fontWeight: "700", color: "#0f172a" },
  headerSubtitle: { fontSize: 13, color: "#64748b", marginTop: 2 },
  postBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563eb",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    gap: 4,
  },
  postBtnText: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statCard: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  lostStatCard: { backgroundColor: "#fee2e2" },
  foundStatCard: { backgroundColor: "#dcfce7" },
  statNumber: { fontSize: 20, fontWeight: "700" },
  lostStatNumber: { color: "#b91c1c" },
  foundStatNumber: { color: "#15803d" },
  statLabel: { fontSize: 12, color: "#334155", marginTop: 2 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#e2e8f0",
  },
  filterChipActive: { backgroundColor: "#0f172a" },
  filterChipText: { fontSize: 13, fontWeight: "600", color: "#334155" },
  filterChipTextActive: { color: "#ffffff" },
  listContent: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  lostBadge: { backgroundColor: "#fee2e2" },
  foundBadge: { backgroundColor: "#dcfce7" },
  badgeText: { fontSize: 12, fontWeight: "700" },
  lostBadgeText: { color: "#dc2626" },
  foundBadgeText: { color: "#16a34a" },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  metaText: { fontSize: 14, color: "#475569" },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#eff6ff",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  toggleBtnText: { color: "#2563eb", fontSize: 13, fontWeight: "600" },
  iconActions: { flexDirection: "row", gap: 8 },
  iconBtn: { padding: 6 },
  centerState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
    marginTop: 10,
  },
  emptySubtitle: { fontSize: 13, color: "#64748b", marginTop: 4 },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  modalSheet: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#0f172a" },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
    marginTop: 6,
  },
  statusToggleRow: { flexDirection: "row", gap: 10, marginBottom: 4 },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
  },
  statusLostSelected: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
  },
  statusFoundSelected: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
  },
  statusOptionText: { fontWeight: "600", color: "#334155" },
  statusSelectedText: { color: "#ffffff" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#0f172a",
    backgroundColor: "#f8fafc",
  },
  submitBtn: {
    backgroundColor: "#2563eb",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  submitBtnText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});