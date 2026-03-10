import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/response.js";
import * as mediaService from "../services/media.service.js";

export const uploadMedia = asyncHandler(async (req, res) => {
  const media = await mediaService.uploadMedia({
    userId: req.user._id,
    file: req.file,
    body: req.body
  });

  return ok(
    res,
    {
      media: {
        id: media._id,
        kind: media.kind,
        url: media.storage.url,
        processedUrl: media.watermark.processedUrl,
        captureMeta: media.captureMeta,
        hashSha256: media.hashSha256
      }
    },
    "Media uploaded and verified",
    201
  );
});
