import { Button, Dialog, Portal, Text } from "@chakra-ui/react";
import type { Song } from "../types/Song";

type Props = {
  song: Song | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}; // component func type declaration

export default function DeleteSongDialog({ song, onClose, onDelete }: Props) {
  // controlled super function of component delete action + global delete function passed as param
  const handleDelete = () => {
    if (!song) return;
    onDelete(song.id);
    onClose();
  };

  return (
    <Dialog.Root
      role="alertdialog"
      open={song !== null}
      onOpenChange={(details) => {
        if (!details.open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Delete song?</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text>
                "{song?.title}" will be removed from your library. This can't be
                undone
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button colorPalette="red" onClick={handleDelete}>
                Delete
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
