import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DateField, Pill, styles as ui, T, TimeField } from "./components";
import { useStore } from "./store";
import { fonts, usePalette } from "./theme";

/** What is being edited: an appointment, a plan ("something to look forward to") or a day off. */
export type EditTarget = { kind: "appt" | "item" | "off"; id: string } | null;

const HEADINGS = { appt: "Edit appointment", item: "Edit plan", off: "Edit day off" } as const;

/** Bottom sheet for changing or deleting something you added. */
export default function EditSheet({ target, onClose }: { target: EditTarget; onClose: () => void }) {
  const { c } = usePalette();
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [place, setPlace] = useState("");
  const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Fill the form from the saved record each time the sheet opens.
  useEffect(() => {
    if (!target) return;
    setNote(""); setConfirmDelete(false);
    if (target.kind === "appt") {
      const a = state.appts.find((x) => x.id === target.id);
      if (a) { setTitle(a.title); setDate(a.date); setTime(a.time); setPlace(a.place); setEnd(null); }
    } else if (target.kind === "item") {
      const it = state.items.find((x) => x.id === target.id);
      if (it) { setTitle(it.title); setDate(it.date); setTime(null); setPlace(""); setEnd(null); }
    } else {
      const o = state.daysOff.find((x) => x.id === target.id);
      if (o) { setTitle(o.label); setDate(o.start); setEnd(o.end); setTime(null); setPlace(""); }
    }
  }, [target?.kind, target?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!target) return null;
  const kind = target.kind;

  const save = () => {
    const tt = title.trim();
    if (!tt) { setNote("Add a name first."); return; }
    if (kind === "appt") {
      if (!date) { setNote("Choose the appointment's date."); return; }
      update((s) => ({ ...s, appts: s.appts.map((a) => (a.id === target.id ? { ...a, title: tt, date, time, place: place.trim() } : a)) }));
    } else if (kind === "item") {
      update((s) => ({ ...s, items: s.items.map((it) => (it.id === target.id ? { ...it, title: tt, date } : it)) }));
    } else {
      if (!date) { setNote("Choose the first day off."); return; }
      if (end && end < date) { setNote("The last day off needs to be on or after the first day."); return; }
      update((s) => ({
        ...s,
        daysOff: s.daysOff.map((o) => (o.id === target.id ? { ...o, label: tt, start: date, end: end && end !== date ? end : null } : o)),
      }));
    }
    onClose();
  };

  const remove = () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    update((s) =>
      kind === "appt" ? { ...s, appts: s.appts.filter((a) => a.id !== target.id) }
      : kind === "item" ? { ...s, items: s.items.filter((it) => it.id !== target.id) }
      : { ...s, daysOff: s.daysOff.filter((o) => o.id !== target.id) });
    onClose();
  };

  const [h, m] = (time || "09:00").split(":").map(Number);
  const inputStyle = [s.input, { borderColor: c.line, backgroundColor: c.bg, color: c.ink }];

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]} onPress={onClose} accessibilityLabel="Close" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end" }} pointerEvents="box-none">
        <View style={[s.sheet, { backgroundColor: c.surface, paddingBottom: insets.bottom + 22 }]}>
          <ScrollView contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
            <T v="h2">{HEADINGS[kind]}</T>

            <View style={{ gap: 4 }}>
              <T v="small">{kind === "off" ? "Name" : "What is it?"}</T>
              <TextInput value={title} onChangeText={setTitle} maxLength={kind === "item" ? 90 : 60} style={inputStyle} placeholderTextColor={c.muted} />
            </View>

            {kind === "appt" ? (
              <>
                <DateField label="Date" value={date} onChange={setDate} />
                {time ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <TimeField label="Time" hour={h} minute={m} onChange={(hh, mm) => setTime(`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`)} />
                    </View>
                    <Pill label="No time" onPress={() => setTime(null)} />
                  </View>
                ) : (
                  <View style={ui.row}><Pill label="Add a time" onPress={() => setTime("09:00")} /></View>
                )}
                <View style={{ gap: 4 }}>
                  <T v="small">Where (optional)</T>
                  <TextInput value={place} onChangeText={setPlace} maxLength={60} placeholder="Dr. Patel, St. Mary's…" placeholderTextColor={c.muted} style={inputStyle} />
                </View>
              </>
            ) : kind === "item" ? (
              <>
                <DateField label="Date (optional)" value={date} onChange={setDate} optional />
                <T v="small">{date ? "It counts down in Coming up." : "Without a date it waits in Someday soon."}</T>
              </>
            ) : (
              <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
                <DateField label="First day off" value={date} onChange={setDate} />
                <DateField label="Last day (optional)" value={end} onChange={setEnd} optional />
              </View>
            )}

            {note ? <T v="small" color="rose">{note}</T> : null}
            <View style={ui.row}>
              <Pill label="Save" primary onPress={save} />
              <Pill label="Cancel" onPress={onClose} />
            </View>
            <Pressable onPress={remove} accessibilityRole="button" style={{ paddingVertical: 4 }}>
              <T v="small" color="rose">{confirmDelete ? "Tap again to delete it" : "Delete"}</T>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 22, paddingHorizontal: 18, maxHeight: "90%" },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, fontFamily: fonts.body, fontSize: 16 },
});
