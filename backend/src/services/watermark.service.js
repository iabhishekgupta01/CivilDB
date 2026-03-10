import path from "path";
import sharp from "sharp";
import { uploadPaths } from "../middlewares/upload.js";

const svgTextOverlay = ({ width, height, lines }) => {
  const fontSize = Math.max(18, Math.floor(width * 0.02));
  const lineHeight = fontSize + 8;
  const blockHeight = lineHeight * (lines.length + 1);
  const y = height - blockHeight;

  const escapedLines = lines.map((line, index) => {
    const safe = line
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
    return `<text x="24" y="${y + (index + 1) * lineHeight}" fill="white" font-size="${fontSize}" font-family="Arial, sans-serif" font-weight="700">${safe}</text>`;
  });

  return `<svg width="${width}" height="${height}">
    <rect x="0" y="${y - 12}" width="${width}" height="${blockHeight + 16}" fill="rgba(0,0,0,0.45)" />
    ${escapedLines.join("\n")}
  </svg>`;
};

export const watermarkImage = async ({
  originalAbsPath,
  issueId,
  latitude,
  longitude,
  serverVerifiedAt,
  hashShort
}) => {
  const image = sharp(originalAbsPath);
  const metadata = await image.metadata();
  const width = metadata.width || 1280;
  const height = metadata.height || 720;

  const lines = [
    `CivicLink Verified`,
    `Issue: ${issueId}`,
    `Lat: ${Number(latitude).toFixed(5)}, Lon: ${Number(longitude).toFixed(5)}`,
    `VerifiedAt(UTC): ${serverVerifiedAt.toISOString()}`,
    `Hash: ${hashShort}`
  ];

  const overlaySvg = Buffer.from(svgTextOverlay({ width, height, lines }));

  const fileName = `${path.parse(path.basename(originalAbsPath)).name}-wm.jpg`;
  const processedAbsPath = path.join(uploadPaths.processed, fileName);

  await image
    .composite([{ input: overlaySvg, top: 0, left: 0 }])
    .jpeg({ quality: 90 })
    .toFile(processedAbsPath);

  return {
    processedAbsPath,
    processedFileName: fileName
  };
};
