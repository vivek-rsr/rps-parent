import { AppText, Icon, type IconName } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { StyleSheet, View } from "react-native";

export type InfoRowData = {
  label: string;
  value?: string | number | null;
  icon?: IconName;
  optional?: boolean;
};

type Props = {
  title: string;
  rows: InfoRowData[];
  style?: object;
};

export default function InfoSection({ title, rows, style }: Props) {
  const visible = rows.filter((row) => !(row.optional && !row.value));

  if (visible.length === 0) return null;

  return (
    <View style={[styles.section, style]}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionBar} />
        <AppText variant="label" className="font-bold">
          {title}
        </AppText>
        <View style={styles.sectionDot} />
      </View>

      <View style={styles.card}>
        {visible.map((row, index) => {
          const useAccent = index % 2 !== 0;
          const iconBg = useAccent ? "#FEF6E1" : "#E8F4FD";
          const iconColor = useAccent ? "#B58A00" : Colors.primary;
          const isLast = index === visible.length - 1;

          return (
            <View
              key={row.label}
              style={[styles.row, !isLast && styles.rowBorder]}
            >
              {row.icon ? (
                <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
                  <Icon name={row.icon} size={19} color={iconColor} />
                </View>
              ) : null}

              <View style={styles.textCol}>
                <AppText variant="caption" tone="muted">
                  {row.label}
                </AppText>

                <AppText variant="bodyBold" style={styles.value}>
                  {row.value ? String(row.value) : "—"}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionBar: {
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginRight: 8,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
    marginLeft: 6,
  },
  card: {
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    paddingHorizontal: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(15,23,42,0.06)",
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  textCol: {
    flex: 1,
  },
  value: {
    marginTop: 3,
  },
});