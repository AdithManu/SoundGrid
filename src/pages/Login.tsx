import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Box, Button, Heading, Text, VStack } from "@chakra-ui/react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { FcGoogle } from "react-icons/fc";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

const provider = new GoogleAuthProvider(); // google provider

// ONLY GOOGLE
export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/library" replace />; // if user already logged in, send them to /library

  const handleGoogleLogin = async () => {
    setError("");
    setSubmitting(true);
    try {
      await signInWithPopup(auth, provider);
      navigate("/library"); // successful auth n send them to /library
    } catch (err) {
      // error
      const closedPopup =
        err instanceof FirebaseError &&
        err.code === "auth/popup-closed-by-user";
      if (!closedPopup) setError("Sign-in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      maxW="400px"
      mx="auto"
      mt={20}
      p={8}
      borderWidth="1px"
      borderColor="border"
      borderRadius="lg"
      bg="bg.panel"
    >
      <VStack gap={4}>
        <Heading size="xl">Welcome to SoundGrid</Heading>
        <Text color="fg.muted" textAlign="center">
          Sign in to manage your setlist songs and playlists
        </Text>
        <Button
          variant="outline"
          width="full"
          onClick={handleGoogleLogin}
          loading={submitting}
        >
          <FcGoogle />
          Continue with Google
        </Button>
        {error && (
          <Text color="red.500" fontSize="sm">
            {error}
          </Text>
        )}
      </VStack>
    </Box>
  );
}
