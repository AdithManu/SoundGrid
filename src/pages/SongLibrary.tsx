import { useMemo, useState, useEffect } from "react";
import type { Song } from "../types/Song";
import {
  Badge,
  Box,
  Button,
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
// Dedicated dialog components for management of songs
import SongDetailsDialog from "../components/SongDetailsDialog";
import { difficultyColor } from "../constants/song";
import DeleteSongDialog from "../components/DeleteSongDialog";
import SongFormDialog from "../components/SongFormDialog";
import { useAuth } from "../context/AuthContext";
import { deleteSong, saveSong, subscribeToSongs } from "../services/songs";
import { toaster } from "../components/ui/toaster";

export default function SongLibrary() {
  // useState vars: live realtime-reflecting variables on the page
  const { user } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);

  const [search, setSearch] = useState("");
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [songToDelete, setSongToDelete] = useState<Song | null>(null);
  const [songToEdit, setSongToEdit] = useState<Song | null>(null);

  // connect to db if user exists (authenticated)
  useEffect(() => {
    if (!user) return;
    return subscribeToSongs(user.uid, setSongs);
  }, [user]);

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

  // database operations (with toast)
  const handleSave = (song: Song) => {
    if (!user) return;
    const isEdit = songs.some((s) => s.id === song.id);

    toaster.promise(saveSong(user.uid, song), {
      loading: { title: "Saving song..." },
      success: { title: isEdit ? "Song updated" : "Song added" },
      error: { title: "Couldn't save song" },
    });
  };

  const handleDelete = (id: string) => {
    if (!user) return;

    toaster.promise(deleteSong(user.uid, id), {
      loading: { title: "Deleting song..." },
      success: { title: "Song deleted" },
      error: { title: "Couldn't delete song" },
    });
  };

  // Helpers
  const openAdd = () => {
    setSongToEdit(null);
    setIsAddOpen(true);
  };

  const openEdit = (song: Song) => {
    setSongToEdit(song);
    setIsAddOpen(true);
  };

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
            <Flex>
              <Heading size="2xl">Song Library</Heading>
              <Badge
                colorPalette="purple"
                px={3}
                py={2}
                mx={4}
                borderRadius="md"
                fontSize="sm"
              >
                {filteredSongs.length} songs
              </Badge>
            </Flex>
            <Text color="fg.muted" mt={2}>
              Manage your band's music collection.
            </Text>
          </Box>

          <Button colorPalette="purple" onClick={openAdd}>
            + Add Song
          </Button>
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
                            <Menu.Item
                              value="edit"
                              onClick={() => openEdit(song)}
                            >
                              <LuPencil />
                              Edit song
                            </Menu.Item>
                            <Menu.Item
                              value="delete"
                              color="red.500"
                              _hover={{ bg: "red.subtle" }}
                              onClick={() => setSongToDelete(song)}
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

      <SongDetailsDialog
        song={selectedSong}
        onClose={() => setSelectedSong(null)}
      />
      <SongFormDialog
        open={isAddOpen}
        song={songToEdit}
        onClose={() => setIsAddOpen(false)}
        onSave={handleSave}
      />
      <DeleteSongDialog
        song={songToDelete}
        onClose={() => setSongToDelete(null)}
        onDelete={handleDelete}
      />
    </Box>
  );
}
