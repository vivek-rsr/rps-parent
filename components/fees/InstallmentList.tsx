
import FeePill from "@/components/fees/FeePill";
import { AppText, Icon } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { Installment } from "@/types/fees";
import { formatDate } from "@/utils/format";
import { formatMoney } from "@/utils/money";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

const CHECKBOX_SIZE = 24;

function BreakdownRow({
  label,
  value,
  strong = false,
  tone = "default",
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "default" | "danger" | "primary";
}) {
  return (
    <View style={styles.breakdownRow}>
      <AppText variant="caption" tone="muted" style={styles.breakdownLabel}>
        {label}
      </AppText>

      <AppText
        variant={strong ? "bodyBold" : "caption"}
        tone={tone}
        style={strong ? undefined : { fontWeight: "600" }}
      >
        {value}
      </AppText>
    </View>
  );
}

function Checkbox({ paid, selected }: { paid: boolean; selected: boolean }) {
  if (paid) {
    return (
      <View style={[styles.checkboxBase, styles.checkboxPaid]}>
        <Icon name="check" size={15} color={Colors.primaryDark} />
      </View>
    );
  }

  if (selected) {
    return (
      <View style={[styles.checkboxBase, styles.checkboxSelected]}>
        <Icon name="check" size={15} color="#FFFFFF" />
      </View>
    );
  }

  return <View style={[styles.checkboxBase, styles.checkboxIdle]} />;
}

type Props = {
  installments: Installment[];
  selectedIndexes: number[];
  onToggle: (item: Installment) => void;
};

export default function InstallmentList({
  installments,
  selectedIndexes,
  onToggle,
}: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <View style={styles.card}>
      {installments.map((item, index) => {
        const open = openIndex === item.index;
        const selected = selectedIndexes.includes(item.index);
        const selectable = !item.isPaid;
        const isLast = index === installments.length - 1;

        return (
          <View
            key={`${item.index}-${item.label}`}
            style={[
              styles.itemWrap,
              !isLast && styles.itemDivider,
              selected && styles.itemSelected,
            ]}
          >
            <View style={styles.mainRow}>
              {/* Checkbox and installment details */}
              <View style={styles.leftSection}>
                <Pressable
                  onPress={() => onToggle(item)}
                  disabled={!selectable}
                  accessibilityRole="checkbox"
                  accessibilityState={{
                    checked: selected,
                    disabled: !selectable,
                  }}
                  accessibilityLabel={`${item.label}, ${formatMoney(
                    item.isPaid ? item.amount : item.payable
                  )}, ${item.status}`}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.checkboxCol,
                    pressed && selectable && { opacity: 0.7 },
                  ]}
                >
                  <Checkbox paid={item.isPaid} selected={selected} />
                </Pressable>

                <View style={styles.textCol}>
                  <AppText variant="bodyBold" numberOfLines={1}>
                    {item.label}
                  </AppText>

                  {item.dueDate ? (
                    <AppText variant="caption" tone="muted" numberOfLines={1}>
                      Due {formatDate(item.dueDate)}
                    </AppText>
                  ) : null}
                </View>
              </View>

              {/* Amount and status */}
              <View style={styles.rightCol}>
                <AppText variant="bodyBold" numberOfLines={1}>
                  {formatMoney(item.isPaid ? item.amount : item.payable)}
                </AppText>

                <View style={styles.pillWrap}>
                  <FeePill status={item.status} />
                </View>
              </View>

              {/* Expand breakdown */}
              <Pressable
                onPress={() => setOpenIndex(open ? null : item.index)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={`${item.label} breakdown`}
                style={({ pressed }) => [
                  styles.chevronBtn,
                  pressed && { backgroundColor: "#F1F5F9" },
                ]}
              >
                <Icon
                  name={open ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={Colors.silver}
                />
              </Pressable>
            </View>

            {/* Installment breakdown */}
            {open ? (
              <View style={styles.breakdown}>
                <BreakdownRow
                  label="Installment"
                  value={formatMoney(item.amount)}
                />

                {item.paid > 0 ? (
                  <BreakdownRow
                    label="Paid so far"
                    value={formatMoney(item.paid)}
                    tone="primary"
                  />
                ) : null}

                {item.fine > 0 ? (
                  <BreakdownRow
                    label={`Late fine${
                      item.fineDays > 0 ? ` (${item.fineDays} days late)` : ""
                    }`}
                    value={formatMoney(item.fine)}
                    tone="danger"
                  />
                ) : null}

                {item.finePaid > 0 ? (
                  <BreakdownRow
                    label="Fine paid"
                    value={formatMoney(item.finePaid)}
                    tone="primary"
                  />
                ) : null}

                {!item.isPaid ? (
                  <View style={styles.breakdownTotal}>
                    <BreakdownRow
                      label="Payable now"
                      value={formatMoney(item.payable)}
                      strong
                    />
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.06)",
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },

  itemWrap: {
    paddingHorizontal: 14,
  },

  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(15,23,42,0.06)",
  },

  itemSelected: {
    backgroundColor: "#F0F7FF",
  },

  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },

  // Checkbox and month name container
  leftSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  checkboxCol: {
    width: CHECKBOX_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxBase: {
    width: CHECKBOX_SIZE,
    height: CHECKBOX_SIZE,
    borderRadius: CHECKBOX_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxPaid: {
    backgroundColor: Colors.successSoft,
  },

  checkboxSelected: {
    backgroundColor: "#0284C7",
  },

  checkboxIdle: {
    borderWidth: 2,
    borderColor: "#CBD5E1",
  },

  // Explicit spacing between checkbox and month name
  textCol: {
    flex: 1,
    minWidth: 0,
    marginLeft: 14,
  },

  rightCol: {
    alignItems: "flex-end",
    marginLeft: 8,
  },

  pillWrap: {
    marginTop: 4,
  },

  chevronBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },

  breakdown: {
    marginLeft: CHECKBOX_SIZE + 14,
    marginBottom: 12,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "rgba(15,23,42,0.05)",
  },

  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },

  breakdownLabel: {
    flex: 1,
    paddingRight: 12,
  },

  breakdownTotal: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(15,23,42,0.08)",
  },
});
