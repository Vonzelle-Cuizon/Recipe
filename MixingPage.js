import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";

export default function MixingPage({ route }) {
  const { mixes: initialMixes } = route.params || { mixes: [] };

  const [mixes, setMixes] = useState(initialMixes); // store locally
  const [steps, setSteps] = useState(initialMixes.map(() => -1));

  const handleNext = (index) => {
    setSteps((prev) => {
      const updatedSteps = [...prev];
      const totalIngredients = mixes[index].ingredients.length;

      if (updatedSteps[index] < totalIngredients - 1) {
        // still have steps left → move forward
        updatedSteps[index] += 1;
      } else {
        // final ingredient reached → remove mix
        const newMixes = mixes.filter((_, i) => i !== index);
        const newSteps = updatedSteps.filter((_, i) => i !== index);
        setMixes(newMixes);
        return newSteps;
      }

      return updatedSteps;
    });
  };

  const renderMix = ({ item, index }) => {
    const currentStep = steps[index];

    return (
      <View style={styles.mixContainer}>
        <Text style={styles.mixName}>{item.name}</Text>

        {/* Base */}
        {item.ingredients.length > 0 && (
          <View style={styles.row}>
            <Text style={styles.sectionTitle}>Base:</Text>
            <View
              style={[
                styles.baseCapsule,
                currentStep === 0 && styles.highlightBase,
              ]}
            >
              <Text
                style={[
                  styles.baseText,
                  currentStep === 0 && styles.highlightBaseText,
                ]}
              >
                {item.ingredients[0]}
              </Text>
            </View>
          </View>
        )}

        {/* Other Ingredients */}
        {item.ingredients.length > 1 && (
          <View style={styles.row}>
            <Text style={styles.sectionTitle}>Ingredients:</Text>
            <View style={styles.capsuleContainer}>
              {item.ingredients.slice(1).map((ingredient, i) => (
                <View
                  key={i}
                  style={[
                    styles.ingredientCapsule,
                    currentStep === i + 1 && styles.highlightIngredient,
                  ]}
                >
                  <Text
                    style={[
                      styles.ingredientText,
                      currentStep === i + 1 && styles.highlightIngredientText,
                    ]}
                  >
                    {ingredient}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Next Button */}
        <TouchableOpacity style={styles.nextButton} onPress={() => handleNext(index)}>
          <Text style={styles.nextButtonText}>Next</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mixing Page</Text>
      {mixes.length === 0 ? (
        <Text style={styles.noMixes}>All mixes completed 🎉</Text>
      ) : (
        <FlatList
          data={mixes}
          renderItem={renderMix}
          keyExtractor={(_, idx) => idx.toString()}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 12 },
  noMixes: { fontSize: 16, color: "gray" },
  mixContainer: { marginBottom: 10 },
  mixName: { fontWeight: "bold", fontSize: 16, marginBottom: 6 },
  sectionTitle: { fontSize: 13, fontWeight: "600", marginRight: 6 },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginBottom: 4 },
  baseCapsule: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#aaa",
    backgroundColor: "#fff",
  },
  baseText: { fontSize: 13, fontWeight: "bold", color: "#555" },
  capsuleContainer: { flexDirection: "row", flexWrap: "wrap", flex: 1 },
  ingredientCapsule: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    marginRight: 5,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: "#aaa",
    backgroundColor: "#fff",
  },
  ingredientText: { fontSize: 13, color: "#333" },
  // Highlight styles
  highlightBase: { backgroundColor: "#cdeaff", borderColor: "#0077b6" },
  highlightBaseText: { color: "#004a75" },
  highlightIngredient: { backgroundColor: "#d4f5d4", borderColor: "#228B22" },
  highlightIngredientText: { color: "#065f0d" },
  // Next button
  nextButton: {
    backgroundColor: "#0077b6",
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 6,
    alignItems: "center",
  },
  nextButtonText: { color: "#fff", fontWeight: "bold" },
  divider: { height: 1, backgroundColor: "#ddd", marginTop: 8 },
});
