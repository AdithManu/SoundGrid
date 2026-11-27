import { Button, Flex, Heading, HStack, Avatar } from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";
// auth operations
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/library", label: "Library" },
  { to: "/playlists", label: "Playlists" },
  { to: "/events", label: "Calendar" },
]; // webpage links

export default function Navbar() {
  const { user } = useAuth(); // auth state
  const { pathname } = useLocation(); //react-router module for identifying the current path

  return (
    <Flex
      as="nav"
      justify="space-between"
      align="center"
      px={{ base: 4, md: 8 }}
      py={4}
      borderBottomWidth="1px"
      borderColor="border"
    >
      <Heading size="lg">SoundGrid</Heading>
      {user && (
        <HStack gap={2}>
          {links.map((link) => (
            <Button
              key={link.to}
              asChild
              size="sm"
              colorPalette="purple"
              variant={pathname === link.to ? "subtle" : "ghost"}
            >
              <Link to={link.to}>{link.label}</Link>
            </Button>
          ))}
          <Avatar.Root size="xs" colorPalette="purple">
            <Avatar.Fallback name={user.displayName ?? ""} />
            <Avatar.Image src={user.photoURL ?? undefined} />
          </Avatar.Root>
          <Button size="sm" variant="outline" onClick={() => signOut(auth)}>
            Sign out
          </Button>
        </HStack>
      )}
    </Flex>
  );
}
