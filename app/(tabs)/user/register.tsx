import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import axios, { AxiosError } from "axios";

// ⚠️ CONFIGURATION AXIOS - IP CORRIGÉE
const YOUR_COMPUTER_IP = "192.168.1.7"; // REMPLACEZ AVEC VOTRE IP
const API_BASE_URL = `http://${YOUR_COMPUTER_IP}:5000`;

// Configuration dynamique pour différentes plateformes
const getBaseURL = () => {
  if (__DEV__) {
    if (Platform.OS === 'ios') {
      // iOS simulator - utilise localhost
      return 'http://localhost:5000';
    } else if (Platform.OS === 'android') {
      // Android emulator - utilise IP spéciale
      return 'http://10.0.2.2:5000';
    } else {
      // Téléphone physique - utilise l'IP du PC
      return API_BASE_URL;
    }
  }
  return API_BASE_URL; // En production
};

// Créer une instance axios avec configuration
const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000, // 15 secondes de timeout
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
});

// Interfaces TypeScript pour le typage
interface UserData {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  cin: string;
  telephone: string;
  region: string;
}

interface ApiResponse {
  message?: string;
  data?: any;
  success?: boolean;
}

interface ApiError {
  code?: string;
  message: string;
  response?: {
    status: number;
    data: ApiResponse;
  };
  config?: {
    url?: string;
    method?: string;
  };
}

// Fonction de test de connexion
const testConnection = async () => {
  console.log("🔍 Test connexion au serveur...");
  console.log("Platform:", Platform.OS);
  console.log("Base URL:", getBaseURL());
  console.log("Test URL:", `${getBaseURL()}/api/test`);
  
  try {
    const response = await api.get("/api/test");
    console.log("✅ Serveur répond:", response.data);
    Alert.alert(
      "Test Réussi ✅", 
      `Serveur: ${response.data.message}\n` +
      `IP: ${YOUR_COMPUTER_IP}\n` +
      `Plateforme: ${Platform.OS}`
    );
    return true;
  } catch (error: unknown) {
    console.error("❌ Erreur test:", error);
    
    let errorMessage = "Erreur inconnue";
    
    if (axios.isAxiosError(error)) {
      // Erreur Axios
      const axiosError = error as AxiosError;
      if (axiosError.code === 'ECONNABORTED') {
        errorMessage = "Timeout: Le serveur ne répond pas après 15 secondes";
      } else if (axiosError.message.includes('Network Error')) {
        errorMessage = 
          "Erreur réseau. Vérifiez:\n\n" +
          "1. ✅ Le serveur tourne-t-il ? (npm run dev)\n" +
          "2. ✅ IP correcte ? Actuelle: " + YOUR_COMPUTER_IP + "\n" +
          "3. ✅ Même réseau WiFi ?\n" +
          "4. ✅ Port 5000 ouvert ?\n" +
          "5. 🔧 Solution: Lancez 'expo start --tunnel'";
      } else if (axiosError.response) {
        errorMessage = `Serveur: ${axiosError.response.status} - ${(axiosError.response.data as ApiResponse)?.message || 'Erreur serveur'}`;
      }
    } else if (error instanceof Error) {
      // Erreur JavaScript standard
      errorMessage = error.message;
    }
    
    Alert.alert("Test Échoué ❌", errorMessage);
    return false;
  }
};

