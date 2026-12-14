// CSS screen dimensions and pixel ratios used by iPhone startup-image media queries.
const IPHONE_SCREENS = [
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [360, 780, 3],
  [390, 844, 3], // iPhone 12/13/14
  [393, 852, 3],
  [402, 874, 3],
  [428, 926, 3],
  [430, 932, 3],
  [440, 956, 3],
] as const;

export const IOS_STARTUP_IMAGES = IPHONE_SCREENS.flatMap(([width, height, scale]) =>
  (["portrait", "landscape"] as const).map((orientation) => {
    const imageWidth = (orientation === "portrait" ? width : height) * scale;
    const imageHeight = (orientation === "portrait" ? height : width) * scale;
    const filename = `${imageWidth}x${imageHeight}.png`;
    return {
      filename,
      width: imageWidth,
      height: imageHeight,
      scale,
      url: `/assets/ios-startup/${filename}`,
      media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${scale}) and (orientation: ${orientation})`,
    };
  }),
);
