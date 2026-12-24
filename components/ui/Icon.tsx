import { Colors } from "@/constants/theme";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import type { ComponentProps } from "react";

export type IconName = ComponentProps<typeof MaterialDesignIcons>["name"];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
};

export default function Icon({ name, size = 24, color = Colors.text }: Props) {
  return <MaterialDesignIcons name={name} size={size} color={color} />;
}