import { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  IconButton,
  Menu,
  Portal,
  Text,
  VStack,
} from "@chakra-ui/react";
import { LuEllipsis, LuPencil, LuTrash2 } from "react-icons/lu";
import { useAuth } from "../context/AuthContext";
import { subscribeToEvents, saveEvent, deleteEvent } from "../services/events";
import { subscribeToPlaylists } from "../services/playlists";
import { subscribeToSongs } from "../services/songs";
import { toaster } from "../components/ui/toaster";
import EventFormDialog from "../components/EventFormDialog";
import ConfirmDialog from "../components/ConfirmDialog";
import type { BandEvent } from "../types/BandEvent";
import type { Playlist } from "../types/Playlist";
import type { Song } from "../types/Song";

const typeColor = { Gig: "purple", Rehearsal: "blue" } as const; // color codes for ui

export default function Events() {
  const { user } = useAuth(); // auth state
  // states
  const [events, setEvents] = useState<BandEvent[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<BandEvent | null>(null);
  const [eventToDelete, setEventToDelete] = useState<BandEvent | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  //   fetch events/gigs
  useEffect(() => {
    if (!user) return; // if user is not logged in, dont fetch
    const unsubEvents = subscribeToEvents(user.uid, setEvents);
    const unsubPlaylists = subscribeToPlaylists(user.uid, setPlaylists);
    const unsubSongs = subscribeToSongs(user.uid, setSongs);
    return () => {
      unsubEvents();
      unsubPlaylists();
      unsubSongs();
    };
  }, [user]);

  const now = new Date();
  const upcoming = events.filter((e) => e.startsAt >= now);
  const past = events.filter((e) => e.startsAt < now).reverse(); // most recent first

  //   Ui helpers/handlers
  const openAdd = () => {
    setEventToEdit(null);
    setIsFormOpen(true);
  };

  const openEdit = (event: BandEvent) => {
    setEventToEdit(event);
    setIsFormOpen(true);
  };

  const handleSave = (event: BandEvent) => {
    if (!user) return;
    const isEdit = events.some((e) => e.id === event.id);
    toaster.promise(saveEvent(user.uid, event), {
      loading: { title: "Saving event..." },
      success: { title: isEdit ? "Event updated" : "Event added" },
      error: { title: "Couldn't save event" },
    });
  };

  const handleDelete = () => {
    if (!user || !eventToDelete) return;
    toaster.promise(deleteEvent(user.uid, eventToDelete.id), {
      loading: { title: "Deleting event..." },
      success: { title: "Event deleted" },
      error: { title: "Couldn't delete event" },
    });
  };

  //   query songs from playlist
  const getSetlist = (playlist: Playlist) =>
    playlist.songIds
      .map((id) => songs.find((s) => s.id === id))
      .filter((s): s is Song => s !== undefined);

  /*
   * event item tsx component
   **/
  const renderEvent = (event: BandEvent, isPast: boolean) => {
    const playlist = playlists.find((p) => p.id === event.playlistId);
    const setlist = playlist ? getSetlist(playlist) : [];
    const isExpanded = expandedId === event.id;

    return (
      <Flex
        key={event.id}
        gap={4}
        p={4}
        align="flex-start"
        borderWidth="1px"
        borderColor="border"
        borderRadius="lg"
        bg="bg.panel"
        opacity={isPast ? 0.7 : 1}
      >
        {/* nice badge idea for calendar like feel */}
        <VStack gap={0} minW="56px" p={2} bg="bg.subtle" borderRadius="md">
          <Text fontSize="xs" color="fg.muted" textTransform="uppercase">
            {event.startsAt.toLocaleDateString(undefined, { month: "short" })}
          </Text>
          <Heading size="xl">{event.startsAt.getDate()}</Heading>
        </VStack>

        <Box flex="1">
          <HStack>
            <Text fontWeight="semibold">{event.title}</Text>
            <Badge colorPalette={typeColor[event.type]}>{event.type}</Badge>
          </HStack>
          <Text fontSize="sm" color="fg.muted">
            {event.startsAt.toLocaleString(undefined, {
              weekday: "short",
              hour: "numeric",
              minute: "2-digit",
            })}
            {event.location && ` · ${event.location}`}
          </Text>

          {playlist && (
            <Box mt={2}>
              <Button
                size="xs"
                variant="subtle"
                colorPalette="purple"
                onClick={() => setExpandedId(isExpanded ? null : event.id)}
              >
                {isExpanded ? "Hide" : "Show"} setlist: {playlist.name} (
                {setlist.length})
              </Button>
              {isExpanded && (
                // set list at a glance
                <VStack align="stretch" gap={1} mt={2}>
                  {setlist.map((song, index) => (
                    <Text key={song.id} fontSize="sm">
                      {index + 1}. {song.title} — {song.artist}
                    </Text>
                  ))}
                  {setlist.length === 0 && (
                    <Text fontSize="sm" color="fg.muted">
                      This setlist is empty
                    </Text>
                  )}
                </VStack>
              )}
            </Box>
          )}

          {event.notes && (
            <Text fontSize="sm" mt={2}>
              {event.notes}
            </Text>
          )}
        </Box>

        <Menu.Root>
          <Menu.Trigger asChild>
            <IconButton
              aria-label={`Actions for ${event.title}`}
              variant="ghost"
              size="sm"
            >
              <LuEllipsis />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content>
                <Menu.Item value="edit" onClick={() => openEdit(event)}>
                  <LuPencil />
                  Edit event
                </Menu.Item>
                <Menu.Item
                  value="delete"
                  color="red.500"
                  _hover={{ bg: "red.subtle" }}
                  onClick={() => setEventToDelete(event)}
                >
                  <LuTrash2 />
                  Delete event
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </Flex>
    );
  };

  return (
    <Box p={{ base: 4, md: 8 }}>
      <Flex justify="space-between" align="center" gap={3}>
        <Box>
          <Heading size="2xl">Calendar</Heading>
          <Text color="fg.muted" mt={2}>
            Gigs and rehearsals, with their setlists
          </Text>
        </Box>
        <Button colorPalette="purple" onClick={openAdd}>
          + Add Event
        </Button>
      </Flex>

      <VStack align="stretch" gap={3} mt={6}>
        <Heading size="md">Upcoming</Heading>
        {upcoming.map((event) => renderEvent(event, false))}
        {upcoming.length === 0 && (
          <Text color="fg.muted">No upcoming events</Text>
        )}

        {past.length > 0 && (
          <>
            <Heading size="md" mt={4}>
              Past
            </Heading>
            {past.map((event) => renderEvent(event, true))}
          </>
        )}
      </VStack>

      <EventFormDialog
        open={isFormOpen}
        event={eventToEdit}
        playlists={playlists}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={eventToDelete !== null}
        title="Delete event?"
        message={`"${eventToDelete?.title}" will be removed from your calendar`}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
}
