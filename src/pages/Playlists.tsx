import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  createListCollection,
  Flex,
  Heading,
  HStack,
  IconButton,
  Input,
  Portal,
  Select,
  Text,
  VStack,
} from "@chakra-ui/react";
import { LuTrash2, LuX } from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import { subscribeToSongs } from "../services/songs";
import {
  addSongToPlaylist,
  createPlaylist,
  deletePlaylist,
  removeSongFromPlaylist,
  subscribeToPlaylists,
} from "../services/playlists";
import { difficultyColor } from "../constants/song";
import type { Song } from "../types/Song";
import type { Playlist } from "../types/Playlist";
import { toaster } from "../components/ui/toaster";

export default function Playlists() {
  // useState vars: live realtime-reflecting variables on the page
  const { user } = useAuth(); // auth state
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  // useEffect for user state change
  useEffect(() => {
    if (!user) return;
    // fetch playlists data
    const unsubSongs = subscribeToSongs(user.uid, setSongs);
    const unsubPlaylists = subscribeToPlaylists(user.uid, setPlaylists);
    return () => {
      unsubSongs();
      unsubPlaylists();
    };
  }, [user]);

  const selected = playlists.find((p) => p.id === selectedId) ?? null;

  // look up each song by id; skip ids whose song was deleted from the library
  const playlistSongs = selected
    ? selected.songIds
        .map((id) => songs.find((s) => s.id === id))
        .filter((s): s is Song => s !== undefined)
    : [];

  // songs not already in this playlist
  const availableSongs = useMemo(
    () =>
      createListCollection({
        items: songs.filter((s) => !selected?.songIds.includes(s.id)),
        itemToString: (s) => `${s.title} — ${s.artist}`,
        itemToValue: (s) => s.id,
      }),
    [songs, selected],
  );

  // playlist handling helpers (with toast)
  const handleCreate = async () => {
    if (!user || !newName.trim()) return;

    const promise = createPlaylist(user.uid, newName.trim());
    toaster.promise(promise, {
      loading: { title: "Creating playlist..." },
      success: { title: "Playlist created" },
      error: { title: "Couldn't create playlist" },
    });

    try {
      setSelectedId(await promise);
      setNewName("");
    } catch {
      // toast already shows the error
    }
  };

  const handleDeletePlaylist = () => {
    if (!user || !selected) return;
    setSelectedId(null);

    toaster.promise(deletePlaylist(user.uid, selected.id), {
      loading: { title: "Deleting playlist..." },
      success: { title: "Playlist deleted" },
      error: { title: "Couldn't delete playlist" },
    });
  };

  const handleAddSong = (songId: string) => {
    if (!user || !selected) return;
    addSongToPlaylist(user.uid, selected.id, songId).catch(() =>
      toaster.error({ title: "Couldn't add song" }),
    );
  };

  const handleRemoveSong = (songId: string) => {
    if (!user || !selected) return;
    removeSongFromPlaylist(user.uid, selected.id, songId).catch(() =>
      toaster.error({ title: "Couldn't remove song" }),
    );
  };

  return (
    <Box p={{ base: 4, md: 8 }}>
      <Heading size="2xl">Playlists</Heading>
      <Text color="fg.muted" mt={2}>
        Build setlists from your song library
      </Text>

      <Flex
        gap={6}
        mt={6}
        direction={{ base: "column", md: "row" }}
        align="flex-start"
      >
        {/* sidebar: create + list */}
        <Box w={{ base: "full", md: "280px" }} flexShrink={0}>
          <HStack>
            <Input
              placeholder="New playlist name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreate();
              }}
            />
            <Button
              colorPalette="purple"
              onClick={handleCreate}
              disabled={!newName.trim()}
            >
              Create
            </Button>
          </HStack>

          <VStack align="stretch" gap={1} mt={4}>
            {playlists.map((p) => (
              <Button
                key={p.id}
                justifyContent="space-between"
                colorPalette="purple"
                variant={p.id === selectedId ? "subtle" : "ghost"}
                onClick={() => setSelectedId(p.id)}
              >
                {p.name}
                <Badge>
                  {
                    p.songIds.filter((id) => songs.some((s) => s.id === id))
                      .length
                  }
                </Badge>
              </Button>
            ))}
            {playlists.length === 0 && (
              <Text color="fg.muted" fontSize="sm">
                No playlists yet
              </Text>
            )}
          </VStack>
        </Box>

        {/* main: selected playlist */}
        <Box
          flex="1"
          w="full"
          p={6}
          borderWidth="1px"
          borderColor="border"
          borderRadius="lg"
          bg="bg.panel"
        >
          {!selected ? (
            <Text color="fg.muted">Select or create a playlist</Text>
          ) : (
            <VStack align="stretch" gap={4}>
              <Flex justify="space-between" align="center">
                <Heading size="xl">{selected.name}</Heading>
                <IconButton
                  aria-label="Delete playlist"
                  variant="ghost"
                  colorPalette="red"
                  onClick={handleDeletePlaylist}
                >
                  <LuTrash2 />
                </IconButton>
              </Flex>

              <Select.Root
                collection={availableSongs}
                value={[]}
                disabled={availableSongs.items.length === 0}
                onValueChange={(details) => handleAddSong(details.value[0])}
              >
                <Select.Control>
                  <Select.Trigger>
                    <Select.ValueText placeholder="Add a song from your library" />
                  </Select.Trigger>
                  <Select.IndicatorGroup>
                    <Select.Indicator />
                  </Select.IndicatorGroup>
                </Select.Control>
                <Portal>
                  <Select.Positioner>
                    <Select.Content>
                      {availableSongs.items.map((song) => (
                        <Select.Item item={song} key={song.id}>
                          {song.title} — {song.artist}
                          <Select.ItemIndicator />
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select.Positioner>
                </Portal>
              </Select.Root>

              {playlistSongs.map((song, index) => (
                <Flex
                  key={song.id}
                  justify="space-between"
                  align="center"
                  p={3}
                  bg="bg.subtle"
                  borderRadius="md"
                >
                  <HStack gap={3}>
                    <Text color="fg.muted" w="2ch">
                      {index + 1}
                    </Text>
                    <Box>
                      <Text fontWeight="semibold">{song.title}</Text>
                      <Text fontSize="sm" color="fg.muted">
                        {song.artist} · {song.key} · {song.bpm} BPM
                      </Text>
                    </Box>
                  </HStack>
                  <HStack>
                    <Badge colorPalette={difficultyColor[song.difficulty]}>
                      {song.difficulty}
                    </Badge>
                    <IconButton
                      aria-label={`Remove ${song.title}`}
                      size="xs"
                      variant="ghost"
                      onClick={() => handleRemoveSong(song.id)}
                    >
                      <LuX />
                    </IconButton>
                  </HStack>
                </Flex>
              ))}

              {playlistSongs.length === 0 && (
                <Text color="fg.muted">No songs in this playlist yet</Text>
              )}
            </VStack>
          )}
        </Box>
      </Flex>
    </Box>
  );
}
