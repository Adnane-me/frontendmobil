import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import axios from "axios";

/* ================= CONFIG API ================= */
const getBaseURL = () => {
  if (__DEV__) {
    if (Platform.OS === "android") return "http://10.0.2.2:5000";
    return "http://localhost:5000";
  }
  return "https://votre-api-production.com";
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/* ================= SCREEN ================= */
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= VALIDATIONS ================= */
  const isValidEmail = (value: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const handleLogin = async () => {
    // 🔴 Champs vides
    if (!email || !password) {
      Alert.alert("Erreur ❌", "Veuillez remplir tous les champs !");
      return;
    }

    // 🔴 Email invalide
    if (!isValidEmail(email)) {
      Alert.alert("Erreur ❌", "Adresse email invalide !");
      return;
    }

    // 🔴 Mot de passe trop court
    if (password.length < 6) {
      Alert.alert("Erreur ❌", "Mot de passe trop court !");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/auth/login", {
        email: email.trim(),
        password,
      });

      Alert.alert("Succès ✅", "Connexion réussie");

      // 🔥 Récupération du rôle
      const role =
        response.data?.data?.role ||
        response.data?.user?.role ;

      // 🔥 Redirection selon le rôle
      if (role === "ADMIN") {
        router.replace("/(tabs)/admin/admin");

      } else {
        alert("Erreur ❌");
      }

    } catch (error: any) {
      Alert.alert(
        "Erreur ❌",
        error.response?.data?.message || "Email ou mot de passe incorrect"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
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
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          placeholder="Mot de passe"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity>
          <Text style={styles.forgot}>Mot de passe oublié ?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Connexion..." : "Se connecter"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Vous n’avez pas de compte ?</Text>
        <TouchableOpacity onPress={() => router.push("/(tabs)/user/register")}>
          <Text style={styles.register}>Créer un compte</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ================= STYLES ================= */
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
