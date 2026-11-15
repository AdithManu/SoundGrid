import { Box, Heading, Text } from "@chakra-ui/react";

export default function Playlists() {
  return (
    <Box p={{ base: 4, md: 8 }}>
      <Heading size="2xl">Playlists</Heading>
      <Text color="fg.muted" mt={2}>
        This is the playlist page
      </Text>
    </Box>
  );
}