export default function RegisterScreen() {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cin, setCin] = useState("");
  const [telephone, setTelephone] = useState("");
  const [region, setRegion] = useState("Fès");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    // Validation des champs requis
    if (!nom || !prenom || !email || !password || !confirmPassword || !cin || !telephone) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs !");
      return false;
    }

    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Erreur", "Veuillez entrer un email valide !");
      return false;
    }

    // Validation mot de passe
    if (password.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères !");
      return false;
    }

    // Validation confirmation mot de passe
    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas !");
      return false;
    }

    // Validation téléphone
    const phoneRegex = /^0[5-7]\d{8}$/;
    if (!phoneRegex.test(telephone)) {
      Alert.alert("Erreur", "Numéro de téléphone invalide. Format: 05xxxxxxxx ou 06xxxxxxxx ou 07xxxxxxxx");
      return false;
    }

    // Validation CIN
    if (cin.length !== 8 || !/^\d+$/.test(cin)) {
      Alert.alert("Erreur", "Le CIN doit contenir exactement 8 chiffres !");
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    // Test d'abord la connexion
    const isConnected = await testConnection();
    if (!isConnected) {
      Alert.alert("Erreur", "Veuillez d'abord tester la connexion au serveur");
      return;
    }

    if (!validateForm()) {
      return;
    }

    const userData: UserData = {
      nom,
      prenom,
      email,
      password,
      cin,
      telephone,
      region,
    };

    console.log("📤 Envoi des données:", { ...userData, password: "***" });
    console.log("URL complète:", `${getBaseURL()}/api/users/register`);

    try {
      setLoading(true);

      const response = await api.post<ApiResponse>("/api/users/register", userData);
      
      console.log("✅ Réponse serveur:", response.data);

      Alert.alert("Succès ✅", response.data.message || "Compte créé avec succès ✅");

      // Reset form
      setNom("");
      setPrenom("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setCin("");
      setTelephone("");
      setRegion("Fès");

      // Redirection vers l'écran de connexion après 2 secondes
      setTimeout(() => {
        router.push("/(tabs)");
      }, 2000);

    } catch (error: unknown) {
      console.error("❌ Erreur détaillée:", error);
      
      let errorMessage = "Erreur lors de l'inscription";
      
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ApiResponse>;
        console.error("Détails Axios:", {
          message: axiosError.message,
          code: axiosError.code,
          response: axiosError.response?.data,
          status: axiosError.response?.status,
        });

        if (axiosError.code === 'ECONNABORTED') {
          errorMessage = "La connexion a expiré. Vérifiez votre connexion internet.";
        } else if (axiosError.message.includes('Network Error')) {
          errorMessage = 
            "Impossible de se connecter au serveur.\n\n" +
            "Vérifiez que:\n" +
            "1. Le serveur tourne sur " + YOUR_COMPUTER_IP + ":5000\n" +
            "2. Votre PC et téléphone sont sur le même WiFi\n" +
            "3. Le pare-feu Windows autorise le port 5000\n\n" +
            "Solution rapide:\n" +
            "- Lancez 'expo start --tunnel' dans le terminal Expo";
        } else if (axiosError.response) {
          if (axiosError.response.status === 400) {
            errorMessage = axiosError.response.data?.message || "Données invalides";
          } else if (axiosError.response.status === 409) {
            errorMessage = axiosError.response.data?.message || "L'email ou le CIN existe déjà";
          } else if (axiosError.response.status === 500) {
            errorMessage = "Erreur interne du serveur. Vérifiez les logs Node.js";
          } else {
            errorMessage = axiosError.response.data?.message || `Erreur ${axiosError.response.status}`;
          }
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      Alert.alert("Erreur ❌", errorMessage);

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.subtitle}>Votes Maroc 🇲🇦</Text>
        <Text style={styles.debugInfo}>
          Plateforme: {Platform.OS} | IP: {YOUR_COMPUTER_IP}
        </Text>
      </View>

      {/* Boutons de test */}
      <View style={styles.testButtons}>
        <TouchableOpacity
          style={[styles.testButton, { backgroundColor: '#4CAF50' }]}
          onPress={testConnection}
        >
          <Text style={styles.testButtonText}>🔍 Tester Connexion Serveur</Text>
        </TouchableOpacity>
      </View>

      {/* Formulaire */}
      <View style={styles.form}>
        <TextInput
          placeholder="Nom *"
          placeholderTextColor="#999"
          style={styles.input}
          value={nom}
          onChangeText={setNom}
        />

        <TextInput
          placeholder="Prénom *"
          placeholderTextColor="#999"
          style={styles.input}
          value={prenom}
          onChangeText={setPrenom}
        />

        <TextInput
          placeholder="Email *"
          placeholderTextColor="#999"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Mot de passe * (min. 6 caractères)"
            placeholderTextColor="#999"
            style={[styles.input, styles.passwordInput]}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            style={styles.showPasswordButton}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Text style={styles.showPasswordText}>
              {showPassword ? "🙈" : "👁️"}
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          placeholder="Confirmer le mot de passe *"
          placeholderTextColor="#999"
          style={styles.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showPassword}
        />

        <TextInput
          placeholder="Numéro de carte nationale (CIN) *"
          placeholderTextColor="#999"
          style={styles.input}
          value={cin}
          onChangeText={setCin}
          keyboardType="number-pad"
          maxLength={8}
        />

        <TextInput
          placeholder="Téléphone * (ex: 0612345678)"
          placeholderTextColor="#999"
          style={styles.input}
          value={telephone}
          onChangeText={setTelephone}
          keyboardType="phone-pad"
          maxLength={10}
        />

        {/* Région */}
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={region}
            onValueChange={(itemValue) => setRegion(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Fès" value="Fès" />
            <Picker.Item label="Meknès" value="Meknès" />
            <Picker.Item label="Casablanca" value="Casablanca" />
            <Picker.Item label="Rabat" value="Rabat" />
            <Picker.Item label="Marrakech" value="Marrakech" />
            <Picker.Item label="Tanger" value="Tanger" />
            <Picker.Item label="Agadir" value="Agadir" />
          </Picker>
        </View>

        {/* Button */}
        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Création du compte..." : "S'inscrire"}
          </Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Vous avez déjà un compte ?</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)")}>
            <Text style={styles.loginLink}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    padding: 24,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#EA2027",
  },
  subtitle: {
    fontSize: 16,
    color: "#009432",
    marginTop: 4,
  },
  debugInfo: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textAlign: 'center',
  },
  testButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 10,
  },
  testButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  testButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  form: {
    marginBottom: 20,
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
  passwordContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  passwordInput: {
    paddingRight: 50,
  },
  showPasswordButton: {
    position: 'absolute',
    right: 15,
    top: 14,
    zIndex: 1,
  },
  showPasswordText: {
    fontSize: 20,
  },
  pickerContainer: {
    borderWidth: 1.5,
    borderColor: "#009432",
    borderRadius: 10,
    marginBottom: 20,
    overflow: "hidden",
  },
  picker: {
    height: 52,
    width: "100%",
  },
  button: {
    backgroundColor: "#EA2027",
    height: 52,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
  },
  footerText: {
    fontSize: 14,
    color: "#555",
    marginRight: 6,
  },
  loginLink: {
    fontSize: 14,
    color: "#EA2027",
    fontWeight: "bold",
  },
});