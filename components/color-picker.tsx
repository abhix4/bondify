import { useEffect } from "react";
import { ColorPicker, type IColor, useColor } from "react-color-palette";
import "react-color-palette/css";

interface ColorProps {
  updateColor: (color: string) => void;
  defaultColor: string;
}

export function Color({ updateColor, defaultColor }: ColorProps) {
  const [color, setColor] = useColor(defaultColor);

  useEffect(() => {
    console.log(color);
  }, [color]);

  return (
    <div className="mt-2 w-full overflow-hidden rounded-none">
      <ColorPicker
        color={color}
        onChange={setColor}
        hideInput={["rgb", "hsv", "hex"]}
        onChangeComplete={(color) => updateColor(color.hex)}
      />
    </div>
  );
}
