import { Button, Flex, Heading, HStack } from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";

const links = [
  { to: "/library", label: "Library" },
  { to: "/playlists", label: "Playlists" },
]; // webpage links

export default function Navbar() {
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
      </HStack>
    </Flex>
  );
}
