import { Colors } from "@/constants/theme";
import { getInitials } from "@/utils/student";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

const BACKGROUNDS = ["#E3F4EE", "#FEF1D9", "#E6EEF8", "#F6E8F0", "#EDE9F8"];

function backgroundFor(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return BACKGROUNDS[sum % BACKGROUNDS.length];
}

type Props = {
  name: string;
  uri?: string | null;
  size?: number;
};

const BLURHASH =
  "|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7fQayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQ";

export default function Avatar({ name, uri, size = 48 }: Props) {
  const [failed, setFailed] = useState(false);
  const bg = backgroundFor(name);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name}
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          shadowColor: bg,
        },
      ]}
    >
      {/* Inner clipped circle */}
      <View
        style={[
          styles.inner,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bg,
          },
        ]}
      >
        {uri && !failed ? (
          <Image
            source={{ uri }}
            placeholder={{ blurhash: BLURHASH }}
            style={{ width: size, height: size }}
            contentFit="cover"
            transition={250}
            onError={() => setFailed(true)}
          />
        ) : (
          <>
            <LinearGradient
              colors={["rgba(255,255,255,0.55)", "rgba(255,255,255,0)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.7, y: 0.9 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <Text
              allowFontScaling={false}
              style={{
                fontSize: size * 0.38,
                fontWeight: "800",
                color: Colors.text,
              }}
            >
              {getInitials(name)}
            </Text>
          </>
        )}
      </View>

      {/* Soft glass ring */}
      <View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  inner: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.65)",
  },
});