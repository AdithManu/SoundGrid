import { useEffect, useRef, useState } from "react";
import {
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  Select,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import type { Song } from "../types/Song";
import { difficultyOptions } from "../constants/song";

type Props = {
  open: boolean;
  song: Song | null; // multi handling condition: null = adding, Song = editing
  onClose: () => void;
  onSave: (song: Song) => void;
}; // component func type declaration

const emptyForm = {
  title: "",
  artist: "",
  key: "",
  bpm: "",
  difficulty: "Intermediate" as Song["difficulty"],
  instruments: "",
  notes: "",
}; // placeholders states for new song details/fields

const toForm = (song: Song) => ({
  title: song.title,
  artist: song.artist,
  key: song.key,
  bpm: String(song.bpm),
  difficulty: song.difficulty,
  instruments: song.instruments.join(", "),
  notes: song.notes.join("\n"),
}); // form values for editing - transforming from <Song> -> string

export default function SongFormDialog({ open, song, onClose, onSave }: Props) {
  // realtime state variables in UI rendering
  const [form, setForm] = useState(emptyForm);
  const contentRef = useRef<HTMLDivElement>(null);
  const isValid = form.title.trim() && form.artist.trim();

  // useEffect for when song is dialog modal component loaded
  useEffect(() => {
    if (open) setForm(song ? toForm(song) : emptyForm);
  }, [open, song]);

  // handle Submit func for add/edit menus
  const handleSubmit = () => {
    if (!isValid) return;
    const now = new Date();
    const fields = {
      title: form.title.trim(),
      artist: form.artist.trim(),
      key: form.key.trim(),
      bpm: Number(form.bpm) || 0,
      difficulty: form.difficulty,
      instruments: form.instruments
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean),
      notes: form.notes
        .split("\n")
        .map((n) => n.trim())
        .filter(Boolean),
    }; // transform data

    if (song) {
      onSave({ ...song, ...fields, updatedAt: now });
    } else {
      onSave({
        id: crypto.randomUUID(),
        ...fields,
        createdAt: now,
        updatedAt: now,
      });
    }
    onClose();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open) onClose();
      }}
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content ref={contentRef}>
            <Dialog.Header>
              <Dialog.Title>{song ? "Edit Song" : "Add a Song"}</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <VStack align="stretch" gap={4}>
                <Field.Root required>
                  <Field.Label>Song Title</Field.Label>
                  <Input
                    placeholder="Enter song title"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Artist</Field.Label>
                  <Input
                    placeholder="Enter artist"
                    value={form.artist}
                    onChange={(e) =>
                      setForm({ ...form, artist: e.target.value })
                    }
                  />
                </Field.Root>

                <HStack>
                  <Field.Root>
                    <Field.Label>Key</Field.Label>
                    <Input
                      placeholder="e.g. E minor"
                      value={form.key}
                      onChange={(e) =>
                        setForm({ ...form, key: e.target.value })
                      }
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>BPM</Field.Label>
                    <Input
                      type="number"
                      min={1}
                      placeholder="120"
                      value={form.bpm}
                      onChange={(e) =>
                        setForm({ ...form, bpm: e.target.value })
                      }
                    />
                  </Field.Root>
                </HStack>

                <Select.Root
                  collection={difficultyOptions}
                  value={[form.difficulty]}
                  onValueChange={(details) =>
                    setForm({
                      ...form,
                      difficulty: details.value[0] as Song["difficulty"],
                    })
                  }
                >
                  <Select.Label>Difficulty</Select.Label>
                  <Select.Control>
                    <Select.Trigger>
                      <Select.ValueText placeholder="Select difficulty" />
                    </Select.Trigger>
                    <Select.IndicatorGroup>
                      <Select.Indicator />
                    </Select.IndicatorGroup>
                  </Select.Control>
                  <Portal container={contentRef}>
                    <Select.Positioner>
                      <Select.Content>
                        {difficultyOptions.items.map((item) => (
                          <Select.Item item={item} key={item.value}>
                            {item.label}
                            <Select.ItemIndicator />
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select.Positioner>
                  </Portal>
                </Select.Root>

                <Field.Root>
                  <Field.Label>Instruments</Field.Label>
                  <Input
                    placeholder="Guitar, Bass, Drums, Keyboard"
                    value={form.instruments}
                    onChange={(e) =>
                      setForm({ ...form, instruments: e.target.value })
                    }
                  />
                  <Field.HelperText>
                    Separate instruments with commas
                  </Field.HelperText>
                </Field.Root>

                <Field.Root>
                  <Field.Label>Notes</Field.Label>
                  <Textarea
                    placeholder="Add practice notes or other details..."
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                  />
                  <Field.HelperText>One note per line</Field.HelperText>
                </Field.Root>
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                colorPalette="purple"
                onClick={handleSubmit}
                disabled={!isValid}
              >
                {song ? "Save Changes" : "Add Song"}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
