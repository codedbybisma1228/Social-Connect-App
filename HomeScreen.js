"use client"

import React from "react"
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from "react-native"
import { useSelector, useDispatch } from "react-redux"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import PostCard from "../../components/PostCard"
import { toggleLike, incrementShare, deletePost } from "../../store/slices/postsSlice"
import { useAuth } from "../../context/AuthContext"
import { useTheme } from "../../context/ThemeContext" // Import useTheme
import { COLORS } from "../../utils/constants" // Import centralized constants
import NotificationService from "../../services/notifications"

export default function HomeScreen({ navigation }) {
  const { posts, loading } = useSelector((state) => state.posts)
  const { user } = useAuth()
  const dispatch = useDispatch()
  const [refreshing, setRefreshing] = React.useState(false)
  const { dynamicColors, dynamicGradients } = useTheme() // Use theme context

  // Debug: Log user info
  console.log("HomeScreen Debug - Current User:", {
    userId: user?.id,
    userName: user?.name,
    userEmail: user?.email,
  })

  const handleLike = async (postId) => {
    dispatch(toggleLike({ postId, userId: user.id }))

    // Find the post to get author info
    const post = posts.find((p) => p.id === postId)
    if (post && post.userId !== user.id) {
      // Send notification to post author (if not liking own post)
      await NotificationService.sendLikeNotification(user.name, post.content)
    }
  }

  const handleComment = (post) => {
    navigation.navigate("Comments", { post })
  }

  const handleShare = (postId) => {
    // Increment share count in the store
    dispatch(incrementShare({ postId }))

    // You can add analytics tracking here
    console.log(`Post ${postId} shared by user ${user.id}`)
  }

  const handleDelete = (postId) => {
    dispatch(deletePost({ postId }))
  }

  const handleUserPress = (userId) => {
    if (userId === user.id) {
      // Navigate to own profile
      navigation.navigate("Profile")
    } else {
      // Navigate to other user's profile
      navigation.navigate("UserProfile", { userId })
    }
  }

  const onRefresh = React.useCallback(() => {
    setRefreshing(true)
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false)
      Alert.alert("Refreshed! 🔄", "Feed updated with latest posts")
    }, 1000)
  }, [])

  const renderPost = ({ item }) => {
    // Debug: Log each post render
    console.log("Rendering post:", {
      postId: item.id,
      postUserId: item.userId,
      currentUserId: user.id,
      isOwnPost: item.userId === user.id,
      postUserName: item.userName,
    })

    return (
      <PostCard
        post={item}
        currentUserId={user.id}
        onLike={() => handleLike(item.id)}
        onComment={() => handleComment(item)}
        onShare={handleShare}
        onDelete={handleDelete}
        onUserPress={() => handleUserPress(item.userId)}
      />
    )
  }

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <LinearGradient colors={dynamicGradients.secondary} style={styles.emptyIconContainer}>
        <Ionicons name="document-text-outline" size={60} color={COLORS.white} />
      </LinearGradient>
      <Text style={[styles.emptyTitle, { color: dynamicColors.textPrimary }]}>No Posts Yet</Text>
      <Text style={[styles.emptySubtitle, { color: dynamicColors.textSecondary }]}>
        Be the first to share something amazing!
      </Text>
      <TouchableOpacity style={styles.createFirstPostButton} onPress={() => navigation.navigate("CreatePost")}>
        <LinearGradient colors={dynamicGradients.secondary} style={styles.createFirstPostGradient}>
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={[styles.createFirstPostText, { color: COLORS.white }]}>Create First Post</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  )

  return (
    <LinearGradient colors={dynamicGradients.primary} style={styles.container}>
      <View style={styles.header}>
        <LinearGradient colors={dynamicGradients.card} style={styles.headerGradient}>
          <View style={styles.headerContent}>
            <View>
              <Text style={[styles.headerTitle, { color: COLORS.primary }]}>Connectera</Text>
              <Text style={[styles.headerSubtitle, { color: dynamicColors.textPrimary }]}>
                Welcome back, {user?.name?.split(" ")[0]}! 👋
              </Text>
            </View>
            <TouchableOpacity style={styles.createButton} onPress={() => navigation.navigate("CreatePost")}>
              <LinearGradient colors={dynamicGradients.secondary} style={styles.createButtonGradient}>
                <Ionicons name="add" size={24} color={COLORS.white} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={dynamicColors.textPrimary}
            colors={[COLORS.secondary]}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, posts.length === 0 && styles.emptyListContent]}
        ListEmptyComponent={renderEmptyState}
      />
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.2)",
  },
  headerGradient: {
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    textShadowColor: "rgba(0,0,0,0.1)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 2,
    fontWeight: "500",
  },
  createButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  createButtonGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingVertical: 10,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 22,
  },
  createFirstPostButton: {
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  createFirstPostGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  createFirstPostText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
})
