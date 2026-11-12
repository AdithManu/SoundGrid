import {
  Badge,
  Box,
  Button,
  Dialog,
  Heading,
  HStack,
  Portal,
  Text,
  VStack,
} from "@chakra-ui/react";
import type { Song } from "../types/Song";
import { difficultyColor } from "../constants/song";

type Props = {
  song: Song | null;
  onClose: () => void;
}; // component func type declaration

export default function SongDetailsDialog({ song, onClose }: Props) {
  return (
    <Dialog.Root
      open={song !== null}
      onOpenChange={(details) => {
        if (!details.open) onClose();
      }}
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            {song && (
              <>
                <Dialog.Header>
                  <Box>
                    <Dialog.Title fontSize="xl">{song.title}</Dialog.Title>
                    <Text color="fg.muted" fontSize="sm" mt={1}>
                      {song.artist}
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
                        <Heading size="lg">{song.key}</Heading>
                      </Box>
                      <Box flex="1" p={3} bg="bg.subtle" borderRadius="md">
                        <Text color="fg.muted" fontSize="xs">
                          BPM
                        </Text>
                        <Heading size="lg">{song.bpm}</Heading>
                      </Box>
                      <Box flex="1" p={3} bg="bg.subtle" borderRadius="md">
                        <Text color="fg.muted" fontSize="xs">
                          DIFFICULTY
                        </Text>
                        <Badge
                          mt={2}
                          colorPalette={difficultyColor[song.difficulty]}
                        >
                          {song.difficulty}
                        </Badge>
                      </Box>
                    </HStack>

                    <Box>
                      <Text fontWeight="semibold" mb={2}>
                        Instruments
                      </Text>
                      <HStack gap={2} flexWrap="wrap">
                        {song.instruments.map((instrument) => (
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
                        {song.notes.length > 0 ? (
                          <VStack align="stretch" gap={2}>
                            {song.notes.map((note, index) => (
                              <Text key={index} color="fg.muted">
                                • {note}
                              </Text>
                            ))}
                          </VStack>
                        ) : (
                          <Text color="fg.muted">No notes added</Text>
                        )}
                      </Box>
                    </Box>

                    <Box>
                      <Text fontSize="xs" color="fg.muted">
                        Created: {song.createdAt.toLocaleDateString()}
                      </Text>
                      <Text fontSize="xs" color="fg.muted">
                        Last updated: {song.updatedAt.toLocaleDateString()}
                      </Text>
                    </Box>
                  </VStack>
                </Dialog.Body>

                <Dialog.Footer>
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                </Dialog.Footer>
              </>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
