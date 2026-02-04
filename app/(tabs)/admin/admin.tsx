import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  FlatList,
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';

// Types
interface User {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  cin: string;
  telephone: string;
  region: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt: string;
}

interface PoliticalParty {
  _id: string;
  name: string;
  acronym: string;
  leader: string;
  description: string;
  color: string;
  logo: string;
  foundedYear: number;
  votesCount: number;
  isActive: boolean;
}

interface VoteResult {
  partyId: string;
  partyName: string;
  votes: number;
  percentage: number;
}

export default function AdminDashboard() {
  // États pour les utilisateurs
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  
  // États pour les partis politiques
  const [parties, setParties] = useState<PoliticalParty[]>([]);
  const [filteredParties, setFilteredParties] = useState<PoliticalParty[]>([]);
  
  // États pour les votes
  const [votes, setVotes] = useState<VoteResult[]>([]);
  
  // États modaux et filtres
  const [modalVisible, setModalVisible] = useState(false);
  const [partyModalVisible, setPartyModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'parties' | 'votes'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  
  // États pour le formulaire utilisateur
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    cin: '',
    telephone: '',
    region: 'Fès',
    role: 'user' as 'user' | 'admin',
  });
  
  // États pour le formulaire parti
  const [editingParty, setEditingParty] = useState<PoliticalParty | null>(null);
  const [partyForm, setPartyForm] = useState({
    name: '',
    acronym: '',
    leader: '',
    description: '',
    color: '#EA2027',
    foundedYear: new Date().getFullYear(),
  });

  // Données simulées pour la démo
  useEffect(() => {
    loadDemoData();
  }, []);

  const loadDemoData = () => {
    // Données utilisateurs de démonstration
    const demoUsers: User[] = [
      {
        _id: '1',
        nom: 'Alaoui',
        prenom: 'Hassan',
        email: 'hassan.alaoui@example.com',
        cin: 'AB123456',
        telephone: '0612345678',
        region: 'Fès',
        role: 'admin',
        isActive: true,
        createdAt: '2024-01-15',
      },
      {
        _id: '2',
        nom: 'Bennani',
        prenom: 'Fatima',
        email: 'fatima.bennani@example.com',
        cin: 'CD789012',
        telephone: '0623456789',
        region: 'Casablanca',
        role: 'user',
        isActive: true,
        createdAt: '2024-01-20',
      },
      {
        _id: '3',
        nom: 'Chraibi',
        prenom: 'Karim',
        email: 'karim.chraibi@example.com',
        cin: 'EF345678',
        telephone: '0634567890',
        region: 'Rabat',
        role: 'user',
        isActive: false,
        createdAt: '2024-02-01',
      },
    ];

    // Données partis politiques de démonstration
    const demoParties: PoliticalParty[] = [
      {
        _id: 'p1',
        name: 'Parti de la Justice et du Développement',
        acronym: 'PJD',
        leader: 'Abdelilah Benkirane',
        description: 'Parti islamiste modéré',
        color: '#006400',
        logo: 'pjd',
        foundedYear: 1967,
        votesCount: 1250000,
        isActive: true,
      },
      {
        _id: 'p2',
        name: 'Rassemblement National des Indépendants',
        acronym: 'RNI',
        leader: 'Aziz Akhannouch',
        description: 'Parti libéral',
        color: '#FFD700',
        logo: 'rni',
        foundedYear: 1978,
        votesCount: 1100000,
        isActive: true,
      },
      {
        _id: 'p3',
        name: 'Parti Authenticité et Modernité',
        acronym: 'PAM',
        leader: 'Abdellatif Ouahbi',
        description: 'Parti centriste',
        color: '#FF4500',
        logo: 'pam',
        foundedYear: 2008,
        votesCount: 950000,
        isActive: true,
      },
      {
        _id: 'p4',
        name: 'Union Socialiste des Forces Populaires',
        acronym: 'USFP',
        leader: 'Driss Lachgar',
        description: 'Parti socialiste',
        color: '#FF0000',
        logo: 'usfp',
        foundedYear: 1959,
        votesCount: 750000,
        isActive: true,
      },
    ];

    // Données votes de démonstration
    const demoVotes: VoteResult[] = demoParties.map(party => ({
      partyId: party._id,
      partyName: party.name,
      votes: party.votesCount,
      percentage: Math.round((party.votesCount / 4000000) * 100),
    }));

    setUsers(demoUsers);
    setFilteredUsers(demoUsers);
    setParties(demoParties);
    setFilteredParties(demoParties);
    setVotes(demoVotes);
  };

  // Filtrage des données
  useEffect(() => {
    if (activeTab === 'users') {
      const filtered = users.filter(user =>
        user.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.cin.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else if (activeTab === 'parties') {
      const filtered = parties.filter(party =>
        party.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        party.acronym.toLowerCase().includes(searchQuery.toLowerCase()) ||
        party.leader.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredParties(filtered);
    }
  }, [searchQuery, activeTab]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDemoData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  // CRUD Utilisateurs
  const handleAddUser = () => {
    setEditingUser(null);
    setUserForm({
      nom: '',
      prenom: '',
      email: '',
      cin: '',
      telephone: '',
      region: 'Fès',
      role: 'user',
    });
    setModalVisible(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setUserForm({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      cin: user.cin,
      telephone: user.telephone,
      region: user.region,
      role: user.role,
    });
    setModalVisible(true);
  };

  const handleSaveUser = () => {
    if (!userForm.nom || !userForm.prenom || !userForm.email || !userForm.cin) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (editingUser) {
      // Mise à jour utilisateur
      const updatedUsers = users.map(u =>
        u._id === editingUser._id ? { ...u, ...userForm } : u
      );
      setUsers(updatedUsers);
      Alert.alert('Succès', 'Utilisateur mis à jour avec succès');
    } else {
      // Ajout nouvel utilisateur
      const newUser: User = {
        _id: Date.now().toString(),
        ...userForm,
        isActive: true,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setUsers([...users, newUser]);
      Alert.alert('Succès', 'Utilisateur ajouté avec succès');
    }
    setModalVisible(false);
  };

  const handleToggleUserStatus = (userId: string) => {
    const updatedUsers = users.map(user =>
      user._id === userId ? { ...user, isActive: !user.isActive } : user
    );
    setUsers(updatedUsers);
    Alert.alert('Succès', 'Statut utilisateur modifié');
  };

  const handleDeleteUser = (userId: string) => {
    Alert.alert(
      'Confirmer la suppression',
      'Êtes-vous sûr de vouloir supprimer cet utilisateur ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            const updatedUsers = users.filter(user => user._id !== userId);
            setUsers(updatedUsers);
            Alert.alert('Succès', 'Utilisateur supprimé avec succès');
          },
        },
      ]
    );
  };

  // CRUD Partis Politiques
  const handleAddParty = () => {
    setEditingParty(null);
    setPartyForm({
      name: '',
      acronym: '',
      leader: '',
      description: '',
      color: '#EA2027',
      foundedYear: new Date().getFullYear(),
    });
    setPartyModalVisible(true);
  };

  const handleEditParty = (party: PoliticalParty) => {
    setEditingParty(party);
    setPartyForm({
      name: party.name,
      acronym: party.acronym,
      leader: party.leader,
      description: party.description,
      color: party.color,
      foundedYear: party.foundedYear,
    });
    setPartyModalVisible(true);
  };

  const handleSaveParty = () => {
    if (!partyForm.name || !partyForm.acronym || !partyForm.leader) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (editingParty) {
      // Mise à jour parti
      const updatedParties = parties.map(p =>
        p._id === editingParty._id
          ? { ...p, ...partyForm, votesCount: editingParty.votesCount }
          : p
      );
      setParties(updatedParties);
      Alert.alert('Succès', 'Parti politique mis à jour avec succès');
    } else {
      // Ajout nouveau parti
      const newParty: PoliticalParty = {
        _id: Date.now().toString(),
        ...partyForm,
        logo: partyForm.acronym.toLowerCase(),
        votesCount: 0,
        isActive: true,
      };
      setParties([...parties, newParty]);
      Alert.alert('Succès', 'Parti politique ajouté avec succès');
    }
    setPartyModalVisible(false);
  };

  const handleTogglePartyStatus = (partyId: string) => {
    const updatedParties = parties.map(party =>
      party._id === partyId ? { ...party, isActive: !party.isActive } : party
    );
    setParties(updatedParties);
    Alert.alert('Succès', 'Statut parti modifié');
  };

  const handleDeleteParty = (partyId: string) => {
    Alert.alert(
      'Confirmer la suppression',
      'Êtes-vous sûr de vouloir supprimer ce parti politique ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            const updatedParties = parties.filter(party => party._id !== partyId);
            setParties(updatedParties);
            Alert.alert('Succès', 'Parti politique supprimé avec succès');
          },
        },
      ]
    );
  };

  // Rendu des composants
  const renderUserItem = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.nom} {item.prenom}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.isActive ? '#4CAF50' : '#f44336' }]}>
          <Text style={styles.statusText}>{item.isActive ? 'Actif' : 'Inactif'}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardText}>📧 {item.email}</Text>
        <Text style={styles.cardText}>🆔 CIN: {item.cin}</Text>
        <Text style={styles.cardText}>📞 {item.telephone}</Text>
        <Text style={styles.cardText}>📍 {item.region}</Text>
        <Text style={styles.cardText}>👤 Rôle: {item.role}</Text>
        <Text style={styles.cardText}>📅 Inscrit le: {item.createdAt}</Text>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#2196F3' }]}
          onPress={() => handleEditUser(item)}
        >
          <Ionicons name="pencil" size={18} color="#FFF" />
          <Text style={styles.actionButtonText}>Modifier</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: item.isActive ? '#f44336' : '#4CAF50' }]}
          onPress={() => handleToggleUserStatus(item._id)}
        >
          <Ionicons name={item.isActive ? 'power' : 'power-outline'} size={18} color="#FFF" />
          <Text style={styles.actionButtonText}>{item.isActive ? 'Désactiver' : 'Activer'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#FF5722' }]}
          onPress={() => handleDeleteUser(item._id)}
        >
          <Ionicons name="trash" size={18} color="#FFF" />
          <Text style={styles.actionButtonText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPartyItem = ({ item }: { item: PoliticalParty }) => (
    <View style={[styles.card, { borderLeftColor: item.color, borderLeftWidth: 6 }]}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.cardSubtitle}>{item.acronym}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.isActive ? '#4CAF50' : '#f44336' }]}>
          <Text style={styles.statusText}>{item.isActive ? 'Actif' : 'Inactif'}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardText}>👑 Chef: {item.leader}</Text>
        <Text style={styles.cardText}>📅 Fondé en: {item.foundedYear}</Text>
        <Text style={styles.cardText}>📝 {item.description}</Text>
        <View style={styles.votesContainer}>
          <Text style={styles.votesText}>🗳️ Votes: {item.votesCount.toLocaleString()}</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#2196F3' }]}
          onPress={() => handleEditParty(item)}
        >
          <Ionicons name="pencil" size={18} color="#FFF" />
          <Text style={styles.actionButtonText}>Modifier</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: item.isActive ? '#f44336' : '#4CAF50' }]}
          onPress={() => handleTogglePartyStatus(item._id)}
        >
          <Ionicons name={item.isActive ? 'power' : 'power-outline'} size={18} color="#FFF" />
          <Text style={styles.actionButtonText}>{item.isActive ? 'Désactiver' : 'Activer'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#FF5722' }]}
          onPress={() => handleDeleteParty(item._id)}
        >
          <Ionicons name="trash" size={18} color="#FFF" />
          <Text style={styles.actionButtonText}>Supprimer</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderVoteItem = ({ item, index }: { item: VoteResult; index: number }) => (
    <View style={styles.voteCard}>
      <View style={styles.voteHeader}>
        <View style={styles.rankBadge}>
          <Text style={styles.rankText}>#{index + 1}</Text>
        </View>
        <Text style={styles.partyName} numberOfLines={2}>{item.partyName}</Text>
      </View>
      <View style={styles.voteStats}>
        <View style={styles.voteBarContainer}>
          <View style={[styles.voteBar, { width: `${item.percentage}%`, backgroundColor: getPartyColor(item.partyName) }]} />
        </View>
        <View style={styles.voteNumbers}>
          <Text style={styles.voteCount}>{item.votes.toLocaleString()} votes</Text>
          <Text style={styles.votePercentage}>{item.percentage}%</Text>
        </View>
      </View>
    </View>
  );

  const getPartyColor = (partyName: string) => {
    const party = parties.find(p => p.name === partyName);
    return party?.color || '#666';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏛️ Tableau de Bord Admin</Text>
        <Text style={styles.headerSubtitle}>Gestion des utilisateurs, partis et votes</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'users' && styles.activeTab]}
          onPress={() => setActiveTab('users')}
        >
          <Ionicons name="people" size={20} color={activeTab === 'users' ? '#FFF' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'users' && styles.activeTabText]}>
            Utilisateurs ({users.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'parties' && styles.activeTab]}
          onPress={() => setActiveTab('parties')}
        >
          <Ionicons name="flag" size={20} color={activeTab === 'parties' ? '#FFF' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'parties' && styles.activeTabText]}>
            Partis ({parties.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'votes' && styles.activeTab]}
          onPress={() => setActiveTab('votes')}
        >
          <Ionicons name="stats-chart" size={20} color={activeTab === 'votes' ? '#FFF' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'votes' && styles.activeTabText]}>
            Votes
          </Text>
        </TouchableOpacity>
      </View>

      {/* Barre de recherche */}
      {activeTab !== 'votes' && (
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Rechercher ${activeTab === 'users' ? 'un utilisateur' : 'un parti'}...`}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Boutons d'action */}
      {activeTab !== 'votes' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={activeTab === 'users' ? handleAddUser : handleAddParty}
          >
            <Ionicons name="add-circle" size={20} color="#FFF" />
            <Text style={styles.addButtonText}>
              Ajouter {activeTab === 'users' ? 'un utilisateur' : 'un parti'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Contenu */}
      {activeTab === 'users' && (
        <FlatList
          data={filteredUsers}
          renderItem={renderUserItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#EA2027']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="alert-circle-outline" size={48} color="#999" />
              <Text style={styles.emptyStateText}>
                Aucun utilisateur trouvé
              </Text>
            </View>
          }
        />
      )}
      
      {activeTab === 'parties' && (
        <FlatList
          data={filteredParties}
          renderItem={renderPartyItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#EA2027']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="alert-circle-outline" size={48} color="#999" />
              <Text style={styles.emptyStateText}>
                Aucun parti trouvé
              </Text>
            </View>
          }
        />
      )}
      
      {activeTab === 'votes' && (
        <FlatList
          data={votes}
          renderItem={renderVoteItem}
          keyExtractor={(item) => item.partyId}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#EA2027']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="alert-circle-outline" size={48} color="#999" />
              <Text style={styles.emptyStateText}>
                Aucun vote trouvé
              </Text>
            </View>
          }
        />
      )}

      {/* Modals */}
      {/* Modal Utilisateur */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingUser ? 'Modifier Utilisateur' : 'Nouvel Utilisateur'}
            </Text>
            
            <ScrollView style={styles.modalForm}>
              <TextInput
                style={styles.modalInput}
                placeholder="Nom *"
                value={userForm.nom}
                onChangeText={(text) => setUserForm({...userForm, nom: text})}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Prénom *"
                value={userForm.prenom}
                onChangeText={(text) => setUserForm({...userForm, prenom: text})}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Email *"
                value={userForm.email}
                onChangeText={(text) => setUserForm({...userForm, email: text})}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="CIN *"
                value={userForm.cin}
                onChangeText={(text) => setUserForm({...userForm, cin: text})}
                maxLength={8}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Téléphone"
                value={userForm.telephone}
                onChangeText={(text) => setUserForm({...userForm, telephone: text})}
                keyboardType="phone-pad"
              />
              
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={userForm.region}
                  onValueChange={(value) => setUserForm({...userForm, region: value})}
                  style={styles.picker}
                >
                  <Picker.Item label="Fès" value="Fès" />
                  <Picker.Item label="Meknès" value="Meknès" />
                  <Picker.Item label="Casablanca" value="Casablanca" />
                  <Picker.Item label="Rabat" value="Rabat" />
                  <Picker.Item label="Marrakech" value="Marrakech" />
                </Picker>
              </View>
              
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={userForm.role}
                  onValueChange={(value) => setUserForm({...userForm, role: value as 'user' | 'admin'})}
                  style={styles.picker}
                >
                  <Picker.Item label="Utilisateur" value="user" />
                  <Picker.Item label="Administrateur" value="admin" />
                </Picker>
              </View>
            </ScrollView>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveUser}
              >
                <Text style={styles.saveButtonText}>
                  {editingUser ? 'Mettre à jour' : 'Créer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Parti Politique */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={partyModalVisible}
        onRequestClose={() => setPartyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingParty ? 'Modifier Parti' : 'Nouveau Parti Politique'}
            </Text>
            
            <ScrollView style={styles.modalForm}>
              <TextInput
                style={styles.modalInput}
                placeholder="Nom du parti *"
                value={partyForm.name}
                onChangeText={(text) => setPartyForm({...partyForm, name: text})}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Acronyme *"
                value={partyForm.acronym}
                onChangeText={(text) => setPartyForm({...partyForm, acronym: text})}
                autoCapitalize="characters"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Chef du parti *"
                value={partyForm.leader}
                onChangeText={(text) => setPartyForm({...partyForm, leader: text})}
              />
              <TextInput
                style={[styles.modalInput, styles.textArea]}
                placeholder="Description"
                value={partyForm.description}
                onChangeText={(text) => setPartyForm({...partyForm, description: text})}
                multiline
                numberOfLines={3}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Année de fondation"
                value={partyForm.foundedYear.toString()}
                onChangeText={(text) => setPartyForm({...partyForm, foundedYear: parseInt(text) || new Date().getFullYear()})}
                keyboardType="number-pad"
              />
              
              <View style={styles.colorPicker}>
                <Text style={styles.colorLabel}>Couleur du parti:</Text>
                <View style={[styles.colorPreview, { backgroundColor: partyForm.color }]} />
              </View>
            </ScrollView>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setPartyModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveParty}
              >
                <Text style={styles.saveButtonText}>
                  {editingParty ? 'Mettre à jour' : 'Créer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#EA2027',
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    marginTop: -15,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#EA2027',
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#FFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    marginVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 10,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 16,
    color: '#333',
  },
  actionButtons: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#009432',
    paddingVertical: 12,
    borderRadius: 10,
    elevation: 2,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  listContent: {
    padding: 15,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  cardBody: {
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  votesContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  votesText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  voteCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
  },
  voteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rankBadge: {
    backgroundColor: '#EA2027',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rankText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  partyName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  voteStats: {
    marginTop: 5,
  },
  voteBarContainer: {
    height: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
  },
  voteBar: {
    height: '100%',
    borderRadius: 5,
  },
  voteNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  voteCount: {
    fontSize: 12,
    color: '#666',
  },
  votePercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalForm: {
    maxHeight: 400,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 15,
    color: '#333',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 15,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  colorPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  colorLabel: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#EA2027',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});