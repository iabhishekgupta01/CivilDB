export const toGeoPoint = (lat, lon) => ({
  type: "Point",
  coordinates: [Number(lon), Number(lat)]
});

export const toMongoNearMeters = (lat, lon, radiusMeters) => ({
  $near: {
    $geometry: toGeoPoint(lat, lon),
    $maxDistance: Number(radiusMeters)
  }
});
