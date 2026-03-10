import fs from "fs";
import crypto from "crypto";

export const sha256File = async (absolutePath) => {
  const hash = crypto.createHash("sha256");

  await new Promise((resolve, reject) => {
    const stream = fs.createReadStream(absolutePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", resolve);
  });

  return hash.digest("hex");
};
