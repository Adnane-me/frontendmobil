import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { router } from "expo-router";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Fonction simulée de login
  const handleLogin = () => {
    if (email === "" || password === "") {
      Alert.alert("Erreur", "Veuillez remplir tous les champs !");
      return;
    }
    // Ici tu peux connecter ton API
    Alert.alert("Succès", `Connecté avec ${email}`);
    // router.push("/(tabs)"); // rediriger vers home
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Bienvenue</Text>
        <Text style={styles.subtitle}>Votes Maroc 🇲🇦</Text>
      </View>

      {/* Formulaire */}
      <View style={styles.form}>
        <TextInput
          placeholder="Email ou nom d'utilisateur"
          placeholderTextColor="#999"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          placeholder="Mot de passe"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity >
          <Text style={styles.forgot}>Mot de passe oublié ?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Se connecter</Text>
        </TouchableOpacity>
      </View>

      {/* Footer / inscription */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Vous n’avez pas de compte ?</Text>
        <TouchableOpacity>
          <Text style={styles.register} onPress={() => router.push("/(tabs)/user/register")}>Créer un compte</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 24,
    justifyContent: "center",
  },

  header: {
    alignItems: "center",
    marginBottom: 40,
  },

  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#EA2027",
  },

  subtitle: {
    fontSize: 16,
    color: "#009432",
    marginTop: 6,
  },

  form: {
    marginBottom: 30,
  },

  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: "#009432",
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 15,
    color: "#000",
  },

  forgot: {
    textAlign: "right",
    color: "#009432",
    marginBottom: 20,
    fontWeight: "500",
  },

  button: {
    backgroundColor: "#EA2027",
    height: 52,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },

  footerText: {
    fontSize: 14,
    color: "#555",
    marginRight: 6,
  },

  register: {
    fontSize: 14,
    color: "#EA2027",
    fontWeight: "bold",
  },
});
