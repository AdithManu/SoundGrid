import { useMemo, useState } from "react";
import { mockSongs } from "../data/mockSongs"; // mock data for testing atm
import type { Song } from "../types/Song";
import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  Heading,
  HStack,
  IconButton,
  Input,
  Menu,
  Portal,
  Table,
  Text,
  VStack,
} from "@chakra-ui/react"; // ui framework
import { LuEllipsis, LuEye, LuPencil, LuTrash2 } from "react-icons/lu"; // icons for the menu options

export default function SongLibrary() {
  // useState vars: live realtime-reflecting variables on the page
  const [songs] = useState<Song[]>(mockSongs);
  const [search, setSearch] = useState("");
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);

  // trigger function when [songs, search] variables change (for the search functionality )
  const filteredSongs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return songs.filter((song) =>
      [song.title, song.artist, song.key, song.difficulty, ...song.instruments]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [songs, search]);

  // color codes
  const difficultyColor = {
    Beginner: "green",
    Intermediate: "yellow",
    Advanced: "red",
  } as const;

  // reset selection
  const closeDetails = () => setSelectedSong(null);

  return (
    <Box p={{ base: 4, md: 8 }}>
      <VStack align="stretch" gap={6}>
        <Flex
          justify="space-between"
          align={{ base: "flex-start", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap={3}
        >
          <Box>
            <Heading size="2xl">Song Library</Heading>
            <Text color="fg.muted" mt={2}>
              Manage your band's music collection.
            </Text>
          </Box>

          <Badge
            colorPalette="purple"
            px={3}
            py={2}
            borderRadius="md"
            fontSize="sm"
          >
            {filteredSongs.length} songs
          </Badge>
        </Flex>

        <Box maxW="450px">
          <Input
            placeholder="Search songs, artists, instruments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            borderColor="border"
            bg="bg.panel"
            _hover={{ borderColor: "purple.400" }}
            _focusVisible={{ borderColor: "purple.400" }}
          />
        </Box>

        <Box
          overflowX="auto"
          borderWidth="1px"
          borderColor="border"
          bg="bg.panel"
          borderRadius="lg"
        >
          <Table.Root size="md" variant="line">
            <Table.Header>
              <Table.Row>
                <Table.ColumnHeader>Song</Table.ColumnHeader>
                <Table.ColumnHeader>Artist</Table.ColumnHeader>
                <Table.ColumnHeader>Key</Table.ColumnHeader>
                <Table.ColumnHeader>BPM</Table.ColumnHeader>
                <Table.ColumnHeader>Difficulty</Table.ColumnHeader>
                <Table.ColumnHeader>Instruments</Table.ColumnHeader>
                <Table.ColumnHeader width="50px" />
              </Table.Row>
            </Table.Header>

            <Table.Body>
              {filteredSongs.map((song) => (
                <Table.Row key={song.id}>
                  <Table.Cell fontWeight="semibold">{song.title}</Table.Cell>

                  <Table.Cell>{song.artist}</Table.Cell>
                  <Table.Cell>{song.key}</Table.Cell>
                  <Table.Cell>{song.bpm}</Table.Cell>
                  <Table.Cell>
                    <Badge colorPalette={difficultyColor[song.difficulty]}>
                      {song.difficulty}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <HStack gap={1} flexWrap="wrap">
                      {song.instruments.map((instrument) => (
                        <Badge
                          key={instrument}
                          colorPalette="purple"
                          variant="subtle"
                        >
                          {instrument}
                        </Badge>
                      ))}
                    </HStack>
                  </Table.Cell>
                  <Table.Cell onClick={(event) => event.stopPropagation()}>
                    <Menu.Root>
                      <Menu.Trigger asChild>
                        <IconButton
                          aria-label={`Actions for ${song.title}`}
                          variant="ghost"
                          size="sm"
                        >
                          <LuEllipsis />
                        </IconButton>
                      </Menu.Trigger>
                      <Portal>
                        <Menu.Positioner>
                          <Menu.Content>
                            <Menu.Item
                              value="view"
                              onClick={() => setSelectedSong(song)}
                            >
                              <LuEye />
                              View details
                            </Menu.Item>
                            <Menu.Item value="edit">
                              <LuPencil />
                              Edit song
                            </Menu.Item>
                            <Menu.Item
                              value="delete"
                              color="red.500"
                              _hover={{ bg: "red.subtle" }}
                            >
                              <LuTrash2 />
                              Delete song
                            </Menu.Item>
                          </Menu.Content>
                        </Menu.Positioner>
                      </Portal>
                    </Menu.Root>
                  </Table.Cell>
                </Table.Row>
              ))}

              {filteredSongs.length === 0 && (
                <Table.Row>
                  <Table.Cell colSpan={6}>
                    <Text textAlign="center" color="gray.400" py={8}>
                      No songs found.
                    </Text>
                  </Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table.Root>
        </Box>
      </VStack>

      <Dialog.Root
        open={selectedSong !== null}
        onOpenChange={(details) => {
          if (!details.open) closeDetails();
        }}
        size="lg"
      >
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              {selectedSong && (
                <>
                  <Dialog.Header>
                    <Box>
                      <Dialog.Title fontSize="xl">
                        {selectedSong.title}
                      </Dialog.Title>
                      <Text color="fg.muted" fontSize="sm" mt={1}>
                        {selectedSong.artist}
                      </Text>
                    </Box>
                  </Dialog.Header>

                  <Dialog.Body>
                    <VStack align="stretch" gap={5}>
                      <HStack gap={3}>
                        <Box flex="1" p={3} bg="bg.subtle" borderRadius="md">
                          <Text color="fg.muted" fontSize="xs">
                            KEY
                          </Text>
                          <Heading size="lg">{selectedSong.key}</Heading>
                        </Box>

                        <Box flex="1" p={3} bg="bg.subtle" borderRadius="md">
                          <Text color="fg.muted" fontSize="xs">
                            BPM
                          </Text>
                          <Heading size="lg">{selectedSong.bpm}</Heading>
                        </Box>

                        <Box flex="1" p={3} bg="bg.subtle" borderRadius="md">
                          <Text color="fg.muted" fontSize="xs">
                            DIFFICULTY
                          </Text>
                          <Badge
                            mt={2}
                            colorPalette={
                              difficultyColor[selectedSong.difficulty]
                            }
                          >
                            {selectedSong.difficulty}
                          </Badge>
                        </Box>
                      </HStack>

                      <Box>
                        <Text fontWeight="semibold" mb={2}>
                          Instruments
                        </Text>
                        <HStack gap={2} flexWrap="wrap">
                          {selectedSong.instruments.map((instrument) => (
                            <Badge
                              key={instrument}
                              colorPalette="purple"
                              variant="subtle"
                              px={2}
                              py={1}
                            >
                              {instrument}
                            </Badge>
                          ))}
                        </HStack>
                      </Box>

                      <Box>
                        <Text fontWeight="semibold" mb={2}>
                          Notes
                        </Text>
                        <Box p={3} bg="bg.subtle" borderRadius="md" minH="70px">
                          <Text color="fg.muted">
                            {selectedSong.notes || "No notes added."}
                          </Text>
                        </Box>
                      </Box>

                      <Box>
                        <Text fontSize="xs" color="fg.muted">
                          Created: {selectedSong.createdAt.toLocaleDateString()}
                        </Text>
                        <Text fontSize="xs" color="fg.muted">
                          Last updated:{" "}
                          {selectedSong.updatedAt.toLocaleDateString()}
                        </Text>
                      </Box>
                    </VStack>
                  </Dialog.Body>

                  <Dialog.Footer>
                    <Button variant="outline" onClick={closeDetails}>
                      Close
                    </Button>
                  </Dialog.Footer>
                </>
              )}
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </Box>
  );
}
