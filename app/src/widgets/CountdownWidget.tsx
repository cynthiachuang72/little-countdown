import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";
import { type LookName, paletteFor } from "../lib/looks";

export const WIDGET_NAME = "LittleCountdown";

type Props = {
  babyDays: number;
  leaveDays: number;
  workdays: number;
  week: number;
  joy: string;
  sample?: boolean;
  look?: LookName;
  dark?: boolean;
  born?: boolean;
  ageNum?: number;
  ageUnit?: string;
  nextTitle?: string;
  nextDays?: number;
  babyName?: string;
};

function Tile({ num, label, soft, strong, muted, font }: { num: number; label: string; soft: string; strong: string; muted: string; font: string }) {
  return (
    <FlexWidget
      style={{
        flex: 1,
        height: "match_parent",
        backgroundColor: soft as `#${string}`,
        borderRadius: 18,
        padding: 10,
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <TextWidget text={String(num)} style={{ fontSize: 34, fontFamily: font, color: strong as `#${string}` }} />
      <TextWidget text={label} style={{ fontSize: 12, color: muted as `#${string}`, fontWeight: "700" }} maxLines={1} />
    </FlexWidget>
  );
}

/** Android home screen widget. Tapping it opens the app. */
export function CountdownWidget({ babyDays, leaveDays, workdays, week, joy, sample, look = "calm", dark = false, born, ageNum = 0, ageUnit = "", nextTitle = "", nextDays = 0, babyName = "" }: Props) {
  const C = paletteFor(look, !!born, dark).c;
  const font = look === "calm" || look === "bloom" ? "serif" : "sans-serif-medium";
  const hex = (x: string) => x as `#${string}`;
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: hex(C.surface),
        borderRadius: look === "calm" ? 26 : 30,
        padding: 14,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <FlexWidget style={{ width: "match_parent", flexDirection: "row", justifyContent: "space-between" }}>
        <TextWidget text="Little Countdown" style={{ fontSize: 12, color: hex(C.muted), fontWeight: "700" }} />
        <TextWidget text={born ? babyName || "Baby" : `Week ${week}`} style={{ fontSize: 12, color: hex(C.rose), fontWeight: "700" }} />
      </FlexWidget>
      <FlexWidget style={{ width: "match_parent", flex: 1, flexDirection: "row", flexGap: 8, marginTop: 8, marginBottom: 8 }}>
        <Tile num={born ? ageNum : babyDays} label={born ? ageUnit : babyDays === 1 ? "day to baby" : "days to baby"}
          soft={C.roseSoft} strong={C.rose} muted={C.muted} font={font} />
        <Tile num={born ? nextDays : leaveDays > 0 ? workdays : 0} label={born ? (nextDays === 0 ? `${nextTitle} today!` : `days to ${nextTitle}`) : leaveDays > 0 ? (workdays === 1 ? "workday to leave" : "workdays to leave") : "on leave"}
          soft={C.sageSoft} strong={C.sage} muted={C.muted} font={font} />
      </FlexWidget>
      <TextWidget
        text={sample ? "Example dates. Open the app to add yours." : `Today: ${joy}`}
        style={{ fontSize: 13, color: hex(C.ink) }}
        maxLines={2}
        truncate="END"
      />
    </FlexWidget>
  );
}
