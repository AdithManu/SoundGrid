import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  createListCollection,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  Select,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import type { BandEvent } from "../types/BandEvent";
import type { Playlist } from "../types/Playlist";

type Props = {
  open: boolean;
  event: BandEvent | null; // conditional scenario: null==adding, BandEvent==editing
  playlists: Playlist[];
  onClose: () => void;
  onSave: (event: BandEvent) => void;
};

// event types
const typeOptions = createListCollection({
  items: [
    { label: "Gig", value: "Gig" },
    { label: "Rehearsal", value: "Rehearsal" },
  ],
});

const emptyForm = {
  title: "",
  type: "Gig" as BandEvent["type"],
  date: "",
  time: "19:00", // time placeholder example
  location: "",
  playlistId: "none",
  notes: "",
};

const toForm = (event: BandEvent) => ({
  title: event.title,
  type: event.type,
  date: event.startsAt.toLocaleDateString("en-CA"),
  time: event.startsAt.toTimeString().slice(0, 5),
  location: event.location,
  playlistId: event.playlistId ?? "none",
  notes: event.notes,
}); // form values for editing - transforming from <BandEvent> -> string

export default function EventFormDialog({
  open,
  event,
  playlists,
  onClose,
  onSave,
}: Props) {
  // states
  const [form, setForm] = useState(emptyForm);
  const contentRef = useRef<HTMLDivElement>(null);
  const isValid = form.title.trim() && form.date && form.time;

  useEffect(() => {
    if (open) setForm(event ? toForm(event) : emptyForm);
  }, [open, event]);

  const playlistOptions = useMemo(
    () =>
      createListCollection({
        items: [
          { label: "No setlist", value: "none" },
          ...playlists.map((p) => ({ label: p.name, value: p.id })),
        ],
      }),
    [playlists],
  );

  const handleSubmit = () => {
    if (!isValid) return;
    const now = new Date();

    const fields = {
      title: form.title.trim(),
      type: form.type,
      startsAt: new Date(`${form.date}T${form.time}`), // force new Date object from form data
      location: form.location.trim(),
      playlistId: form.playlistId === "none" ? null : form.playlistId,
      notes: form.notes.trim(),
    };

    if (event) {
      onSave({ ...event, ...fields, updatedAt: now });
    } else {
      onSave({
        id: crypto.randomUUID(), // id/uuid for the event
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
              <Dialog.Title>{event ? "Edit Event" : "Add Event"}</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <VStack align="stretch" gap={4}>
                <Field.Root required>
                  <Field.Label>Title</Field.Label>
                  <Input
                    placeholder="e.g. Friday night at The Spot"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </Field.Root>

                <Select.Root
                  collection={typeOptions}
                  value={[form.type]}
                  onValueChange={(details) =>
                    setForm({
                      ...form,
                      type: details.value[0] as BandEvent["type"],
                    })
                  }
                >
                  <Select.Label>Type</Select.Label>
                  <Select.Control>
                    <Select.Trigger>
                      <Select.ValueText />
                    </Select.Trigger>
                    <Select.IndicatorGroup>
                      <Select.Indicator />
                    </Select.IndicatorGroup>
                  </Select.Control>
                  <Portal container={contentRef}>
                    <Select.Positioner>
                      <Select.Content>
                        {typeOptions.items.map((item) => (
                          <Select.Item item={item} key={item.value}>
                            {item.label}
                            <Select.ItemIndicator />
                          </Select.Item>
                        ))}
                      </Select.Content>
                    </Select.Positioner>
                  </Portal>
                </Select.Root>

                <HStack>
                  <Field.Root required>
                    <Field.Label>Date</Field.Label>
                    <Input
                      type="date"
                      value={form.date}
                      onChange={(e) =>
                        setForm({ ...form, date: e.target.value })
                      }
                    />
                  </Field.Root>
                  <Field.Root required>
                    <Field.Label>Time</Field.Label>
                    <Input
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm({ ...form, time: e.target.value })
                      }
                    />
                  </Field.Root>
                </HStack>

                <Field.Root>
                  <Field.Label>Location</Field.Label>
                  <Input
                    placeholder="Venue or rehearsal space"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                  />
                </Field.Root>

                <Select.Root
                  collection={playlistOptions}
                  value={[form.playlistId]}
                  onValueChange={(details) =>
                    setForm({ ...form, playlistId: details.value[0] })
                  }
                >
                  <Select.Label>Setlist</Select.Label>
                  <Select.Control>
                    <Select.Trigger>
                      <Select.ValueText />
                    </Select.Trigger>
                    <Select.IndicatorGroup>
                      <Select.Indicator />
                    </Select.IndicatorGroup>
                  </Select.Control>
                  <Portal container={contentRef}>
                    <Select.Positioner>
                      <Select.Content>
                        {playlistOptions.items.map((item) => (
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
                  <Field.Label>Notes</Field.Label>
                  <Textarea
                    placeholder="Prep time, gear to bring, etc."
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                  />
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
                {event ? "Save Changes" : "Add Event"}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
