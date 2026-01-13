/**
 * Navigation Module
 *
 * GPS calculations for waypoint navigation
 */

var DEG_TO_RAD = Math.PI / 180;
var RAD_TO_DEG = 180 / Math.PI;
var EARTH_RADIUS = 6371000; // meters

/**
 * Calculate bearing between two GPS points
 * @param lat1 Start latitude
 * @param lon1 Start longitude
 * @param lat2 End latitude
 * @param lon2 End longitude
 * @returns Bearing in degrees (0-360)
 */
exports.bearing = function(lat1, lon1, lat2, lon2) {
  var dLon = (lon2 - lon1) * DEG_TO_RAD;
  lat1 = lat1 * DEG_TO_RAD;
  lat2 = lat2 * DEG_TO_RAD;

  var y = Math.sin(dLon) * Math.cos(lat2);
  var x = Math.cos(lat1) * Math.sin(lat2) -
          Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  var bearing = Math.atan2(y, x) * RAD_TO_DEG;

  // Normalize to 0-360
  return (bearing + 360) % 360;
};

/**
 * Calculate distance between two GPS points (Haversine formula)
 * @param lat1 Start latitude
 * @param lon1 Start longitude
 * @param lat2 End latitude
 * @param lon2 End longitude
 * @returns Distance in meters
 */
exports.distance = function(lat1, lon1, lat2, lon2) {
  var dLat = (lat2 - lat1) * DEG_TO_RAD;
  var dLon = (lon2 - lon1) * DEG_TO_RAD;

  lat1 = lat1 * DEG_TO_RAD;
  lat2 = lat2 * DEG_TO_RAD;

  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1) * Math.cos(lat2) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);

  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS * c;
};

/**
 * Calculate destination point given start, bearing, and distance
 * @param lat Start latitude
 * @param lon Start longitude
 * @param bearing Bearing in degrees
 * @param distance Distance in meters
 * @returns {lat, lon}
 */
exports.destination = function(lat, lon, bearing, distance) {
  lat = lat * DEG_TO_RAD;
  lon = lon * DEG_TO_RAD;
  bearing = bearing * DEG_TO_RAD;

  var angDist = distance / EARTH_RADIUS;

  var lat2 = Math.asin(
    Math.sin(lat) * Math.cos(angDist) +
    Math.cos(lat) * Math.sin(angDist) * Math.cos(bearing)
  );

  var lon2 = lon + Math.atan2(
    Math.sin(bearing) * Math.sin(angDist) * Math.cos(lat),
    Math.cos(angDist) - Math.sin(lat) * Math.sin(lat2)
  );

  return {
    lat: lat2 * RAD_TO_DEG,
    lon: lon2 * RAD_TO_DEG
  };
};

/**
 * Calculate cross-track error (distance from point to line)
 * @param lat Current latitude
 * @param lon Current longitude
 * @param lat1 Line start latitude
 * @param lon1 Line start longitude
 * @param lat2 Line end latitude
 * @param lon2 Line end longitude
 * @returns Cross-track error in meters (negative = left, positive = right)
 */
exports.crossTrackError = function(lat, lon, lat1, lon1, lat2, lon2) {
  var d13 = exports.distance(lat1, lon1, lat, lon);
  var brng13 = exports.bearing(lat1, lon1, lat, lon) * DEG_TO_RAD;
  var brng12 = exports.bearing(lat1, lon1, lat2, lon2) * DEG_TO_RAD;

  return Math.asin(Math.sin(d13 / EARTH_RADIUS) * Math.sin(brng13 - brng12)) * EARTH_RADIUS;
};
