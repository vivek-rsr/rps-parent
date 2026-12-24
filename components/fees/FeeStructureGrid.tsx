import { AppText } from "@/components/ui";
import type { FeeLine } from "@/types/fees";
import { formatMoney } from "@/utils/money";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

type Props = {
  lines: FeeLine[];
  total: number;
  /** When true, removes the outer card chrome so it can live inside an accordion. */
  bare?: boolean;
};

const TILE_TINTS: [string, string][] = [
  ["#E8F4FD", "#D6EAF9"],
  ["#FEF6E1", "#FDEBC7"],
  ["#E8FBF1", "#D2F1E0"],
  ["#F5ECFE", "#EADCFD"],
  ["#FDECEC", "#FBD5D5"],
  ["#EEF0FE", "#DFE3FD"],
];

export default function FeeStructureGrid({ lines, total, bare = false }: Props) {
  return (
    <View style={bare ? undefined : styles.card}>
      <View style={styles.grid}>
        {lines.map((line, index) => {
          const tint = TILE_TINTS[index % TILE_TINTS.length];

          return (
            <View key={`${line.name}-${index}`} style={styles.cell}>
              <View style={styles.tile}>
                <LinearGradient
                  colors={tint}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.tileTint}
                  pointerEvents="none"
                />
                <View style={styles.tileDot} />

                <AppText
                  variant="caption"
                  tone="muted"
                  numberOfLines={2}
                  style={styles.tileLabel}
                >
                  {line.name}
                </AppText>

                <AppText variant="bodyBold" style={styles.tileAmount}>
                  {formatMoney(line.amount)}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>

      <LinearGradient
        colors={["#38BDF8", "#0284C7"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.totalStrip}
      >
        <LinearGradient
          colors={["rgba(255,255,255,0.28)", "rgba(255,255,255,0)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.8 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <AppText variant="bodyBold" style={styles.totalLabel}>
          Total fee
        </AppText>
        <AppText variant="h3" style={styles.totalValue}>
          {formatMoney(total)}
        </AppText>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    padding: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -5,
  },
  cell: {
    width: "50%",
    paddingHorizontal: 5,
    paddingBottom: 10,
  },
  tile: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    paddingHorizontal: 12,
    paddingVertical: 12,
    overflow: "hidden",
    minHeight: 84,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  tileTint: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 70,
    height: 70,
    borderBottomLeftRadius: 70,
    opacity: 0.9,
  },
  tileDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#0284C7",
    marginBottom: 8,
  },
  tileLabel: { fontSize: 11, fontWeight: "500" },
  tileAmount: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 4,
  },
  totalStrip: {
    marginTop: 4,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    overflow: "hidden",
    shadowColor: "#0284C7",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  totalLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  totalValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
});