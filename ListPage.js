import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ListPage({ navigation }) {
  const [mixes, setMixes] = useState([]);
  const [mixName, setMixName] = useState("");
  const [ingredients, setIngredients] = useState([""]);
  const [showForm, setShowForm] = useState(false);
  const [selectedMixes, setSelectedMixes] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  // Load mixes on startup
  useEffect(() => {
    loadMixes();
  }, []);

  const toggleAddToMix = (mix) => {
    if (selectedMixes.find((m) => m.name === mix.name)) {
      // already selected → remove it
      setSelectedMixes(selectedMixes.filter((m) => m.name !== mix.name));
    } else {
      // not selected → add it
      setSelectedMixes([...selectedMixes, mix]);
    }
  };

  const loadMixes = async () => {
    try {
      const storedMixes = await AsyncStorage.getItem("mixes");
      if (storedMixes) setMixes(JSON.parse(storedMixes));
    } catch (error) {
      console.log("Error loading mixes:", error);
    }
  };

  const saveMixes = async (newMixes) => {
    try {
      await AsyncStorage.setItem("mixes", JSON.stringify(newMixes));
    } catch (error) {
      console.log("Error saving mixes:", error);
    }
  };

  const addMix = () => {
    const newMix = {
      name: mixName,
      ingredients: ingredients.filter((i) => i.trim() !== ""),
    };
    const updatedMixes = [...mixes, newMix];
    setMixes(updatedMixes);
    saveMixes(updatedMixes);

    setMixName("");
    setIngredients([""]);
    setShowForm(false);
  };

  const updateIngredient = (text, index) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = text;
    setIngredients(newIngredients);
  };

  const addIngredientField = () => setIngredients([...ingredients, ""]);

  const openEditMix = (mix, index) => {
    setMixName(mix.name);
    setIngredients(mix.ingredients);
    setEditingIndex(index);
    setShowForm(true);
  };

  const saveMix = () => {
    if (editingIndex === null) {
      // Add mode
      const newMix = {
        name: mixName,
        ingredients: ingredients.filter((i) => i.trim() !== ""),
      };
      const updatedMixes = [...mixes, newMix];
      setMixes(updatedMixes);
      saveMixes(updatedMixes);
    } else {
      // Edit mode
      const updatedMixes = [...mixes];
      updatedMixes[editingIndex] = {
        name: mixName,
        ingredients: ingredients.filter((i) => i.trim() !== ""),
      };
      setMixes(updatedMixes);
      saveMixes(updatedMixes);
    }

    // Reset states
    setMixName("");
    setIngredients([""]);
    setEditingIndex(null);
    setShowForm(false);
  };


  const deleteMix = (index) => {
    const updatedMixes = mixes.filter((_, i) => i !== index);
    setMixes(updatedMixes);
    saveMixes(updatedMixes);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>Mix List</Text>

      {/* Mix List */}
      <FlatList
        data={mixes}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => {
          const base = item.ingredients[0] || "N/A"; // first ingredient
          const others = item.ingredients.slice(1);  // rest of ingredients

          return (
            <View style={styles.mixItem}>
              <Text style={styles.mixName}>{item.name}</Text>
              <Text>Base: {base}</Text>
              {others.length > 0 && (
                <Text>Ingredients: {others.join(", ")}</Text>
              )}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    { backgroundColor: selectedMixes.find((m) => m.name === item.name) ? "orange" : "green" }
                  ]}
                  onPress={() => toggleAddToMix(item)}
                >
                  <Text style={styles.actionButtonText}>
                    {selectedMixes.find((m) => m.name === item.name) ? "Added" : "Add to Mix"}
                  </Text>
                </TouchableOpacity>


                <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: "orange" }]}
                    onPress={() => openEditMix(item, index)}
                  >
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>


                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: "red" }]}
                  onPress={() => deleteMix(index)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {/* Show/Hide Add Form */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowForm(!showForm)}
      >
        <Text style={styles.addButtonText}>
          {showForm ? "Cancel" : "Add New Mix"}
        </Text>
      </TouchableOpacity>

      {/* Add New Mix Form (Collapsible) */}
      <Modal
        visible={showForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowForm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TextInput
              placeholder="Mix Name"
              value={mixName}
              onChangeText={setMixName}
              style={styles.input}
            />

            {/* Base Ingredient (separate field) */}
            <TextInput
              placeholder="Base Ingredient"
              value={ingredients[0]}
              onChangeText={(text) => updateIngredient(text, 0)}
              style={styles.input}
            />

            {/* Other Ingredients */}
            {ingredients.slice(1).map((ingredient, index) => (
              <TextInput
                key={index + 1}
                placeholder={`Ingredient ${index + 1}`}
                value={ingredient}
                onChangeText={(text) => updateIngredient(text, index + 1)}
                style={styles.input}
              />
            ))}

            <View style={{ marginTop: 10 }}>
              <Button title="Add Ingredient" onPress={addIngredientField} />
            </View>
            <View style={{ marginTop: 10 }}>
              <Button title="Save Mix" onPress={addMix} />
            </View>
            <View style={{ marginTop: 10 }}>
              <Button title="Cancel" color="red" onPress={() => setShowForm(false)} />
            </View>
          </View>
        </View>
      </Modal>

      <View style={styles.bottomButton}>
        <Button
          title="Go to Mixing Page"
          onPress={() => navigation.navigate("Mixing", { mixes: selectedMixes })}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  mixItem: {
    marginVertical: 5,
    padding: 10,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: "#ccc",
  },
  mixName: { fontWeight: "bold", fontSize: 16, marginBottom: 3 },
  addButton: {
    backgroundColor: "blue",
    padding: 10,
    borderRadius: 5,
    marginTop: 15,
  },
  addButtonText: { color: "white", textAlign: "center", fontWeight: "bold" },
  formContainer: {
    marginTop: 15,
    padding: 15,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: "#ccc",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginBottom: 8,
    borderRadius: 5,
  },
  bottomButton: { marginTop: "auto", marginBottom: 20,marginTop:5 },
  formScroll: {
    flexGrow: 1,
    justifyContent: "center", // centers the popup vertically
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 5,
    marginHorizontal: 5,
    alignItems: "center",
  },
  actionButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    elevation: 5,
  },
});
